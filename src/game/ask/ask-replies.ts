// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, LOAN_AMOUNT, LOAN_INTEREST_RATE, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasBlock } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { KERNEL_TALENTS, kernelCharacter, type KernelCharacter, kernelCopy, type KernelSeat } from '../../kernel/state';
import { KERNEL_SPACE, kernelChance, kernelFare, kernelHolder, type KernelMove, kernelPurchase, kernelRefusal, kernelSale } from '../../kernel/play';
import { atlasCash, atlasList, atlasMany, atlasOffer, type AtlasOffer, atlasPlus, atlasSales } from '../play/atlas-quotes';
import {
  atlasActions, atlasBagWorth, atlasChance, atlasGoalWords, atlasGoods, atlasNamed, atlasOpen, atlasRecipes, atlasRegionName, atlasSum, atlasTenths,
  atlasWorth,
} from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import {
  askButton, askCountsMoney, askDo, askFacts, askHead, askLower, askMapped, askMoneyFrom, askNextSeason, askOffers, askPoints, askPriceIn, askRow,
  type AskSaid, askSaleIn, askShort, askSite, askText, askTries, type AskTry, askUpper, askVerb,
} from './ask-parts';
import { askSayMove } from './ask-moves';
import { askSayRival } from './ask-match';
import { askSayGoods, askSayRegion, askSaySite } from './ask-map';
import { askOddsList, askTalentsNow, askTalentsOf } from './ask-rules';
import { askClosedBy, askEasy, askFades } from './ask-contest';
import { ASK_KINDS, type AskAngle, askFirstly, askRetitled } from './ask-angles';
// </imports>
// ============================================================================
// ASK: MORE DIRECT REPLIES
// ============================================================================
// The other half of `ask-angles.ts`. That file explains how the side of a question is recognised and has the table of all
// of them. Here: what counts, the way to a place, buying and selling, the characters, the other side, and the screen.
// ============================================================================

/** Only this: what the topic says in general would not help. */
export const askOnly = (said: AskSaid, title: string, ...blocks: AtlasBlock[]): AskSaid => ({ title, blocks, next: said.next });
/** "by" is how many people type "buy". */
export const ASK_BUYS = / (buy|buying|purchase|purchasing) | (to|can i|i can) by /;
const ASK_CANNOT = / (why|can not|cannot|ca not|unable|able|possible|allowed|let) /, ASK_WHETHER = / (should|shall|worth|better|good idea|wise|smart) /;

// ---- What counts, and until when --------------------------------------------------------------------------------------

/** "Does my loan get taken off my score?", "how many regions do I need to win?", "does anything count besides cash?" */
export const askAboutGoal: AskAngle = ({ c, said, has }) => {
  const { s, scene, alone, foe } = c, { goal } = s.rules, last = s.rules.totalDays - 1, counts = `this match counts ${atlasGoalWords(s)}`, held = (seat: KernelSeat): number => s.rules.tables.regions.filter((_, i) => kernelHolder(s, i) === seat).length;
  if (s.over || scene.aim || said.title.startsWith('No need')) return null;
  if (has(/ (loans?|debts?|owe|owed|owing) /)) return askFirstly(said, askCountsMoney(s) ? `What you owe is taken off your score: ${atlasCash(LOAN_AMOUNT)} for every loan.` : `Loans do not touch your score: ${counts}.`);
  if (has(/ points? /) && has(/ (how many|how much|my|i have|do i have) /) && !has(/ (need|needs|per|each|worth|give|gives|win|to win) /)) return askFirstly(said, `You have ${atlasMany(Math.floor(s.sides[0].points), 'point')} from won sites${goal === 'challenges' ? '' : `, but ${counts}`}.`);
  if (has(/ (back to where|where i (am|stand|started|start|end|finish|was|begin|began)|back (home|to the start)|go home|return (home|to where)) /)) return askFirstly(said, `Where you stand at the end does not matter: ${counts}.`);
  if (has(/ (regions?|states?) /) && has(/ (how many|how much|enough|need|needs|necessary) /)) return goal !== 'regions' ? askFirstly(said, `None: ${counts}.`) : alone ? null : askFirstly(said, `One more than ${foe} on the evening of day ${last}. Now it is ${held(0)} to ${held(1)}.`);
  if (has(/ (besides?|except|else|only|just|other than|apart|also|too|as well|anything) /) && has(/ (counts?|counted|counting|matters?|score) /)) return askFirstly(said, {
    money: 'Only cash minus loans: goods, points and regions do not count.', netWorth: `${atlasByInfluence(s) ? 'Cash, goods and businesses' : 'Cash, goods, investments and equipment'} minus loans: points and regions do not count.`,
    challenges: 'Only the points of the sites you win: money, goods and regions do not count.', regions: 'Only the regions held at the end: money, goods and points do not count.'
  }[goal]);
  if (!has(/ (win|wins|won|winning|winner|beat|victory) /)) return null;
  return askFirstly(said, alone ? `You play for yourself: as much ${atlasGoalWords(s)} as you can by the evening of day ${last}.` : {
    money: `Whoever has more cash after day ${last} wins, with loans taken off.`, netWorth: `Whoever is worth more after day ${last} wins: cash and goods, minus loans.`,
    challenges: `Whoever has more points from won sites after day ${last} wins.`, regions: `Whoever holds more regions after day ${last} wins.`
  }[goal]);
};

/** "Are my opals valued at today's price or at what I paid?" */
export const askAboutValued: AskAngle = ({ said, has }) => (has(/ (paid|pay|bought|cost me) /) && has(/ (valued?|values|price|prices|counts?|counted|worth) /) && has(/ (goods|today|todays|market|or) /) ? askFirstly(said, 'Goods count at the market price of the day, not at what you paid for them.') : null);

/** "Is day 29 a day I can still play, or is it over the moment it starts?" */
export const askAboutLastDay: AskAngle = ({ c: { s }, r, has }) => {
  const last = s.rules.totalDays - 1;
  return s.over || !(r.day === last || has(/ (last|final) (day|morning) /)) || !has(/ (still|play|plays|played|playable|over|counts?|counted|included|moment|starts|begins) /) ? null : has(/ (tomorrow|another day|day after|one more day|day 30) /) ? `Day ${last} is the last one: after it the match is decided.` : `Day ${last} is played to the end: the match is decided only when you have ended it.`;
};

/** "Rate my game so far." */
export const askAboutRating: AskAngle = ({ c: { scene, s }, said, has }) => {
  const { chance } = scene.ahead; if (chance === null || s.over || !has(/ (rate|rating|grade|marks?|out of (10|ten)|how good|how well|(am i|i am|are we) (doing|playing)|doing (well|good|ok|okay|fine|alright)) /)) return null;
  return askFirstly(said, `${chance >= 0.8 ? 'Very good' : chance >= 0.6 ? 'Good' : chance >= 0.4 ? 'About even' : chance >= 0.2 ? 'Not good yet, but not lost either' : 'Hard to turn now'}: ${atlasChance(chance)} to win.`);
};

/** "How much have I made this week?" */
export const askAboutPeriod: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  if (!has(/ (this|last|past) (week|\d+ days|few days|three days|two days|five days) | since (day|yesterday|monday) | today /) || !has(/ (made|make|earned|earn|gained|won|got|profit|money|much) /)) return null;
  const from = r.day ?? Math.max(1, s.day + 1 - (has(/ today /) ? 1 : has(/ yesterday /) ? 2 : r.days !== null && r.days < 60 ? r.days : 7)), rows = askMoneyFrom(scene.past, 0, from).filter(([, n]) => Math.round(n) !== 0); if (from >= s.day && !has(/ today /)) return null;
  return askOnly(said, `${atlasPlus(atlasSum(rows.map(([, n]) => n)))} ${from === s.day ? 'today' : from === 1 ? 'since the first morning' : `since the morning of day ${from}`}.`, ...(rows.length > 0 ? [{ kind: 'bars' as const, rows: rows.map(([label, value]) => ({ label, value, text: atlasPlus(value) })) }] : []), askText(`Over the whole match: ${askLower(said.title)}`));
};

// ---- Going somewhere --------------------------------------------------------------------------------------------------

/** "How do I get to Perth?", "my daughter wants to feed the kangaroos, where do I press?" */
export const askAboutWay: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, bet } = c, t = s.rules.tables, here = s.sides[0].region, { site } = r, to = site !== null ? t.sites[site].region : r.region;
  if (to === null || s.over || scene.aim?.tour || !has(/ how (.* )?(get|go|reach|travel|fly|come|start|do it) | where (.* )?(press|click|tap|go|is|are|find) /) || has(/ (should|worth|good idea|why|how (much|many|long|often)) /)) return null;
  const name = atlasRegionName(s, to), fare = kernelFare(s, 0, to), place = site === null ? '' : t.sites[site].name, open = site !== null && !s.sides[0].closed[site];
  if (to === here) return open ? askFirstly(said, `You are in ${name} already: press “Try it” beside ${place} in the tab ${t.regions[to]}.`) : null;
  const offer = open ? atlasOffer(s, site!, bet) : null, there = site === null ? [] : [askText(offer ? `${askUpper(atlasSiteAs(place))} is there: “Try it” stands beside it, at ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)} now.` : `${askUpper(atlasSiteAs(place))} is there, but it is closed for you now.`)];
  return askFirstly(said, `Press ${name} on the map, then “Travel here” in its tab: ${fare > 0 ? atlasCash(fare) : 'free'}, ${atlasActions(s, { t: 'travel', to })}.`, ...there);
};

/** "Have I enough money for the fare and a challenge as well?" without a place */
export const askAboutPurse: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  const here = s.sides[0].region, cash = Math.floor(s.sides[0].cash); if (r.region !== null || r.site !== null || s.over || scene.aim?.tour || !has(/ (enough|afford|affordable) /) || !has(/ (money|cash|fares?|trip|tickets?|flights?|pay) /)) return null;
  const [low] = askMapped(s).filter(i => i !== here).map(i => ({ i, fare: kernelFare(s, 0, i) })).sort((a, b) => a.fare - b.fare); if (!low) return null;
  const left = Math.floor(cash - low.fare), price = `the cheapest trip costs ${atlasCash(low.fare)}, to ${atlasRegionName(s, low.i)},`;
  return askFirstly(said, left >= MINIMUM_WAGER ? `You have: ${price} and ${atlasCash(left)} is left for stakes.` : left >= 0 ? `Only for the trip: ${price} and ${atlasCash(left)} is too little for a stake.` : `Not now: ${price} and you have ${atlasCash(cash)}.`, askText(`How to tell: the fare stands in the tab of every region before you press anything. Take it off your cash; a stake needs ${atlasCash(MINIMUM_WAGER)} at least.`));
};

/** "Is it worth going there at all?" is about the trip, not about holding the region. */
export const askAboutGoing: AskAngle = ({ c, r, has }) => (r.region === null || c.s.over || has(/ (hold\w*|own|owning|back|backing|influence|keep|keeping|business\w*|stak\w+|invest\w*|put|putting|tak\w+|money) /) || !has(/ (going|visiting|flying|travell?ing|a (trip|visit)|to (visit|fly|travel)|to go (there|to|down|up|over|out)) /) || !has(/ (worth|good|point|sense|reason|bother|why) /) ? null : askSayRegion(c, { ...r, kind: 'region', about: 'go' }));

/** "Do I pay the fare again on the way back?", "must I travel every day?", "do my goods come with me?"; two regions are a way from one to the other */
export const askAboutTravel: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c; if (s.over || scene.aim?.tour) return null;
  if (has(/ (find|finds|finding|found|get|gets|got) /) && (r.goods.length > 0 || has(/ (goods|stuff|things|items) /)) && has(/ (random|chance|luck|lucky|always|same|how come|why|never|only|depends?) /)) return askAboutFinds({ c, r, said, has });
  if (has(/ (goods|bag|things|stuff|items|luggage|cargo|belongings) /) && has(/ (with me|come|comes|coming|take|takes|keep|keeps|lose|loses|lost|stay|stays|happens?|bring|along|behind) /)) return 'Your goods come with you: the whole bag travels along, and that costs nothing.';
  if (has(/ (back|return|returning|both ways|each way|round trip|way home) /) && has(/ (fares?|pay|pays|paid|price|costs?|tickets?|free|money|charged?) /)) return 'Every trip has its own fare, the way back as well.';
  return r.regions.length === 0 && (has(/ (stay|staying|remain|same place) /) || (has(/ (necessary|compulsory|required|obliged|forced|have to|must|need to) /) && has(/ (travel|travelling|move|leave|go|trip) /))) ? 'You can stay in a region as long as you like: no trip is ever required.' : null;
};

/** "Are the goods I find random or always the same?", "they always find gold, and I get wheat" */
export const askAboutFinds: AskAngle = ({ c, r, said, has }) => {
  if (!has(/ (random|chance|luck|lucky|always|same|how come|why|never|depends?) /) || (r.good !== null && has(/ (where|which region) /))) return null;
  const list = askSayGoods(c, { ...r, kind: 'goods', about: 'find', good: null, goods: [], region: null });
  return { ...said, title: 'By chance: every trip finds one of the goods of the region where you arrive.', blocks: [askText('Both sides draw in the same way. Where you go decides what you can find:'), ...list.blocks], offers: list.offers };
};

// ---- Buying, selling and making ---------------------------------------------------------------------------------------

/** "Can I sell in any region, or only where I got it?", "why can't I buy gold here?", "which good is the most expensive today?" */
export const askAboutMarket: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, t = s.rules.tables, here = s.sides[0].region, { good } = r; if (s.over) return null;
  if (good !== null && has(ASK_BUYS) && has(ASK_CANNOT) && !has(ASK_WHETHER)) {
    const name = t.goods[good], move: KernelMove = { t: 'buy', good, units: 1 }, why = scene.wait !== '' ? null : kernelRefusal(s, 0, move), price = t.crafted[good] ? null : kernelPurchase(s, 0, good, 1)[0] ?? null;
    if (price === null) return askFirstly(said, `${name} cannot be bought: you have to make it in the Workshop.`);
    const button = scene.wait === '' && why === null ? [askButton(c, move)] : [], text = `the market of every region sells ${name}, here for ${atlasCash(price)} and ${atlasActions(s, move)}`;
    return { ...askFirstly(said, why === null ? `You can: ${text}.` : `You can, but not now: ${askLower(atlasNamed(s, why)).replace(/\.$/, '')}.`, ...(why === null ? [askText('It is under “More you can do here” in the Workshop, or press this:'), askDo(button)] : [askText(`${askUpper(text)}.`)])), offers: [...button, ...(said.offers ?? [])] };
  }
  if (good === null && has(/ (which|what) /) && has(/ (most expensive|expensive|dearest|priciest|highest|most valuable|valuable|worth (the )?most|costs? (the )?most|best price|top price) /)) {
    const found = Array.from({ length: t.priced }, (_, g) => g).sort((a, b) => s.prices[b] - s.prices[a]), made = t.goods.map((_, g) => g).filter(g => t.recipes.some(x => x.output === g)).sort((a, b) => t.basePrice[b] - t.basePrice[a])[0], tell = (g: number): string => `${atlasCash(s.prices[g])} on the market, usually ${atlasCash(t.basePrice[g])}; ${atlasCash(askPriceIn(s, here, g))} if you sell one here`;
    return askOnly(said, `${t.goods[found[0]]}, at ${atlasCash(s.prices[found[0]])}, among the goods you can find.`, askFacts([...found.slice(0, 5).map(g => askRow(t.goods[g], tell(g))), made === undefined ? null : askRow(`Of all you can make: ${t.goods[made]}`, `${atlasCash(askPriceIn(s, here, made))} here, but its parts cost money and actions`)]), askText(`You have: ${askLower(said.title)}`));
  }
  return has(/ (sell|selling|sold|sale) /) && has(/ (any|every|everywhere|anywhere|only) /) && has(/ (regions?|states?|where|everywhere|anywhere|places?) /) && !has(/ (best|most|should|better) /) ? 'In every region, at any time of your turn. Some pay 10% to 20% more for certain goods.' : null;
};

/** "Where is the cheapest place to buy iron ore?" */
export const askAboutBuying: AskAngle = ({ c, r, has }) => (r.good === null || c.s.over || !has(ASK_BUYS) || !has(/ (where|cheap|cheaper|cheapest|best|lowest) /) || has(ASK_WHETHER) ? null : askSayGoods(c, { ...r, kind: 'goods', about: 'find' }));

/** "If I dump 8 coal at once, does the price drop after each one?" */
export const askAboutBulk: AskAngle = ({ c: { s }, r, said, has }) => {
  const { good } = r; if (good === null || s.over || !has(/ (dump\w*|sell\w*|sold|unload\w*) /) || !has(/ (drop\w*|fall|falls|falling|lower\w*|less|down|each|every|after|same|at once|together|bulk) /)) return null;
  const units = Math.max(2, Math.min(KERNEL_SPACE, Math.floor(r.count ?? 5))), x = kernelCopy(s); x.sides[0].goods[good] = units;
  const prices = kernelSale(x, 0, good, units), name = s.rules.tables.goods[good], [first] = prices, last = prices[prices.length - 1];
  return askFirstly(said, `By about 1% for each one: ${units} × ${name} bring ${atlasCash(atlasSum(prices))} here, the first ${atlasCash(first)}, the last ${atlasCash(last)}.`);
};

/** "How do I make jewellery from opals?", "what can I make with wheat and dairy?", "is it worth the bother?" where money does not count */
export const askAboutMaking: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, t = s.rules.tables; if (s.over) return null;
  const recipe = t.recipes.find(x => r.goods.includes(x.output));
  if (recipe && has(/ (how|steps?|recipe|needs?|takes?|parts?|ingredients?|made of|made from) /) && !has(ASK_WHETHER)) return askFirstly(said, `${askVerb(t.goods[recipe.output], 'takes')} ${atlasGoods(s, recipe.inputs)}: buy what is missing, then make it, both in the Workshop.`, askText('The Workshop is in the tab of the region where you stand, under “More you can do here”.'));
  const parts = recipe ? [] : [...new Set(r.goods)];
  if (r.about === 'with' && parts.length > 1) {
    const uses = parts.map(g => ({ name: t.goods[g], into: t.recipes.filter(x => x.inputs.some(([input]) => input === g)).map(x => t.goods[x.output]) })), both = uses[0].into.filter(name => uses.every(x => x.into.includes(name))), some = uses.filter(x => x.into.length > 0), none = uses.filter(x => x.into.length === 0), wanted = new Set(uses.flatMap(x => x.into)), rows = atlasRecipes(s, scene.wait).filter(x => wanted.has(x.row.label)).slice(0, 4).map(x => x.row);
    if (some.length === 0) return askFirstly(said, `Nothing: ${atlasList(uses.map(x => x.name))} can only be sold.`);
    return { ...askOnly(said, both.length > 0 ? `Both go into ${atlasList(both)}.` : `${some.map((x, i) => `${i === 0 ? askVerb(x.name, 'goes').replace(/ goe$/, ' go') : x.name} into ${atlasList(x.into.slice(0, 2))}`).join(', ')}${none.length > 0 ? `; ${atlasList(none.map(x => x.name))} can only be sold` : ''}.`, askFacts(uses.map(x => askRow(x.name, x.into.length > 0 ? `part of ${atlasList(x.into.slice(0, 5))}` : 'no recipe needs it'))), ...(rows.length > 0 ? [askHead('What they become'), askFacts(rows)] : [])), offers: askOffers(rows) };
  }
  return r.about === 'craft' && r.goods.length === 0 && !askCountsMoney(s) && !scene.aim && has(/ (worth|bother|better|profit\w*|sense|point|waste) /) ? askFirstly(said, `Only for the money: this match counts ${atlasGoalWords(s)}, and making things adds nothing to that.`) : null;
};

// ---- Stakes, odds and loans -------------------------------------------------------------------------------------------

/** "My stake disappeared, but no prize?", "is it gone for good?" */
export const askAboutLost: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  if (!has(/ (disappear\w*|vanish\w*|gone|missing|no prize|nothing back|took my|where) /) || !has(/ (stake|money|prize|bet|cash) /)) return null;
  if (r.about === 'lose') return has(/ (for good|for ever|gone|back) /) ? askFirstly(said, 'A lost stake is gone for good. The site stays open, so you can try again with a new one.') : null;
  const lost = [...askTries(scene.past, 0)].reverse().find(x => !x.won);
  return askFirstly(said, lost ? 'Then the attempt failed: a loss takes the stake, and only a win pays a prize.' : 'When an attempt fails, the stake is gone, and only a win pays a prize.', ...(lost ? [askFacts([askRow(`Your last loss, on day ${lost.day}`, `${s.rules.tables.sites[lost.site].name}: ${atlasCash(lost.stake)} at ${atlasPercent(lost.chance)}`)])] : []));
};

/** "Can I stake less than it says?" */
export const askAboutLeast: AskAngle = ({ c: { old }, said, has }) => (has(/ (less|smaller|smallest|lower|under|below|minimum|least|little|tiny) /) ? askFirstly(said, `Any stake from ${atlasCash(MINIMUM_WAGER)} up${old ? '' : ': the buttons above the sites are quick choices, and you can tell me any other sum'}.`) : null);

/** "Is the weather already in that percentage?", "easier at night?", "why is Bondi only 40% when the Gold Coast is higher?" */
export const askAboutPercent: AskAngle = ({ c: { s }, r, said, has }) => {
  if (s.over) return null;
  const t = s.rules.tables, [a, b] = [...new Set(r.sites)];
  if (a !== undefined && b !== undefined && has(/ (why|how come|than|differ\w*|lower|higher|better|worse|easier|harder) /)) {
    const one = askOddsList(s, a), two = askOddsList(s, b), names = ['', 'the ability it needs', 'its difficulty', '', '', 'the weather', 'the season', 'an event', '', '', 'your equipment', 'who holds the region'], rest = one.length - 1, now = (site: number): string => atlasPercent(kernelChance(s, 0, site));
    const apart = one.map(([, n], i) => ({ name: i === rest ? 'the limit' : names[i], n, m: two[i][1] })).filter(x => x.name !== '' && Math.abs(x.n - x.m) >= 0.005).sort((x, y) => Math.abs(y.n - y.m) - Math.abs(x.n - x.m)), causes = apart.slice(0, 2).map(x => x.name);
    return askFirstly(said, apart.length === 0 ? `Both are at ${now(a)} now: nothing sets them apart today.` : `${now(a)} against ${now(b)}: ${atlasList(causes)} ${causes.length > 1 ? 'make' : 'makes'} the difference.`, askFacts([askRow(`${t.sites[a].name}, ${t.sites[b].name}`, `${now(a)}, ${now(b)}`), ...apart.map(x => askRow(askUpper(x.name), `${askPoints(x.n)} and ${askPoints(x.m)}`))]));
  }
  if (has(/ (included?|includes|built in|in it|on top|knock\w*|take off|takes off|subtract\w*|deduct\w*) | already (in|counted|considered|factored) /)) return askFirstly(said, 'Everything is in it already: your ability and level, the site, the weather, the season and how tired you are.');
  return has(/ (night|evening|tonight|midnight|noon|midday|afternoon|dark|daytime|time of day|early morning) /) ? askFirstly(said, 'The time of day changes nothing. Only a new day does: every morning brings new weather.') : null;
};

/** "Can I pay back just a part of it?", "is it a flat 125 each time?" */
export const askAboutOwing: AskAngle = ({ said, has }) => {
  const night = atlasCash(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE));
  if (has(/ (half|part|parts|partly|partial\w*|a bit|bit by bit|some of|instal\w*|little by little|piece|just \d+) /) && has(/ (pay|pays|paying|repay\w*|paid|give|back) /)) return askFirstly(said, `Only a whole loan can be paid back: ${atlasCash(LOAN_AMOUNT)} for each. From then on it costs nothing more.`);
  return has(/ (flat|compound\w*|grow|grows|growing|grew|each time|every time|same (sum|amount)|more and more|interest on (the )?interest|snowball\w*|increas\w*|adds? up|adding up) /) ? askFirstly(said, `A flat ${night} every night: it grows only when your cash cannot pay that.`) : null;
};

/** "If I borrow on the very last day, that is free money, right?", "do they take the interest once more before counting?" */
export const askAboutLastLoan: AskAngle = ({ c: { s }, r, said, has }) => {
  const night = Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE); if (!askCountsMoney(s) || s.over) return null;
  if (has(/ (borrow\w*|take|taking|get|getting) /) && has(/ (last|final) (day|days|evening|night|turn|minute|moment) | very end /) && has(/ (free|trick|cheat|right|smart|worth|why not|gain|profit|benefit|extra) /) && !has(/ interest /)) return askFirstly(said, `It is not free: the last night still takes ${atlasCash(night)}, and the ${atlasCash(LOAN_AMOUNT)} come off your score. You end ${atlasCash(night)} lower.`);
  return has(/ interest /) && has(/ (last|final|end|once more|one more|before) /) && r.about === 'end' ? askFirstly(said, `The interest is taken once more on the last night: ${atlasCash(night)} for each loan. Then the ${atlasCash(LOAN_AMOUNT)} come off.`) : null;
};

/** "After four losses, is the next one more likely to hit?", "same roll or a new one when I load the save?" */
export const askAboutDice: AskAngle = ({ said, has }) => (has(/ (load|loading|loaded|reload\w*|save|saved|restart\w*) /) ? askFirstly(said, 'The same roll: the dice are saved with the match, so loading it brings no other luck.')
  : has(/ (fresh|independent|due|overdue|memory|remember\w*|in a row|streak|more likely|after (\d+|two|three|four|five|several|many|so many|all|a few) (loss\w*|losing|fail\w*|misses|tries)) /) ? askFirstly(said, 'Every roll is fresh: what came before changes nothing about the next one.') : null);

/** "Chance of hitting both if it is 60 and 60?" */
export const askAboutTwoOdds: AskAngle = ({ c, r, has }) => {
  const shares = [...` ${r.words} `.matchAll(/ (\d{1,2})(?= )/g)].map(x => Number(x[1])).filter(n => n >= 5);
  return r.percent !== null || r.sites.length > 1 || shares.length < 2 || !has(/ (chances?|odds|hit|hitting|probability|likely|percentage) /) ? null : askSaySite(c, { ...r, kind: 'site', about: 'both', sites: [], region: null, words: shares.map(n => `${n}%`).join(' and ') });
};

/** "Is there another one that is less risky?" */
export const askAboutSafer: AskAngle = ({ c, r, has }) => (c.s.over || c.scene.wait !== '' || !has(/ (safer|safest|safe|(less|not so|lower|smaller) (risky|risk|dangerous)|more (certain|careful)|without (the )?risk) /) ? null : askSayMove(c, { ...r, kind: 'move', about: 'safe' }));

// ---- Sites ------------------------------------------------------------------------------------------------------------

/** "How can I know which challenge is an easy one?" */
export const askAboutSigns: AskAngle = ({ said, has }) => (has(/ how (can|do|will|could|should) (i|you|we|one) (to )?(know|tell|see|find out|recogni[sz]e|spot) /) ? askFirstly(said, 'Its percentage tells you: the higher it is, the easier the site.') : null);

/** "The pink lake, what does it cost and what do I win?" names the site, so it is not about the largest prize of all. */
export const askAboutNamed: AskAngle = ({ c, r, has }) => (r.site === null || r.sites.length > 1 || c.s.over || has(/ (most|highest|largest|biggest|best|which) /) ? null : askSaySite(c, { ...r, kind: 'site', about: 'pays' }));

/** "Rank the four Victorian sites from safest to craziest." */
export const askAboutRank: AskAngle = ({ c, r, said, has }) => {
  if (c.s.over || !has(/ (rank\w*|sort\w*|order|list|line up|from (the )?(safest|easiest|best|hardest|riskiest|worst)) /) || !has(/ (safe\w*|eas\w+|hard\w*|craz\w+|risk\w*|danger\w*|difficult\w*|odds|chances?|likely) /)) return null;
  const { s, bet } = c, t = s.rules.tables, here = s.sides[0].region, region = r.region ?? here, offers = atlasOpen(s, region).map(site => atlasOffer(s, site, bet)).sort((a, b) => b.chance - a.chance); if (offers.length < 2) return null;
  const rows = offers.map(offer => askRow(t.sites[offer.site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}`, region === here ? askShort(c, offer.move, 'Try it') : undefined)), shut = t.sitesIn[region].filter(site => s.sides[0].closed[site]).map(site => askRow(t.sites[site].name, `closed: ${askClosedBy(c, site)}`)), low = offers[offers.length - 1];
  return { ...askOnly(said, atlasPercent(low.chance) === atlasPercent(offers[0].chance) ? `They are equally safe now: all ${offers.length} open sites are at ${atlasPercent(low.chance)}.` : `Safest: ${t.sites[offers[0].site].name}, ${atlasPercent(offers[0].chance)}. Riskiest: ${t.sites[low.site].name}, ${atlasPercent(low.chance)}.`, askFacts([...rows, ...shut]), askText('The lower the odds, the more a win pays.')), offers: askOffers(rows) };
};

/** "Can I feed the kangaroos twice?", "may I try it again, or is it once only?" */
export const askAboutTwice: AskAngle = ({ c: { s }, said, has }) => (s.over || has(/ why /) || (has(/ (lose|risk|loss) /) && said.title.startsWith('$')) || / (won|has won) /.test(` ${said.title} `) || has(ASK_WHETHER) ? null
  : has(/ (lose|risk|loss) /) && has(/ (twice|both|two times|again) /) && !said.title.startsWith('$') ? askFirstly(said, 'Every attempt risks its own stake: when both fail, both stakes are gone.')
  : has(/ (fail|fails|failed|lose|lost|miss) /) && has(/ (again|retry|second|another) /) && s.sides[0].who.talents.second >= 0 ? askFirstly(said, `You can: once a day at once, without an action, and ${s.sides[0].abilityLeft >= 1 ? 'that is still ready' : 'that is used up for today'}. After that every try takes an action.`)
  : !(has(/ (twice|two times|second time|once only|only once|more than once|how often|as often|repeat\w*|every day|over and over) /) || (has(/ again /) && has(/ (may|can|could|allowed|possible|able) /))) ? null : askFirstly(said, `As often as you like until ${s.rules.contest?.shared ? 'one of you wins it: then it is closed to both' : 'you win it: then it is closed'} until ${askNextSeason(s) === null ? 'the end' : `day ${askNextSeason(s)}`}.`));

/** "My son is asking if the croc can actually eat you." */
export const askAboutHurt: AskAngle = ({ said, has }) => (has(/ (eat|eats|eaten|bite|bites|bitten|hurt|hurts|die|dies|dead|kill\w*|injur\w*|dangerous|drown\w*|scar(y|ed)) /) ? askFirstly(said, 'Nobody gets hurt here: all you can lose is the stake.') : null);

/** "Yes or no: Barossa?" */
export const askAboutTrying: AskAngle = ({ c, r, said, has }) => {
  const { s, bet, best, scene } = c, site = askSite(c, r); if (site === null || s.over || scene.wait !== '' || s.sides[0].closed[site] || r.amount !== null || !has(/ (yes or no|good idea|should i|shall i|worth|yay or nay|thumbs) /)) return null;
  const offer = atlasOffer(s, site, bet), place = s.rules.tables.sites[site], far = place.region !== s.sides[0].region, first = best?.t === 'challenge' && best.site === site, worth = askCountsMoney(s) ? atlasPlus(offer.worth) : `${atlasTenths(atlasWorth(s, offer))} points`;
  return askFirstly(said, first ? `Do it: ${atlasSiteAs(place.name)} is what I would try now.` : offer.worth <= 0 && askCountsMoney(s) ? `Rather not: ${atlasSiteAs(place.name)} loses ${atlasCash(-offer.worth)} on average.` : far ? `Worth it, but the trip to ${atlasRegionName(s, place.region)} comes first: ${worth} on average.` : best?.t === 'sell' ? `Worth it: ${worth} on average. Sell what you carry first, that takes no action.` : best ? `Worth it, ${worth} on average, but I would begin with “${askButton(c, best).title}”.` : `Worth it: ${worth} on average.`);
};

/** "Work three times or the Opera House?" where the win chance cannot tell them apart */
export const askAboutWage: AskAngle = ({ c, r, said }) => {
  const { s, bet, scene } = c, tries = r.options.filter(option => option.about === 'try'), works = r.options.some(option => option.about === 'work'); if (!works || tries.length === 0 || r.options.length !== tries.length + 1 || scene.wait !== '' || s.over || !/^(Too close|Nearly)/.test(said.title)) return null;
  const site = askSite(c, tries[0]); if (site === null) return null;
  const offer = atlasOffer(s, site, bet), name = s.rules.tables.sites[site].name;
  return askFirstly(said, offer.worth > V101_WORK_WAGE ? `${name}: ${atlasPlus(offer.worth)} on average, against ${atlasPlus(V101_WORK_WAGE)} for an action of work.` : `Work: ${atlasPlus(V101_WORK_WAGE)} for certain, against ${atlasPlus(offer.worth)} on average at ${atlasSiteAs(name)}.`);
};

/** "Opera House, Bondi and the Blue Mountains in one day: in what order?" and "in what order should I do things?" */
export const askAboutOrder: AskAngle = ({ c, r, said, has }) => {
  const { s, bet } = c, t = s.rules.tables, here = s.sides[0].region, named = [...new Set(r.sites)].filter(site => !s.sides[0].closed[site]).map(site => atlasOffer(s, site, bet)).sort((a, b) => atlasWorth(s, b) - atlasWorth(s, a)); if (s.over) return null;
  const shut = [...new Set(r.sites)].filter(site => s.sides[0].closed[site]).map(site => atlasSiteAs(t.sites[site].name));
  if (named.length < 2 && shut.length > 0) return askFirstly(said, `${named.length === 0 ? 'None of them is open for you now' : `Only ${atlasSiteAs(t.sites[named[0].site].name)} is open for you now`}: ${atlasList(shut)} ${shut.length > 1 ? 'open' : 'opens'} again ${askNextSeason(s) === null ? 'no more' : `on day ${askNextSeason(s)}`}.`);
  if (named.length < 2) return has(/ (matters?|important|difference|care|counts?) /) ? null : askRetitled(said, 'Sell first, then try the best site, and travel last.');
  const name = (offer: AtlasOffer): string => t.sites[offer.site].name, away = named.find(offer => t.sites[offer.site].region !== here), rows = named.map(offer => askRow(name(offer), `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, worth ${askCountsMoney(s) ? atlasPlus(offer.worth) : `${atlasTenths(atlasWorth(s, offer))} points`} on average`, t.sites[offer.site].region === here ? askShort(c, offer.move, 'Try it') : undefined));
  return { ...askOnly(said, `${name(named[0])} first, then ${atlasList(named.slice(1, 3).map(name)).replace(' and ', ', then ')}: the best one while you are fresh.`, askFacts(rows), askText(`Every attempt takes an action and tires you by one point.${away ? ` The trip to ${atlasRegionName(s, t.sites[away.site].region)} comes first, and it takes ${atlasActions(s, { t: 'travel', to: t.sites[away.site].region })}.` : ''}`), askText(`In general: ${askLower(said.title).replace(/^it does: /, '')}`)), offers: askOffers(rows) };
};

// ---- Seasons and weather ----------------------------------------------------------------------------------------------

/** "What do the seasons change?", "in which season is surfing easiest?", "so each site can be won five times at most?" */
export const askAboutSeasons: AskAngle = ({ c: { s }, r, said, has }) => {
  const t = s.rules.tables, last = s.rules.totalDays - 1, spells = Array.from({ length: Math.ceil(last / 7) }, (_, i) => ({ season: i % 4, from: 1 + 7 * i, to: Math.min(last, 7 + 7 * i) })), shared = s.rules.contest?.shared, kind = ASK_KINDS.find(one => has(one.words)), sites = r.site !== null ? [r.site] : kind ? t.sites.flatMap((site, k) => (kind.fits(site) ? [k] : [])) : [];
  if (sites.length > 0 && has(/ (season|when|which|what) /) && has(/ (best|easy|easier|easiest|better|good|right|ideal) /)) {
    const order = t.seasons.map((name, i) => ({ name, i, shift: atlasSum(sites.map(k => t.seasonChance[i][k] ?? 0)) / sites.length })).sort((a, b) => b.shift - a.shift), days = (i: number): string => atlasList(spells.filter(x => x.season === i).map(x => (x.from === x.to ? `day ${x.from}` : `days ${x.from} to ${x.to}`)));
    return askOnly(said, `${r.site !== null ? t.sites[r.site].name : askUpper(kind!.name)}: easiest in ${order[0].name.toLowerCase()}, ${askPoints(order[0].shift)}${sites.length > 1 ? ' on average' : ''}.`, askFacts(order.map(x => askRow(`${x.name}${x.i === s.season ? ', now' : ''}`, `${askPoints(x.shift)}; ${days(x.i)}`))), askText('The weather of the day comes on top, and it is drawn anew every morning.'));
  }
  if (has(/ (times|how often|once|resets?|reopens?|every (7|seven)) /) && has(/ (win|wins|won|winning|resets?|reopens?|open|opens) /) && spells.length > 1) return askFirstly(said, `Once in every stretch of seven days: ${spells.length} times at most, because sites open again on days ${atlasList(spells.slice(1).map(x => String(x.from)))}.`);
  if (!has(/ (what|how|does|do|anything) /) || !has(/ (change|changes|changing|happens?|do|does|means?|affects?|matters?|difference) /) || has(/ (how (many|long)|which day|what day|until|till|left) /) || (has(/ when /) && !has(/ (happens?|changes?) when /))) return null;
  return askFirstly(said, `${shared ? 'Closed sites' : 'The sites you have won'} open again, and odds, prices and fares change${s.rules.contest && askFades(s) !== null ? '; half of all influence fades' : ''}.`);
};

/** "Does the weather matter, or is it just decoration?", "has every region its own weather?" */
export const askAboutSky: AskAngle = ({ c: { s }, r, has }) => {
  if (has(/ (own|one|same|different|each|every) /) && has(/ (regions?|states?|places?|all) /) && has(/ weather /) && !has(/ (tomorrow|day|days|morning) /)) return 'One weather for all: it is the same in every region.';
  if (s.over || r.site !== null || has(/ (rain\w*|storm\w*|sun|sunny|sunshine|cloud\w*) /) || !has(/ (matters?|decoration|decorative|important|anything|influence|for show|cosmetic|ignore|a lot|much|strongly|affects?|big) /)) return null;
  const { weatherChance } = s.rules.tables, most = Math.max(...s.rules.tables.sites.map((_, k) => { const list = [0, 1, 2, 3].map(w => weatherChance[w][k] ?? 0); return Math.max(...list) - Math.min(...list); }));
  return `It matters: between sunshine and storm the odds at a site differ by up to ${Math.round(most * 100)} points, and rain and storms make trips dearer.`;
};

// ---- The characters ---------------------------------------------------------------------------------------------------

const ASK_GIFTS: ReadonlyArray<{ readonly words: RegExp; readonly name: string; readonly has: (gift: KernelCharacter['talents']) => boolean }> = [
  { words: / (sure|certain|guaranteed) (win|wins|thing|site|sites|one) | calculate odds /, name: 'the sure win', has: gift => gift.sure > 0 }, { words: / (retry|retries|second (try|chance|go|attempt)) /, name: 'the second try', has: gift => gift.second >= 0 }
];
const ASK_GIFT_WORDS: ReadonlyArray<readonly [words: RegExp, line: RegExp]> = [
  [/ (sell|sells|selling|sale|sales|sold) /, /^Goods sell/], [/ (find|finds|finding|found|stuff|things|goods) /, /second good|^Trips find/], [/ (travel\w*|trips?|fly|flies|flying|flights?|fares?|tickets?) /, /trips? /i], [/ (prizes?|wins? more|pays? more|bigger wins) /, /^Wins pay/],
  [/ (learn\w*|levels?|xp|experience) /, /learns? /i], [/ (back|backing|influence|regions?) /, /^Backing/], [/ business(es)? /, /^Businesses/], [/ (odds|chances?|percent\w*) /, /^Every chance/]
];
/** "Do I sell for more because I am the Businessman?", "why didn't the sure win work?", "the second try: once a day or once a game?" */
export const askAboutGift: AskAngle = ({ c: { s }, r, said, has }) => {
  if (has(/ (start\w*|begin\w*|opening|first (few )?(day|days|move|moves)) /)) return null;
  const own = s.sides[0].who, other = s.sides[1].who, self = r.who === null || r.who === own.name, talents = askTalentsNow(s), of = (name: string): KernelCharacter => (name === own.name ? own : name === other.name ? other : kernelCharacter(name, talents?.[name])), who = self ? own : of(r.who!), { sure, second } = who.talents, asked = ASK_GIFTS.find(gift => has(gift.words));
  if (self && asked && !asked.has(own.talents)) { const owner = Object.keys(KERNEL_TALENTS).map(of).find(one => asked.has(one.talents)); if (owner) return askFirstly(said, `You play the ${own.name}: ${asked.name} belongs to the ${owner.name}.`, askText(`The ${owner.name}: ${askLower(askTalentsOf(owner, false))}`), askHead(`What you have as the ${own.name}`)); }
  if (self && sure > 0 && asked?.name === 'the sure win' && has(/ (why|not|did not|failed|work|works) /)) {
    const site = r.site === null ? null : s.rules.tables.sites[r.site];
    return askFirstly(said, site && site.difficulty > sure ? `It works only at sites of ${askEasy(sure)}, and ${atlasSiteAs(site.name)} is of difficulty ${site.difficulty}.` : s.sides[0].abilityLeft >= 1 ? `It works once a day, only at sites of ${askEasy(sure)}. Today's is still ready.` : `It works once a day, only at sites of ${askEasy(sure)}, and today's is used up.`);
  }
  if ((sure > 0 || second >= 0) && has(/ (once|how often|every time|each time|per day|a day|every day|a game|per game|a match|whole (game|match)) /)) return askFirstly(said, `Once a day: ${who.ability} comes back every morning${self && !s.over ? `, and today's ${s.sides[0].abilityLeft >= 1 ? 'is still ready' : 'is used up'}` : ''}.`);
  if ((sure > 0 || second >= 0) && has(/ (actions?|free|costs?|moves?) /) && !has(/ (trips?|travel\w*|fares?|flights?) /)) return askFirstly(said, second >= 0 ? 'The second try takes no action, only a new stake.' : 'The attempt takes an action like every other. Being certain costs nothing extra.');
  const lines = askTalentsOf(who, self).split(/(?<=\.) /), hit = ASK_GIFT_WORDS.find(([words, line]) => has(words) && lines.some(text => line.test(text))), line = hit && lines.find(text => hit[1].test(text));
  return !line || line === lines[0] ? null : askFirstly(said, self ? line : `${who.name}: ${askLower(line)}`);
};

/** How each of them is played, in half a sentence. */
export const ASK_PLAYS: Readonly<Record<string, string>> = {
  Tourist: 'try the harder sites, because a loss gives you a second try at once', Businessman: 'go for the large prizes, and sell everything on the way', Explorer: 'travel often, because every trip finds goods and opens new sites', Scientist: 'use the one certain win of every day where the prize is largest, with the largest stake'
};
/** "Can I switch characters now?", "Tourist or Explorer for a beginner?", "I have forgotten which one I am", "next time the Scientist: what do I do differently?" */
export const askAboutWho: AskAngle = ({ c: { s, alone }, r, said, has }) => {
  const own = s.sides[0].who, named = Object.keys(KERNEL_TALENTS).filter(name => has(new RegExp(` ${name.toLowerCase()}s? `))), later = has(/ (next (match|time|game|one)|another match|new (match|game)) /);
  if (!s.over && !later && has(/ (switch\w*|swap\w*|chang\w*|another one|different one|somebody else|instead) /) && has(/ (now|can|could|possible|late|still|during|middle|accident\w*|mistake|wrong|stuck|allowed|able|may|how) /)) return askFirstly(said, 'Not during a match: a character stays until the end, and you choose it before the next one.');
  if (named.length < 2 && has(/ (which|what|who) (.* )?(i am|am i|i play|do i play|i have|is mine|my (character|guy|person)) /) && !has(/ (best|better|strongest|good|weakest) /)) return askFirstly(said, `You play the ${own.name}: ${askLower(askTalentsOf(own, true).split(/(?<=\.) /)[0])}`);
  if (named.length >= 2) {
    const rows = said.blocks.flatMap(block => (block.kind === 'facts' ? block.rows : [])).map(row => ({ name: row.label.replace(/ \(you\)$/, ''), text: row.text ?? '' })).filter(row => named.includes(row.name)), worth = (text: string): string => (alone ? text : /^(under |over )?\d+% to win/.exec(text)?.[0] ?? text); // best first
    if (rows.length >= 2) return askFirstly(said, `${rows.length > 2 ? 'Of these' : 'Of the two'} the ${rows[0].name}: ${worth(rows[0].text)}, the ${rows[1].name} ${worth(rows[1].text)}.`);
  }
  return r.who !== null && ASK_PLAYS[r.who] !== undefined && has(/ (what must|must|how (do|should|would|to|can)|differently|different|tips?|play (it|him|her|as|with)|do with) /) ? askFirstly(said, `As the ${r.who}: ${ASK_PLAYS[r.who]}.`) : null;
};

// ---- The other side ---------------------------------------------------------------------------------------------------

/** "The Explorer keeps taking all the good spots. How do I stop her?" */
export const askAboutSpots: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone } = c; if (alone || s.over || !has(/ (spots?|sites?|challenges?|places?|ones|prizes?) /) || !has(/ (tak\w+|took|steal\w*|stole|grab\w*|snatch\w*|win\w*|won|gets?|beat\w*|before me|first) /)) return null;
  const more = askSayRival(c, { ...r, kind: 'rival', about: 'site', site: null });
  return { ...said, title: s.rules.contest?.shared ? `Win the best ones first: a site that ${foe} wins is closed to you, too, until the season turns.` : `You need not: what ${foe} wins stays open for you.`, blocks: more.blocks, next: more.next };
};

/** "The rival, can it go bankrupt, too?" */
export const askAboutItsRuin: AskAngle = ({ c: { s, foe, alone }, said, has }) => (alone || s.over || !has(/ (bankrupt\w*|broke|runs? out|out of money|go under) /) || !(has(/ (he|she|it|computer|rivals?|opponents?|enemy|bot|other (side|player|one)) /) || has(new RegExp(` ${foe.toLowerCase()} `))) ? null
  : askFirstly(said, `It can: ${BANKRUPTCY_STREAK_DAYS} nights in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)} end the match for ${foe}, too. It has ${atlasCash(Math.floor(s.sides[1].cash))} now.`));

/** "He got lucky five times in a row", "third time in a row I have failed: is this game cheating me?", "it did five things and I have three" */
export const askAboutLucky: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, foe, alone } = c; if (alone) return null;
  const mine = askTries(scene.past, 0), its = askTries(scene.past, 1), record = (tries: readonly AskTry[]): string => `${tries.filter(x => x.won).length} of ${atlasMany(tries.length, 'attempt')} won, ${atlasTenths(atlasSum(tries.map(x => x.chance)))} were to be expected`, rows = askFacts([its.length > 0 ? askRow(foe, record(its)) : null, mine.length > 0 ? askRow('You', record(mine)) : null]);
  if (r.kind === 'rival' && s.rules.limited && has(/ (things|moves|actions|goes|turns) /) && has(/ (three|3|four|4|five|5|six|more|only|extra) /)) return askFirstly(said, `It has ${atlasMany(s.rules.actions[1], 'action')} a day${s.rules.actions[1] === s.rules.actions[0] ? ', as you have' : ''}. Selling takes none${s.rules.extraAllowed ? ', and more can be bought, by you as well' : ''}.`);
  if (r.kind === 'rival' && has(/ (i|me|my) /) && has(/ (fail\w*|lost|lose|losing|miss\w*|unlucky) /) && mine.length > 0) return askFirstly(said, `The odds are honest: they promised you ${atlasTenths(atlasSum(mine.map(x => x.chance)))} wins in ${atlasMany(mine.length, 'attempt')}, and you have ${mine.filter(x => x.won).length}.`);
  const about = has(/ (he|she|it|computer|rival|opponent|enemy|bot|ai|other side) /) || has(new RegExp(` ${foe.toLowerCase()} `));
  if (its.length === 0 || !about || !(has(/ (lucky|luck|luckier|flukes?) /) || (r.about !== 'how' && has(/ (always|every time|in (a|the) row|again) /))) || (r.kind === 'why' && has(/ (i|me|my) /))) return null;
  const won = its.filter(x => x.won).length, due = atlasSum(its.map(x => x.chance)), title = `${won > due + 1 ? 'Lucky, but fair' : won < due - 1 ? 'It was not lucky so far' : 'Just what the odds say'}: ${foe} won ${won} of ${atlasMany(its.length, 'attempt')}, and ${atlasTenths(due)} were to be expected.`;
  return { ...askOnly(said, title, rows, askText(`It has the same odds and the same dice as you. ${foe} chooses well, and that wins more than luck does.`)), next: said.next };
};

/** "Does the rival know what is in my bag, and can I look into its?", "can I swap with him? I have too much coal." */
export const askAboutBags: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone } = c; if (alone || s.over || s.rules.talks) return null;
  if (has(/ (swap|swaps|trade|trading|exchange|barter|deal|swop|sell (it|them|goods|things|stuff)? ?to|give|gift|buy from) /)) {
    const have = r.goods.find(g => s.sides[0].goods[g] >= 1), sale = have === undefined ? null : askSaleIn(s, s.sides[0].region, have);
    return askFirstly(said, `You cannot trade with each other. The market buys everything${have !== undefined && sale !== null ? `: ${atlasCash(sale)} here for your ${s.rules.tables.goods[have]}` : ', in every region and without an action'}.`);
  }
  return has(/ (know|knows|see|sees|look|looks|peek\w*|spy|spies|open) /) && has(/ (my|mine|i) /) ? askFirstly(said, `Both bags are open: ${foe} sees yours, and you see its.`) : null;
};

/** "Who goes first tomorrow?", "must I be quick?", "does the day end by itself?", "does it move before the prices change?" */
export const askAboutWhose: AskAngle = ({ c: { s, alone, foe }, said, has }) => {
  if (s.over) return null;
  if (has(/ (by itself|itself|alone|automatic\w*|on its own|by its own) /) && has(/ (day|ends?|ending|finish\w*|actions?|over|turn) /)) return askFirstly(said, 'Not by itself: a day ends only when you press “End day”.');
  if (alone) return null;
  if (has(/ (who|whom|me or|him or|her or|it or) /) && has(/ (first|starts?|begins?|opens) /)) return askFirstly(said, `You do: you begin every day, and ${foe} plays after you.`);
  if (has(/ (waits?|waiting|quick|quickly|hurry|rush|sleep\w*|asleep|away|timer|clock|time limit|offline|closed|pauses?|paused|without me) /)) return askFirstly(said, `${foe} waits for you: it plays only after you have ended your day, however long you take.`);
  return has(/ (prices?|weather|overnight|market|interest) /) && has(/ (before|after|first) /) ? askFirstly(said, `Before: ${foe} plays right after you, and then the night changes prices and weather.`) : null;
};

// ---- The adviser, the plan and the screen -----------------------------------------------------------------------------

/** "The adviser does not look at the other player at all", "how often has the adviser been right so far?" */
export const askAboutTrust: AskAngle = ({ c: { s, scene, foe, alone }, said, has }) => {
  if (!alone && has(/ (other (player|side|one)|rival|opponent|enemy|computer) /) && has(/ (look|looks|looking|consider\w*|counts?|knows?|sees?|thinks?|account|ignor\w*|notic\w*|cares?|watch\w*) /)) return askFirstly(said, s.rules.contest || s.rules.goal === 'regions' ? `I do: I play ${foe}'s next moves as well before I recommend anything.` : `I do: the win chance plays ${foe}'s days as well. Your best move seldom depends on it, because neither of you can harm the other.`);
  const tries = askTries(scene.past, 0); if (tries.length === 0 || !has(/ (how often|right|wrong|correct|accurate|accuracy|reliable|mistaken|mistakes?|errors?|track record|trust|honest) /)) return null;
  return askFirstly(said, `The odds I named held: they promised ${atlasTenths(atlasSum(tries.map(x => x.chance)))} wins in your ${atlasMany(tries.length, 'attempt')}, and you have ${tries.filter(x => x.won).length}.`, askText('I cannot know what the dice bring, so single moves fail. What I recommend is the move that brings most on average.'));
};

/** "How many days does the Plan tab look ahead?", "the plan has me in Sydney on day 12, but I can't afford that" */
export const askAboutPlanTab: AskAngle = ({ c: { s }, said, has }) => {
  if (s.over) return null;
  if (has(/ (afford|enough|too little|money|cash) /)) return askFirstly(said, 'It counts what you are likely to earn until then, and it is worked out again after every move.');
  return has(/ (how (many|far|long)|ahead|assumes?|assuming) /) ? askFirstly(said, `Its steps reach about three days ahead, the forecast to day ${s.rules.totalDays - 1}, both with average luck: nobody wins everything.`) : null;
};

/** "What exactly does Hard change: its odds, its money or its brain?" */
export const askAboutLevel: AskAngle = ({ c: { alone }, said, has }) => (!alone && has(/ (what|change|changes|difference|exactly|does|only) /) && has(/ (odds|money|cash|brain|dice|smarter|cleverer|change|changes|difference|cheat\w*|thinks?|luck) /) && !has(/ (can i|how do i|make (it|him|her)|set|switch|lower) /) ? askFirstly(said, 'Only how well it chooses: its odds, its money and its dice are the same at every level.') : null);

/** "Is it a real person I'm playing?" */
export const askAboutPerson: AskAngle = ({ c: { alone, foe }, said, has }) => (has(/ (real|human|actual|bot|robot|live) /) && has(/ (is|are|am|playing|against) /) ? askFirstly(said, alone ? 'You play this match alone.' : `The computer plays ${foe}: there is no other person.`) : null);

/** "Do I roll a dice somewhere?" */
export const askAboutRolling: AskAngle = ({ said, has }) => (has(/ (dice|die|roll|rolls|rolling) /) ? askFirstly(said, 'The game rolls for you: press “Try it” beside a site, and the percentage there says how often it works.') : null);

/** "The map won't move when I swipe", "get rid of this box" */
export const askAboutBoxes: AskAngle = ({ c, said, has }) => {
  if (c.old) return null;
  if (has(/ (swip\w*|scroll\w*|drag\w*|zoom\w*|pan|pinch\w*) /) || (has(/ map /) && has(/ (move|moves|moving|bigger|larger|enlarge\w*|closer|full screen) /))) return askOnly(said, 'The map always shows the whole country, so there is nothing to move or zoom.', askText('A tap on a region selects it, and its tab opens beside or below the map. On a phone the page itself scrolls below the map.'));
  if (has(/ (window|box|card|popup|pop up|message|notice|banner|thing) /) && has(/ (close\w*|rid|away|cover\w*|coming back|comes back|always|remove|hide|disappear\w*|for ever|block\w*|in the way) /)) return askOnly(said, has(/ (for ever|always|every (time|day|morning)|each (time|day|morning)|(coming|comes|come) back|never|again) /) ? 'The card of the morning comes once a day and cannot be switched off. “Start the day”, Escape or your first move closes it.' : 'Its button closes it, or Escape: “Start the day” on the card of the morning, the cross in a window.', askFacts([
    askRow('The card of the morning', 'comes once a day and tells what the night has changed. “Start the day”, Escape or your first move closes it'), askRow('A window', 'closes with the cross at its top, with Escape, or with a press beside it'), askRow('A line at the top', 'leaves by itself after a few seconds; a tap takes it away'), askRow('The result of an attempt', 'leaves by itself, or with a tap')
  ]));
  return null;
};

/** "It won't let me sell", "it has been the rival's turn for ages" */
export const askAboutStuck: AskAngle = side => {
  const { c, r, said, has } = side, { s, scene, foe, alone, old } = c, t = s.rules.tables, box = askAboutBoxes(side); if (box !== null || s.over || old || scene.wait !== '') return box;
  if (has(/ (sell|selling|sale) /)) {
    const sales = atlasSales(s), missing = r.good !== null && s.sides[0].goods[r.good] < 1 ? t.goods[r.good] : null, worth = atlasBagWorth(s), button = sales.length > 0 ? [askButton(c, { t: 'sell', good: 0, units: 1 })] : [];
    return { ...askOnly(said, sales.length === 0 ? 'You carry nothing to sell now.' : missing ? `You carry no ${missing} now, but the rest sells for ${atlasCash(worth)} here.` : `Selling works now: ${atlasCash(worth)} for everything here, without an action.`, ...(button.length > 0 ? [askDo(button)] : []), askText('Selling works in every region, in your turn and also without an action left. The button is below the sites in the tab of the region where you stand.')), offers: button };
  }
  return !alone && has(/ (rivals?|opponents?|computers?|its|his|her|other|enemy|he|she) /) && has(/ (turn|playing|thinking|moving|ages|for ever|waiting) /) ? askOnly(said, `It is your turn now: ${foe} has finished, and day ${s.day} has begun.`, askText(said.title), ...said.blocks) : null;
};
