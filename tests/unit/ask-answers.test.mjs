// What "Ask" tells about the match itself: since when somebody holds a region, how many attempts were won, what the Co-Pilot
// did, what the coming night brings and what fades with the season. The expectations come from the journal played again and
// from the rulebook, not from the code that writes the answers. And how a question is read that quotes the screen, that names
// several steps, or that nobody could understand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const g = await game(), T = g.kernelTables(false), { texts, buttons, ask } = asking(g), at = code => T.regions.indexOf(code), good = name => T.goods.indexOf(name);
const lines = said => texts(said).join(' | ').replace(/\u2060/g, ''), topic = r => `${r.kind}/${r.about}`;
const make = (k, more = {}) => position(g, { kind: 'meeting', day: 4 + (k * 5) % 24, who: k % 4, foe: (k + 1 + (k >> 2) % 3) % 4, goal: ['money', 'challenges', 'regions', 'netWorth'][(k >> 1) % 4], n: 400 + k, spent: k % 4, level: ['medium', 'hard', 'expert', 'easy'][k % 4], ...more });
const CONTESTED = Array.from({ length: 12 }, (_, k) => make(k)), CLASSIC = Array.from({ length: 6 }, (_, k) => make(k, { kind: 'apart', goal: ['regions', 'money'][k % 2], n: 430 + k }));

test('since when somebody holds a region: as it is when the match is played again', () => {
  let told = 0, lost = 0;
  for (const x of [...CONTESTED, ...CLASSIC]) {
    const { s } = x, since = T.regions.map(() => ({ holder: null, day: 0, before: null }));
    g.kernelReplay(x.journal(), ({ state }) => { for (const [r, was] of since.entries()) { const holder = g.kernelHolder(state, r); if (holder !== was.holder) since[r] = { holder, day: state.day, before: was.holder === null ? null : was }; } });
    for (const [r, { holder, day, before }] of since.entries()) {
      const name = g.atlasRegionName(s, r), { r: asked, said } = ask(x, holder === 0 ? `since when do i hold ${name}` : `since when does ${x.rival} hold ${name}`);
      assert.equal(topic(asked), 'region/since', name); assert.equal(g.kernelHolder(s, r), holder);
      if (holder !== null) { told++; assert.ok(said.title.startsWith(`Since day ${day}: ${holder === 0 ? 'you' : x.rival} took ${name}`), `${said.title} (since day ${day})`); continue; }
      if (before === null) assert.match(said.title, new RegExp(`^Nobody has held ${name.replace(/[()]/g, '\\$&')} so far`), said.title);
      else { lost++; assert.ok(said.title.startsWith(`Nobody holds ${name} now. ${before.holder === 0 ? 'You' : x.rival} had it from day ${before.day} until `) && new RegExp(`\\bday ${day}\\b`).test(said.title), `${said.title} (day ${before.day} to ${day})`); }
    }
  }
  assert.ok(told > 30 && lost > 3, `${told} regions held, ${lost} given up`);
});

test('how many attempts were won: counted in the journal', () => {
  for (const x of [...CONTESTED, ...CLASSIC, make(3, { over: true })]) {
    const count = [[0, 0], [0, 0]]; g.kernelReplay(x.journal(), ({ outcome }) => { if (outcome?.move.t === 'challenge') { count[outcome.seat][0]++; if (outcome.won) count[outcome.seat][1]++; } });
    const said = ask(x, 'how many attempts have i won so far').said, [[tried, won], [its, theirs]] = count;
    assert.equal(said.title, tried === 0 ? 'None yet: you have not tried a site.' : `You have won ${won} of ${tried} ${tried === 1 ? 'attempt' : 'attempts'}.`);
    if (tried > 0 && its > 0) assert.ok(lines(said).includes(`${theirs} of ${its} won`), lines(said));
  }
});

test('what the Co-Pilot did last, on which day and why; nothing when it never played', () => {
  const kinds = new Set();
  for (let k = 0; k < 10; k++) {
    const x = make(k, { flown: true, spent: 1 + k % 3 }), { s } = x, last = x.past.moves.filter(({ out, by }) => out.seat === 0 && by === 'copilot').at(-1), said = ask(x, 'why did the co-pilot do that').said, all = lines(said);
    kinds.add(last.out.move.t); assert.ok(all.includes(`That was on day ${last.day}.`), all); assert.match(all, /the move I would recommend at that moment/);
    if (last.out.move.t === 'challenge') { assert.ok(said.title.startsWith(T.sites[last.out.move.site].name), said.title); assert.ok(all.includes(`${g.atlasPercent(last.out.chance)}`) && all.includes(last.out.won ? 'won, ' : 'lost, '), all); }
    if (last.out.move.t === 'travel') assert.ok(said.title.includes(g.atlasRegionName(s, last.out.move.to)), said.title);
  }
  assert.ok(kinds.size >= 2, [...kinds].join(', '));
  assert.equal(ask(CONTESTED[0], 'why did the co-pilot do that').said.title, 'The Co-Pilot has not made a move in this match.');
});

test('the coming night: what the map pays both sides, and what a loan takes', () => {
  for (const x of CONTESTED.filter(y => !y.s.over)) {
    const [mine, theirs] = g.kernelLandPay(x.s).map(Math.round), all = lines(ask(x, 'what happens every night, and in which order').said);
    if (mine > 0 || theirs > 0) assert.ok(all.includes(`tonight you ${g.atlasPlus(mine)}`.replace(/\u2060/g, '')) && all.includes(`${x.rival} ${g.atlasPlus(theirs)}`.replace(/\u2060/g, '')), all);
  }
  const owes = make(1, { loans: 1, spent: 0 }); assert.ok(lines(ask(owes, 'what happens every night, and in which order').said).includes('take $125 from your cash tonight'));
});

test('before the season turns: the regions that fade away, and how little keeps each of them', () => {
  let named = 0;
  for (const x of CONTESTED.filter(y => !y.s.over && y.s.day < 22)) {
    const { s } = x, { keep } = s.rules.contest, after = more => { const c = g.kernelCopy(s); for (const [r, n] of Object.entries(more)) c.sides[0].influence[r] += n; for (const side of c.sides) side.influence = side.influence.map(points => g.kernelFaded(points, keep)); return c; };
    const all = lines(ask(x, 'what should i do before the season turns').said), then = after({});
    for (const r of T.regions.keys()) {
      const name = g.atlasRegionName(s, r), goes = g.kernelHolder(s, r) === 0 && g.kernelHolder(then, r) !== 0;
      assert.equal(all.includes(`${name} would be lost`), goes, `${name}: ${all}`); if (!goes) continue;
      const [, more] = all.slice(all.indexOf(`${name} would be lost`)).match(/(\d+) more before that would keep it/); named++;
      assert.equal(g.kernelHolder(after({ [r]: Number(more) }), r), 0, `${more} more keep ${name}`); if (Number(more) > 1) assert.notEqual(g.kernelHolder(after({ [r]: Number(more) - 1 }), r), 0, `${more - 1} more would do, too`);
    }
  }
  assert.ok(named >= 5, `${named} regions named`);
});

test('who put how much into a region is said first when that was asked', () => {
  for (const x of CLASSIC.filter(y => !y.s.over)) for (const r of [at('QLD'), at('VIC')]) {
    const { s } = x, name = g.atlasRegionName(s, r), [mine, theirs] = [s.stakes[r], s.stakes[T.regions.length + r]], said = ask(x, `how much did ${x.rival} put in ${name}`).said;
    if (mine > 0 || theirs > 0) assert.ok(lines(said).includes(`you ${g.atlasCash(mine)}`) || lines(said).includes(`you have staked ${g.atlasCash(mine)}`), lines(said)); if (theirs > 0) assert.ok(lines(said).includes(`${x.rival} ${g.atlasCash(theirs)}`), lines(said));
  }
});

test('a number from the screen says what is meant', () => {
  let sites = 0, chances = 0;
  for (const x of [...CONTESTED, ...CLASSIC].filter(y => !y.s.over)) {
    const { s } = x, offers = T.sitesIn[s.sides[0].region].filter(site => !s.sides[0].closed[site]).map(site => g.atlasOffer(s, site, g.atlasStakes(s, null).bet)), shown = offers.map(o => g.atlasPercent(o.chance)), win = x.ahead.chance === null ? '' : g.atlasChance(x.ahead.chance);
    for (const [k, offer] of offers.entries()) {
      if (shown.filter(p => p === shown[k]).length > 1 || shown[k] === win || x.heading.some(h => g.atlasPercent(h.chance) === shown[k])) continue; // the same number stands there twice
      const { r } = ask(x, `is ${shown[k]} worth the risk`); assert.equal(r.site, offer.site, `${shown[k]} of ${T.sites[offer.site].name}: ${topic(r)}`); sites++;
    }
    if (win !== '' && !shown.includes(win) && x.ahead.chance > 0.02 && x.ahead.chance < 0.98) { const { said } = ask(x, `why is it only ${win}`); assert.ok(lines(said).includes(win), `${win}: ${lines(said)}`); chances++; }
  }
  assert.ok(sites >= 15 && chances > 5, `${sites} sites, ${chances} win chances`);
});

test('a plan with parts buys as many as the recipe takes, keeps them, and makes the thing afterwards', () => {
  const x = position(g, { kind: 'apart', day: 9, who: 1, foe: 2, n: 22, spent: 0 }), { s } = x; s.sides[0].cash = 9000; s.sides[0].goods = s.sides[0].goods.map(() => 0);
  const recipe = T.recipes.find(one => T.goods[one.output] === 'Geological Sampler'), { r, said } = ask(x, 'can i buy the opals and iron today and finish the sampler tomorrow'); assert.equal(topic(r), 'compare/own');
  const log = said.blocks.find(b => b.kind === 'log').rows; assert.ok(log.length >= 2, log.join(' / '));
  for (const [input, count] of recipe.inputs) if (['Opals', 'Iron Ore'].includes(T.goods[input])) assert.match(log[0], new RegExp(`Buy ${count === 1 ? '' : `${count} × `}${T.goods[input]}`), log.join(' / '));
  assert.doesNotMatch(log[0], /Sell/, log[0]); assert.ok(log.slice(1).some(row => row.includes('Make Geological Sampler')) || lines(said).includes('Geological Sampler'), log.join(' / '));
  const trade = ask(x, 'buy wool, fly to sydney and sell it'); assert.equal(topic(trade.r), 'goods/trade'); assert.equal(trade.r.good, good('Wool')); assert.equal(trade.r.region, at('NSW'));
});

test('what the Co-Pilot cannot do is said, not promised', () => {
  const x = make(0, { spent: 0 }), hold = lines(ask(x, 'play for me but hold back the opals').said); assert.match(hold, /single goods|one good|cannot hold back/i, hold);
  const mine = T.regions.findIndex((_, r) => g.kernelHolder(x.s, r) === 0); if (mine >= 0) assert.match(lines(ask(x, `guard ${g.atlasRegionName(x.s, mine)} for me while i play`).said), /cannot guard|whole turns/);
});

test('an answer that was not understood gives its best guess whole, the others in a line, and three ways on', () => {
  let guesses = 0;
  for (const x of [CONTESTED[0], CONTESTED[5], CLASSIC[1]]) for (const text of ['the percent bit is odd eh', 'blue thing bigger than orange thing', 'how does the percent money work', 'and the other one with the thing', 'my cousin says victoria']) {
    const { r, said } = ask(x, text); assert.equal(said.next.length, 3, `"${text}": ${said.next.join(' | ')}`); assert.equal(new Set(said.next).size, 3);
    if (r.kind !== 'unknown') continue;
    assert.match(said.title, /^I am not sure what you mean/); const head = said.blocks.findIndex(b => b.kind === 'title'); if (head < 0) continue;
    guesses++; assert.equal(said.blocks[head + 1].kind, 'text', text); assert.ok(said.blocks.length > head + 2, `"${text}": the guess is answered whole`);
  }
  assert.ok(guesses >= 3, `${guesses} guesses`);
});

test('no answer begins with "Yes" or "No": the verdict is a sentence', () => {
  const x = CONTESTED[2]; let asked = 0;
  for (const text of ['am i winning', 'is victoria safe', 'can i still win', 'does the rival cheat', 'is this game only luck', 'should i sell my goods now', 'is it worth it', 'can i take a move back', 'do i get money from my region', 'should i take a loan']) { asked++; assert.doesNotMatch(ask(x, text).said.title, /^(Yes|No)[,.:;! ]/, text); }
  assert.equal(asked, 10); assert.ok(buttons(ask(x, 'what should i do').said).length > 0);
});
