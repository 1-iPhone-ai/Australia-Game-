// Everyday questions (ask-everyday.ts, ask-moment.ts): the title says what was asked, with the numbers of the match, and a question that only sounds alike keeps its own answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const g = await game(), T = g.kernelTables(false), { ask, texts } = asking(g), at = code => T.regions.indexOf(code), cash = g.atlasCash, tidy = text => text.replace(/\u2060/g, '');
const classic = position(g, { kind: 'apart', day: 9, who: 0, foe: 3, n: 421, level: 'medium' }), contested = position(g, { kind: 'meeting', day: 12, who: 1, foe: 2, n: 422, level: 'hard' }), scientist = position(g, { kind: 'apart', day: 5, who: 3, foe: 1, n: 423 });
const points = position(g, { kind: 'apart', day: 11, who: 2, foe: 3, n: 424, goal: 'challenges', level: 'hard' }), lands = position(g, { kind: 'apart', day: 10, who: 0, foe: 1, n: 425, goal: 'regions', level: 'medium' });
const topicOf = r => `${r.kind}/${r.about}`, title = (scene, question) => tidy(ask(scene, question).said.title);

const EVERYDAY = [
  // ---- The day, the season, what words and signs mean
  [classic, 'what day is it?', /^Day 9 of 29, Autumn\.$/], [classic, 'what season is it?', /^Autumn, until day 14\.$/], [classic, 'what is a season?', /^A stretch of seven days: /], [classic, 'what do you mean by worth?', /^What it brings on average/],
  [contested, 'what does 6:4 mean?', /^That is influence: 6 yours, 4 Explorer’s\.$/], [classic, 'why is there a cross on uluru?', /^There is no cross or tick there now: Visit Uluru is open for you/], [classic, 'what is that pink arrow with 47%?', /^An arrow shows where Scientist may go next, and its percentage/],
  [classic, 'why is the arrow so thick?', /^The thicker an arrow, the likelier Scientist/], [classic, 'where is the arrow coming from?', /^They start where Scientist is now, in South Australia,/], [classic, 'do prices go up at the weekend?', /^There are no weekdays here/],
  // ---- What counts
  [classic, 'what are points for?', /^Nothing in this match: it counts money/], [points, 'what are points for?', /^They decide this match: /], [classic, 'how many points is kakadu?', /^Explore Kakadu National Park: 2 points, but they decide nothing here/], [points, 'how many points is kakadu?', /^Explore Kakadu National Park: 2 points\.$/],
  [classic, 'do businesses count at the end?', /^There are none to buy in this match/], [contested, 'do businesses count at the end?', /^Not by themselves: this match counts money/], [lands, 'does a region count at the end?', /^They decide it: /], [points, 'how much money do i need to win?', /^None: this match counts challenge points\.$/],
  [classic, 'what happens on the last day?', /^Day 29 is played like any other\. Then comes one last night/], [points, 'how much money will i have in 5 days?', /^I only look ahead for points: /], [classic, 'does it matter where i am at the end of the day?', /^Only for tomorrow: /],
  // ---- Star, influence, regions, businesses, decisions, events
  [contested, 'what happens to the star when the season turns?', /^On day 15 it moves to another region, drawn by chance/], [contested, 'why did i lose influence?', /^Only the turn of a season takes it away: on day 8 half/], [contested, 'what gives influence besides backing?', /^Winning a site does: 1 for each/],
  [contested, 'do i get the money for a region if i leave it?', /^A region pays whoever holds it, wherever that side is/], [contested, 'is it better to have many regions or few good ones?', /^Many: each one pays the same \$700 a night/], [contested, 'can i back a region from far away?', /^You have to be there/],
  [classic, 'when should i back a region?', /^Never for the money/], [lands, 'when should i back a region?', /^When a stake takes a region, /], [contested, 'when should i back a region?', /^When 2 more make a region yours/], [contested, 'what is backing?', /^You give an action, and as this character no money, /],
  [contested, 'how many businesses can i have?', /^One in every region, and each can be built up to 3 steps\. You own 2 now, Explorer 1\.$/], [contested, 'can i change my decision?', /^Not once it is given/], [contested, 'how long do i have for the decision?', /^A decision stands for one day only/],
  [contested, 'does the event help him too?', /^For both of you alike/], [contested, 'is there an event tomorrow?', /^Nobody can know/],
  // ---- Actions, goods, trips
  [classic, 'what costs an action?', /^One each: a site, a trip, /], [classic, 'what does not cost an action?', /^Selling, borrowing and paying back\. Everything else takes one\.$/], [classic, 'why is the second extra action so expensive?', /costs half as much again/],
  [classic, 'why did the price drop after i sold?', /^Because you sold: every unit takes 1% off/], [classic, 'can i fly for free?', /^Every trip costs money\. The cheapest from here goes to /], [classic, 'is it far to darwin?', /^It is next door: the trip to Northern Territory costs \$\d+ and 1 action today\.$/],
  [classic, 'how do i get back from tasmania?', /^By a trip to any region: from Tasmania /], [classic, 'where is it best for my character?', /^At social sites: charisma is your best ability/],
  // ---- The other side
  [classic, 'can he see my cash?', /^It can, as you can see its own/], [classic, 'can we both win the same site?', /^You can: each side wins a site for itself/], [contested, 'can we both win the same site?', /^Only one of you/], [classic, 'why is he taking so long?', /“Skip” at the bottom/], [classic, 'how do i skip his turn?', /^Press “Skip”/],
  // ---- Stakes, chances, the adviser
  [classic, 'why cant i bet more?', /^The rules set a limit: \$500 on one attempt\.$/], [contested, 'why cant i bet more?', /^The rules set a limit: \$600 on one attempt in this season\.$/], [classic, 'is it better to bet small twice?', /^Rather one full stake/], [classic, 'how do i make it easier?', /^Scientist plays at Medium, and that is fixed/],
  [classic, 'do you know the future?', /^I do not: the dice fall when a move is made/], [classic, 'what can i ask you?', /^Anything about this match and its rules/], [classic, 'do you cheat?', /^I do not: I see what the map shows you/], [classic, 'which skill should i take?', /^There is nothing to choose: every level raises all four abilities by 1\.$/],
  [classic, 'how do i switch you off?', /^I only speak when you open this tab\./], [classic, 'how much would i have without the loan?', /^The same \$[\d,]+: you have not borrowed anything\.$/]
];

test('everyday questions: the title is the answer', () => {
  for (const [scene, question, wanted] of EVERYDAY) { const { r, said } = ask(scene, question); assert.match(tidy(said.title), wanted, `"${question}" (${topicOf(r)})`); assert.ok(said.title.length <= 140, `"${question}": ${said.title.length} characters`); }
});

test('the numbers in them are those of the match', () => {
  const { s } = classic, [me, foe] = s.sides, lead = Math.floor(me.cash) - Math.floor(foe.cash), held = Math.floor(me.held);
  assert.equal(title(classic, 'how much is he ahead?'), `${lead < 0 ? 'Scientist leads' : 'You lead'} by ${cash(Math.abs(lead))}: ${cash(Math.max(me.cash, foe.cash))} against ${cash(Math.min(me.cash, foe.cash))}.`);
  assert.equal(title(classic, 'is my bag full?'), held === 0 ? `Not full: it is empty, and holds ${g.KERNEL_SPACE}.` : `Not full: ${held} of ${g.KERNEL_SPACE} places are taken, so ${g.KERNEL_SPACE - held} more fit in.`);
  assert.equal(title(classic, 'what are my chances?'), `${g.atlasPercent(classic.ahead.chance)} to win the match, as things stand.`); assert.match(title(classic, 'what does one more action cost?'), new RegExp(`^${cash(g.kernelExtraPrice(s, 0)).replace('$', '\\$')} now`));
  assert.ok(title(classic, 'do i win if he goes broke?').endsWith(`It has ${cash(Math.floor(foe.cash))} now.`)); assert.match(title(classic, 'how much will he have at the end?'), /^Scientist: about \$[\d,]+ at the end of day 29\.$/); assert.match(title(classic, 'how much will i have at the end?'), /^About \$/);
  const record = seat => { const all = classic.past.moves.filter(({ out }) => out.seat === seat && out.move.t === 'challenge'), won = all.filter(({ out }) => out.won); return `${won.length} of ${all.length} (${g.atlasPercent(won.length / all.length)})`; }; assert.ok(title(classic, 'does he win more often than me?').endsWith(`Scientist ${record(1)}, you ${record(0)}.`));
  const extra = contested.past.moves.filter(({ out }) => out.seat === 1 && out.move.t === 'extra'); assert.ok(extra.length > 0); assert.equal(title(contested, 'did he buy extra actions?'), `It has: ${g.atlasMany(extra.length, 'extra action')} so far, for ${cash(-extra.reduce((sum, { out }) => sum + out.cash, 0))} in all.`);
  const c = contested.s; for (const code of ['VIC', 'QLD', 'NT']) { const r = at(code), [mine, its] = c.sides.map(side => side.influence[r]), holder = g.kernelHolder(c, r); assert.equal(title(contested, `how much influence do i have in ${g.atlasRegionName(c, r)}?`), `In ${g.atlasRegionName(c, r)} you have ${mine}, and Explorer has ${its}: ${holder === 0 ? 'you hold it' : holder === 1 ? 'Explorer holds it' : 'nobody holds it'}.`); }
  const star = g.kernelHolder(c, c.star), name = g.atlasRegionName(c, c.star); assert.match(title(contested, 'who has the star now?'), new RegExp(`^(You hold|Explorer holds|Nobody holds) it now: ${name.replace(/[()]/g, '\\$&')}, influence ${c.sides[0].influence[c.star]} yours to ${c.sides[1].influence[c.star]} Explorer’s\\.$`)); assert.equal(title(contested, 'who has the star now?').startsWith(['You', 'Explorer'][star] ?? 'Nobody'), true);
  assert.match(title(contested, 'how much do i get for the star tonight?'), star === 0 ? /^\$/ : /^Nothing as it stands/); assert.ok(title(contested, 'how much do i get for the star tonight?').includes(cash(g.kernelIncome(c, c.star))));
});

test('a question that only sounds alike keeps its own answer', () => {
  const others = [
    [contested, 'when is my influence halved?', /half of all influence fades/], [classic, 'do i lose the actions i don\'t use?', /^Actions do not carry over/], [classic, 'does the other player wait for me, or must i be quick?', /^Scientist waits for you/], [classic, 'in which season is surfing the most easy?', /: easiest in summer/],
    [classic, 'last day tomorrow and i\'ve still got a bag full of stuff', /^Sell everything by the evening of day 29/], [classic, 'is better i stay here or fly to queensland?', /^Stay for now|^Go /], [classic, 'what is he doing better than me?', /^It loses less|^Mostly |^It /], [classic, 'what will the scientist do next?', /heading for|No clear pattern/],
    [classic, '81% he comes here next, buy the extra action and take all 4 today?', /^Not yet: use your \d actions? first|extra action/], [classic, 'canberra is inside nsw, so from sydney it costs me nothing, right?', /^From New South Wales to Canberra \(ACT\): \$\d+ today\.$/], [classic, 'how do i get to uluru from here?', /^Press Northern Territory on the map/],
    [classic, 'why is there a magenta arrow pointing at queensland?', /^The arrows show|^An arrow|^They /], [classic, 'why not go to wa instead?', /brings more|That is where I would go/], [classic, 'when should i use my second try?', /^After a loss/], [classic, 'how do i get to perth?', /^Press Western Australia on the map/]
  ];
  for (const [scene, question, wanted] of others) { const { r, said } = ask(scene, question); assert.match(tidy(said.title), wanted, `"${question}" (${topicOf(r)})`); }
  assert.doesNotMatch(title(scientist, 'is the sure win free or does it take an action?'), /^Selling, borrowing/); assert.doesNotMatch(title(contested, 'What should I decide today?'), /^Only today/);
});

test('a question right after an answer is a question, not "do it"', () => {
  const { r: first } = ask(classic, 'what should i do now?'), names = g.askNamesIn(classic.s, classic.rival), after = text => { const r = g.askUnderstand(text, names, first); return topicOf(r); };
  assert.equal(after('do i lose the parts when it fails?'), 'explain/craft'); for (const text of ['do that', 'yes do it', 'take the second one']) assert.match(after(text), /^pick\//, text); for (const text of ['did it rain yesterday', 'is it the last one', 'would you do it']) assert.doesNotMatch(after(text), /^pick\//, text);
});

test('a question about an earlier day is answered with that day, and its numbers are those of the replayed morning', () => {
  let days = 0;
  for (const [kind, goal, n] of [['apart', 'money', 460], ['meeting', 'money', 461], ['apart', 'challenges', 462], ['meeting', 'regions', 463], ['apart', 'netWorth', 464]]) {
    const x = position(g, { kind, goal, day: 13, who: n % 4, foe: (n + 1) % 4, n, spent: 1, level: 'medium' }), { s } = x, T = s.rules.tables, foe = x.rival; if (s.over) continue;
    for (const day of [2, 5, 9, 12]) {
      const then = g.atlasDayOf(x.journal(), day, foe, 'medium', null); assert.ok(then && then.s.day === day, `day ${day} is kept`); const [me, it] = then.s.sides.map(side => cash(Math.floor(side.cash))); days++;
      assert.equal(title(x, `how much cash did i have on day ${day}?`), `On the morning of day ${day} you had ${me}, and ${foe} ${it}.`); assert.equal(title(x, `how much money did he have on day ${day}?`), `On the morning of day ${day} ${foe} had ${it}, and you ${me}.`);
      if (goal === 'challenges') assert.equal(title(x, `how many points did i have on day ${day}?`), `On the morning of day ${day} you had ${g.atlasValue(s, then.s.sides[0].points)}, and ${foe} ${g.atlasValue(s, then.s.sides[1].points)}.`);
      assert.equal(title(x, `what was the weather on day ${day}?`), `Day ${day} was ${T.weathers[then.s.weather].toLowerCase()}, in ${T.seasons[then.s.season].toLowerCase()}.`);
      const evening = g.atlasDayOf(x.journal(), day + 1, foe, 'medium', null), { said } = ask(x, `what did i do on day ${day}?`), mine = x.past.moves.filter(m => m.day === day && m.out.seat === 0); assert.match(said.title, new RegExp(`^Day ${day}: you `)); assert.deepEqual(said.blocks.find(block => block.kind === 'log')?.rows ?? [], g.askLines(s, mine, 'You'), 'every move of that day, and no other');
      assert.ok(said.offers === undefined || said.offers.length === 0); assert.ok(JSON.stringify(said.blocks).includes(`"day:${day}"`), 'and the way to the map of that morning'); const its = ask(x, `what did the rival do on day ${day}?`).said.title; assert.match(its, new RegExp(`^Day ${day}: ${foe} `)); assert.doesNotMatch(its, / you /);
      for (const code of evening ? ['NSW', 'WA'] : []) { const r = T.regions.indexOf(code), holder = g.kernelHolder(evening.s, r), told = title(x, `who held ${g.atlasRegionName(s, r)} on day ${day}?`); if (evening.s.season === then.s.season && holder === null) assert.match(told, new RegExp(`^On day ${day} (nobody|you|${foe}) held `)); else if (holder !== null) assert.match(told, new RegExp(`^On day ${day} (${holder === 0 ? 'you' : foe}|nobody) held `)); }
      const all = tidy(ask(x, `what happened on day ${day}?`).said.title); assert.ok(all.startsWith(`Day ${day}: you `) && all.includes(`; ${foe} `), all); assert.ok(all.length <= 140, `${all.length} characters`);
    }
    assert.match(title(x, 'what have i done today?'), /^(Today: you |Nothing yet: )/); assert.match(title(x, 'show me day 3'), /^Press “Look at day 3”/); assert.match(title(x, 'what was my chance on day 5?'), /^Press “Look at day 5”/); assert.doesNotMatch(title(x, 'what will happen on day 20?'), /^Day 20: /);
  }
  assert.ok(days >= 12, `${days} mornings compared`);
});

test('what an earlier day brought keeps its own names: the decision of that season, and the business as it was built then', () => {
  let decided = 0, bought = 0; const low = text => text.toLowerCase();
  for (let n = 0; n < 24 && (decided < 6 || bought < 4); n++) {
    const x = position(g, { kind: 'meeting', day: 17 + (n % 11), who: n % 4, foe: (n + 1) % 4, n: 440 + n, spent: 0, level: 'expert' }), { s, past } = x, now = s.asked;
    for (const move of past.moves.filter(m => m.out.seat === 1 && m.out.move.t === 'decide' && m.day < s.day - 1)) {
      assert.ok(move.asked, 'the decision is kept with the answer'); const { options } = g.kernelDecision(move.asked), said = g.askLines(s, [move], 'Explorer').join(' '), named = g.atlasOptionName({ ...s, asked: move.asked }, move.out.move.option);
      assert.equal(options.length, 3); assert.ok(low(said).includes(low(named)), `${said} | ${named}`); if (now === undefined || now.kind !== move.asked.kind) decided++;
      const { said: day } = ask(x, `what did the rival do on day ${move.day}`); assert.ok(texts(day).some(line => low(line).includes(low(named))), `day ${move.day}: ${texts(day).join(' | ')}`);
    }
    for (const move of past.moves.filter(m => m.out.move.t === 'invest')) { assert.ok(move.step >= 1 && move.step <= s.levels[move.out.move.region], `step ${move.step}`); const line = g.askLines(s, [move], 'You').join(' '); assert.match(line, move.step === 1 ? /bought|You buy|Bought/ : /expand|build|built/i, line); bought++; }
  }
  assert.ok(decided >= 4, `${decided} answers of an earlier season`); assert.ok(bought >= 2, `${bought} purchases`);
});
