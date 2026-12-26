// The side a question comes from: what was asked is answered first, and what the topic says in general stays below it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const g = await game(), { ask, texts } = asking(g);
const classic = position(g, { kind: 'apart', day: 9, who: 0, foe: 3, n: 421, level: 'medium' }), contested = position(g, { kind: 'meeting', day: 12, who: 1, foe: 2, n: 422, level: 'hard' }), scientist = position(g, { kind: 'apart', day: 5, who: 3, foe: 1, n: 423 });
const topicOf = r => `${r.kind}/${r.about}`;

/** The topic's own answer, without the direct reply. */
const plain = (scene, r) => { const { s } = scene; return g.ASK_SPEAKERS[r.kind]({ scene, s, bet: g.atlasStakes(s, scene.stake).bet, best: g.atlasAdvice(scene), alone: scene.rival === '', own: scene.ahead.chance === null, foe: scene.rival, offered: [], old: false }, r); };

const SIDES = [
  [classic, 'if i have one action left tonight, do i get four tomorrow?', /^Actions do not carry over: what is left tonight is lost, and tomorrow you have 3 again\.$/],
  [classic, 'does selling use up an action?', /^Selling takes no action/],
  [classic, 'does a trip use up an action?', /^A trip takes 1 action\.$/],
  [classic, 'what does the end day button do?', /^It ends your day: Scientist plays its moves, then the night comes, and day 10 begins\.$/],
  [classic, 'who has the last move on day 29?', /^Scientist has the last move/],
  [classic, 'how long does a whole match take, i only have 20 minutes', /^The match has 29 days, 21 of them left, and you can stop at any time/],
  [classic, 'where does it rain today?', /^Everywhere: the weather is the same in every region\. /],
  [classic, 'does a bigger stake give me better odds?', /^Only the prize grows: a larger stake does not change your odds\.$/],
  [classic, 'when i win, do i keep my stake?', /^You keep the stake when you win, and the prize comes on top\.$/],
  [classic, 'it said 80% and i failed twice in a row, is this rigged?', /^An 80% chance fails 1 time in 5, and twice in a row 1 time in 25: that is bad luck, not a trick\.$/],
  [classic, 'it said 70% and i failed three times in a row, is this normal?', /^A 70% chance fails 30 times in 100, and three times in a row 1 time in 37/],
  [classic, 'does the businessman get cheaper trips?', /^That is the Explorer, not the Businessman: /],
  [classic, 'is the loan free in the first week?', /^It costs from the first night on: \$125 every night until you pay it back\.$/],
  [classic, 'is working ever worth it for 50 dollars?', /^(Only when nothing better is left|Now it is)/],
  [classic, 'is $95 a fair price for timber?', /^\$95 is \d+% below the usual \$120 for Timber: cheap to buy, a poor price to sell at\.$/],
  [classic, 'does the fruit go off if i carry it around for too long?', /^Goods do not go off/],
  [classic, 'can i afford the flight to perth and still try a challenge there?', /^(Enough for both|Only the trip|Not now)/],
  [classic, 'does the computer know what i am planning?', /^Scientist cannot see your plan or what you ask me/],
  [classic, 'which advice should i believe, it changes every time?', /^The newest one counts/],
  [classic, 'what is the difference between the adviser and the co-pilot?', /^The Adviser only recommends, and you press\. The Co-Pilot plays the moves itself/],
  [classic, 'the letters are too small for me, can i make them bigger?', /^The text size is in the menu, under Settings: from 80% to 150%\.$/],
  [classic, 'can i turn the sound off?', /^Sound and its volume are in the menu, under Settings\.$/],
  [classic, 'why are trips so expensive? half my money goes on tickets', /^Distance, weather and season make the fare: today a trip costs from /],
  [classic, 'would holding regions be smarter than challenges?', /^Not in this match: holding a region pays nothing, and only /],
  [classic, 'if i win all four sites in victoria, does it belong to me?', /^Not by winning its sites: the larger stake holds a region/],
  [contested, 'if i win all four sites in victoria, does it belong to me?', /^Not by itself: a lead of 2 in influence holds a region, and every win adds 1\.$/],
  [contested, 'would holding regions be smarter than challenges?', /^(Both|Right now it is)/],
  [scientist, 'when do i get my sure win back?', /^Calculate Odds comes back every morning: one use a day, and today's is (still ready|used up)\.$/]
];

test('what was asked is answered first, whatever side the question comes from', () => {
  for (const [scene, question, title] of SIDES) {
    const { r, said } = ask(scene, question); assert.match(said.title, title, `"${question}" (${topicOf(r)})`);
    const general = plain(scene, r); if (general.title !== said.title) assert.ok(texts(said).some(line => line === general.title) || general.blocks.some(block => said.blocks.some(one => JSON.stringify(one) === JSON.stringify(block))), `"${question}": what the topic says in general is gone`);
  }
});

/** What counts, the way to a place, buying and selling, the characters, the other side and the screen (ask-replies.ts). */
const REPLIES = [
  [classic, 'does anything count at the end besides cash?', /^Only cash minus loans: goods, points and regions do not count\.$/],
  [classic, 'how many regions do i need to win?', /^None: this match counts money\.$/],
  [classic, 'do i have to be back where i started at the end?', /^Where you stand at the end does not matter/],
  [classic, 'is day 29 a day i can still play or is it over when it starts?', /^Day 29 is played to the end/],
  [classic, 'rate my game so far', /: \d+% to win\.$/],
  [classic, 'how much have i made this week?', /^[+−⁠$\d,]+ since the morning of day 3\.$/],
  [classic, 'how do i get to the pink lake?', /^Press Western Australia on the map, then “Travel here” in its tab: \$\d+, 1 action\.$/],
  [classic, 'my daughter wants to feed the kangaroos, where do i press?', /^Press Queensland on the map/],
  [classic, 'do i have enough money for the fare home and a challenge as well?', /^You have: the cheapest trip costs \$\d+, to /],
  [classic, 'do i pay the fare again when i come back?', /^Every trip has its own fare, the way back as well\.$/],
  [classic, 'must i travel every day or can i stay?', /^You can stay in a region as long as you like/],
  [classic, 'do my goods come with me when i travel?', /^Your goods come with you/],
  [classic, 'are the goods i find random or always the same?', /^By chance: every trip finds one of the goods of the region where you arrive\.$/],
  [classic, 'why cant i buy gold here?', /^You can: the market of every region sells Gold, here for \$\d+ and 1 action\.$/],
  [classic, 'can i sell in any region or only where i got it?', /^In every region, at any time of your turn\./],
  [classic, 'where is the cheapest place to buy iron ore?', /(Nowhere cheaper than here: Iron Ore for|: Iron Ore for) \$\d+/],
  [classic, 'which good is the most expensive today?', /, at \$\d+, among the goods you can find\.$/],
  [classic, 'if i dump 8 coal at once, does the price drop after each one?', /^By about 1% for each one: 8 × Coal bring \$[\d,]+ here, the first \$\d+, the last \$\d+\.$/],
  [classic, 'how do i make jewelry from opals?', /^Opal Jewelry takes 2 × Opals and Gold: buy what is missing/],
  [classic, 'what can i make with wheat and dairy?', /^Dairy goes into Gourmet Box; Wheat can only be sold\.$/],
  [classic, 'dairy 40 in vic, 75 in the nt, fare 110, so 4 units and i am in profit?', /^Correct: \+\$30 for 4 after the fare\. Two actions of work bring \$100\.$/],
  [classic, 'my stake disappeared but no prize?', /^(Then the attempt failed|When an attempt fails)/],
  [classic, 'can i stake less than it says?', /^Any stake from \$50 up/],
  [classic, 'is the weather already in that percentage?', /^Everything is in it already/],
  [classic, 'is crocodile spotting easier at night?', /^The time of day changes nothing\./],
  [classic, 'can i pay back just half of the loan?', /^Only a whole loan can be paid back: \$500 for each\./],
  [classic, 'is it a flat 125 each time or does the loan grow?', /^A flat \$125 every night/],
  [classic, 'if i borrow on the very last day that is free money, right?', /You end \$125 lower\.$/],
  [classic, 'after 4 losses in a row, is the next one more likely to hit?', /^Every roll is fresh/],
  [classic, 'if i load the save and try again, is it the same roll?', /^The same roll/],
  [classic, 'what is the chance of hitting both if it is 60 and 60?', /^Both work 36% of the time\.$/],
  [classic, 'is there another one that is less risky?', /is the safest attempt: \d+%\.$/],
  [classic, 'how can i know which challenge is an easy one?', /^Its percentage tells you/],
  [classic, 'rank the sites here from safest to riskiest', /^(Safest: |They are equally safe now)/],
  [classic, 'can i feed the kangaroos twice?', /^As often as you like until you win it/],
  [classic, 'can the crocodile actually eat you?', /^Nobody gets hurt here/],
  [classic, 'what do the seasons change?', /^The sites you have won open again, and odds, prices and fares change\.$/],
  [contested, 'what do the seasons change?', /^Closed sites open again, and odds, prices and fares change; half of all influence fades\.$/],
  [classic, 'in which season is surfing the easiest?', /: easiest in summer, \+10 points/],
  [classic, 'does the weather matter or is it just decoration?', /^It matters: between sunshine and storm the odds at a site differ by up to 25 points/],
  [classic, 'has every region its own weather?', /^One weather for all/],
  [classic, 'why did the sure win not work?', /^You play the Tourist: the sure win belongs to the Scientist\.$/],
  [scientist, 'why did the sure win not work on uluru?', /^It works once a day, only at sites of difficulty 2 or less\./],
  [scientist, 'is the sure win free or does it take an action?', /^The attempt takes an action like every other\./],
  [classic, 'can i switch characters now?', /^Not during a match/],
  [classic, 'tourist or explorer, which is better?', /^Of the two the (Tourist|Explorer): /],
  [classic, 'how do i stop the scientist from taking all the good spots?', /^You need not: what Scientist wins stays open for you\.$/],
  [contested, 'how do i stop the explorer from taking all the good spots?', /^Win the best ones first/],
  [classic, 'the rival, can he also go bankrupt?', /^It can: 3 nights in a row below \$50 end the match for Scientist, too\./],
  [classic, 'does the rival know what is in my bag and can i look into his?', /^Both bags are open/],
  [classic, 'can i swap goods with him?', /^You cannot trade with each other\./],
  [classic, 'who goes first tomorrow, me or him?', /^You do: you begin every day/],
  [classic, 'does the other player wait for me or must i be quick?', /^Scientist waits for you/],
  [classic, 'does the day end by itself when all actions are gone?', /^Not by itself/],
  [contested, 'does the adviser look at the other player at all?', /^I do: I play Explorer's next moves as well/],
  [classic, 'how often has the adviser been right so far?', /^The odds I named held: they promised [\d.]+ wins in your \d+ attempts, and you have \d+\.$/],
  [classic, 'how many days does the plan tab look ahead?', /^Its steps reach about three days ahead/],
  [classic, 'what exactly does hard change, his odds, his money or his brain?', /^Only how well it chooses/],
  [classic, 'am i playing against a real person?', /^The computer plays Scientist/],
  [classic, 'do i roll a dice somewhere?', /^The game rolls for you/],
  [classic, 'the map wont move when i swipe', /^The map always shows the whole country/],
  [classic, 'get rid of this box on the map', /^Its button closes it, or Escape/],
  [classic, 'how much do you get for working?', /^\$50 for one action, with nothing at risk\.$/],
  [classic, 'if i leave out western australia completely, what am i missing?', /^(A real cost|You miss little): without Western Australia /],
  [classic, 'can i just press end day until it is over?', /if you only end the days from now on|only end/i]
];

test('the direct replies to what counts, ways, goods, characters, the other side and the screen', () => {
  for (const [scene, question, title] of REPLIES) { const { r, said } = ask(scene, question); assert.match(said.title, title, `"${question}" (${topicOf(r)})`); assert.ok(said.blocks.length > 0, `"${question}" has nothing below its title`); }
});

test('words that only look like such a question leave the topic its own answer', () => {
  const same = [
    [classic, 'why can i not do the opera house again?'], [classic, 'does rain matter?'], [classic, 'where do i find aboriginal art?'], [classic, 'should i sell everything here or in another region?'], [classic, 'where can i sell my opals best?'], [classic, 'how do i win the most money?'],
    [classic, 'what are my odds at the opera house tonight?'], [classic, 'should i take a loan to catch up?'], [contested, 'is it worth staking on new south wales with 4 days to go?'], [classic, 'how does the scientist earn so much?']
  ];
  for (const [scene, question] of same) { const { r, said } = ask(scene, question); assert.equal(said.title, plain(scene, r).title, `"${question}" (${topicOf(r)})`); }
});

test('the usual question of a topic, and one beside a known side, keep the answer of the topic', () => {
  const same = [
    [classic, 'What uses up an action?'], [classic, 'How many actions do I have left?'], [classic, 'Was I unlucky?'], [classic, 'What do my odds depend on?'], [classic, 'How does my ability work?'], [classic, 'Is the rival cheating?'], [classic, 'How many days are left?'], [classic, 'What does today\'s weather change?'],
    [classic, 'do i have to visit all eight regions to win?'], [classic, 'how long does the match still take?'], [classic, 'should i go to perth?'], [classic, 'how do i get to $20,000 the fastest?'], [contested, 'How do I take Victoria?'], [contested, 'Is my region safe?']
  ];
  for (const [scene, question] of same) { const { r, said } = ask(scene, question); assert.equal(said.title, plain(scene, r).title, `"${question}" (${topicOf(r)})`); }
});

test('odds are told as they are: the chance to fail, alone and in a row', () => {
  for (const [percent, words, one, two] of [[90, 'twice', '1 time in 10', '1 time in 100'], [60, 'twice', '40 times in 100', '1 time in 6'], [85, 'three times', '1 time in 7', '1 time in 296']]) {
    const { said } = ask(classic, `it said ${percent}% and i lost ${words} in a row, is that normal?`); assert.ok(said.title.includes(`fails ${one}, and ${words} in a row ${two}`), said.title);
    const fails = 1 - percent / 100, said1 = Number(two.match(/in (\d+)/)[1]); assert.equal(Math.round(1 / fails ** (words === 'twice' ? 2 : 3)), said1);
  }
});

test('thanks that ask nothing are answered as thanks; thanks in front of a question are not', () => {
  for (const text of ['thx that actually worked', 'thank you so much, that was very helpful', 'cheers mate, spot on']) { const { r, said } = ask(classic, text); assert.equal(topicOf(r), 'chat/hello', text); assert.equal(said.title, 'You are welcome.', text); }
  assert.notEqual(topicOf(ask(classic, 'thanks, and what do i do after that?').r), 'chat/hello');
});

test('a comparison in which something cannot be done says so, and does not lose the rest', () => {
  const { s } = classic; assert.equal(s.sides[0].loans.length, 0);
  const { r, said } = ask(classic, 'should i clear the loan first or fly to victoria?'); assert.equal(topicOf(r), 'compare/moves'); assert.match(said.title, /^Only one of them is possible now: Travel to Victoria\.$/); assert.ok(texts(said).some(line => /you owe nothing/i.test(line)), said.title);
});

test('goods with names in the plural are spoken of in the plural', () => {
  assert.equal(g.askVerb('Opals', 'sells'), 'Opals sell'); assert.equal(g.askVerb('Lagoon Pearls', 'costs'), 'Lagoon Pearls cost'); assert.equal(g.askVerb('Natural Gas', 'sells'), 'Natural Gas sells'); assert.equal(g.askVerb('Coal', 'sells'), 'Coal sells');
});
