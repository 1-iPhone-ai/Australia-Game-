// The point of a question (ask-point.ts): what somebody assumes, fears or wants on top is taken up in the title, with numbers that hold in the match.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const g = await game(), T = g.kernelTables(false), { ask, texts } = asking(g), at = code => T.regions.indexOf(code), cash = g.atlasCash, tidy = text => text.replace(/\u2060/g, '');
const classic = position(g, { kind: 'apart', day: 9, who: 0, foe: 3, n: 421, level: 'medium' }), contested = position(g, { kind: 'meeting', day: 12, who: 1, foe: 2, n: 422, level: 'hard' }), scientist = position(g, { kind: 'apart', day: 5, who: 3, foe: 1, n: 423 });
const points = position(g, { kind: 'apart', day: 11, who: 2, foe: 3, n: 424, goal: 'challenges', level: 'hard' }), lands = position(g, { kind: 'apart', day: 10, who: 0, foe: 1, n: 425, goal: 'regions', level: 'medium' });
const topicOf = r => `${r.kind}/${r.about}`, title = (scene, question) => tidy(ask(scene, question).said.title);

const POINTS = [
  // ---- The other side
  [contested, 'Should I still go to New South Wales even though he\'s there too?', /^Explorer is not there now: it is in Queensland\.$/], [contested, 'is he heading to Tasmania or to Perth next', /^(None of them next: |Tasmania: |Western Australia: )/], [contested, 'he keeps saying south australia and victoria. which is it going to be?', /^(None of them next: |South Australia: |Victoria: )/],
  [contested, 'how can i stop the rival from getting richer every night', /^Take its regions: they bring Explorer \$[\d,]+ a night\. Its business pays only \$\d+, and nobody can take that\.$/],
  // ---- Hope and safety
  [classic, 'is there any way I can still win this or is it over', /^It is far from lost: you win \d+% of the time from here\.$/], [contested, 'am I basically dead already?', /^It is (not|nearly) lost( yet)?: /], [classic, 'I\'m ahead, can I just lean back now?', /^Not yet: if you only end the days from now on, you win \d+% of the time\.$/],
  [contested, 'how much influence do I need there to be safe', /^\d more influence in Queensland: then nothing Explorer can do in one turn ends your hold\.$/], [lands, 'what do I have to put on Queensland so he can\'t take it back', /^No sum you have makes it safe: \$[\d,]+ (takes|would take) it, but Businessman has \$[\d,]+ and can beat any stake of yours there\.$/],
  // ---- Several at once, and one before the other
  [lands, 'could I take Victoria and Tasmania both today?', /^Not both with \$[\d,]+: they cost \$[\d,]+ with the trips\./], [contested, 'i want to hold NSW, VIC and SA. doable?', /^(You could: all 3 cost|Not all 3 with) /], [contested, 'Winery or Eco Lodge first?', /^(Winery|Eco Lodge) first: \+\$[\d,]+ until the end, against \+\$[\d,]+ for (Winery|Eco Lodge)\.$/],
  [contested, 'build the Surf School further or buy the Laneway Cafe', /^One more step of Surf School first: \+\$[\d,]+ until the end, against \+\$[\d,]+ for Laneway Cafe\.$|^Laneway Cafe first: /], [classic, 'Perth, Darwin or Adelaide next?', /^Stay for now: |^Travel to |^Nearly the same/],
  // ---- What counts, and what money is for
  [lands, 'it counts regions, so what\'s the point of winning money', /^Because money takes regions: the \$[\d,]+ from there /], [classic, 'i have loads of money and nothing to spend it on', /^Your actions are what is short, not your money: a site takes \$500 at most now\.$/], [points, 'fast money please', / brings most money here: \+\$\d+ on average\.$/],
  [contested, '$600 for one more move?? seriously?', /^It (can pay|hardly matters now): |^Not for you now: /], [contested, 'is the price of the Eco Lodge lost money', /^The \$[\d,]+ are spent: this match counts money\. Eco Lodge has to earn them back, which takes \d+ nights; \d+ are left\.$/],
  // ---- Nights, seasons and the win chance
  [contested, 'whats backing good for', /^It adds 2 to your influence there: a region in which you lead by 2 is yours, and pays you every night\.$/], [contested, 'what will I earn per night once the season is over', /^From day 15 on /], [contested, 'i keep losing money overnight, why', /^The nights cost you nothing: the last one brought you \$[\d,]+\.$/],
  [contested, 'my chance dropped like a stone, what did I do wrong', /^(Since last evening it rose: from \d+% to \d+%\.|It fell )/],
  // ---- Goods, trips, the Co-Pilot
  [classic, 'i have 2 iron ore and a coal, what can I craft', /^(Not quite: for .+ (is|are) missing\.|Enough for )/], [classic, 'is it worth flying to the ACT just to sell my gold', /^(Not only for that: |Worth it: |No need to go anywhere: )/], [classic, 'the wool price is terrible, wait?', /^(Sell when you can use the money today|There is nothing to wait for|Sell now): Wool brings \$\d+ here/],
  [classic, 'is it safe to let the copilot play', /^(Hardly|It can be unlucky like you): it plays what I would do, and that way you win \d+% of the time from here\.$/], [scientist, 'why did I lose if I have a guaranteed win every day', / was an ordinary attempt, at \d+%\.$/], [classic, 'is Cradle Mountain worth going for', /^(Not for this site alone: it brings \+\$\d+ on average, and the trip to Tasmania costs|Worth it) /],
  // ---- The last round's weak answers: a sure win once a day, a lead and a risk, steps and actions, a choice between unlike things
  [scientist, 'wait 3 of these are 100%, so i just grab them all today?', /^Only the first of them is certain: after it the others are back at \d+%( to \d+%)?\.$/], [classic, 'i am ahead, should i still risk the sharks or wait for better weather?', /^(Still|Not) worth the risk: you win \d+% of the time now, \d+% if the dive with great white sharks works, \d+% if not\.$/],
  [contested, 'plan says 3 sites, then darwin, then uluru all today but i only have 3 moves??', /^It (fits: |takes \d+ actions?, )/], [contested, 'what if i borrow 500 and get the research lab right now, smart or dumb', /^(Not with loans|The interest eats it up|It can pay off once|You need no loan)/], [contested, 'one action left. Buy the business here or off to Adelaide?', /(Surf School|South Australia)/],
  [classic, 'craft whatever i can and sell the rest', /^(Ready to make: |Nothing can be made from your .+ alone\. Sold here: \+\$[\d,]+\.$)/], [contested, 'I have 3 regions and he only has 1, so I\'m winning, right?', /^Regions do not decide this match, money does: /], [classic, 'if i lose this can i even afford to leave', /^(You could|Not at once): a lost stake of \$[\d,]+ leaves you \$[\d,]+, and leaving South Australia costs \$[\d,]+\.$/],
  [classic, '58% yesterday and now 41, what did i do wrong', /^(Since last evening it |It (rose|fell) )/],
  // ---- How people write
  [classic, 'it won\'t let me do anything any more', /^It is your turn, and I see nothing that blocks you\.$/], [classic, 'never played this before, what do I press first', /^Press this one: /], [classic, 'does a loan make sense when I\'m behind', /^I would (not)?/]
];
test('what a question carries along is taken up in the title', () => {
  for (const [scene, question, wanted] of POINTS) { const { r, said } = ask(scene, question); assert.match(tidy(said.title), wanted, `"${question}" (${topicOf(r)})`); assert.ok(said.title.length <= 140, `"${question}": ${said.title.length} characters`); }
});

test('a question that only sounds alike keeps its own answer', () => {
  const others = [
    [classic, 'net worth?', /^Everything you own, minus what you owe\.$/], [classic, 'will wool go up tomorrow?', /^Probably /], [classic, 'you sure about that?', /^(?!.*ordinary attempt)/], [contested, 'does influence halve before or after the nightly payout when the season changes', /^After: in that night the regions are paid first/],
    [contested, 'how many times must i back Tasmania until it is mine', /^Tasmania takes \d+ more influence: /], [classic, 'when do i stop buying stuff and just sit on the cash', /^Not altogether before the end/], [classic, 'what is this co-pilot and will it waste my money?', /^(Only what you allow|The Co-Pilot plays days for you)/], [contested, 'what if i take 3 loans and buy businesses', /^(?!Your actions are what is short)/],
    [contested, 'should i take nsw or victoria?', /^(?!You could: |Not both with )/], [classic, 'it says 3 actions a day but i only got 2 today', /^(?!It (fits|takes))/], [lands, 'i have 3 regions and he has 1, am i winning?', /^(?!Regions do not decide)/]
  ];
  for (const [scene, question, wanted] of others) { const { r, said } = ask(scene, question); assert.match(tidy(said.title), wanted, `"${question}" (${topicOf(r)})`); }
});

test('a sum that makes a region safe does so, and one dollar less does not', () => {
  let safe = 0;
  for (let n = 460; n < 484; n++) {
    const scene = position(g, { kind: 'apart', day: 6 + (n % 5) * 5, who: n % 4, foe: (n + 1) % 4, n, goal: 'regions', level: 'medium' }), { s } = scene; if (s.over || scene.wait !== '') continue;
    for (let region = 0; region < T.regions.length; region++) {
      const said = title(scene, `how much must i put on ${g.atlasRegionName(s, region)} so that it is safe`), sum = said.match(/^\$([\d,]+) more: /); if (!sum) continue;
      const add = Number(sum[1].replace(/,/g, '')), put = more => { const x = g.kernelCopy(s); x.stakes[region] += more; return x; }, needs = x => g.kernelStakeToTake(x, 1, region); safe++;
      assert.ok(add <= s.sides[0].cash, 'a sum somebody has'); assert.equal(g.kernelHolder(put(add), region), 0, 'it takes the region or keeps it'); assert.ok(needs(put(add)) > Math.floor(s.sides[1].cash), 'the other side cannot pay for it any more');
      if (g.kernelHolder(put(add - 1), region) === 0 && add > g.atlasTake(s, region)) assert.ok(needs(put(add - 1)) <= Math.floor(s.sides[1].cash), 'with a dollar less it still could');
    }
  }
  assert.ok(safe >= 5, `only ${safe} such regions`);
});

test('the cost of several regions is what they cost when one after the other is taken', () => {
  let paid = 0;
  for (let n = 490; n < 520 && paid < 6; n++) {
    const scene = position(g, { kind: 'apart', day: 8 + (n % 4) * 5, who: n % 4, foe: (n + 2) % 4, n, goal: 'regions', level: 'easy' }), { s } = scene; if (s.over || scene.wait !== '') continue;
    const free = g.askMapped(s).filter(i => g.kernelHolder(s, i) !== 0 && i !== s.sides[0].region).slice(0, 2); if (free.length < 2) continue;
    const { said } = ask(scene, `can i grab both ${g.atlasRegionName(s, free[0])} and ${g.atlasRegionName(s, free[1])}`), sum = tidy(said.title).match(/^You could: both cost \$([\d,]+) with the trips/); if (!sum) continue;
    // Played out in the order of the rows, each stake as told: the cash goes down by exactly that sum.
    const order = said.blocks.find(block => block.kind === 'facts').rows.map(row => free.find(i => g.atlasRegionName(s, i) === row.label)), x = g.kernelCopy(s), dice = Object.assign(() => 0.5, { at: () => 0.5 }); let spent = 0; paid++;
    for (const region of order) { x.sides[0].used = 0; const take = g.atlasTake(x, region), before = x.sides[0].cash, trip = g.kernelPlay(x, 0, { t: 'travel', to: region }, dice); assert.ok(trip.ok, trip.why); const stake = g.kernelPlay(x, 0, { t: 'stake', region, amount: take }, dice); assert.ok(stake.ok, stake.why); assert.equal(g.kernelHolder(x, region), 0); spent += before - x.sides[0].cash; }
    assert.ok(Math.abs(spent - Number(sum[1].replace(/,/g, ''))) <= 2, `${spent} against ${sum[1]}`);
  }
  assert.ok(paid >= 3, `only ${paid} pairs`);
});

test('what a region pays after the season and whether it stays yours is what the match does then', () => {
  let seen = 0;
  for (let n = 530; n < 560; n++) {
    const day = [5, 6, 7, 12, 13, 14, 19, 20, 21][n % 9], scene = position(g, { kind: 'meeting', day, who: n % 4, foe: (n + 1) % 4, n, level: 'easy' }), { s } = scene; if (s.over || scene.wait !== '') continue;
    for (const region of g.askMapped(s).filter(i => g.kernelHolder(s, i) === 0)) {
      const said = title(scene, `what will ${g.atlasRegionName(s, region)} pay me a night when the season is over`), pays = said.match(/^From day (\d+) on .+ pays you \$([\d,]+) a night: /), none = /^From day \d+ on nothing/.test(said); assert.ok(pays || none, said); seen++;
      const x = g.kernelCopy(s), dice = Object.assign(() => 0.5, { at: () => 0.5 }), first = 7 * (s.chapter + 1) + 1; while (x.day < first && !x.over) g.kernelNight(x, dice);
      assert.equal(g.kernelHolder(x, region) === 0, !none, said); if (!pays) continue;
      assert.equal(Number(pays[1]), first); if (x.star !== region) assert.equal(Number(pays[2].replace(/,/g, '')), Math.round(g.kernelIncome(x, region)));
    }
  }
  assert.ok(seen >= 20, `only ${seen} regions`);
});

test('the chronicle keeps this morning as it was, and the chance is told step by step', () => {
  for (const scene of [classic, contested, lands, points]) {
    const { s, past } = scene; assert.ok(past.dawn); assert.equal(past.dawn.day, s.day); assert.deepEqual(past.dawn.sides.map(side => side.used), [0, 0], 'nobody has moved yet');
    const standing = seat => g.kernelGoalValue(past.dawn, seat, s.rules.goal), values = past.values[past.values.length - 1]; assert.deepEqual([standing(0), standing(1)], [...values]);
  }
  const { s, past, ahead } = contested, pct = n => g.atlasChance(n), rows = ask(contested, 'why did my win chance change since yesterday').said.blocks.flatMap(block => (block.kind === 'facts' ? block.rows : [])), row = label => tidy(rows.find(x => x.label === label)?.text ?? '');
  if (rows.some(x => x.label === 'This morning')) { assert.equal(row('Last evening'), pct(contested.foresee(past.evening).chance)); assert.ok(row('This morning').startsWith(pct(contested.foresee(past.dawn).chance))); assert.ok(row('Now').startsWith(pct(ahead.chance))); }
  assert.equal(position(g, { kind: 'apart', day: 1, n: 3 }).past.dawn, null, 'the first day has no night before it');
});

test('"worth it?" counts the trip to a site elsewhere', () => {
  for (const scene of [classic, lands, scientist]) {
    const { s, bet } = scene, here = s.sides[0].region;
    for (let site = 0; site < T.sites.length; site++) {
      const place = T.sites[site]; if (s.sides[0].closed[site] || place.region === here || !g.askMapped(s).includes(place.region)) continue;
      const { r, said } = ask(scene, `is ${place.name} worth it`); if (topicOf(r) !== 'site/risk' || r.site !== site || /sure win/.test(said.title)) continue;
      const trip = said.blocks.flatMap(block => (block.kind === 'facts' ? block.rows : [])).find(x => x.label === 'The trip'); assert.ok(trip, place.name); assert.ok(tidy(trip.text).startsWith(`${cash(g.kernelFare(s, 0, place.region))} to `), trip.text);
      if (/^Not for this site alone/.test(said.title)) { const offer = g.atlasOffer(s, site, g.atlasStakes(s, scene.stake).bet); assert.ok(offer.worth <= g.kernelFare(s, 0, place.region)); }
    }
  }
});
