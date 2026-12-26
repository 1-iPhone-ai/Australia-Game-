// The adviser's moves as the older pages draw them: each can be played as it stands, costs what it says and brings what it says on average.
// The adviser also knows what a loan costs: it borrows only when next to nothing is left to stake, and pays back as soon as that leaves enough to go on with.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game();
const SCENES = [];
for (let k = 0; k < 60; k++) SCENES.push(position(g, { day: 1 + (k * 7) % 29, who: k % 4, foe: (k + 1 + (k >> 2)) % 4, goal: ['money', 'regions', 'challenges', 'netWorth'][(k >> 1) % 4], alone: k % 11 === 10, n: 100 + k, spent: k % 5, loans: k % 6 === 5 ? 2 : 0, over: k === 59 }));

test('every card can be played for the price and with the effect it shows', () => {
  let cards = 0, attempts = 0, idle = 0;
  for (const { s, rival } of SCENES) {
    const before = g.kernelPrint(s), list = g.adviserMoves(s, rival, null), best = s.over ? null : g.atlasBest(s, g.atlasStakes(s, null).bet); assert.equal(g.kernelPrint(s), before, 'looking changes nothing');
    if (best === null) { assert.deepEqual(list, [], 'nothing left to do: end the day'); idle++; continue; }
    assert.equal(list[0].candidate.rulebook.key, g.atlasMoveOf(s, best, '').key, 'the first card is the adviser\'s move');
    assert.deepEqual(list.map(({ candidate }) => candidate.leads), list.map((_, i) => i === 0)); assert.equal(new Set(list.map(({ id }) => id)).size, list.length, 'no card twice');
    list.forEach((card, i) => assert.ok(i === 0 || card.settled <= list[i - 1].settled, 'best first'));
    for (const { candidate, reason, apCost, costEstimate, title } of list) {
      cards++; const { key, deal } = candidate.rulebook, moves = g.atlasMoves(s, key); assert.equal(g.atlasDeal(s, key), deal);
      assert.deepEqual(g.kernelMovesFor(s, 0, candidate.actionType, candidate.parameters), moves, `${title}: a trial plays the same moves`);
      const copy = g.kernelCopy(s), roll = new g.KernelFutureDice(9), cash = copy.sides[0].cash, left = g.kernelActionsLeft(copy, 0);
      for (const move of moves) { const out = g.kernelPlay(copy, 0, move, roll.roll); assert.ok(out.ok, `${title}: ${out.why}`); if (out.free && apCost > 0) copy.sides[0].used++; } // a mastery may give the action back by chance
      if (moves[0].t !== 'extra') assert.equal(left - g.kernelActionsLeft(copy, 0), apCost, `${title}: the actions it takes`);
      if (moves[0].t === 'challenge') { attempts++; assert.equal(costEstimate, moves[0].stake); assert.equal(candidate.rewardScore, Math.round(g.atlasOffer(s, moves[0].site, moves[0].stake).chance * 100)); }
      else if (moves[0].t !== 'travel') assert.equal(Math.round(copy.sides[0].cash - cash), candidate.expectedStateDelta.cashDelta, `${title}: the money it moves`);
      for (const text of [title, reason, candidate.expectedOutcome]) { assert.equal(typeof text, 'string'); assert.doesNotMatch(text, /NaN|undefined|Infinity|null|\$-|\.\.|  /, `${title}: ${text}`); }
    }
  }
  assert.ok(cards > 300 && attempts > 60 && idle >= 2, JSON.stringify({ cards, attempts, idle }));
});

test('moves of the optional systems stand between the adviser\'s own, never before them, and nothing is listed twice', () => {
  const { s, rival } = SCENES.find(x => !x.s.over && g.adviserMoves(x.s, x.rival, null).length > 4), own = g.adviserMoves(s, rival, null), here = g.atlasOpen(s, s.sides[0].region)[0], site = s.rules.tables.sites[here ?? 0];
  const old = (id, actionType, parameters, more = {}) => ({ id, title: id, reason: id, costLabel: '', actionType, apCost: 1, costEstimate: 0, whyPoints: [], candidate: { id, actionType, parameters, isValid: true, ...more } });
  const others = [old('contract', 'accept_regional_contract', {}), old('site', 'challenge', { challengeName: site.name, wager: 200 }, { targetId: site.name }), old('trip', 'travel', { destinationRegion: 'WA' }), old('bank', 'take_loan', { principal: 1000, amount: 1000 }), old('shop', 'buy_equipment', {})];
  const list = g.adviserRanked(s, own, others), names = list.map(x => x.id);
  assert.deepEqual(names.filter(id => !id.startsWith('adviser_')), ['contract', 'bank', 'shop'], 'the site and the trip are the adviser\'s to weigh');
  assert.ok(names[0].startsWith('adviser_') && names[1].startsWith('adviser_') && names[2] === 'contract'); assert.equal(list.length, own.length + 3); list.forEach((x, i) => assert.ok(i === 0 || x.settled < list[i - 1].settled, 'the order is kept'));
});

test('a loan is paid back as soon as that leaves as much again, and only somebody who is nearly broke is told to borrow', () => {
  let paid = 0, kept = 0;
  for (let k = 0; k < 40; k++) {
    const { s } = position(g, { day: 1 + (k * 5) % 29, who: k % 4, foe: (k + 2) % 4, n: 300 + k, spent: k % 3, loans: 1 + k % 2 }); if (s.over || s.sides[0].loans.length === 0) continue;
    s.sides[0].goods.fill(0); s.sides[0].held = 0; s.sides[0].retry = null;
    const due = Math.min(...s.sides[0].loans.map(g.kernelLoanDue)), last = s.day >= s.rules.totalDays - 1, advice = cash => { const now = g.kernelCopy(s); now.sides[0].cash = cash; return g.atlasBest(now, g.atlasStakes(now, null).bet); };
    assert.equal(advice(due * 2)?.t, 'repay', `day ${s.day}`); paid++;
    if (!(last && g.kernelActionsLeft(s, 0) < 1)) { const poor = advice(due * 2 - 1); assert.notEqual(poor?.t, 'repay'); assert.notEqual(poor?.t, 'borrow', 'one loan is enough'); kept++; }
  }
  let lent = 0;
  for (const { s } of SCENES) if (!s.over && s.sides[0].loans.length === 0) for (const cash of [0, 60, 99, 100, 200, 900]) {
    const now = g.kernelCopy(s); now.sides[0].cash = cash; now.sides[0].goods.fill(0); now.sides[0].held = 0; now.sides[0].retry = null;
    const move = g.atlasBest(now, g.atlasStakes(now, null).bet), acts = g.kernelActionsLeft(now, 0) >= 1;
    if (cash >= 100 || !acts) assert.notEqual(move?.t, 'borrow', `$${cash} on day ${now.day}`); else if (now.day < now.rules.totalDays - 1) { assert.equal(move?.t, 'borrow', `$${cash} on day ${now.day}`); lent++; assert.match(g.atlasReason({ s: now, rival: '' }, move), /^\$\d+ is too little to stake\. .* \$500 at once, .* \$125 every night/); }
  }
  assert.ok(paid > 15 && kept > 15 && lent > 60, JSON.stringify({ paid, kept, lent }));
  // On the last day, with nothing else to do, it goes as soon as it can be paid at all: what is owed counts against you at the end.
  const { s } = position(g, { day: 29, who: 1, foe: 3, n: 5, spent: 0, loans: 1 }); s.sides[0].goods.fill(0); s.sides[0].held = 0; s.sides[0].used = 9; s.sides[0].cash = g.kernelLoanDue(s.sides[0].loans[0]) + 1;
  assert.equal(g.atlasBest(s, 50)?.t, 'repay'); s.sides[0].cash -= 2; assert.notEqual(g.atlasBest(s, 50)?.t, 'repay');
});

test('a forecast knows that a loan will be paid back', () => {
  const scene = position(g, { day: 6, who: 2, foe: 3, n: 12, spent: 0 }), { s } = scene, owing = g.kernelCopy(s); g.kernelPlay(owing, 0, { t: 'borrow' }, () => 0.5);
  const free = scene.foresee(s), owed = scene.foresee(owing, undefined, true), forever = 0.25 * 500 * (s.rules.totalDays - s.day);
  assert.ok(owed.end[0] < free.end[0], 'a loan costs something'); assert.ok(free.end[0] - owed.end[0] < forever, `but not the interest of every night to the end: ${Math.round(free.end[0] - owed.end[0])} of ${forever}`);
});

test('the plan shows every step of today that its button approves, in order and with its price', t => {
  let plans = 0, twice = 0, tries = 0;
  for (let n = 0; n < 96; n++) {
    const kind = n % 3 === 2 ? 'apart' : 'meeting', scene = position(g, { kind, day: 3 + n % 26, spent: n % 4, who: n % 4, foe: (n + 1 + (n >> 2)) % 4, goal: ['money', 'challenges', 'regions', 'netWorth'][(n >> 2) % 4], n: 3000 + n }), { s } = scene, plan = g.atlasPlanView(scene), today = plan.today ?? [];
    if (!plan.act) continue; plans++;
    const again = (step, k) => step.move.t === 'challenge' && today.slice(0, k).some(x => x.move.t === 'challenge' && x.move.site === step.move.site), rows = plan.steps.filter(row => row.when === `Day ${s.day}`), told = today.filter((step, k) => !again(step, k));
    assert.deepEqual(rows.map(row => row.title), told.map(step => step.title), `position ${n}`); assert.equal(plan.act.move.title, `Play today’s ${rows.length} steps`); assert.equal(new Set(plan.steps.map(row => row.key)).size, plan.steps.length, 'no two rows share a key');
    told.forEach((step, k) => { if (step.move.t === 'extra' || step.move.t === 'back') assert.equal(rows[k].detail.split(' ')[0], step.cost > 0 ? g.atlasCash(step.cost) : 'free', `${step.title} on day ${s.day}`); });
    today.forEach((step, k) => { if (again(step, k)) { tries++; assert.match(rows.find(row => row.key === `${s.day} site ${step.move.site}`).detail, /retry if it fails/); } });
    if (new Set(rows.map(row => row.title)).size < rows.length) twice++;
    assert.ok(plan.steps.length <= 10, `${plan.steps.length} rows`);
  }
  t.diagnostic(`${plans} plans, ${twice} with the same move twice a day, ${tries} second tries`); assert.ok(plans > 70 && twice > 10 && tries > 4);
});

test('who follows every recommendation is never told that the choices cost something, in 200 matches', t => {
  const BLAME = /choice|mistake|should have|wrong|wasted|better move|lost through|missed/i, plain = text => Number(text.replace(/[\u2060$,+]/g, '').replace('−', '-').replace(/ .*$/, '')); let bars = 0, attempts = 0, bought = 0;
  for (let n = 0; n < 200; n++) {
    const over = n % 4 !== 3, goal = ['money', 'netWorth', 'money', 'challenges', 'regions'][n % 5], scene = position(g, { adviser: true, over, day: 4 + n % 25, spent: 0, who: n % 4, foe: (n + 1 + (n >> 2)) % 4, goal, n: 2000 + n }), { s, past } = scene;
    const own = past.moves.filter(({ out }) => out.seat === 0 && out.move.t === 'challenge'), said = g.atlasWhy(scene), shown = said.blocks.find(b => b.kind === 'bars')?.rows ?? [];
    if (goal === 'money' || goal === 'netWorth') for (const { day, out } of own) { attempts++; assert.ok(out.expected > 0, `day ${day}: a recommended attempt was worth ${out.expected} on average`); }
    assert.ok(past.tried[0] >= 0, 'the sites tried are never a loss on average');
    if (goal !== 'regions') { bars++; const more = goal !== 'challenges' && past.moves.some(({ out }) => out.move.t === 'extra'); if (more) bought++; assert.equal(shown.some(r => r.label === 'Extra actions'), more, 'extra actions have a bar of their own as soon as somebody bought one, except where points decide'); assert.equal(shown.length, more ? 4 : 3); assert.equal(g.atlasSum(shown.map(r => r.value)), Math.round(g.kernelGoalValue(s, 0, goal) - g.kernelGoalValue(s, 1, goal)), 'the bars add up to the lead'); for (const r of shown) assert.equal(plain(r.text), r.value + 0, `${r.label}: ${r.text}`); }
    for (const text of [said.title, ...said.blocks.flatMap(b => (b.kind === 'bars' ? b.rows.map(r => r.label) : [b.text]))]) assert.doesNotMatch(text, BLAME);
  }
  t.diagnostic(`${bars} explanations with bars, ${bought} of them with extra actions, ${attempts} recommended attempts`); assert.ok(bars === 160 && attempts > 5000 && bought > 20 && bought < 160);
});
