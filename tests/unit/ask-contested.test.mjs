// "Ask anything" in a contested match and in a match with the characters of V11.5: every topic is answered without gaps,
// nothing is said that only holds under the classic rules, the numbers are the rulebook's, and a preview of backing a region
// or buying a business shows exactly the win chance the screen shows after that move.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const g = await game(), T = g.kernelTables(false), { about, texts, ask } = asking(g), at = code => T.regions.indexOf(code);
const scene = (k, more = {}) => position(g, { kind: 'contested', day: 1 + (k * 5) % 29, who: k % 4, foe: (k + 1 + (k >> 2) % 3) % 4, goal: ['money', 'money', 'regions', 'challenges', 'netWorth'][k % 5], n: 200 + k, spent: k % 4, level: ['easy', 'medium', 'hard', 'expert'][k % 4], ...more });
const CONTESTED = [...Array.from({ length: 14 }, (_, k) => scene(k)), scene(14, { over: true }), scene(15, { wait: 'Rival is playing' }), scene(3, { loans: 1 })];
const BALANCED = Array.from({ length: 6 }, (_, k) => scene(k, { kind: 'balanced', over: k === 5 }));
const table = x => ({ s: x.s, scene: x, bet: g.atlasStakes(x.s, null).bet, best: about(x).best, alone: false, own: false, foe: x.rival, offered: [], old: false });
const lines = said => texts(said).join(' | ').replace(/\u2060/g, '');

/** Whether the player can still go to a region and back it today. */
const canBack = (s, region) => { const c = g.kernelCopy(s); if (c.sides[0].region !== region) g.kernelPlay(c, 0, { t: 'travel', to: region }, () => 0.999); return c.sides[0].region === region && g.kernelRefusal(c, 0, { t: 'back', region }) === null; };

// True under the classic rules only.
const CLASSIC = /larger stake holds|\$300 at least|Each side can win a site once|sites of (your|its) own|[Yy]ou cannot take anything|Holding .* pays nothing|20 points better odds|puts? (money|\$[\d,]+) into (a|the) region to hold/;

test('every topic is answered in a contested match, and with nothing that only holds in a classic one', () => {
  const odd = new Set(); let asked = 0;
  for (const [i, x] of [...CONTESTED, ...BALANCED].entries()) for (const [k, [topic]] of g.ASK_CARDS.entries()) {
    if ((i + k) % 2 !== 0) continue;
    const q = g.askStandsFor(table(x), topic, g.ASK_NO_REQUEST); if (q === null) continue;
    const { r, said } = ask(x, q); asked++;
    assert.doesNotMatch(lines(said), /\d\.\d{3}|\b1 actions\b/, `"${q}": no parts of an action, and no number longer than anybody reads`);
    if (x.s.rules.contest) assert.doesNotMatch(lines(said), CLASSIC, `"${q}"`);
    for (const next of said.next) if (g.askUnderstand(next, about(x).names, r).kind === 'unknown') odd.add(next);
  }
  assert.deepEqual([...odd], [], 'every question offered is understood'); assert.ok(asked > 1400, `${asked}`);
});

test('on the last day nothing is said about a day after it, by every set of rules', () => {
  const last = [scene(0, { day: 29 }), scene(2, { day: 29 }), scene(3, { day: 29 }), scene(1, { kind: 'balanced', day: 29 }), scene(6, { kind: 'classic', day: 29, goal: 'money' })]; let asked = 0;
  for (const x of last) for (const [topic] of g.ASK_CARDS) {
    const q = g.askStandsFor(table(x), topic, g.ASK_NO_REQUEST); if (q === null) continue;
    const { said } = ask(x, q); asked++;
    if (!topic.startsWith('explain/')) for (const line of texts({ ...said, next: [] })) assert.doesNotMatch(line.replace('There is no tomorrow', ''), /tomorrow|another day|leave 0 actions|(closed|won) opens again when/i, `"${q}": ${line}`);
  }
  assert.ok(asked > 700, `${asked}`);
});

test('influence, the star region, backing and businesses are told as the rulebook has them', () => {
  for (const x of CONTESTED.filter(y => !y.s.over && !y.wait)) {
    const { s, rival } = x, star = s.star, side = s.sides[0], here = side.region, price = g.kernelBackingPrice(s, 0), of = r => `you ${s.sides[0].influence[r]}, ${rival} ${s.sides[1].influence[r]}`;
    const influence = lines(ask(x, 'How does influence work?').said); assert.match(influence, /^A lead of 2 in influence holds a region\./); assert.ok(influence.includes(price > 0 ? `adds 2 for ${g.atlasCash(price)} and an action` : 'adds 2 for an action and no money') && !influence.includes('$0'), influence); assert.ok(influence.includes(' of all influence fades') || g.atlasUntil(s) === 'until the end', influence);
    const shown = lines(ask(x, 'What does the star on the map mean?').said); assert.ok(shown.startsWith(`${g.atlasRegionName(s, star)} pays double`) && shown.includes(`${g.atlasCash(g.kernelIncome(s, star))} a night`) && shown.includes(of(star)), shown);
    const business = lines(ask(x, `Should I buy the business in ${g.atlasRegionName(s, here)}?`).said); assert.ok(business.startsWith(T.business[here].name), business); assert.ok(!business.includes('$0 a night'), business);
    for (let r = 0; r < T.regions.length; r++) {
      const who = lines(ask(x, `who holds ${g.atlasRegionName(s, r)}`).said), holder = g.kernelHolder(s, r); assert.ok(who.includes(holder === 0 ? 'you hold it' : holder === 1 ? `${rival} holds it` : 'nobody holds it') && who.includes(of(r)), who);
      if (holder !== 0) { const take = lines(ask(x, `how do I take ${g.atlasRegionName(s, r)}`).said), more = 2 - (s.sides[0].influence[r] - s.sides[1].influence[r]), late = Math.ceil(more / 2) > 29 - s.day + (canBack(s, r) ? 1 : 0); assert.ok(take.includes(`takes ${more} more influence`) && take.includes(late ? 'Too late for' : more > 2 ? `on ${Math.ceil(more / 2)} days` : 'back it once'), take); }
    }
  }
});

test('a region is backed once a day: the answers say so, and what the other side can do in one turn counts it', () => {
  const x = scene(1, { day: 9, spent: 0 }), { s } = x, here = s.sides[0].region, name = g.atlasRegionName(s, here); s.sides[0].cash = 9000; s.sides[1].cash = 9000;
  x.play({ t: 'back', region: here });
  assert.equal(g.kernelRefusal(s, 0, { t: 'back', region: here }), `You have backed ${g.kernelRegionName(T, here)} today. Once a day is the most.`);
  const said = ask(x, `should I back ${name}`).said; assert.equal(said.title, `${name} has had its backing for today.`); assert.match(lines(said), /Backed again tomorrow/); assert.match(lines(said), /[Oo]nce a day is the most/);
  const s2 = g.kernelCopy(s), vic = at('VIC'), now = { ...x, s: s2 }; // the player leads by three in Victoria, and the rival stands there with every action
  s2.sides[0].influence = T.regions.map((_, r) => (r === vic ? 3 : 0)); s2.sides[1].influence = T.regions.map(() => 0); s2.sides[1].region = vic; s2.sides[1].used = 0;
  assert.match(ask(now, 'is victoria safe').said.title, /could end your hold on Victoria on its next turn/, 'one backing ends it');
  s2.sides[0].influence[vic] = 9; assert.match(ask(now, 'is victoria safe').said.title, /cannot end your hold in one turn/, 'eight more are out of reach');
  s2.sides[1].cash = 100; s2.sides[0].influence[vic] = 2; for (const k of T.sitesIn[vic]) { s2.sides[0].closed[k] = 1; s2.sides[1].closed[k] = 1; }
  assert.match(ask(now, 'is victoria safe').said.title, /cannot end your hold in one turn/, 'without money and without an open site');
});

test('what a preview says about backing or a business is what the screen shows after that move', () => {
  let seen = 0;
  for (let k = 0; k < 16; k++) for (const kind of ['back', 'invest']) {
    const x = scene(k, { day: 3 + k, spent: k % 2, rich: 6000 }), { s } = x, move = { t: kind, region: s.sides[0].region };
    if (g.kernelRefusal(s, 0, move) !== null) continue;
    const { said: told, after: expected } = g.askPlayed(table(x), '', [move], true), after = x.play(move); if (g.kernelPrint(expected) !== g.kernelPrint(s)) continue; // an action that was free by luck
    seen++;
    if (told.chance !== null) assert.ok(Math.abs(told.chance - after.chance) < 0.005, `${kind} in ${T.regions[move.region]}: told ${told.chance}, shown ${after.chance}`);
    assert.ok(Math.abs(told.end[0] - after.end[0]) <= Math.max(5, 0.005 * Math.abs(after.end[0])), `${kind}: told ${told.end[0]}, shown ${after.end[0]}`);
  }
  assert.ok(seen >= 20, `${seen}`);
});

test('ending the day is never told as better than going on', () => {
  for (const x of CONTESTED.filter(y => !y.s.over && !y.wait)) { const idle = g.askTrial(table(x), { ...g.ASK_NO_REQUEST, kind: 'whatif', about: 'nothing' }); assert.ok(idle.said.chance <= x.ahead.chance + 1e-9, `${idle.said.chance} against ${x.ahead.chance}`); }
});

test('rules without businesses or without influence are answered, too', () => {
  for (const rules of [g.CONTEST_SITES, g.CONTEST_RACES]) {
    const x = scene(1, { day: 8 }), s = g.kernelCopy(x.s), now = { ...x, s }; s.rules = { ...s.rules, contest: rules };
    for (const q of ['What are investments?', 'How does influence work?', 'What does the star on the map mean?', 'Should I buy the business in this region?', 'Which region should I take next?', 'Is my region safe?']) assert.ok(ask(now, q).said.title.length > 0, `${rules.name}: ${q}`);
  }
});

test('a decision is told as what it is: its three answers, the best one first, and what was chosen afterwards', () => {
  const seen = new Map();
  for (let n = 1; n < 260 && seen.size < g.KERNEL_DECISIONS.length; n++) {
    const x = scene(n % 16, { day: 3 + 7 * (n % 4) + (n >> 2) % 3, n: 700 + n, spent: n % 2 }), { s } = x; if (!g.atlasAsked(s) || seen.has(s.asked.kind)) continue;
    seen.set(s.asked.kind, n);
    const { best } = about(x), names = g.kernelDecision(s.asked).options.map((_, i) => g.atlasOptionName(s, i)), today = ask(x, 'What should I decide today?').said;
    assert.deepEqual(today.blocks[0].rows.map(row => row.label), names, 'all three answers'); for (const row of today.blocks[0].rows) assert.match(row.text, x.ahead.chance === null ? /./ : /Win chance (<?>?\d+%)/);
    if (best?.t === 'decide') for (const q of ['What should I do now?', 'Why?', 'How sure are you?', 'What else could I do?']) {
      const { said } = ask(x, q), rest = said.blocks.find(b => b.kind === 'facts').rows.map(row => row.label);
      assert.deepEqual(rest, names.filter((_, i) => i !== best.option), `"${q}": the other two`); assert.doesNotMatch(lines(said), /runner-up/, q);
    }
    assert.match(lines(ask(x, 'How do the decisions work?').said), /three to choose from/);
    x.ahead = x.play({ t: 'decide', option: 1 }); assert.match(ask(x, 'What should I decide today?').said.title, new RegExp(`You have decided for today: “${names[1]}”`));
  }
  assert.equal(seen.size, g.KERNEL_DECISIONS.length, `every kind was asked: ${[...seen.keys()]}`);
});
