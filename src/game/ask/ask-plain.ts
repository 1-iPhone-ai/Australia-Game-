// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { CAMPAIGN_CHAPTER_COUNT } from '../saves/campaign';
import { V101_FATIGUE_MAX, V101_FATIGUE_PER_CHALLENGE } from '../rules/pay-and-challenge-balance';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { atlasPercent } from '../../atlas/layout';
import { kernelRise, type KernelState } from '../../kernel/state';
import { kernelBackedToday, kernelBackingPrice, kernelFare, kernelIncome, kernelStakeLimit } from '../../kernel/play';
import { atlasCash, atlasList, atlasMany, atlasOffer, atlasStakes } from '../play/atlas-quotes';
import { atlasActions, atlasBagWorth, atlasGoalWords, atlasOpen, atlasRegionName, atlasSum } from '../play/atlas-view';
import { atlasInSight } from '../play/atlas-contest';
import { askCountsMoney, askDo, askExtraPay, askFacts, askLower, askMapped, askNextSeason, askPoints, askRow, askText, askTries, askUpper } from './ask-parts';
import { askFareOf, askOddsOf } from './ask-rules';
import { askSeek } from './ask-screen';
import { askEarlyEnd } from './ask-outlook';
import { ASK_PLAYS, askOnly } from './ask-replies';
import { ASK_KINDS, type AskAngle, askFirstly } from './ask-angles';
import { askAbout } from './ask-answers';
import { pilotCaps } from '../play/atlas-pilot';
// </imports>
// ============================================================================
// ASK: PLAIN QUESTIONS ABOUT THE RULES AND THE SCREEN
// ============================================================================
// "Can crafting fail?", "when is spring?", "how far is Darwin?", "what is the arrow on the map?", "can he take my business?"
// The topic a question belongs to explains its subject as a whole. Here is the one sentence that was asked for, worked out
// from the rules of this match. Used by the table of `ask-angles.ts`, like the replies of the two files beside this one.
// ============================================================================

/** The price of the cheapest way out of the region where the player stands. */
export function askLowFare(s: KernelState): { readonly to: number; readonly fare: number } | null {
  const here = s.sides[0].region;
  return askMapped(s).filter(i => i !== here).map(to => ({ to, fare: kernelFare(s, 0, to) })).sort((a, b) => a.fare - b.fare)[0] ?? null;
}
export const askPrice = (n: number): string => (n > 0 ? atlasCash(n) : 'nothing');

// ---- Levels, abilities and kinds of sites ----------------------------------------------------------------------------

/** "How much xp until I level up?", "how does my level go up?" */
export const askAboutLevelUp: AskAngle = ({ c: { s }, said, has }) => {
  const side = s.sides[0], need = Math.max(1, Math.ceil(side.level * 100 - side.xp)), gain = 'a won site brings 20 for each step of its difficulty'; if (s.over) return null;
  if (has(/ (until|till|missing|needs?|needed|more|left|to go|far|next level|to level) /) && has(/ (how (many|much|far|long|soon)|when) /)) return askFirstly(said, `${atlasMany(need, 'more point')} of experience take you to level ${side.level + 1}: ${gain}.`);
  return has(/ how (do|does|can|could|to) /) && has(/ (up|rise|rises|raise|raising|higher|gain|reach|grow|grows|improve|increase) /) ? askFirstly(said, `By winning sites: ${gain}, and level ${side.level + 1} is ${atlasMany(need, 'point')} away.`) : null;
};

const ASK_SITE_KINDS = [['physical', 'Active sites'], ['wildlife', 'Wildlife sites'], ['social', 'Social sites'], ['educational', 'Learning sites']] as const, ASK_ABILITIES = ['strength', 'charisma', 'luck', 'intelligence'] as const;
/** "What is the difference between physical and wildlife sites?" */
export const askAboutKinds: AskAngle = ({ c: { s }, said, has }) => {
  const t = s.rules.tables; if (!has(/ (differences?|different|differ|kinds?|types?|sorts?|categor\w+) /) || !has(/ (physical|wildlife|social|educational|active|learning|(kinds?|types?|sorts?|categor\w+) (of )?(sites?|challenges?)|(sites?|challenges?) (kinds?|types?|categor\w+)) /) || has(/ (best|better|easiest) /)) return null;
  const rows = ASK_SITE_KINDS.flatMap(([type, name]) => {
    const k = t.sites.findIndex(site => site.type === type); if (k < 0) return [];
    const order = (names: readonly string[], of: (i: number) => number): string => { const list = names.map((word, i) => ({ word: word.toLowerCase(), n: of(i) })).sort((a, b) => b.n - a.n), low = list[list.length - 1]; return `best ${list[0].word} (${askPoints(list[0].n)}), worst ${low.word} (${askPoints(low.n)})`; };
    return [askRow(name, `need ${ASK_ABILITIES[t.sites[k].stat]}, you have ${s.sides[0].stats[t.sites[k].stat]}. Weather: ${order(t.weathers, i => t.weatherChance[i][k] ?? 0)}. Season: ${order(t.seasons, i => t.seasonChance[i][k] ?? 0)}`)];
  });
  return askOnly(said, 'Each kind of site uses another ability, and weather and seasons treat them differently.', askFacts(rows), askText('Everything else is the same for all of them: what a win pays follows from the stake, the odds and the difficulty.'));
};

/** "How do I use my ability best?" */
export const askAboutOwnPlay: AskAngle = ({ c: { s }, r, said, has }) => {
  const own = s.sides[0].who; return s.over || ASK_PLAYS[own.name] === undefined || (r.who !== null && r.who !== own.name) || !has(/ (best|most of|well|properly|right|clever\w*|smart\w*) /) || !has(/ (use|using|play|playing|make) /) ? null : askFirstly(said, `As the ${own.name}: ${ASK_PLAYS[own.name]}.`);
};

/** "Do I get tired?", "why are my odds worse on the third try?", "does resting help?" */
export const askAboutTired: AskAngle = ({ c: { s }, said, has }) => {
  if (s.over || !(has(/ (tired|tiredness|tiring|tires|exhaust\w*|fatigue\w*|rest|rested|resting|sleep|break) /) || (has(/ (third|fourth|fifth|third time|second|later|after (every|each|some|a few|several|many)) /) && has(/ (worse|lower|less|drop\w*|sink|down) /))) || has(/ (rest of|the rest|break even) /)) return null;
  const now = Math.round(s.sides[0].tired * 100), one = Math.round(V101_FATIGUE_PER_CHALLENGE * 100), most = Math.round(V101_FATIGUE_MAX * 100);
  const rule = `every attempt takes ${one === 1 ? '1 point' : `${one} points`} off your odds, ${most} at most`;
  return askFirstly(said, has(/ (rest|rested|resting|sleep|break) /) ? `A night does: ${rule}, and half of that is gone by morning.` : has(/ (why|how come) /) ? `You get tired: ${rule}. Half of it is gone by morning.` : `A little: ${rule}, and half of it is gone by morning.`, askText(now > 0 ? `Now it is ${atlasMany(now, 'point')}. Ending the day is the only rest there is.` : 'Now you are fresh. Ending the day is the only rest there is.'));
};

/** "How many times will a 70% site work out of ten?" */
export const askAboutTimes: AskAngle = ({ r, said, has }) => {
  const { percent } = r, word = / (?:out of|in|of|from) (ten|10|five|5|twenty|20|a hundred|100) /.exec(` ${r.words} `)?.[1], n = word === undefined ? 10 : { ten: 10, five: 5, twenty: 20, 'a hundred': 100 }[word] ?? Number(word);
  return percent === null || percent < 1 || percent > 99 || !has(/ (how (many|often)|on average|usually) /) ? null : askFirstly(said, `About ${Math.round((percent / 100) * n)} times in ${n}${n < 50 ? ', a little more or less by luck' : ''}.`);
};

// ---- The map and the screen ------------------------------------------------------------------------------------------

/** "What is the arrow on the map?", "what do the white numbers mean?" */
export const askAboutMapSigns: AskAngle = ({ c: { s, alone, foe }, said, has }) => {
  const shared = s.rules.contest?.shared, star = s.star >= 0 && (s.rules.contest?.star ?? 1) > 1, turn = askNextSeason(s), again = turn === null ? 'it stays closed until the end' : `it opens again on day ${turn}`;
  const signs: ReadonlyArray<readonly [RegExp, string | null]> = [
    [/ arrows? /, alone || s.over ? null : `The arrows show where ${foe} is likely to go next, with the percentage beside them.`], [/ (diamonds?|rhombus) /, 'The gold diamond is you.'], [/ (circles?|round) /, alone ? null : `The magenta circle is ${foe}.`],
    [/ (ticks?|check ?marks?|checks?) /, `A gold tick is a site you have won${s.over ? '' : `: ${again}`}.`], [/ (cross|crosses|x) /, shared ? `A magenta cross is a site ${foe} has won${s.over ? '' : `, closed to you, too: ${again}`}.` : null],
    [/ (rings?|dots?) /, 'Every ring is a site: a dark one is open for you, a faint one is closed.'], [/ stars? /, star ? `The white star marks the star region, ${atlasRegionName(s, s.star)} now: it pays double.` : 'A white star marks the star region of “Contested Australia”. This match has none.'],
    [/ (tags?|labels?|numbers?|percentages?|percent\w*|figures?) /, 'The white tags are your odds at the open sites of the region you have selected.'], [/ (stripes?|striped|hatch\w*) /, alone ? null : `Striped regions belong to ${foe}. With the filter “${foe}” they are where it is likely to go next.`]
  ];
  const one = signs.find(([words, text]) => text !== null && has(words)); return one ? askFirstly(said, one[1]!) : null;
};

/** "Can I play this offline?", "can I continue tomorrow on my phone?" */
export const askAboutDevices: AskAngle = ({ said, has }) => (has(/ (offline|internet|online|wifi|wi fi|connection|aeroplane|airplane|on a plane|network) /) ? askFirstly(said, 'It needs no internet once the page is open: the whole game is in it, and your match is kept in this browser.')
  : has(/ (phone|mobile|tablet|ipad|laptop|pc|device|devices|machine|other browser|another (browser|computer|device)) /) && has(/ (continue|go on|carry on|move|transfer|switch|another|other|on my|take|later|tomorrow|same match|send) /) ? askFirstly(said, 'Save the match as a file here, and load that file on the other device: a browser keeps only its own matches.') : null);

// ---- When the match ends, and money that runs out ---------------------------------------------------------------------

/** "Is there a bonus for finishing early?", "can the match end before day 29?" */
export const askAboutEarly: AskAngle = ({ c: { s, scene }, said, has }) => {
  if (s.over || scene.aim || !has(/ (early|earlier|sooner|before|quick\w*|fast\w*|saving time|save time|time bonus) /)) return null;
  if (has(/ (bonus|bonuses|reward\w*|extra|advantage|benefit) /)) return askFirstly(said, `Time brings no bonus: what counts is ${atlasGoalWords(s)} after day ${s.rules.totalDays - 1}.`);
  return has(/ (end|ends|ending|ended|finish\w*|over|stop|stops|win|wins|won|lose|loses|lost|decided) /) && has(/ (can|could|may|might|possible|will|does|is there|how|ever) /) && !has(/ (season|sites?|my turn|today|the day) /) ? askFirstly(said, askUpper(askEarlyEnd(s).replace(/^It ends before that only/, 'only'))) : null;
};

/** "Can I go into minus?", "is $200 enough to go on?" */
export const askAboutMinus: AskAngle = ({ c: { s }, r, said, has }) => {
  if (s.over) return null;
  if (has(/ (minus|negative|overdraw\w*|overdraft|in the red|(below|under) (zero|0|nothing)) /)) return askFirstly(said, `Cash never goes below ${atlasCash(0)}. Only a loan can be owed, and interest you cannot pay is added to it.`);
  const sum = r.amounts.find(n => n > 0); if (sum === undefined || !has(/ (enough|survive|last|go on|continue|carry on|keep going|still play|too little) /)) return null;
  return askFirstly(said, sum >= BANKRUPTCY_THRESHOLD ? `${atlasCash(sum)} is enough to go on: only ${BANKRUPTCY_STREAK_DAYS} nights in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)} end the match.` : `${atlasCash(sum)} is below ${atlasCash(BANKRUPTCY_THRESHOLD)}: ${BANKRUPTCY_STREAK_DAYS} nights in a row like that end the match.`);
};

/** "How do I get out of Tasmania without money?" */
export const askAboutStranded: AskAngle = ({ c, said, has }) => {
  const { s, scene } = c, side = s.sides[0], cash = Math.floor(side.cash), low = askLowFare(s); if (s.over || scene.aim?.tour || low === null || !has(/ (without|no|not enough|out of|little|cannot|can not|ca not|stuck|stranded|trapped|broke) /) || !has(/ (money|cash|afford|pay|stuck|stranded|trapped|broke) /) || !has(/ (get out|out of|leave|leaving|away|get off|get back|stuck|stranded|trapped|fly|flight|travel|trip|fare) /) || (has(/ (run|runs|running|ran) (\w+ )?out /) && !has(/ (stuck|stranded|trapped|get out|leave|leaving|get off|get back|fly|travel) /))) return null;
  const trip = `the cheapest trip, to ${atlasRegionName(s, low.to)}, costs ${atlasCash(low.fare)}`; if (cash >= low.fare) return askFirstly(said, `You are not stuck: ${trip}, and you have ${atlasCash(cash)}.`);
  const missing = low.fare - cash, worth = atlasBagWorth(s), easy = atlasOpen(s, side.region).map(site => atlasOffer(s, site, MINIMUM_WAGER)).sort((a, b) => b.chance - a.chance)[0];
  return askFirstly(said, `You need ${atlasCash(missing)} more: ${trip}. Win a site here, sell goods, work, or borrow.`, askFacts([
    askRow('Your goods', worth > 0 ? `sell for ${atlasCash(worth)} here, without an action` : 'none to sell now'), easy && cash >= MINIMUM_WAGER ? askRow(s.rules.tables.sites[easy.site].name, `${atlasPercent(easy.chance)} to win ${atlasCash(easy.prize)} for a stake of ${atlasCash(MINIMUM_WAGER)}`) : null,
    askRow('Work', `${atlasCash(V101_WORK_WAGE)} for an action: ${atlasMany(Math.ceil(missing / V101_WORK_WAGE), 'action')} for the fare`), side.loans.length < MAX_ACTIVE_LOANS ? askRow('A loan', `${atlasCash(LOAN_AMOUNT)} at once, for ${atlasCash(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE))} every night`) : null
  ]));
};

/** "How much should I keep in reserve?" */
export const askAboutReserve: AskAngle = ({ c: { s, scene, bet }, said, has }) => {
  const low = askLowFare(s), last = s.rules.totalDays - 1; if (s.over || scene.aim?.tour || low === null || !has(/ (reserves?|aside|buffer|cushion|emergency|spare|keep|hold back|save|saving|left over|leave) /) || !has(/ (how much|money|cash|dollars?|some|something) /) || has(/ (match|game|file|file|from which day|from when) /)) return null;
  if (s.day >= last) return askFirstly(said, askCountsMoney(s) ? 'Tomorrow does not come any more: only stake what is likely to grow, because cash is what counts tonight.' : 'Nothing: this is the last day, and money does not count in this match.');
  const night = Math.round(s.sides[0].loans.length * LOAN_AMOUNT * LOAN_INTEREST_RATE), sum = low.fare + bet + night;
  return askFirstly(said, `About ${atlasCash(Math.ceil(sum / 10) * 10)}: enough for the cheapest trip and one stake tomorrow.`, askFacts([
    askRow(`The trip to ${atlasRegionName(s, low.to)}`, askPrice(low.fare)), askRow('One stake', atlasCash(bet)), night > 0 ? askRow('Interest tonight', atlasCash(night)) : null, askRow('You have', atlasCash(Math.floor(s.sides[0].cash)))
  ]), askText('More than that is better spent today: money that lies still brings nothing.'));
};

// ---- Loans and work --------------------------------------------------------------------------------------------------

/** "How long do I have to pay it back?", "what if I can't pay?", "do I have to pay before the end?" */
export const askAboutDue: AskAngle = ({ c: { s, scene }, said, has }) => {
  const night = atlasCash(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE)); if (s.over || scene.extras?.bank || !has(/ (pay|pays|paying|repay\w*|paid|back|deadline|due) /)) return null;
  if (has(/ (can not|cannot|ca not|could not|unable|not able|do not have (enough|the money)) (.* )?(pay|repay|paying) /) && has(/ (end|last day|final day) /)) return null;
  if (has(/ (can not|cannot|ca not|could not|unable|not able|do not have (enough|the money)) (.* )?(pay|repay|paying) /)) return askFirstly(said, `Then your cash goes to ${atlasCash(0)}, and what is missing of the interest is added to the loan.`);
  if (has(/ (before|by|at|until) the (end|last (day|evening|night)) | in the end | last day /) && has(/ (have to|must|need|should|better|do i) /)) return askFirstly(said, askCountsMoney(s) ? `You do not have to: ${atlasCash(LOAN_AMOUNT)} for each loan come off your score. Paying before the last night saves its ${night} of interest.` : 'You do not have to: loans do not touch your score in this match.');
  return has(/ (deadline|due|how long|by when|until when|when do i have to|time limit|by which day) /) ? askFirstly(said, `There is no deadline: a loan runs until you pay it back, and costs ${night} every night.`) : null;
};

/** "What does work do?", "how often can I work?" */
export const askAboutWorking: AskAngle = ({ said, has }) => (has(/ (what does|what is|what happens|how often|how many times|explain|as often) /) && has(/ (work|working|wages?|jobs?) /) && !has(/ (worth|why|instead|when|if i only|all day|every day) /) ? askFirstly(said, `Work brings ${atlasCash(V101_WORK_WAGE)} for one action, with nothing at risk, as often as you have actions left.`) : null);

// ---- Trips and places ------------------------------------------------------------------------------------------------

/** "Is it cheaper to fly tomorrow?", "will the fare to Perth go down?" */
export const askAboutFareLater: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  if (!s.over && r.region === null && has(/ (as well|too|also) /) && has(/ (go|goes|going) (up|down) | (rise|rises|change|changes|move|moves|vary) /) && has(/ (fares?|trips?|flights?|tickets?|travel\w*) /)) return askFirstly(said, 'Fares move, too, but not with the market: weather, season and events change them.', askText('Rain adds 15% to a fare and a storm 30%; winter is the dearest season, spring the cheapest.'));
  const t = s.rules.tables, here = s.sides[0].region; if (s.over || scene.aim?.tour || s.day >= s.rules.totalDays - 1 || !has(/ (tomorrow|wait|waiting|go(es)? (down|up)|drop|drops|fall|falls|cheaper (later|soon|then)|next (day|week|season)|later|change|changes) /) || !has(/ (fares?|trips?|fly|flying|flights?|travel\w*|tickets?|cheaper|dearer|expensive|cost|costs|price) /)) return null;
  const [sky] = atlasInSight(s), season = askNextSeason(s) === s.day + 1 ? (s.season + 1) % t.seasons.length : s.season, to = r.region !== null && r.region !== here ? r.region : askLowFare(s)?.to; if (to === undefined) return null;
  const now = kernelFare(s, 0, to), then = kernelFare({ ...s, season, weather: sky ? sky.weather : t.weathers.length }, 0, to), way = `to ${atlasRegionName(s, to)}`, why = `${sky ? (t.weathers[sky.weather] ?? 'average').toLowerCase() : 'average'} weather${season === s.season ? '' : ` and ${t.seasons[season].toLowerCase()} fares`}`; if (now <= 0) return null;
  const share = Math.round((then / now - 1) * 100), about = `${atlasCash(now)} today, about ${atlasCash(Math.round(then / 10) * 10)} tomorrow`;
  return askFirstly(said, Math.abs(share) < 2 ? `Waiting saves nothing: the trip ${way} costs ${atlasCash(now)} today, and about the same tomorrow.` : `${share < 0 ? `Tomorrow is ${sky ? '' : 'probably '}cheaper` : `Today is ${sky ? '' : 'probably '}cheaper`}: ${way} ${about}.`, askText(`Tomorrow counted with ${why}. Rain adds 15% to a fare and a storm 30%; winter is the dearest season, spring the cheapest.${share < -2 ? ' A day of waiting costs its actions, too.' : ''}`));
};

/** "How far is Darwin from here?", "which regions are next to Victoria?", "can I drive instead of flying?" */
export const askAboutNear: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  const t = s.rules.tables, here = s.sides[0].region; if (scene.aim?.tour) return null;
  if (has(/ (drive|driving|car|bus|train|ship|ferry|boat|walk|walking|bike|road) /) && has(/ (instead|can (i|we|you)|possible|is there|other way|another way|ways|only) /) && !has(/ (lol|haha|for that|could walk|rather walk) /)) return askFirstly(said, 'There is one way to travel: “Travel here” in the tab of a region. What it costs depends on distance, weather and season.');
  const from = r.region ?? here, near = t.regions.flatMap((_, i) => (i !== from && t.near[from][i] ? [i] : [])), name = atlasRegionName(s, from);
  if (has(/ (next to|next door|neighbou?r\w*|border\w*|adjacent|beside|close to|nearby|closest|nearest) /) && has(/ (which|what|who|regions?|states?) /) && !has(/ (best|should|sites?) /)) return askFirstly(said, near.length > 0 ? `Next door to ${name}: ${atlasList(near.map(i => atlasRegionName(s, i)))}.` : `Nothing is next door to ${name}: from there every trip costs the same.`);
  if (s.over || r.region === null || r.region === here || !has(/ (how far|far away|distance|how close) /)) return null;
  return askFirstly(said, `${name} is ${t.near[here][r.region] ? 'next door' : 'not next door'}: the trip costs ${askPrice(kernelFare(s, 0, r.region))} and ${atlasActions(s, { t: 'travel', to: r.region })} today.`);
};

// ---- Goods -----------------------------------------------------------------------------------------------------------

/** "Can crafting fail?", "what happens to the parts?" */
export const askAboutFailing: AskAngle = ({ c: { s }, said, has }) => {
  const { craftChance, name } = s.sides[0].who; if (!has(/ (fail\w*|go(es)? wrong|lose|loses|lost|success\w*|succeed\w*|guaranteed|certain|certainly|risky|risk|chances?|odds|always works?|works? (always|every time)|parts back) /) || has(/ (worth|profit) /)) return null;
  return askFirstly(said, craftChance >= 1 ? `It never fails for you: the ${name} succeeds every time. The others lose the parts 1 time in 10.` : `It works ${Math.round(craftChance * 10)} times in 10. When it fails, the parts are gone.`);
};

/** "Why does the price of opals differ between regions?" */
export const askAboutPriceMap: AskAngle = ({ c: { s }, r, said, has }) => {
  const t = s.rules.tables, { good } = r; if (s.over || !has(/ (differ\w*|different|same|between|vary|varies|everywhere|elsewhere|depends?|other|another) /) || !has(/ (regions?|states?|places?|everywhere|elsewhere) /) || !has(/ (prices?|costs?|worth|pay|pays|sells?|bring|brings|dearer|cheaper|more|less) /)) return null;
  if (good === null) return askFirstly(said, 'The market has one price for the whole country. On top of it some regions pay 10% to 20% more for certain goods.', askFacts(askMapped(s).map(i => ({ i, more: askExtraPay(s, i) })).filter(x => x.more !== '').map(x => askRow(atlasRegionName(s, x.i), x.more))));
  const more = askMapped(s).map(i => ({ i, share: t.demand[i][good] - 1 })).filter(x => x.share > 0.005).sort((a, b) => b.share - a.share), top = more.filter(x => x.share >= more[0].share - 0.005), name = t.goods[good];
  return askFirstly(said, more.length === 0 ? `${name}: the same price everywhere, no region pays extra.` : `${name}: ${atlasList(top.map(x => atlasRegionName(s, x.i)))} ${top.length === 1 ? 'pays' : 'pay'} ${atlasPercent(top[0].share)} more. Otherwise the price is the same everywhere.`);
};

/** "Which goods exist in only one region?" */
export const askAboutOnlyThere: AskAngle = ({ c: { s }, said, has }) => {
  const t = s.rules.tables, mapped = askMapped(s); if (!has(/ (only|just|single|unique|exclusive\w*|nowhere else) /) || !has(/ (one|single|1) (region|state|place) | unique | exclusive\w* | nowhere else /) || !has(/ (goods?|things?|items?|find|found|exist\w*|products?) /)) return null;
  const rows = mapped.map(i => ({ i, goods: t.found[i].filter(g => mapped.every(other => other === i || !t.found[other].includes(g))) })).filter(x => x.goods.length > 0), n = atlasSum(rows.map(x => x.goods.length));
  return askOnly(said, n === 0 ? 'None: every good is found in two regions at least.' : `${atlasMany(n, 'good')} ${n === 1 ? 'is' : 'are'} found in one region only.`, askFacts(rows.map(x => askRow(atlasRegionName(s, x.i), atlasList(x.goods.map(g => t.goods[g]))))), askText('Finding is not the only way: every market sells all goods that are not made in the Workshop.'));
};

/** "I won and only got $300", "why did my prize shrink?" */
export const askAboutShrink: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  if (!has(/ (why|how come|only|just) /) || !has(/ (prizes?|got|get|won|win|paid|pays?|payout|reward|money) /) || !(has(/ (less|small\w*|shrink\w*|shrunk|shrank|lower|drop\w*|little|low|so few|down) /) || r.amount !== null)) return null;
  const last = askTries(scene.past, 0).filter(x => x.won && (r.site === null || x.site === r.site)).at(-1);
  return askFirstly(said, 'The prize follows stake and odds: the safer an attempt, the less a win pays, down to 45% of it at 85%.', ...(last ? [askFacts([askRow(`Your last win, on day ${last.day}`, `${s.rules.tables.sites[last.site].name}: ${atlasCash(last.cash)} for ${atlasCash(last.stake)} at ${atlasPercent(last.chance)}`)])] : []), askText('Up to odds of 50% a win pays in full. A larger stake pays more, and so do harder sites, a row of wins and a site you have won before.'));
};

// ---- Seasons and sites -----------------------------------------------------------------------------------------------

/** "When is spring?", "which season is best for me?", "how many sites are left this season?" */
export const askAboutSeasonDays: AskAngle = ({ c: { s }, r, said, has }) => {
  const t = s.rules.tables, last = s.rules.totalDays - 1, season = t.seasons.findIndex(name => has(new RegExp(` ${name.toLowerCase()} `))), spells = Array.from({ length: Math.ceil(last / 7) }, (_, i) => ({ season: i % t.seasons.length, from: 1 + 7 * i, to: Math.min(last, 7 + 7 * i) })); if (s.over) return null;
  const days = (x: { from: number; to: number }): string => (x.from === x.to ? `on day ${x.from}` : `from day ${x.from} to day ${x.to}`);
  if (season >= 0 && has(/ (when|what day|which day|how long until|how many days (until|till)|start\w*|begin\w*) /)) {
    const mine = spells.filter(x => x.season === season), next = mine.find(x => x.to >= s.day), name = t.seasons[season];
    return askOnly(said, !next ? `${name} is over: it was ${mine.map(days).join(' and ')}.` : next.from <= s.day ? `It is ${name.toLowerCase()} now, until ${next.to >= last ? 'the end' : `day ${next.to}`}.` : `${name} is ${days(next)}: ${atlasMany(next.from - s.day, 'day')} from now.`, askFacts([...spells.map(x => askRow(`${t.seasons[x.season]}${x.season === season ? ', the one you mean' : ''}`, days(x))), askRow(`Odds in ${name.toLowerCase()}`, askOddsOf(t, t.seasonChance[season])), askRow('Trips', askFareOf(t.seasonFare[season]))]), askText('With every new season all closed sites open again.'));
  }
  if (has(/ (which|what) /) && has(/ seasons? /) && has(/ (best|good|better|easiest) /) && r.site === null && !ASK_KINDS.some(one => has(one.words))) {
    const order = t.seasons.map((name, i) => ({ name, i, by: atlasSum(t.seasonChance[i].slice(0, t.sites.length)) / t.sites.length })).sort((a, b) => b.by - a.by);
    return askOnly(said, `${order[0].name}: your odds are ${askPoints(order[0].by)} there, on average over all sites.`, askFacts(order.map(x => askRow(`${x.name}${x.i === s.season ? ', now' : ''}`, `${askOddsOf(t, t.seasonChance[x.i])}; ${spells.filter(y => y.season === x.i).map(days).join(' and ')}`))));
  }
  if (r.region !== null || !has(/ how many /) || !has(/ (sites?|challenges?) /) || !has(/ (left|still|open|remain\w*|season|in all|altogether) /)) return null;
  const open = askMapped(s).map(i => ({ i, n: atlasOpen(s, i).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n), turn = askNextSeason(s);
  return askFirstly(said, `${atlasSum(open.map(x => x.n))} of ${t.sites.length} sites are open for you, ${open.find(x => x.i === s.sides[0].region)?.n ?? 'none'} of them here${turn === null ? '' : `. On day ${turn} all open again`}.`, askText(open.map(x => `${atlasRegionName(s, x.i)} ${x.n}`).join(', ')));
};

/** "What is the hardest site?" is about the lowest odds. */
export const askAboutHardest: AskAngle = ({ c, r, said, has }) => {
  const { s, bet } = c, t = s.rules.tables; if (s.over || !has(/ (hardest|most difficult|trickiest|toughest|riskiest|most dangerous|(worst|lowest) (odds|chances?|site|percentage)|least likely) /) || has(/ (easiest|safest|best) /)) return null;
  const offers = (r.region === null ? askMapped(s) : [r.region]).flatMap(i => atlasOpen(s, i)).map(site => atlasOffer(s, site, bet)).sort((a, b) => a.chance - b.chance || b.prize - a.prize), [low] = offers; if (!low) return null;
  return askOnly(said, `${t.sites[low.site].name} in ${atlasRegionName(s, t.sites[low.site].region)}: only ${atlasPercent(low.chance)} for you now.`, askFacts(offers.slice(0, 5).map(offer => askRow(t.sites[offer.site].name, `${atlasRegionName(s, t.sites[offer.site].region)}: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, difficulty ${t.sites[offer.site].difficulty}`))), askText('Difficulty goes from 1 to 3. Harder sites pay more, bring more experience and more points.'));
};

// ---- Regions ---------------------------------------------------------------------------------------------------------

/** "Can he take my business?" */
export const askAboutTheirs: AskAngle = ({ c: { alone, foe }, said, has }) => (!alone && has(/ business(es)? /) && has(/ (take|takes|taking|steal\w*|lose|get|buy|away|own|safe) /) && has(/ (my|mine|he|she|it|they|him|her|rival|opponent) /) && has(/ (can|could|may|will|if|safe) /) && !has(/ (should|worth|best|which|sell) /) ? askFirstly(said, `A business stays with whoever bought it: ${foe} cannot take yours, nor you its. It pays its owner whoever holds the region.`) : null);

/** "Does backing help me with the sites?", "can I back a region twice today?" */
export const askAboutBackingRules: AskAngle = ({ c: { s }, r, said, has }) => {
  const { contest } = s.rules; if (!contest || contest.lead <= 0 || s.over || (r.region !== null && kernelBackedToday(s.sides[0], r.region)) || !has(/ (back|backing|backed|influence|hold\w*) /) || has(/ (until|till|before) (it|that|this|they|i|we|\w+) (is|are|have|has|own|hold|get|gets|belongs?) /)) return null;
  if (contest.ground > 0 && !has(/ (or|than|instead|rather|versus|vs) /) && has(/ (sites?|challenges?|odds|chances?|attempts?) /) && has(/ (help|helps|better|improve\w*|raise\w*|affect\w*|matter\w*|change\w*|higher|easier) /)) { const points = Math.round(contest.ground * 100); return askFirstly(said, `Once you hold the region it does: your odds at its sites are ${points} points better, and the other side's ${points} worse.`); }
  const often = has(/ (twice|two times|more than once|how often|how many times|several times|many times|second time) /) || (has(/ again /) && has(/ (can|may|could|allowed|possible|able) (i|we|you|to|it) /) && !has(/ (he|she|it|they|him|her|rival) (\w+ )?(back|backs|backed) /));
  return often && has(/ (back|backing|backed) /) && !has(/ (get|win|take) .* back /) ? askFirstly(said, contest.once ? 'Once a day for each region. You can back another region on the same day, if you travel there.' : 'As often as you have actions and money for it.') : null;
};

/** "What does influence 3 to 2 mean?", "how much influence do I need for Victoria?", "how do I get more of it quickly?" */
export const askAboutLead: AskAngle = ({ c: { s, foe }, r, said, has }) => {
  const { contest } = s.rules; if (!contest || contest.lead <= 0 || s.over) return null;
  const pair = / (\d+) (?:to|against|vs|versus|and|v) (\d+) /.exec(` ${r.words} `), need = contest.lead;
  if (pair) { const lead = Number(pair[1]) - Number(pair[2]); return askFirstly(said, Math.abs(lead) >= need ? `A lead of ${Math.abs(lead)}: that side holds the region, because ${need} is enough.` : `Nobody holds the region: ${lead === 0 ? 'both are level' : `a lead of ${Math.abs(lead)} is too little`}, it takes a lead of ${need}.`); }
  const region = r.region ?? s.sides[0].region, lead = s.sides[0].influence[region] - s.sides[1].influence[region], name = atlasRegionName(s, region), way = `backing it adds ${contest.push} for an action, a won site 1`;
  if (has(/ (how much|how many) /) && has(/ (need|needs|needed|missing|necessary|more|must|takes?) /)) return askFirstly(said, lead >= need ? `None: ${name} is yours already, with a lead of ${lead}.` : `${need - lead} more for ${name}: ${way}.`, askText(`You have ${s.sides[0].influence[region]} there, ${foe} ${s.sides[1].influence[region]}. A lead of ${need} holds the region.`));
  return has(/ (quick\w*|fast\w*|get|gain|raise|increase|more) /) && has(/ how (do|can|could|to|would) /) ? askFirstly(said, `Quickest by backing: it adds ${contest.push} for one action where you stand. A won site adds 1.`) : null;
};

/** "Where will the star go next?" */
export const askAboutNextStar: AskAngle = ({ c: { s }, said, has }) => {
  const turn = askNextSeason(s); if (!s.rules.contest || s.rules.contest.star <= 1 || s.over || !has(/ (next|move|moves|moving|later|change|changes|after|then) /) || !has(/ (where|which|when|will|does|know) /) || has(/ (should|worth|take) /)) return null;
  return askFirstly(said, turn === null ? 'Nowhere any more: it stays until the end.' : `On day ${turn} it moves to another region, drawn by chance: nobody knows before.`);
};

/** "Is it still worth taking a region for the last two days?" */
export const askAboutStillWorth: AskAngle = ({ c: { s }, r, said, has }) => {
  const { contest } = s.rules, nights = s.rules.totalDays - s.day; if (!contest || contest.lead <= 0 || s.over || !has(/ (last|still|left|now|late|remaining|only|end) /) || !has(/ (worth|sense|point|bother|pay|pays) /) || !has(/ (days?|nights?|late|now|end|still) /)) return null;
  const region = r.region ?? s.sides[0].region, name = atlasRegionName(s, region), pay = kernelIncome(s, region), lead = s.sides[0].influence[region] - s.sides[1].influence[region], price = kernelBackingPrice(s, 0), n = Math.max(0, Math.ceil((contest.lead - lead) / contest.push)), time = nights === 1 ? 'tonight' : `for ${nights} more nights`;
  if (s.rules.goal === 'regions') return askFirstly(said, 'Now more than ever: the regions held after the last day decide this match.');
  const late = contest.income.length - 1; if (has(/ (last|end|late) /) && s.chapter < late) { const cost = Math.round(kernelRise(s.rules, contest.backing, late) * s.sides[0].who.talents.claim); return askFirstly(said, `Worth it: in the last season a region pays ${atlasCash(kernelRise(s.rules, contest.income, late))} a night, and one backing then costs ${cost > 0 ? atlasCash(cost) : 'you no money'}.`); }
  return askFirstly(said, n === 0 ? `${name} is yours already: it pays ${atlasCash(pay)} a night ${time}, without any more cost.` : `${pay * nights > n * price ? 'Still worth it' : 'Hardly'}: ${name} pays ${atlasCash(pay)} a night ${time}, and taking it needs ${atlasMany(n, 'backing')}, ${price > 0 ? atlasCash(n * price) : 'no money'} and ${atlasMany(n, 'action')}.`);
};

// ---- The other side, the adviser and other matches -------------------------------------------------------------------

/** "How do you know what the rival will do?" */
export const askAboutKnowing: AskAngle = ({ c: { alone, foe }, said, has }) => (!alone && has(/ how (do|can|could|would) (you|the adviser|it) (really |actually )?(know|tell|guess|predict|see) | (how sure|how certain|are you sure|sure about|where do you know) /) ? askFirstly(said, `I do not know it, I work it out: from what everybody can see of ${foe}, and from how its level usually plays.`) : null);

/** "Does the rival remember earlier games?" */
export const askAboutMemory: AskAngle = ({ c: { alone, foe }, said, has }) => (!alone && has(/ (remember\w*|memory|learn\w*|know|knows|used to) /) && has(/ (earlier|last|previous|old|older|other|past|former|before) (game|games|match|matches|time|times|round|rounds) | (games|matches) before | from (game|match) to (game|match) /) ? askFirstly(said, `It knows nothing of earlier matches: ${foe} begins every one afresh, with only what happens in it.`) : null);

/** "Why do you always say sell first?" */
export const askAboutSellFirst: AskAngle = ({ said, has }) => (has(/ (sell|selling) /) && has(/ (always|first|before|every time) /) ? askFirstly(said, 'Selling takes no action, and the money can work at a site today instead of lying in the bag.') : null);

/** "Should I put all my money on one site?" */
export const askAboutAllIn: AskAngle = ({ c: { s, bet }, said, has }) => {
  if (s.over || !has(/ (all|everything|whole|entire|all in) /) || !has(/ (money|cash|in|on|bet|stake|put) /) || has(/ (regions?|states?|not all) /)) return null;
  const limit = Math.max(...s.rules.tables.sites.map((_, k) => kernelStakeLimit(s, 0, k))), cash = Math.floor(s.sides[0].cash);
  return askFirstly(said, cash > limit ? `You cannot: one attempt takes ${atlasCash(limit)} at most, and you have ${atlasCash(cash)}.` : `Rather not: when it fails, nothing is left for the next one. I would stake ${atlasCash(Math.min(bet, cash))}.`);
};

/** "When is the best time to sell?" with nothing to sell, or no good named */
export const askAboutWhenSell: AskAngle = ({ c: { s }, r, said, has }) => (s.over || r.good !== null || s.sides[0].goods.some(n => n >= 1) || !has(/ (when|best time|right time|good time|best moment|right moment) /) || !has(/ (sell|selling) /) ? null
  : askFirstly(said, 'Right away, unless a region you are about to visit pays 10% to 20% more for it. Selling takes no action.', askText('Prices move by a few percent from day to day, and nobody can know which way. Money in hand can win at a site today.')));

/** Questions about a business in a match that has none */
export const askAboutNoBusiness: AskAngle = ({ c: { s, old }, said, has }) => (old || s.rules.assets || (s.rules.contest?.owners ?? 0) > 0 || !has(/ (business(es)?|winery|apartments?|cafe|lodge|station|surf school|research lab|mining outpost|investments?|invest) /) ? null
  : askOnly(said, 'There is no business to buy in this match.', askText('The rule “Businesses” is off here, so regions sell none. You can switch it on at the setup of the next match; in Contested Australia every region has one.')));

/** "Why does my win chance jump up and down?" */
export const askAboutJumps: AskAngle = ({ c: { s, alone }, said, has }) => (alone || s.over || !has(/ (jump\w*|up and down|swing\w*|fluctuat\w*|all the time|constantly|every (day|move|time|turn)|so (much|often)|keeps (changing|moving)) /) || !has(/ (chances?|percent\w*|line|odds|it) /) ? null
  : askFirstly(said, 'Every result moves it: a win or a loss of yours, what the other side does, and the weather and prices of a new day.'));

/** "How do I beat the Scientist?" */
export const askAboutBeating: AskAngle = ({ c, r, has }) => (c.alone || c.s.over || !has(/ (beat|beating|defeat|outplay|win against|stop) /) || (r.who !== null && r.who !== c.foe) ? null : askAbout(c, r, 'plan/win'));

/** "What is the plan without flying?" */
export const askAboutStaying: AskAngle = ({ c, r, has }) => (c.s.over || c.scene.wait !== '' || r.region !== null || r.regions.length > 0 || !has(/ (fly|flying|flights?|travel\w*|trips?|moving|leaving|going away) /) ? null : askAbout(c, r, 'region/stay'));

/** "Stop when I have less than $500", "only stake $200 at most", "play until I am ahead" */
export const askAboutLimits: AskAngle = ({ c, r, said, has }) => {
  const { s, old, scene } = c, sum = r.amounts.find(n => n > 0); if (old || s.over || scene.wait !== '') return null;
  if (has(/ until (i|we) (am|are|have|get|lead|win) /)) return askFirstly(said, 'It cannot wait for that: it plays the days you choose, and hands back early when one of your limits is reached.');
  if (sum === undefined || r.about !== 'limits') return null;
  if (has(/ (stake|stakes|staking|bet|bets|per attempt|per site|on one|each time) /)) return askFirstly(said, `Set “Stake at most” in its window: ${atlasList(pilotCaps(atlasStakes(s, null).options).map(one => askLower(one.label)))} are the choices.`);
  return askAbout(c, r, 'handover/on');
};

/** "What if I ignore the decision?", "does the decision cost an action?" */
export const askAboutDeciding: AskAngle = ({ c: { s, foe }, said, has }) => {
  if (!s.rules.contest || s.over) return null;
  if (has(/ (ignore|ignoring|skip|skipping|not (decide|choose|answer|pick)|without (an answer|deciding|answering|choosing)|(do i|i do not) (really )?(have|need) to|must i|leave it|refuse|do nothing) /)) return askFirstly(said, `You may leave it: no answer changes nothing for you, and ${foe} still gives its own.`);
  return has(/ (actions?|cost|costs|free|pay|price) /) ? askFirstly(said, 'Deciding takes no action, unless the answer itself says so.') : null;
};

/** "What is Contested Australia?", "what is the Grand Tour?", "is there a campaign?", "how do I play the same match again?", "what happens after I win?", "can I change the length?" */
export const askAboutKindsOfMatch: AskAngle = ({ c: { s, old }, said, has }) => {
  const trial = has(/ (contested|trial) /), classic = has(/ classic /), start = `on the ${old ? 'main menu' : 'start page'}`;
  if ((trial || classic) && !has(/ (region|influence|backing|site) /)) return askOnly(said, trial && (classic || has(/ (difference|different|differ|normal|ordinary|usual) /)) ? 'Classic: each plays for itself. Contested: one map for both, sites close for both, and regions pay every night.' : classic ? 'Classic: each of you plays for yourself on the same map, and neither can take a site from the other.' : 'Contested Australia: one map for both. A site one of you wins closes for the other, and regions pay every night.', askFacts([
    askRow('Classic', 'your wins close sites only for you, holding a region pays nothing, and the rival never gets in your way, except over regions where they count'), askRow('Contested Australia', 'sites, regions and businesses exist once for both; influence holds a region; a star region pays double; once a season both decide something')
  ]), askText(`You choose between them ${start} before a match against a rival, under “Match”. This match is ${s.rules.contest ? 'contested' : 'a Classic one'}.`));
  if (has(/ (grand tour|the tour|a tour|tour mode) /)) return askOnly(said, 'Grand Tour: race a rival for a stamp from every region, then win the final in Canberra.', askText(`You choose it ${start} as the kind of match. A stamp is one won site in a region.`));
  if (has(/ scenarios? /) && has(/ (what|which|is there|are there|how) /)) return askOnly(said, 'A scenario is a prepared start with goals of its own.', askText(`You choose one ${start} as the kind of match: each says what it begins with and what you have to reach.`));
  if (has(/ (campaign|story|story mode|chapters?|career) /)) return askOnly(said, `There is one: ${CAMPAIGN_CHAPTER_COUNT} matches in a row, each with terms of its own.`, askText('Switch “Campaign” on in the settings; it then stands in the menu of the start page.'), askDo([askSeek('Campaign', 'Find “Campaign”')]));
  if (has(/ (past|old|earlier|previous|finished|last|other) (matches|games|results|scores) /) && has(/ (where|find|see|look|show|list|kept|saved|stored) /)) return askOnly(said, 'Under “Past matches” in the menu of the start page, once that setting is on.', askText('It keeps your results, your bests and the match numbers on this device.'), askDo([askSeek('Past matches', 'Find “Past matches”')]));
  if ((has(/ (same|exact|identical|replay|repeat|rematch) /) || has(/ (play|have|get) (this|it|that) (\w+ )?again /)) && has(/ (match|game|one|map|seed|start|number|this|it|that) /) && !has(/ (site|character|mistake|(start|begin|starting|beginning|restart) (\w+ )?(\w+ )?(over|again|new|fresh)) /)) return askFirstly(said, 'The same match again: “Play again” under “Past matches”, or its match number at the setup.', askText('“Past matches” stands in the menu of the start page once that setting is on. The match number is at the setup under “Adjust the rules”: the same number and the same choices deal the same match.'));
  if (!s.over && has(/ (after|when|once|if) (i|we|you) (have )?(win|won|finish\w*|lose|lost) /) && has(/ (what|happens?|then|over|go on|next) /)) return askFirstly(said, 'Then you see why the match ended as it did, and you can play on from any morning or start another one.');
  return !s.over && has(/ (change|switch|set|adjust|make|shorten|extend|edit) /) && has(/ (rules?|length|longer|shorter|days|goal|win condition|number of actions|mode) /) ? askFirstly(said, 'Not in a running match: its rules, length and goal are chosen before the next one, at the setup.') : null;
};
