// Businesses under the older rule (setting "Businesses you can buy"): the shared rulebook buys them and pays them as the game
// always did, both planners know what they are worth, and the screens and answers tell the same numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { asking } from './asking.mjs';
import { newRules, position } from './scenes.mjs';
import { CHARACTERS, generator } from './sides.mjs';

const g = await game(), T = g.kernelTables(false), { texts, buttons, ask } = asking(g), at = code => T.regions.indexOf(code);
const ODD = /NaN|undefined|Infinity|\[object|null|  |\.\.|\$-/, tidy = said => said.replace(/\u2060/g, '');
const WEATHERS = ['Sunny', 'Cloudy', 'Rainy', 'Stormy'], SEASONS = ['Summer', 'Autumn', 'Winter', 'Spring'];
const settings = change => ({ ...g.DEFAULT_GAME_SETTINGS, ...change }), state = change => ({ rulesVersion: g.V120_RULES_VERSION, selectedMode: 'ai', ...change });

test('only a match that has the rule carries it', () => {
  assert.equal('assets' in g.kernelReadRules(state({}), settings({})), false);
  assert.deepEqual(g.kernelReadRules(state({}), settings({ investmentsEnabled: true })).assets, [1, 1]);
  const contested = state({ rulesVersion: g.V120_CONTESTED_RULES_VERSION, matchTerms: g.kernelNewTerms('Tourist', 'Scientist', g.CONTEST_AUSTRALIA) });
  assert.equal('assets' in g.kernelReadRules(contested, settings({ investmentsEnabled: true })), false, 'a contested map has businesses of its own');
});

test('a night pays what the game always paid, and the average is the average of its weathers', () => {
  const roll = generator(3);
  for (let n = 0; n < 200; n++) {
    const who = CHARACTERS[n % 4], level = 1 + Math.floor(roll() * 9), day = 1 + Math.floor(roll() * 29), bits = Math.floor(roll() * 256), weather = Math.floor(roll() * 4);
    const { rules, talents } = newRules(g, 'apart', { assets: true }), s = g.kernelNewMatch(who, 'Scientist', rules, ['QLD', 'NSW'], talents), side = s.sides[0];
    side.level = level; side.assets = bits; s.day = day; s.season = g.kernelSeasonOn(day); s.weather = weather;
    const actor = { name: who, character: { name: who }, level }, owned = T.regions.filter((_, r) => bits & (1 << r)), real = sky => owned.reduce((sum, code) => sum + g.getActorScaledInvestmentReturn(g.REGIONAL_INVESTMENTS[code].dailyIncome, actor, day, sky, SEASONS[s.season], []), 0);
    assert.ok(Math.abs(g.kernelAssetNight(s, 0) - real(WEATHERS[weather])) <= owned.length / 2 + 0.01, `${who} level ${level} day ${day}: ${g.kernelAssetNight(s, 0)} against ${real(WEATHERS[weather])}`);
    const eve = { ...s, day: day - 1 }, mean = owned.reduce((sum, code) => sum + g.kernelAssetPay(eve, 0, at(code)), 0), all = WEATHERS.reduce((sum, sky) => sum + real(sky), 0) / 4;
    assert.ok(Math.abs(mean - all) <= owned.length / 2 + 0.01, `average ${mean} against ${all}`);
    // What all nights until the end bring is the sum of the single nights.
    if (owned.length > 0) { const r = at(owned[0]); let sum = 0; for (let d = day - 1; d < s.rules.totalDays; d++) sum += g.kernelAssetPay({ ...s, day: d }, 0, r); assert.ok(Math.abs(sum - g.kernelAssetYield(eve, 0, r)) < 0.01); }
  }
});

test('the live night and the rulebook\'s own night come to the same cash', () => {
  for (let n = 0; n < 24; n++) {
    const { s } = position(g, { kind: 'apart', assets: true, day: 3 + n, n, who: n % 4, goal: 'netWorth' }), t = s.rules.tables, own = g.kernelCopy(s), live = g.kernelCopy(s);
    const codes = side => t.regions.filter((_, r) => (side.assets ?? 0) & (1 << r)), actor = side => ({ name: side.who.name, character: { name: side.who.name }, level: side.level, money: side.cash, loans: side.loans, investments: codes(side), equipment: [], inventory: [] });
    const dice = seed => { const roll = generator(seed); return () => roll(); }, optional = g.kernelOptionalNight(settings({ investmentsEnabled: true }), [actor(s.sides[0]), actor(s.sides[1])], [false, false]);
    const one = g.kernelNight(own, dice(n)), two = g.kernelNight(live, dice(n), optional.extras);
    for (const seat of [0, 1]) assert.ok(Math.abs(own.sides[seat].cash - live.sides[seat].cash) <= codes(s.sides[seat]).length / 2 + 1, `seat ${seat}: ${own.sides[seat].cash} against ${live.sides[seat].cash}`);
    const paid = night => (night.land ?? [0, 0]).map(Math.round);
    for (const seat of [0, 1]) { assert.ok(Math.abs(paid(one)[seat] - paid(two)[seat]) <= 5); assert.ok(paid(two)[seat] <= two.sides[seat].income + 0.01, 'told as income'); assert.equal(paid(two)[seat] > 0, codes(s.sides[seat]).length > 0); }
    const told = g.kernelNightStory(s, live, two, 'Scientist').filter(note => /Overnight income/.test(note.text)); assert.ok(told.length <= 1 && (told.length === 1 || paid(two)[0] === 0), 'the night tells it once');
  }
});

test('buying: from anywhere, once, for cash and an action; both sides can own the same', () => {
  const { s } = position(g, { kind: 'apart', assets: true, day: 2, spent: 0 }), wa = at('WA'), price = T.business[wa].cost, buy = { t: 'invest', region: wa }; s.sides[0].assets = s.sides[1].assets = 0;
  s.sides[0].cash = price - 1; assert.match(g.kernelRefusal(s, 0, buy), /^That costs \$3,400; you have \$3,399\.$/);
  s.sides[0].cash = s.sides[1].cash = 9000; s.sides[0].used = 0; s.sides[1].used = 0; const worth = g.kernelWorth(s, 0), left = g.kernelActionsLeft(s, 0);
  assert.notEqual(s.sides[0].region, wa); assert.equal(g.kernelRefusal(s, 0, buy), null);
  const out = g.kernelPlay(s, 0, buy, () => 0.5); assert.ok(out.ok); assert.equal(out.cash, -price); assert.equal(s.sides[0].cash, 9000 - price); assert.equal(g.kernelActionsLeft(s, 0), left - 1); assert.ok(g.kernelOwnsAsset(s.sides[0], wa));
  assert.equal(g.kernelWorth(s, 0), worth, 'the price stays part of the net worth');
  assert.equal(g.kernelRefusal(s, 0, buy), 'You own Mining Outpost already.');
  s.turn = 1; assert.equal(g.kernelRefusal(s, 1, buy), null); assert.ok(g.kernelPlay(s, 1, buy, () => 0.5).ok);
  assert.equal(g.kernelStory(s, s, out, null)[0].text, 'Bought Mining Outpost in Western Australia for $3,400.');
});

test('the planners buy early, keep enough in hand, stop when it no longer pays, and never for points or a race', () => {
  for (const goal of ['money', 'netWorth', 'challenges']) for (let n = 0; n < 8; n++) {
    const { rules, talents } = newRules(g, 'apart', { goal, assets: true }), s = g.kernelNewMatch(CHARACTERS[n % 4], CHARACTERS[(n + 1) % 4], rules, ['QLD', 'NSW'], talents), dice = g.kernelMatchDice(new g.GameplayRngRegistry(33000 + n)); g.kernelOpen(s, dice);
    const bought = [[], []];
    while (!s.over) {
      for (const seat of [0, 1]) {
        s.turn = seat;
        for (let k = 0; k < 30; k++) {
          const move = seat === 0 ? g.mindTour(s, 0) : g.mindForage(s, 1); if (!move) break;
          if (move.t === 'invest') { assert.ok(s.sides[seat].cash - T.business[move.region].cost >= g.MIND_ASSET.keep); assert.ok(g.mindAssetWorth(s, seat, move.region) >= g.MIND_ASSET.least); bought[seat].push(s.day); }
          assert.equal(g.kernelRefusal(s, seat, move), null); g.kernelPlay(s, seat, move, dice);
        }
        g.kernelEndTurn(s, seat);
      }
      g.kernelNight(s, dice);
    }
    for (const days of bought) if (goal === 'challenges') assert.equal(days.length, 0); else { assert.ok(days.length >= 4, `${goal} ${n}: ${days}`); assert.ok(days[0] <= 8, `first on day ${days[0]}`); if (goal === 'money') assert.ok(days.at(-1) <= 22, `last on day ${days.at(-1)}`); }
  }
  // A race wants stamps; a scenario that asks for businesses gets as many as it asks for, the cheapest first.
  const { s } = position(g, { kind: 'balanced', assets: true, day: 3, spent: 0 }); s.rules.duel = false; s.sides[0].cash = 30000; s.sides[0].assets = 0; s.sides[0].used = 0; s.sides[0].granted = 9;
  assert.notEqual(g.mindStamps(s, 0, { missing: 255, final: at('ACT') })?.t, 'invest');
  const order = []; for (let k = 0; k < 40 && order.length < 5; k++) { const move = g.mindQuest(s, 0, { ...g.MIND_NO_QUEST, assets: 4 }); if (!move) break; if (move.t === 'invest') order.push(T.business[move.region].cost); g.kernelPlay(s, 0, move, () => 0.9); }
  assert.deepEqual(order, [2200, 2300, 2500, 2600]);
});

test('every region\'s tab offers its business, and what it says about the money is what the rulebook pays', () => {
  let offered = 0, owned = 0, blocked = 0;
  for (let n = 0; n < 60; n++) {
    const goal = ['money', 'netWorth', 'regions', 'challenges'][n % 4], x = position(g, { kind: 'apart', assets: true, goal, day: 1 + (n % 29), n, who: (n >> 2) % 4, alone: n % 10 === 9 }), { s } = x;
    if (s.over) continue; // alone against nobody the mercy rule may end it here
    for (const id of T.regions) {
      const r = at(id), view = g.atlasRegionView({ ...x, ui: { ...x.ui, region: id } }), group = view.more.find(one => one.key === 'business'); assert.ok(group, `${id} on day ${s.day}`);
      assert.equal(view.moreTitle, s.sides[0].region === r ? undefined : `More in ${g.atlasRegionName(s, r)}`);
      const [row] = group.rows, said = tidy(`${group.note} ${row.label} ${row.text} ${row.move?.title ?? ''}`); assert.doesNotMatch(said, ODD);
      const nightly = Number(/about \$([\d,]+) a night/.exec(tidy(row.text))[1].replaceAll(',', '')); assert.ok(Math.abs(nightly - g.kernelBusinessPay(s, r, 0)) <= 2.5);
      if (g.kernelOwnsAsset(s.sides[0], r)) { owned++; assert.equal(row.move, undefined); assert.match(row.text, /^Yours\./); continue; }
      offered++; assert.equal(row.move.key, `invest:${r}`); assert.deepEqual(g.atlasMoves(s, row.move.key), [{ t: 'invest', region: r }]);
      assert.equal(row.move.blocked === undefined, g.kernelRefusal(s, 0, { t: 'invest', region: r }) === null, row.move.blocked); if (row.move.blocked) blocked++;
      const told = /: \$([\d,]+) (more|less) than it costs/.exec(tidy(row.text));
      if (goal === 'money' && s.day < 28) { const gain = g.kernelAssetYield(s, 0, r) - T.business[r].cost; assert.ok(told, row.text); assert.ok(Math.abs(Number(told[1].replaceAll(',', '')) * (told[2] === 'more' ? 1 : -1) - gain) <= 26, `${row.text}: ${gain}`); }
      if (goal === 'netWorth') assert.match(row.text, /Its price keeps counting\./);
    }
  }
  assert.ok(offered > 100 && owned > 40 && blocked > 40, `${offered} offered, ${owned} owned, ${blocked} blocked`);
});

test('asked about them, the adviser compares all of them, names the reason to wait, and its buttons buy', () => {
  let bought = 0, waits = 0;
  for (let n = 0; n < 48; n++) {
    const goal = ['money', 'netWorth', 'money', 'challenges'][n % 4], x = position(g, { kind: 'apart', assets: true, goal, day: 1 + (n % 28), n: 100 + n, who: n % 4, over: n % 16 === 15 }), { s } = x, open = T.regions.filter((_, r) => !g.kernelOwnsAsset(s.sides[0], r));
    for (const question of ['Which business is worth buying?', 'Should I buy the Winery?', 'How do businesses work?']) {
      const { said } = ask(x, question), all = tidy(texts(said).join(' ')); assert.doesNotMatch(all, ODD, question);
      const keys = buttons(said).filter(move => /^invest:/.test(move.key)); for (const move of keys) { assert.ok(!g.kernelOwnsAsset(s.sides[0], Number(move.key.split(':')[1]))); }
      if (s.over) { assert.equal(keys.length, 0, 'nothing to buy after the match'); continue; }
      assert.ok(open.every(id => all.includes(T.business[at(id)].name)), `${question}: ${all}`);
      if (/I would wait until/.test(all)) { waits++; assert.ok(s.sides[0].cash < 1500 + Math.max(...open.map(id => T.business[at(id)].cost))); }
    }
    if (s.over) continue;
    const { said } = ask(x, 'Which business is worth buying?'), button = buttons(said).find(move => /^invest:/.test(move.key) && !move.blocked);
    if (button) { const [move] = g.atlasMoves(s, button.key), after = g.kernelCopy(s); assert.ok(g.kernelPlay(after, 0, move, () => 0.5).ok); assert.ok(g.kernelOwnsAsset(after.sides[0], move.region)); bought++; }
  }
  assert.ok(bought >= 8 && waits >= 2, `${bought} could be bought, ${waits} times better to wait`);
});

test('the reasons for a lead, the money of the match and the plan name them, and everything adds up', () => {
  let shown = 0, paid = 0, put = 0;
  for (let n = 0; n < 40; n++) {
    const goal = n % 3 === 2 ? 'netWorth' : 'money', x = position(g, { kind: 'apart', assets: true, goal, day: 4 + (n % 25), n: 200 + n, who: n % 4, adviser: n % 2 === 0 }), { s, past } = x;
    const why = g.atlasWhy(x), rows = why.blocks.find(b => b.kind === 'bars')?.rows ?? [], all = g.kernelReasons(past, s), any = s.sides.some(side => side.assets);
    assert.ok(Math.abs(all.luck + all.tried + all.land + all.rest - all.lead) < 0.01); assert.equal(rows.reduce((sum, row) => sum + row.value, 0), Math.round(all.lead));
    if (any) { shown++; assert.ok(rows.some(row => row.label === 'Businesses')); const spent = seat => past.moves.filter(({ out }) => out.seat === seat && out.move.t === 'invest').reduce((sum, { out }) => sum + out.cash, 0), got = seat => past.nights.reduce((sum, night) => sum + (night.land?.[seat] ?? 0), 0); const net = seat => got(seat) + (goal === 'netWorth' ? 0 : spent(seat)); assert.ok(Math.abs(all.land - (net(0) - net(1))) < 0.01); }
    const money = g.askMoney(past, s, 0), change = s.sides[0].cash - g.askFirstCash(past, s, 0); assert.ok(Math.abs(money.reduce((sum, [, value]) => sum + value, 0) - change) < 0.01);
    if (s.sides[0].assets && past.nights.some(night => night.land?.[0] > 0)) { paid++; assert.ok(money.find(([label]) => label === 'Paid by businesses')[1] > 0); }
    const plan = g.atlasPlanView(x), buys = plan.steps.filter(step => /^Buy /.test(step.title) && !/more action/.test(step.title));
    if (buys.length > 0 && plan.about) { put++; assert.match(tidy(plan.about), /with \$[\d,]+ put into businesses that pay every night/); }
  }
  assert.ok(shown > 20 && paid > 15 && put > 5, `${shown} reasons, ${paid} incomes, ${put} plans`);
});

test('"why" puts both sides\' money side by side, also when only one of them owns a business', () => {
  let alone = [0, 0];
  for (let n = 0; n < 60; n++) {
    const x = position(g, { kind: 'apart', assets: true, goal: n % 2 ? 'netWorth' : 'money', day: 4 + (n % 25), n: 300 + n, who: n % 4, adviser: n % 4 === 0 }), { s, past } = x, got = [0, 1].map(seat => past.nights.reduce((sum, night) => sum + (night.land?.[seat] ?? 0), 0));
    // Somebody who never bought one, on either side of the table.
    if (n % 3 > 0) { const none = n % 3 - 1; for (const night of past.nights) if (night.land) night.land = night.land.map((pay, seat) => (seat === none ? 0 : pay)); got[none] = 0; }
    if (got[0] > 0 && got[1] === 0) alone[0]++; if (got[1] > 0 && got[0] === 0) alone[1]++;
    const both = [0, 1].map(seat => g.askMoney(past, s, seat)); assert.deepEqual(both[0].map(([label]) => label), both[1].map(([label]) => label));
    const { said } = ask(x, 'Why?'), at = said.blocks.findIndex(b => b.text === 'Where the money came from'); if (at < 0) continue;
    for (const row of said.blocks[at + 1].rows) { const [mine, its] = both.map(list => list.find(([label]) => label === row.label)[1]); assert.equal(tidy(row.text), tidy(`you ${g.atlasPlus(mine)}, ${x.rival} ${g.atlasPlus(its)}`), row.label); }
  }
  assert.ok(alone[0] > 8 && alone[1] > 8, `only one side was paid: ${alone}`);
});

test('the forecast follows what was bought today: a business left out, bought early or never planned', () => {
  for (const goal of ['money', 'netWorth']) {
    const { s } = position(g, { kind: 'apart', assets: true, goal, day: 9, n: 7 }), gains = [[100, 80], [300, 260], [700, 640], [1500, 1400]], nights = s.rules.totalDays - s.day, bit = r => 1 << r;
    const free = T.regions.findIndex((_, r) => !g.kernelOwnsAsset(s.sides[0], r) && !g.kernelOwnsAsset(s.sides[1], r)), price = goal === 'money' ? g.kernelBusinessPrice(s, free, 0) : 0, pay = g.kernelAssetYield(s, 0, free) / nights; assert.ok(pay > 50);
    const own = (...with_) => { const c = g.kernelCopy(s); for (const [seat, r] of with_) c.sides[seat].assets = (c.sides[seat].assets ?? 0) | bit(r); return c; }, later = owned => ({ gains, dice: 0, owned }), shift = out => out.gains.map(([mine, theirs], i) => [mine - gains[i][0], theirs - gains[i][1]]);
    const near = (a, b) => a.forEach((row, i) => row.forEach((x, k) => assert.ok(Math.abs(x - b[i][k]) < 1e-6, `${goal}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`)));
    const same = later([0, 0]); assert.equal(g.mindOnTheseAssets(same, s, s, true), same, 'nothing changed: the same answer');
    // Planned for today and not bought: bought tomorrow, so it costs its price and one night less. Somebody who buys none misses it every night.
    near(shift(g.mindOnTheseAssets(later([bit(free), 0]), own([0, free]), s, true)), [[0, 0], [-price - pay, 0], [-price - pay, 0], [-price - pay, 0]]);
    near(shift(g.mindOnTheseAssets(later([bit(free), 0]), own([0, free]), s, false)), [[0, 0], [-pay, 0], [-2 * pay, 0], [-3 * pay, 0]]);
    // Bought before its day: the later days do not pay for it again.
    near(shift(g.mindOnTheseAssets(later([bit(free), 0]), s, own([0, free]), true)), [[0, 0], [price + pay, 0], [price + pay, 0], [price + pay, 0]]);
    // Never planned: it pays every night on top; the same for the rival.
    near(shift(g.mindOnTheseAssets(later([0, 0]), s, own([0, free]), true)), [[0, 0], [pay, 0], [2 * pay, 0], [3 * pay, 0]]);
    const theirs = g.kernelAssetYield(s, 1, free) / nights; near(shift(g.mindOnTheseAssets(later([0, 0]), s, own([1, free]), true)), [[0, 0], [0, theirs], [0, 2 * theirs], [0, 3 * theirs]]);
  }
  for (const goal of ['challenges', 'regions']) { const { s } = position(g, { kind: 'apart', assets: true, goal, day: 9, n: 7 }), later = { gains: [[1, 1], [2, 2]], dice: 0, owned: [0, 0] }, c = g.kernelCopy(s); c.sides[0].assets = 255; assert.equal(g.mindOnTheseAssets(later, s, c, true), later, 'money does not decide those'); }
});
