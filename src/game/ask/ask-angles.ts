// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, LOAN_AMOUNT, LOAN_INTEREST_RATE, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasBlock } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { RULE_FARE_FAR, RULE_FARE_NEAR, RULE_FARE_TASMANIA } from '../../kernel/arithmetic';
import { KERNEL_TALENTS, kernelCharacter, type KernelCharacter, kernelCopy, type KernelState } from '../../kernel/state';
import { KERNEL_SPACE, kernelChance, kernelFare, kernelHolder, type KernelMove, kernelStakeLimit } from '../../kernel/play';
import { atlasCash, atlasList, atlasMany, atlasOffer, type AtlasOffer, atlasPlus } from '../play/atlas-quotes';
import {
  atlasBagWorth, atlasChance, atlasChoices, atlasGoalWords, atlasOpen, atlasRecipes, atlasRegionName, atlasSameMove, atlasStepsOf, atlasSum, atlasTenths,
  atlasWorth,
} from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import { type AskRequest } from './ask-request';
import {
  ASK_NO_REQUEST, askA, askButton, askCountsMoney, askDo, askFacts, askHead, askLower, askMapped, askMoney, askMoneyRows, askOffers, askPoints, askRow,
  type AskSaid, askShort, askSite, type AskTable, askText, askTries, askUpper,
} from './ask-parts';
import { ASK_PILOT, askMain, askSayOwn, askSayWays } from './ask-moves';
import { askSayGoods } from './ask-map';
import { askFareOf, askOddsOf, askTalentsNow, askTalentsOf } from './ask-rules';
import { askClosedBy } from './ask-contest';
import { askSeek } from './ask-screen';
import {
  askAboutBags, askAboutBoxes, askAboutBulk, askAboutBuying, askAboutDice, askAboutFinds, askAboutGift, askAboutGoal, askAboutGoing, askAboutHurt,
  askAboutItsRuin, askAboutLastDay, askAboutLastLoan, askAboutLeast, askAboutLevel, askAboutLost, askAboutLucky, askAboutMaking, askAboutMarket,
  askAboutNamed, askAboutOrder, askAboutOwing, askAboutPercent, askAboutPeriod, askAboutPerson, askAboutPlanTab, askAboutPurse, askAboutRank,
  askAboutRating, askAboutRolling, askAboutSafer, askAboutSeasons, askAboutSigns, askAboutSky, askAboutSpots, askAboutStuck, askAboutTravel,
  askAboutTrust, askAboutTrying, askAboutTwice, askAboutTwoOdds, askAboutValued, askAboutWage, askAboutWay, askAboutWho, askAboutWhose, askOnly,
} from './ask-replies';
import {
  askAboutADayThen, askAboutBestMove, askAboutCount, askAboutDays, askAboutFound, askAboutGave, askAboutInRow, askAboutItsDay, askAboutItsLand,
  askAboutItsLoans, askAboutPoints, askAboutSpent, askAboutStreak, askAboutThatDay, askAboutToday, askAboutTries, askAboutUntried,
} from './ask-past';
import {
  askAboutAllIn, askAboutBackingRules, askAboutBeating, askAboutDeciding, askAboutDevices, askAboutDue, askAboutEarly, askAboutFailing, askAboutFareLater,
  askAboutHardest, askAboutJumps, askAboutKinds, askAboutKindsOfMatch, askAboutKnowing, askAboutLead, askAboutLevelUp, askAboutLimits, askAboutMapSigns,
  askAboutMemory, askAboutMinus, askAboutNear, askAboutNextStar, askAboutNoBusiness, askAboutOnlyThere, askAboutOwnPlay, askAboutPriceMap,
  askAboutReserve, askAboutSeasonDays, askAboutSellFirst, askAboutShrink, askAboutStaying, askAboutStillWorth, askAboutStranded, askAboutTheirs,
  askAboutTimes, askAboutTired, askAboutWhenSell, askAboutWorking,
} from './ask-plain';
import {
  askAboutAverage, askAboutBestThere, askAboutBetween, askAboutBothDays, askAboutCannotGo, askAboutCaring, askAboutFinished, askAboutFreeTrip,
  askAboutHowLong, askAboutHowManyLand, askAboutInfluenceWon, askAboutItsChoice, askAboutLandPoints, askAboutLeaving, askAboutMatchTime, askAboutMyDay,
  askAboutMyTurn, askAboutNewsAgain, askAboutOnlyMeans, askAboutOwnerPay, askAboutPercentSigns, askAboutPointsLeft, askAboutReopen, askAboutSaving,
  askAboutStillToCome, askAboutThenMine, askAboutTomorrowsPlan, askAboutTooDear, askAboutWeakest, askAboutWentWrong, askAboutWhyEver,
} from './ask-moment';
import {
  askAboutAnswering, askAboutArrows, askAboutAsking, askAboutBackingPrice, askAboutBackOrTry, askAboutBetMore, askAboutChangedOdds, askAboutCheapest,
  askAboutCounting, askAboutEasier, askAboutEvenings, askAboutEvents, askAboutExtraPrice, askAboutFar, askAboutFuture, askAboutGap, askAboutHalves,
  askAboutHonesty, askAboutHowManyGood, askAboutIfItComes, askAboutIfItIsRuined, askAboutInfluence, askAboutItsActions, askAboutItsAnswer,
  askAboutItsSites, askAboutItsTrips, askAboutLeavingOpen, askAboutLostLead, askAboutMaximum, askAboutMayBack, askAboutMoneyLater, askAboutMostOpen,
  askAboutMyChances, askAboutMyGround, askAboutNeeding, askAboutNoLoan, askAboutNow, askAboutOpenCards, askAboutOption, askAboutOversold, askAboutOwning,
  askAboutPaidAway, askAboutPilotPurse, askAboutPointsFor, askAboutProtecting, askAboutRatio, askAboutRiskToday, askAboutRoom, askAboutSameSite,
  askAboutSignAt, askAboutSitePoints, askAboutSkills, askAboutSkipping, askAboutStar, askAboutTheEnd, askAboutThenAndNow, askAboutTryAgain,
  askAboutWayBack, askAboutWeekdays, askAboutWhatCosts, askAboutWhenBack, askAboutWhoIsBetter, askAboutWorthWord,
} from './ask-everyday';
import { askPointed } from './ask-point';
// </imports>
// ============================================================================
// ASK: THE SIDE A QUESTION COMES FROM
// ============================================================================
// "What uses up an action?" is one topic, but people ask it from many sides: does selling take one, do unused ones carry
// over, what about the second trip of a day? What the topic says is right for all of them, but the direct reply has to
// come first. Every entry below recognises one side by its words and gives that reply; what the topic says in general
// stays below it. An entry that does not fit the match or the words says nothing, and the topic answers as always.
// ============================================================================

export interface AskSide { readonly c: AskTable; readonly r: AskRequest; readonly said: AskSaid; readonly has: (words: RegExp) => boolean }
export type AskAngle = (side: AskSide) => AskSaid | string | null;

/** A new title. The one the topic would have had becomes the first line; `before` stands above it. */
export const askFirstly = (said: AskSaid, title: string, ...before: AtlasBlock[]): AskSaid => ({ ...said, title, blocks: [...before, askText(said.title), ...said.blocks] });
/** The same without the old title, where the new one says it already. */
export const askRetitled = (said: AskSaid, title: string, ...before: AtlasBlock[]): AskSaid => ({ ...said, title, blocks: [...before, ...said.blocks] });
/** How often something happens: "1 time in 25", "38 times in 100". */
const askRate = (share: number): string => (share >= 0.3 ? `${Math.round(share * 100)} times in 100` : `1 time in ${Math.round(1 / Math.max(0.001, share))}`);

// ---- Days, actions and turns -----------------------------------------------------------------------------------------

/** "If I end the day with one left, do I get four tomorrow?", "but selling costs me one of my three, no?" */
const askAboutActions: AskAngle = ({ c: { s }, r, has }) => {
  if (!s.rules.limited) return null;
  const cost = s.rules.costs[0], { stride, second } = s.sides[0].who.talents, a = (n: number): string => (n > 0 ? atlasMany(n, 'action') : 'no action');
  const lost = `Actions do not carry over: what is left tonight is lost${s.day >= s.rules.totalDays - 1 ? '' : `, and tomorrow you have ${s.rules.actions[0]} again`}.`;
  if (has(/ (carry|carries|carried|roll|rolls|rollover|unused|leftovers?) /) || (has(/ (tomorrow|next (day|morning)|overnight) /) && has(/ (left|use|uses|used|using|get|gets|have|spare|actions?|moves?|goes|turns?|one|two) /))) return lost;
  const says = r.kind !== 'explain' ? [] : ([
    [/ (sell|sells|selling|sold|sale|sales) /, cost.sell > 0 ? `Selling takes ${a(cost.sell)}.` : 'Selling takes no action: it works at any time of your turn, also with none left.'],
    [/ (travel\w*|trips?|fly|flies|flying|flights?|journeys?) /, stride ? `Your first trip of a day takes no action, every further one ${a(cost.travel)}.` : `A trip takes ${a(cost.travel)}.`],
    [/ (craft\w*|making something|make something|workshop|build\w*) /, `Making something takes ${a(cost.craft)}, and so does buying each kind of part.`],
    [/ (buy|buys|buying|purchase\w*|shopping) /, `Buying takes ${a(cost.buy)} for each kind of good, however many you buy.`],
    [/ (work|works|working|jobs?|wages?) /, `Working takes ${a(cost.work)}.`],
    [/ (backing|back (a|the|my|this|one|that) (region|state)) /, `${atlasByInfluence(s) ? 'Backing' : 'Staking on'} a region takes ${a(cost.stake)}.`],
    [/ (borrow\w*|loans?|repay\w*|paying back|pay back|debts?) /, 'Borrowing and paying back take no action.'],
    [/ (challenges?|sites?|attempts?|try|tries|trying|retry) /, `Every attempt takes ${a(cost.challenge)}, won or lost${second >= 0 ? `. The second try that ${s.sides[0].who.ability} gives you takes none` : ''}.`]
  ] as const).filter(([words]) => has(words)).map(([, text]) => text);
  if (says.length > 0) return says.slice(0, 2).join(' ');
  return has(/ (lose|loses|lost|losing|waste|wastes|wasted|wasting|expire|expires|save|saves|saving|store|keep|bank) /) && has(/ (not (use|used|using)|spare|left|rest) /) ? lost : null;
};

/** "What does End day actually do?", "how come it gets a go when I still had stuff to do?", "who has the last move?" */
const askAboutTurns: AskAngle = ({ c: { s, alone, foe }, has }) => {
  if (s.over) return null;
  const last = s.rules.totalDays - 1, then = s.day >= last ? 'and then the match is decided' : `then the night comes, and day ${s.day + 1} begins`;
  if (!alone && has(/ (very last|last move|last word|last turn|final move|goes last|moves last|plays last|day 29) /)) return `${foe} has the last move: you begin every day and it plays after you, on day ${last} too.`;
  if (has(/ (button|end (the |my )?(day|turn)|press|pressing|click|clicking|happens?) /) && has(/ (what|does|happens?|if) /)) return alone ? `It ends your day: ${then}.` : `It ends your day: ${foe} plays its moves, ${then}.`;
  if (!alone && has(/ (two|2|three|3|several|twice|many|so much|more than one) /) && has(/ (regions?|states?|trips?|places?|moves?|things?|times|challenges?|sites?) /)) return `${foe} has ${atlasMany(s.rules.actions[1], 'action')} a day${s.rules.actions[1] === s.rules.actions[0] ? ', as you have' : ''}, and a trip takes one of them, like an attempt${s.sides[1].who.talents.stride ? '. The first trip of its day takes none' : ''}.`;
  return !alone && has(/ (still|already|unfinished|not (done|finished|over)|stuff|before i) /) ? `You end the day, and then it is ${foe}'s turn, also when you still have actions left.` : null;
};

/** "How long does a whole game take? My train comes in 20 minutes." */
const askAboutLength: AskAngle = ({ c: { s }, has }) => (s.over || has(/ (until|till|left|before|season|remain\w*|still|when) /) || !(has(/ (hours?|minutes?|mins?|real time|train|bus) /) || (has(/ how long /) && has(/ (game|match|take|takes|last|lasts|whole|play|finish|is it) /))) ? null
  : `The match has ${s.rules.totalDays - 1} days, ${s.rules.totalDays - s.day} of them left, and you can stop at any time: it is saved and waits for you.`);

/** What somebody likes, and the sites that are it. */
export const ASK_KINDS: ReadonlyArray<{ readonly name: string; readonly words: RegExp; readonly fits: (site: { readonly name: string; readonly type: string }) => boolean }> = [
  { name: 'the beach', words: / (beach|beaches|surf|surfing|swim|swimming|water|sea|ocean|dive|diving|snorkel\w*|coast|waves?) /, fits: site => /surf|swim|dive|reef/i.test(site.name) },
  { name: 'animals', words: / (animals?|wildlife|creatures?|critters?) /, fits: site => site.type === 'wildlife' },
  { name: 'museums and history', words: / (museums?|history|historic\w*|culture|cultural|educational|learning) /, fits: site => site.type === 'educational' },
  { name: 'the outdoors', words: / (hik\w+|mountains?|walking|walks|nature|national parks?|outdoors?|climb\w*|sporty|sports?|active|adventure\w*) /, fits: site => site.type === 'physical' },
  { name: 'wine and markets', words: / (wine|wines|drink\w*|food|foodie|eating|social|party) /, fits: site => site.type === 'social' }
];

/** "It is winter now, is the beach still any good?" */
const askAboutSeason: AskAngle = ({ c: { s }, said, has }) => {
  const t = s.rules.tables, season = t.seasons.findIndex(name => has(new RegExp(` ${name.toLowerCase()} `)));
  if (season < 0 || has(/ (when|how (many|long)|which day|what day|until|till) /)) return null;
  const kind = ASK_KINDS.find(one => has(one.words)), sites = t.sites.flatMap((site, k) => (!kind || kind.fits(site) ? [k] : [])), of = (k: number): number => t.seasonChance[season][k] ?? 0, shift = atlasSum(sites.map(of)), same = sites.filter(k => of(k) * shift > 0), most = same.length > 0 ? of([...same].sort((a, b) => Math.abs(of(b)) - Math.abs(of(a)))[0]) : 0, odds = kind ? `${askPoints(most)} at ${same.length === sites.length ? `all ${sites.length} such sites` : `${same.length} of ${sites.length} such sites`}` : askOddsOf(t, t.seasonChance[season], sites), name = t.seasons[season];
  const at = (k: number, when: number): string => atlasPercent(kernelChance({ ...s, season: when }, 0, k)), rows = !kind ? [] : [askFacts(sites.slice(0, 6).map(k => askRow(`${t.sites[k].name}, ${atlasRegionName(s, t.sites[k].region)}`, season === s.season ? `${at(k, season)} now` : `${at(k, season)} in ${name.toLowerCase()}, ${at(k, s.season)} now`)))];
  return askFirstly(said, !kind ? `${name}: ${odds}.` : `${name} is ${shift < -0.005 ? 'worse' : shift > 0.005 ? 'better' : 'no different'} for ${kind.name}${Math.abs(shift) > 0.005 ? `: ${odds}` : ''}.`, ...rows);
};

/** "Where does it rain today?" */
const askAboutWeather: AskAngle = ({ c: { s }, has }) => (has(/ (where|which (regions?|states?|places?)|everywhere|whole (map|country)|all (the )?(regions|states)) /) ? `Everywhere: the weather is the same in every region. ${s.rules.tables.weathers[s.weather] ?? 'Average weather'} today.` : null);

// ---- Stakes, odds and luck -------------------------------------------------------------------------------------------

/** "Do I win more easily if I bet more?", "if I win, does the stake come back, too?" */
const askAboutStake: AskAngle = ({ r, said, has }) => ((r.about === 'stake' || has(/ (stakes?|bets?|betting|put|putting|money|cash|dollars?|bucks|risk|invest\w*|amount|wager|raise) /)) && has(/ (chances?|odds|likel\w+|easi\w+|easy|better|percent\w*|probability|success\w*|harder|win more) /) && has(/ (more|bigger|higher|larger|big|high|large|small\w*|less|lower|low|put|bet|bets|betting|stake|stakes|raise|raising|amount|size|increase\w*|double) /) ? askRetitled(said, 'Only the prize grows: a larger stake does not change your odds.')
  : has(/ (back|keep|keeps|return\w*|refund\w*) /) && has(/ (win|won|winning|wins|works?) /) ? askRetitled(said, 'You keep the stake when you win, and the prize comes on top.')
    : has(/ (back|keep|return\w*|refund\w*) /) && has(/ (lose|lost|losing|loses|fail\w*) /) ? askRetitled(said, 'When you lose, the stake is gone. When you win, you keep it, and the prize comes on top.') : null);

/** "85% and I STILL lost??? This thing is rigged", "it said 80% and I failed twice, are these numbers even real?" */
const askAboutLuck: AskAngle = ({ c: { scene }, r, said, has }) => {
  const fair = has(/ (rigged|real|honest\w*|normal|true|fake|lie|lies|lying|scam|cheat\w*|trust|correct|accurate|broken|bugged?|fixed|fair|unfair|joke|believe|possible|how can|how come|how is|mean anything) /), missed = has(/ (fail|fails|failed|failing|lost|lose|loses|loose|losing|miss|missed|went wrong|did not work|twice|row) /);
  const top = r.percent !== null && r.site === null && scene.ahead.chance !== null && Math.abs(scene.ahead.chance * 100 - r.percent) < 1; // the win chance: no attempt failed at that
  if (r.percent !== null && r.percent >= 1 && r.percent <= 99 && !top && (fair || missed)) {
    const fails = 1 - r.percent / 100, three = has(/ (three|3|thrice) /), again = three || has(/ (twice|two|2|second|again|row|both|times) /), why = r.kind === 'why' ? ', and this was one of them: bad luck, not a trick.' : ': that is bad luck, not a trick.';
    return askFirstly(said, `${askUpper(askA(1 - fails))} chance fails ${askRate(fails)}${again ? `, and ${three ? 'three times' : 'twice'} in a row ${askRate(fails ** (three ? 3 : 2))}: that is bad luck, not a trick.` : why}`);
  }
  const tries = askTries(scene.past, 0);
  return fair && tries.length > 0 && r.kind === 'why' ? askFirstly(said, `The odds are honest: they promised you ${atlasTenths(atlasSum(tries.map(x => x.chance)))} wins in ${atlasMany(tries.length, 'attempt')}, and you have ${tries.filter(x => x.won).length}.`) : null;
};

/** "How could I improve my odds at the museum?" */
const askAboutBetterOdds: AskAngle = ({ c, r, said, has }) => {
  const { s } = c, t = s.rules.tables, site = askSite(c, r) ?? t.sitesIn[s.sides[0].region][0];
  if (s.over || r.sites.length > 1 || has(/ (why|than) /) || !has(/ (improve|better|raise|raising|increase|increasing|up|higher|boost|help|helps|grow) /)) return null;
  const now = kernelChance(s, 0, site), as = (change: (x: KernelState) => void): number => { const x = kernelCopy(s); change(x); return kernelChance(x, 0, site); }, skies = [0, 1, 2, 3].map(weather => ({ weather, chance: kernelChance({ ...s, weather }, 0, site) })).sort((a, b) => b.chance - a.chance), [sky] = skies;
  const level = as(x => { const side = x.sides[0]; side.level++; side.stats = side.stats.map(n => n + 1) as typeof side.stats; }), rested = as(x => { x.sides[0].tired = 0; }), more = (chance: number): string => `${atlasPercent(chance)} instead of ${atlasPercent(now)}`;
  const rows = [level > now + 0.005 ? askRow('One level higher', more(level)) : null, sky.chance > now + 0.005 ? askRow(`In ${(t.weathers[sky.weather] ?? 'better').toLowerCase()} weather`, more(sky.chance)) : null, rested > now + 0.005 ? askRow('Not tired', more(rested)) : null];
  return askFirstly(said, rows.every(row => row === null) ? `${askUpper(atlasSiteAs(t.sites[site].name))} is at its ceiling already: ${atlasPercent(now)}.` : 'Rise in level by winning sites, wait for the right weather, and choose sites that suit you.', ...(rows.some(row => row !== null) ? [askHead(`At ${atlasSiteAs(t.sites[site].name)}`), askFacts(rows)] : []));
};

/** "I have 1200. Better three small bets or one big one?" */
const askAboutSpreading: AskAngle = ({ c, r, has }) => {
  if (c.s.over || !(has(/ (small\w*|little|several|many|split\w*|spread\w*|few) /) || has(/ (two|three|four|2|3|4) (\w+ )?(bets?|stakes?|attempts?|tries|wagers?) /)) || !has(/ (big|bigger|large|larger|one|single|all) /)) return null;
  const { s, bet } = c, side = s.sides[0], sum = r.amounts.find(n => n >= 2 * MINIMUM_WAGER) ?? Math.floor(side.cash), open = atlasOpen(s, side.region), most = open.length > 0 ? Math.max(...open.map(site => kernelStakeLimit(s, 0, site))) : bet;
  return sum > most ? `Several: one attempt takes ${atlasCash(most)} at most, and the rest of the money can win at another site.` : `On average it is the same: several small stakes go up and down less, but each of them takes an action.`;
};

/** "What is the worst that can happen if I fail: all my money?" is `site/lose`; "is the second try free?" is the ability. */
const askAboutAbility: AskAngle = ({ c, r, said, has }) => {
  const { s } = c, self = r.who === null || r.who === s.sides[0].who.name, talents = askTalentsNow(s), who = self ? s.sides[0].who : r.who === s.sides[1].who.name ? s.sides[1].who : kernelCharacter(r.who, talents?.[r.who!]), { sure, second } = who.talents;
  const gifts: ReadonlyArray<readonly [RegExp, (gift: KernelCharacter['talents']) => boolean]> = [
    [/ (cheap\w*|flights?|fares?|travel\w*|trips?|fly|flying|tickets?) /, gift => gift.fare < 1 || Boolean(gift.stride)], [/ (retry|retries|second (try|chance|go|attempt)) /, gift => gift.second >= 0],
    [/ (sure|certain|guaranteed) (win|wins|thing|site) /, gift => gift.sure > 0], [/ (sells?|selling|sale|sales|prizes?|profits?) /, gift => gift.prize > 1 || gift.sale > 1]
  ];
  const named = r.who === null ? undefined : gifts.find(([words]) => has(words)); // "the Businessman gets cheaper flights, doesn't he?"
  if (named && !named[1](who.talents)) {
    const owner = Object.keys(KERNEL_TALENTS).map(name => kernelCharacter(name, talents?.[name])).find(one => named[1](one.talents));
    if (owner) return askFirstly(said, `That is the ${owner.name}, not the ${who.name}: ${askLower(askTalentsOf(owner, false).split(/(?<=\.) /).sort((a, b) => Number(/%|half|cost/i.test(b)) - Number(/%|half|cost/i.test(a))).find(text => (named === gifts[0] ? /trip|fare|cost/i.test(text) : true)) ?? '')}`);
  }
  return self && !s.over && (sure > 0 || second >= 0) && !has(/ (should|remind|what was) /) && has(/ (back|tomorrow|how often|every day|once|refill\w*|reset\w*|recharge\w*|used|used up|per day|a day) | when (can|do|does|will|is) | (can|could|may) i .* again /) ? `${who.ability} comes back every morning: one use a day, ${s.sides[0].abilityLeft >= 1 ? 'and today\'s is still ready' : 'and today\'s is used up'}.` : null;
};

// ---- Money -----------------------------------------------------------------------------------------------------------

/** "Six days in and I am poorer than at the start. What is the trick?", "how do broke people get money in this game?" */
const askAboutEarning: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, side = s.sides[0], here = side.region, broke = has(/ (broke|poor|penniless|skint|(no|without|little|out of|almost no|any) (money|cash)|nothing left) /), how = has(/ (trick|tricks|secret|secrets|tips?|in general|generally|usually|normally|in this game|reliable|reliably|basics?|how (do|does|can) (people|you|one|anyone|somebody|anybody)|ways? to|best way|fastest|quickest|steady|make money here|poorer) /);
  if (s.over || scene.aim || (!broke && (!how || r.amount !== null || has(/ (now|today|right now|tonight|this turn|next) /)))) return null;
  const went = has(/ (poorer|lost|losing|less|down|drain\w*|started|start|gone) /) ? askMoney(scene.past, s, 0).filter(([, n]) => n <= -100).sort((a, b) => a[1] - b[1]).slice(0, 2) : [], cost = went.length > 0 ? [askText(`What cost you most so far: ${atlasList(went.map(([label, n]) => `${label.toLowerCase()} ${atlasPlus(n)}`))}.`)] : [], now = [askHead('What I would do now'), askText(said.title), ...said.blocks];
  if (broke) {
    const worth = atlasBagWorth(s), easy = atlasOpen(s, here).map(site => atlasOffer(s, site, MINIMUM_WAGER)).sort((a, b) => b.chance - a.chance)[0];
    return { ...said, title: 'With little money: sell what you carry, stake small at good odds, and work or borrow only when nothing else is left.', blocks: [askFacts([
      askRow('Goods', worth > 0 ? `sell for ${atlasCash(worth)} here, without an action` : 'every trip finds some, and selling takes no action'), askRow('Small stakes', easy ? `${atlasCash(MINIMUM_WAGER)} at ${atlasSiteAs(s.rules.tables.sites[easy.site].name)}: ${atlasPercent(easy.chance)} to win ${atlasCash(easy.prize)}` : `from ${atlasCash(MINIMUM_WAGER)} on, at the best odds you find`),
      askRow('Work', `${atlasCash(V101_WORK_WAGE)} for an action, with nothing at risk`), askRow('A loan', `${atlasCash(LOAN_AMOUNT)} at once, for ${atlasCash(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE))} every night`), askRow('Watch out', `${BANKRUPTCY_STREAK_DAYS} nights in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)} end the match`)
    ]), ...cost, ...now] };
  }
  return { ...said, title: s.rules.contest ? 'Win sites, hold regions that pay every night, and sell what you find.' : 'Win the sites that pay best, sell what you find, and move on when the next region pays more.', blocks: [...askSayWays(c).blocks.slice(0, 1), ...cost, ...now] };
};

/** "My money went down and I did not even buy anything." */
const askAboutLess: AskAngle = ({ c: { scene }, said, has }) => {
  const night = scene.past.nights[scene.past.nights.length - 1]; if (!night || !has(/ (down|gone|less|lower|lost|losing|lose|missing|disappear\w*|vanish\w*|shrunk|shrank|drop\w*|fell|poorer|where) /)) return null;
  const day = night.day - 1, rows = askMoneyRows(scene.past.moves.filter(m => m.day === day), 0), spent = atlasSum(rows.map(([, n]) => n)), worst = [...rows].sort((a, b) => a[1] - b[1])[0];
  return night.sides[0].cash < 0 || spent >= -0.5 || !worst ? null : askFirstly(said, `Day ${day} cost you ${atlasCash(-spent)}, mostly ${worst[0].toLowerCase()}: ${atlasPlus(worst[1])}.`);
};

/** "The loan is free for the first week, isn't it?" */
const askAboutLoan: AskAngle = ({ said, has }) => (has(/ (free|grace|(no|without) interest|first (week|day|days|night|nights|few days)) /) ? askFirstly(said, `It costs from the first night on: ${atlasCash(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE))} every night until you pay it back.`) : null);

/** "50 bucks for a whole action, is working ever worth it?", "I have $2,000. Why would I still work?" */
const askAboutWork: AskAngle = ({ c: { best, scene }, said, has }) => (has(/ (how much|salary|pay rate) /) && !has(/ (every day|each day|all day|only|until|rest of) /) ? askFirstly(said, `${atlasCash(V101_WORK_WAGE)} for one action, with nothing at risk.`) : scene.wait !== '' || !has(/ (ever|why|worth|pointless|useful|use|point|sense|when|good for|bother) /) ? null : best?.t === 'work' ? askFirstly(said, 'Now it is: nothing else pays more today.') : askFirstly(said, 'Only when nothing better is left: too little cash for a stake, or no open site within reach.'));

/** "Is $95 a fair price for timber?", "how do I know when it is low?" */
const askAboutPrice: AskAngle = ({ c: { s }, r, said, has }) => {
  const t = s.rules.tables, n = r.amounts.find(x => x > 0), g = r.good;
  if (g !== null && n !== undefined) {
    const usual = t.basePrice[g], share = Math.round((n / usual - 1) * 100), name = t.goods[g];
    return askFirstly(said, Math.abs(share) < 6 ? `${atlasCash(n)} is about the usual price for ${name}, ${atlasCash(usual)}.` : share < 0 ? `${atlasCash(n)} is ${-share}% below the usual ${atlasCash(usual)} for ${name}: cheap to buy, a poor price to sell at.` : `${atlasCash(n)} is ${share}% above the usual ${atlasCash(usual)} for ${name}: dear to buy, a good price to sell at.`);
  }
  return g === null && has(/ (how (do|can|will|should) (i|you|one|we) (know|tell|see|recogni[sz]e)|what (is|counts as) (low|high|cheap|dear|expensive)) /) ? askFirstly(said, 'Compare it with the usual price: 5% below it or more is low, 5% above it or more is high.') : null;
};

/** "Does the fruit go off if I carry it around too long?" */
const askAboutBag: AskAngle = ({ c: { s }, has }) => (has(/ (go off|goes off|going off|rot|rots|rotten|spoil\w*|expire\w*|perish\w*|fresh|decay\w*|go bad|goes bad|get old|too long|keep(s)? for ever) /) ? 'Goods do not go off: carry them as long as you like, it costs nothing.'
  : has(/ (room|space|limit|full|fit|fits|capacity|maximum|max|how many .* carry) /) ? `There is room for ${KERNEL_SPACE} in all, and you carry ${Math.floor(s.sides[0].held)}.` : null);

/** "Craft button is grey, why?" with nothing switched off but no parts either. */
const askAboutCraft: AskAngle = ({ c: { s, scene }, said, has }) => (s.over || !said.title.startsWith('Buy the parts') || !has(/ (gr[ae]y|gr[ae]yed|disabled|off|blocked|can not|cannot|unable|will not|does not) /) || atlasRecipes(s, scene.wait).some(x => x.ready) ? null : 'You do not have all the parts for anything yet: its buttons buy what is missing first.');

// ---- Places ----------------------------------------------------------------------------------------------------------

/** "Can I afford to fly to Perth and still do a challenge there?", "how much is the flight, and what can I win there?" */
const askAboutTrip: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, bet } = c, side = s.sides[0], to = r.region ?? (r.site !== null ? s.rules.tables.sites[r.site].region : null); if (to === null || to === side.region || s.over || scene.aim?.tour) return null;
  const name = atlasRegionName(s, to), fare = kernelFare(s, 0, to), left = Math.floor(side.cash - fare), price = fare > 0 ? `costs ${atlasCash(fare)}` : 'is free', offers = atlasOpen(s, to).map(site => atlasOffer(s, site, bet)).sort((a, b) => b.prize - a.prize), at = (offer: AtlasOffer): string => s.rules.tables.sites[offer.site].name;
  if (has(/ (afford|enough|still (do|try|have|challenge)) /)) return askFirstly(said, left < 0 ? `Not now: the trip ${price}, and you have ${atlasCash(Math.floor(side.cash))}.` : left < MINIMUM_WAGER ? `Only the trip: it ${price}, and ${atlasCash(left)} is too little for a stake there.` : `Enough for both: the trip ${price}, and ${atlasCash(left)} is left for stakes.`);
  if (offers.length > 0 && has(/ (win|wins|prizes?|earn|make|pays?) /) && has(/ (there|prizes?|what|how much) /) && !has(/ (should|worth|good idea) /)) return askFirstly(said, `The trip ${price}, and the largest prize in ${name} is ${atlasCash(offers[0].prize)}: ${at(offers[0])}, at ${atlasPercent(offers[0].chance)}.`, askFacts(offers.map(offer => askRow(at(offer), `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}`))));
  const site = r.site !== null && s.rules.tables.sites[r.site].region === to ? r.site : null, named = site === null ? null : offers.find(offer => offer.site === site), what = site === null ? '' : `, ${named ? `and ${atlasSiteAs(s.rules.tables.sites[site].name)} is at ${atlasPercent(named.chance)} to win ${atlasCash(named.prize)}` : `but ${atlasSiteAs(s.rules.tables.sites[site].name)} is closed for you`}`;
  return has(/ (how much|fares?|cost|costs|price|tickets?|flights?|expensive) /) && !has(/ (should|worth|good idea) /) ? askFirstly(said, `The trip to ${name} ${price} today${what}.`) : null;
};

/** "Why is travelling so expensive? Half my money goes on tickets." */
const askAboutFares: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, t = s.rules.tables, side = s.sides[0], here = side.region; if (s.over || scene.aim?.tour || r.regions.length > 0 || !has(/ (why|expensive|dear|so (much|high)|how come|half|all my|save|saving|reduce|cheaper|tickets|depends?|depending|differ\w*|vary|varies|same (price|fare)) /)) return null;
  const trips = askMapped(s).filter(i => i !== here).map(i => ({ i, fare: kernelFare(s, 0, i) })).sort((a, b) => a.fare - b.fare), low = trips[0], high = trips[trips.length - 1], price = (n: number): string => (n > 0 ? atlasCash(n) : 'nothing'), spent = -(askMoneyRows(scene.past.moves, 0).find(([label]) => label === 'Trips')?.[1] ?? 0), open = atlasOpen(s, here).length;
  const sky = t.weatherFare[s.weather], season = t.seasonFare[s.season], cheap = t.seasons[t.seasonFare.indexOf(Math.min(...t.seasonFare))];
  return askFirstly(said, low.fare === high.fare ? `Distance, weather and season make the fare: from ${atlasRegionName(s, here)} every trip costs ${price(low.fare)} today.` : `Distance, weather and season make the fare: today a trip costs from ${price(low.fare)} (${atlasRegionName(s, low.i)}) to ${price(high.fare)} (${atlasRegionName(s, high.i)}).`, askHead('How to save'), askFacts([
    askRow('Go next door', `usually ${atlasCash(RULE_FARE_NEAR)}; farther away ${atlasCash(RULE_FARE_FAR)}, Tasmania ${atlasCash(RULE_FARE_TASMANIA)}`), askRow('Stay for what is open', open > 0 ? `${atlasMany(open, 'site')} still open here, before the next fare` : 'nothing is open here any more, so a trip pays'),
    askRow('Wait for better weather', sky > 1 ? `${(t.weathers[s.weather] ?? 'today').toLowerCase()} makes trips ${askFareOf(sky)} today` : 'it changes nothing today; rain and storms make trips dearer'), askRow('The season', `${t.seasons[s.season].toLowerCase()}: ${Math.abs(season - 1) < 0.005 ? 'the usual price' : askFareOf(season)}; ${cheap.toLowerCase()} is the cheapest`), spent > 0 ? askRow('Your trips so far', `${atlasCash(spent)} in all`) : null
  ]));
};

/** "All my money goes into challenges. Would holding regions be smarter?" */
const askAboutHolding: AskAngle = ({ c, said, has }) => {
  const { s, scene, bet } = c; if (s.over || scene.wait !== '' || scene.aim || s.rules.goal === 'regions' || !has(/ (regions?|states?|territor\w+|land) /) || !has(/ (better|smarter|instead|rather|or|more|best|worth|focus\w*|hold\w*|own\w*) /)) return null;
  if (!s.rules.contest) return askFirstly(said, `Not in this match: holding a region pays nothing, and only ${atlasGoalWords(s)} count${s.rules.goal === 'challenges' ? '' : 's'}.`);
  const isLand = (move: KernelMove): boolean => move.t === 'back' || move.t === 'stake' || move.t === 'invest', paying = atlasChoices(s, bet, scene.rival), main = askMain(c), land = main && isLand(main) ? paying.find(x => atlasSameMove(x.move, main)) : paying.find(x => isLand(x.move)), other = paying.find(x => x.move.t === 'challenge' || x.move.t === 'travel'), name = (move: KernelMove): string => askLower(askButton(c, move).title);
  if (!land) return askFirstly(said, `Both, but not now: no region is worth its price today${other ? `, and I would ${name(other.move)} instead` : ''}.`);
  const mine = main !== null && isLand(main), rows = [land, ...(other ? [other] : [])].map(x => askRow(askButton(c, x.move).title, `about ${atlasPlus(x.rate)} for each action`, askShort(c, x.move, 'Do it')));
  return askFirstly(said, mine ? `Right now it is: I would ${name(land.move)} next.` : `Both: sites pay for the regions, and regions pay every night. Now I would ${main ? name(main) : name(land.move)} first.`, ...(mine || !other || other.rate >= land.rate ? [askFacts(rows)] : []));
};

/** "I have 3 coral and 2 wine. What do I do with them?" wants advice and no recipes. */
const askAboutOwnGoods: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, t = s.rules.tables, side = s.sides[0], bag = side.goods.flatMap((units, g) => (units >= 1 ? [g] : [])), mine = r.goods.filter(g => bag.includes(g));
  if (s.over || scene.wait !== '' || bag.length === 0 || (r.goods.length > 0 && mine.length === 0) || has(/ (make|makes|made|making|craft\w*|build|recipes?|workshop|turn(ed)? into|used? for|good for|ingredients?|parts?) /) || !has(/ (do|should|now|best) /)) return null;
  const about = mine.length > 0 ? mine : bag, sale = askSayGoods(c, { ...r, kind: 'goods', about: 'sell', region: null, good: about.length === 1 ? about[0] : null, goods: about }), uses = new Set(t.recipes.flatMap(recipe => (recipe.inputs.some(([input]) => about.includes(input)) ? [t.goods[recipe.output]] : []))), makes = atlasRecipes(s, scene.wait).filter(x => uses.has(x.row.label) && (x.ready || x.rate > V101_WORK_WAGE)).slice(0, 2).map(x => x.row);
  return { ...sale, blocks: [...sale.blocks, ...(makes.length > 0 ? [askHead('Or make something of it'), askFacts(makes)] : uses.size > 0 ? [askText(`You could make ${atlasList([...uses].slice(0, 3))} with it, but that pays no more than plain work now.`)] : [])], offers: [...(sale.offers ?? []), ...askOffers(makes)] };
};

/** "If I win all four sites in Victoria, it belongs to me, correct?" */
const askAboutAllFour: AskAngle = ({ c: { s }, r, said, has }) => (r.region === null || kernelHolder(s, r.region) === 0 || !has(/ (all|every|each) /) || !has(/ (sites?|challenges?|four|4|of them) /) || !has(/ (belongs?|mine|holds?|own|get|control|correct|right|enough|means?|yours?) /) || !(/^With all/.test(said.title) ? has(/ (belongs?|mine|holds?|own|control|yours?) /) : / takes | stake /.test(said.title)) ? null
  : askFirstly(said, atlasByInfluence(s) ? `Not by itself: a lead of ${s.rules.contest!.lead} in influence holds a region, and every win adds 1.` : `Not by winning its sites: the larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least.`));

/** "Can the enemy steal my region?" while you hold none. */
const askAboutTaking: AskAngle = ({ c: { s, foe, alone }, r, said }) => (alone || r.region !== null || atlasByInfluence(s) || !said.title.startsWith('You hold no region') ? null : `You hold none now. Once you do, ${foe} can take it by staking more there than you.`);

/** "I only want to do beach stuff, where should I go?" */
const askAboutKind: AskAngle = ({ c, said, has }) => {
  const { s, scene, bet } = c, t = s.rules.tables, here = s.sides[0].region, kind = ASK_KINDS.find(one => has(one.words)); if (!kind || s.over || scene.aim?.tour) return null;
  const fare = (region: number): number => (region === here ? 0 : kernelFare(s, 0, region)), of = t.sites.flatMap((site, k) => (kind.fits(site) && askMapped(s).includes(site.region) ? [k] : [])), rate = (offer: AtlasOffer): number => (askCountsMoney(s) ? offer.worth - fare(t.sites[offer.site].region) : atlasWorth(s, offer));
  const open = of.filter(k => !s.sides[0].closed[k]).map(k => atlasOffer(s, k, bet)).sort((a, b) => rate(b) - rate(a)), [first] = open, place = (k: number): string => atlasRegionName(s, t.sites[k].region);
  const rows = [...open.slice(0, 5).map(offer => { const at = t.sites[offer.site].region; return askRow(t.sites[offer.site].name, `${at === here ? 'here' : place(offer.site)}: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}`, at === here ? askShort(c, offer.move, 'Try it') : askShort(c, { t: 'travel', to: at }, 'Travel')); }), ...(open.length < 5 ? of.filter(k => s.sides[0].closed[k]).slice(0, 5 - open.length).map(k => askRow(t.sites[k].name, `${place(k)}: closed, ${askClosedBy(c, k)}`)) : [])];
  return { title: !first ? `Every site for ${kind.name} is closed for you now.` : `For ${kind.name}: ${place(first.site)}, with ${atlasSiteAs(t.sites[first.site].name)} at ${atlasPercent(first.chance)} to win ${atlasCash(first.prize)}.`, blocks: [askFacts(rows), askText('What I would do without that wish:'), askText(said.title), ...said.blocks.filter(block => block.kind === 'moves')], offers: [...askOffers(rows), ...(said.offers ?? [])], next: said.next };
};

/** "I would like to visit every state once. Does that cost me the win?" */
const askAboutEveryRegion: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, side = s.sides[0]; if (s.over || scene.wait !== '' || scene.aim || !has(/ (every|each|all|whole) /) || !has(/ (states?|regions?|places?|eight|8|map|country|australia) /) || !has(/ (visit\w*|see|tour|go|going|travel\w*|been|round|trip) /) || !has(/ (cost|costs|lose|win|afford|hurt|worth|bad|mistake|matter|okay|ok|fine|enough|quick\w*|fast\w*|short\w*|way|route|order) /)) return null;
  const mapped = askMapped(s), rest = mapped.filter(i => (side.visited & (1 << i)) === 0), x = kernelCopy(s), way: number[] = []; let fares = 0;
  if (rest.length === 0) return `You have been to every region already.`;
  if (rest.length === 1 && has(/ (way|route|order|path|round|quick\w*|fast\w*) /)) return askOnly(said, `Only ${atlasRegionName(s, rest[0])} is missing: one trip${rest[0] === side.region ? '' : `, ${atlasCash(kernelFare(s, 0, rest[0]))} from here`}.`, askText('Nothing in this match asks you to see every region.'));
  while (way.length < rest.length) { const next = rest.filter(i => !way.includes(i)).sort((a, b) => kernelFare(x, 0, a) - kernelFare(x, 0, b))[0]; fares += kernelFare(x, 0, next); x.sides[0].region = next; way.push(next); }
  const about = atlasCash(Math.round(fares / 10) * 10);
  if (has(/ (quick\w*|fast\w*|short\w*|cheap\w*|best) (way|route|order|path|round|tour) | what order | which order /)) return askOnly(said, `By the cheapest fares: ${atlasList(way.map(i => s.rules.tables.regions[i]))}, about ${about} and ${atlasMany(way.length, 'trip')}.`, askText(`You have been to ${mapped.length - rest.length} of ${mapped.length}. Nothing in this match asks you to see them all, and it costs less when you win the best sites on the way, as the plan does.`));
  const own = askSayOwn(c, { ...r, kind: 'compare', about: 'own', options: way.map(region => ({ ...ASK_NO_REQUEST, kind: 'whatif', about: 'travel', region })) });
  return { ...own, title: `${own.title.replace(/\.$/, '')} ${rest.length === 1 ? `when you see the last one, ${atlasRegionName(s, rest[0])}, too` : `when you see the other ${rest.length} straight after one another`}.`, blocks: [askText(`You have been to ${mapped.length - rest.length} of ${mapped.length}. The rest costs about ${about} in fares and ${atlasMany(rest.length, 'action')}. It costs less when you win the best sites on the way, as the plan does.`), ...own.blocks], next: said.next };
};

// ---- The other side, the adviser and the game ------------------------------------------------------------------------

/** "Does the computer know what I'm planning?", "it never fails anything, does it cheat?" */
const askAboutCheating: AskAngle = ({ c: { scene, foe }, said, has }) => {
  if (has(/ (he|she|it|they|rival|computer|bot|ai|opponent|enemy|other side|tourist|businessman|explorer|scientist)( (even|really|also|always|already|actually|secretly|not))? (know|knows|see|sees|watch|watches|watching|read|reads|reading|peek|peeks|spy|spies|look|looks|looking|hear|hears|react|reacts|copy|copies|copying|notice|notices) /)) {
    if (has(/ (dice|die|rolls?|outcomes?|future) /)) return 'It does not know what the dice will bring, and neither do I.';
    return askFirstly(said, `${foe} cannot see your plan or what you ask me: only what you can see of it, too.`, askFacts([askRow('It can see', 'where you stand, your cash and goods, your wins and your regions'), askRow('It cannot see', 'your plan, your questions, what the Co-Pilot may do, and what the dice will bring')]));
  }
  const tries = askTries(scene.past, 1), lost = tries.filter(x => !x.won).length;
  return tries.length > 0 && has(/ (never|always|every time|all the time|everything) /) && has(/ (fail|fails|lose|loses|miss|misses|win|wins|succeeds?|works?|lucky|luck) /) ? askFirstly(said, lost > 0 ? `It fails, too: ${lost} of its ${atlasMany(tries.length, 'attempt')} so far.` : `It has won all ${tries.length} so far; its odds promised ${atlasTenths(atlasSum(tries.map(x => x.chance)))}.`) : null;
};

/** "The advice changes every time I do something. Which one do I believe?", "the plan says Tasmania, the adviser says stay" */
const askAboutAdvice: AskAngle = ({ c, said, has }) => (has(/ plan /) && has(/ (adviser|advisor|advice|you|tab) /) && has(/ (which|believe|trust|follow|different|other|but|contradict\w*|listen) /) ? askFirstly(said, 'Both: the plan begins with the move I recommend now, and the rest of it comes on later days.', ...((steps => (steps.length < 2 ? [] : [askFacts([askRow('Now', steps[0].title), askRow('Later', atlasList(steps.slice(1, 4).map(step => `${askLower(step.title)}${step.when === `Day ${c.s.day}` ? ' today' : ` on ${askLower(step.when)}`}`)))])]))(c.s.over || c.scene.wait !== '' ? [] : atlasStepsOf(c.scene, 5, 12).steps)))
  : has(/ (chang\w*|different|every time|each time|keeps?|switch\w*|newest|latest|contradict\w*) /) || has(/ (which|what|whom?|one) .*(believe|trust|follow|listen) /) ? askFirstly(said, 'The newest one counts: every move changes your cash, the odds and what is open, so I work it out again.') : null);

/** "Why does the adviser tell me to work for 50 dollars when I have 1200?" */
const askAboutWhyWork: AskAngle = ({ c, said, has }) => (c.scene.wait === '' && c.best && c.best.t !== 'work' && c.best.t !== 'decide' && !c.s.over && has(/ (work|working|wages?|job) /) ? askFirstly(said, `I do not recommend work now: ${askLower(askButton(c, c.best).title)} comes first.`, askText('I only say "work" when nothing else pays: too little cash for a stake, or no open site within reach.')) : null);

/** "What is the difference between the adviser and the co-pilot?", "what's the copilot thing" */
const askAboutPilot: AskAngle = ({ c: { s, scene }, r, said, has }) => (has(/ (difference|different|versus|vs|same) /) && has(/ (advis\w+|you|recommend\w*) /) ? askFirstly(said, 'The Adviser only recommends, and you press. The Co-Pilot plays the moves itself, within the limits you set.')
  : r.kind === 'explain' && !s.over && scene.wait !== ASK_PILOT ? askRetitled(said, 'The Co-Pilot plays days for you: the moves I would recommend, within the limits you set.') : null);

/** "My win chance just tanked, why?" */
const askAboutChance: AskAngle = ({ c: { s, scene, alone }, said, has }) => {
  const now = scene.ahead.chance, { evening } = scene.past; if (alone || s.over || now === null || !evening || !has(/ (chances?|percent\w*|%|probability|win rate) /)) return null;
  const was = scene.foresee(evening).chance; if (was === null) return null;
  const change = Math.round(now * 100) - Math.round(was * 100);
  return askFirstly(said, Math.abs(change) < 2 ? `Your win chance hardly moved: ${atlasChance(now)} now, ${atlasChance(was)} last evening.` : `Your win chance ${change > 0 ? 'rose' : 'fell'} from ${atlasChance(was)} last evening to ${atlasChance(now)} now.`);
};

/** What can be set, by the words people use for it. */
const ASK_SETTINGS: ReadonlyArray<readonly [words: RegExp, title: string, find: string]> = [
  [/ (text|letters?|fonts?|writing|print|read|reading|eyes|zoom|bigger|larger|small\w*|tiny) /, 'The text size is in the menu, under Settings: from 80% to 150%', 'Text size'],
  [/ (sounds?|music|volume|mute|loud|louder|noise|noisy|audio|beep\w*) /, 'Sound and its volume are in the menu, under Settings', 'Sound'],
  [/ (asks?|asking|warn\w*|questions?|confirm\w*|nag\w*|are you sure) /, 'How often the game asks before a risky move is in the menu, under Settings: never, in real danger, or at every cost', 'Questions before risky moves'],
  [/ (speed|fast\w*|slow\w*|quick\w*|pace) /, 'How fast the rival\'s turn is shown is in the menu, under Settings: calm, quick or at once', 'The rival’s turn'],
  [/ (animations?|motion|movement|flash\w*|dizzy) /, 'Movement can be reduced in the menu, under Settings', 'Movement'],
  [/ (dark|light|theme|themes|colou?rs?|black|bright\w*) /, 'The map has one set of colours. Dark and light are for the older pages, in the menu under Settings', 'Colours of the older pages'],
  [/ (hints?|tips?|advice|adviser|advisor|switch you off|turn you off|you off|you go away|be quiet|stop helping) /, 'I only speak when you open this tab. The one hint in the morning can be switched off in the menu, under Settings', 'A hint in the morning'],
  [/ (comments?|talk\w*|taunts?|teas\w*|chatter|remarks?|jokes?|shut up) /, 'Whether the rival comments on the match is in the menu, under Settings', 'It comments on the match']
];
/** "The writing is awfully small. Can I make it bigger somewhere?", "where are the settings, and will that restart my match?" */
const askAboutSettings: AskAngle = ({ said, has }) => {
  const one = ASK_SETTINGS.find(([words]) => has(words)), goes = has(/ (restart|reset|lose|affect|affects|stop|interrupt|new match|still|running|over) /) ? ', and the match goes on' : '';
  return !one ? (goes === '' ? null : askRetitled(said, `In the menu, under Settings${goes}.`)) : askRetitled(said, `${one[1]}${goes}.`, askDo([askSeek(one[2], `Find “${one[2]}”`)]));
};

/** A reply of another topic, only where these words are said. */
const askWhen = (words: RegExp, angle: AskAngle): AskAngle => side => (side.has(words) ? angle(side) : null);
const ASK_ITSELF = / (by itself|automatic\w*|on its own) /, ASK_GIFT = / (sure win|certain win|second (try|chance)|retry|abilit(y|ies)) /, ASK_LEAST = / (minimum|smallest|least|less than|at least) /, ASK_ROLLS = / (rolls?|dice|luck|lucky|results?|outcomes?|odds) /;

const ASK_ANGLES: Readonly<Record<string, readonly AskAngle[]>> = {
  // what counts, and until when
  'facts/goal': [askAboutEvenings, askAboutNeeding, askAboutPointsFor, askAboutCounting, askAboutTheEnd, askAboutEarly, askAboutValued, askAboutGoal, askAboutKindsOfMatch], 'facts/days': [askAboutADayThen, askAboutThatDay, askAboutWeekdays, askAboutNow, askAboutAnswering, askAboutTheEnd, askAboutMatchTime, askAboutEarly, askAboutLastDay, askAboutLength, askAboutKindsOfMatch], 'facts/score': [askAboutNeeding, askAboutPointsFor, askAboutCounting, askAboutOnlyMeans, askAboutLandPoints, askAboutStillToCome, askAboutEarly, askAboutPoints], 'explain/networth': [askAboutWorthWord, askAboutCounting, askAboutValued], 'goods/end': [askAboutRoom, askAboutEarly, askAboutValued], 'standing/sofar': [askAboutRating, askAboutPoints], 'standing/': [askAboutADayThen, askAboutProtecting, askAboutWhoIsBetter, askAboutGap, askAboutMyChances, askAboutFinished, askAboutOnlyMeans, askAboutRating], 'standing/good': [askAboutRating], 'standing/catch': [askAboutFinished, askAboutToday], 'standing/when': [askAboutInRow], 'recover/': [askAboutProtecting, askAboutInRow], 'why/': [askAboutLostLead, askAboutBothDays, askAboutOnlyMeans, askAboutInRow],
  // what has happened so far
  'money/': [askAboutADayThen, askAboutThatDay, askAboutPilotPurse, askAboutMyDay, askAboutSpent, askAboutPeriod], 'money/night': [askAboutThatDay, askAboutMyDay, askAboutLess], 'standing/record': [askAboutThatDay, askAboutWhoIsBetter, askAboutTimes, askAboutGave, askAboutUntried, askAboutBestMove, askAboutTries, askAboutSpent], 'facts/records': [askAboutDays, askAboutBestMove, askAboutTries], 'why/best': [askAboutDays, askAboutInRow, askAboutBestMove], 'why/mistake': [askAboutLostLead, askAboutWentWrong, askAboutBestMove, askWhen(/ (you|your|adviser|advisor) /, askAboutTrust)], 'last/': [askAboutADayThen, askAboutThatDay, askAboutNewsAgain, askAboutFound, askAboutGave], 'explain/streak': [askAboutStreak, askAboutEarly, askAboutKindsOfMatch], 'site/points': [askAboutSitePoints, askAboutNeeding, askAboutPointsFor, askAboutPointsLeft, askAboutStillToCome, askAboutLandPoints, askAboutInfluenceWon, askAboutPoints],
  // whose turn, actions and work
  'explain/turns': [askAboutWeekdays, askAboutSkipping, askAboutMyTurn, askAboutWhose, askAboutTurns], 'explain/actions': [askAboutWhatCosts, askAboutFreeTrip, askWhen(ASK_ITSELF, askAboutWhose), askWhen(ASK_GIFT, askAboutGift), askAboutActions], 'facts/actions': [askAboutThatDay, askAboutItsActions, askAboutExtraPrice, askAboutWhatCosts, askAboutFreeTrip, askWhen(ASK_ITSELF, askAboutWhose), askAboutActions], 'explain/order': [askAboutEvenings, askAboutOrder], 'whatif/work': [askAboutWorking, askAboutWork], 'move/earn': [askAboutToday, askAboutEarning], 'plan/today': [askAboutTomorrowsPlan, askAboutToday], 'compare/ways': [askAboutToday], 'explain/decisions': [askAboutItsAnswer, askAboutOption, askAboutItsChoice, askAboutAnswering, askAboutDeciding], 'facts/decision': [askAboutItsAnswer, askAboutOption, askAboutItsChoice, askAboutAnswering, askAboutDeciding],
  // going somewhere
  'region/go': [askAboutEvents, askAboutWayBack, askAboutWay, askAboutFar, askAboutCannotGo, askAboutBetween, askAboutFreeTrip, askAboutStranded, askAboutFareLater, askAboutNear, askAboutPurse, askAboutTrip, askAboutWay], 'region/cheap': [askAboutCheapest, askAboutFar, askAboutFareLater, askAboutNear], 'region/worth': [askAboutPaidAway, askAboutCounting, askAboutHowManyGood, askAboutLandPoints, askAboutCaring, askAboutGoing, askAboutStillWorth, askAboutBackingRules], 'region/fare': [askAboutCheapest, askAboutWayBack, askAboutWay, askAboutFar, askAboutBetween, askAboutCannotGo, askAboutFreeTrip, askAboutStranded, askAboutFareLater, askAboutNear, askWhen(/ (way back|come back|coming back|go back|return|returning|both ways|round trip|way home) /, askAboutTravel), askAboutFares], 'explain/travel': [askAboutCheapest, askAboutWayBack, askAboutWay, askAboutFar, askAboutBetween, askAboutFreeTrip, askAboutFound, askAboutFareLater, askAboutNear, askAboutTravel], 'move/travel': [askAboutEvents, askAboutMostOpen, askAboutMyGround, askAboutPointsLeft, askAboutNear, askAboutEveryRegion, askAboutKind], 'facts/must': [askAboutUntried], 'facts/here': [askAboutNear, askAboutBoxes], 'region/which': [askAboutMostOpen, askAboutMyGround, askAboutHowManyGood, askAboutPointsLeft, askAboutHowManyLand, askWhen(/ (his|her|its|their) .*(weak|weakest|easiest|softest) | (weak|weakest|easiest|softest) .*(his|hers|its|theirs|of (him|her|it|them|the rival)) /, askAboutWeakest), askAboutKind], 'compare/style': [askAboutHowManyGood, askAboutEveryRegion, askAboutHolding],
  'region/take': [askAboutWayBack, askAboutHowManyLand, askAboutThenMine, askAboutHowLong, askAboutInfluenceWon, askAboutAllFour, askWhen(/ influence /, askAboutLead)], 'region/safe': [askAboutPaidAway, askAboutHowLong, askAboutThenMine, askAboutOwnerPay, askAboutTheirs, askAboutTaking], 'region/who': [askAboutSignAt, askAboutInfluence, askAboutStar, askAboutHowManyLand, askAboutHowLong, askAboutItsLand, askAboutCount], 'region/kick': [askAboutOwnerPay, askAboutTheirs, askAboutItsLand], 'region/back': [askAboutMayBack, askAboutBackOrTry, askAboutInfluence, askAboutBackingPrice, askAboutWhenBack, askAboutThenMine, askAboutCaring, askAboutBackingRules], 'region/influence': [askAboutOption, askAboutInfluence, askAboutInfluenceWon, askAboutLandPoints, askAboutCaring, askAboutThenMine, askAboutHowManyLand, askAboutLead, askAboutBackingRules], 'region/star': [askAboutStar, askAboutNextStar], 'region/business': [askAboutOwning, askAboutCounting, askAboutOwnerPay, askAboutTooDear, askAboutNoBusiness, askAboutTheirs], 'region/payoff': [askAboutOwning, askAboutOwnerPay, askAboutTooDear, askAboutNoBusiness], 'region/sellit': [askAboutTheirs],
  // sites, stakes and odds
  'explain/stake': [askWhen(/ (region|state|backing) /, askAboutBackingRules), askAboutStake, askAboutLost, askWhen(ASK_LEAST, askAboutLeast)], 'site/stake': [askAboutMaximum, askAboutHalves, askAboutAllIn, askWhen(/ (reserves?|aside|buffer|cushion|emergency|keep|save) /, askAboutReserve), askWhen(ASK_LEAST, askAboutLeast)], 'plan/stop': [askAboutSaving, askAboutReserve], 'plan/without': [askAboutStaying], 'facts/money': [askAboutSaving, askAboutOnlyMeans, askAboutCaring, askAboutReserve], 'site/pays': [askAboutGave, askAboutShrink], 'site/good': [askAboutTimes], 'site/changed': [askAboutTired], 'site/max': [askAboutBetMore, askAboutMaximum, askAboutAllIn, askAboutLeast], 'site/lose': [askAboutWentWrong, askAboutHurt, askAboutLost], 'explain/odds': [askWhen(/ seasons? /, askAboutSeasons), askAboutChangedOdds, askAboutEasier, askAboutPercentSigns, askAboutTired, askAboutKinds, askAboutPercent, askAboutStake, askAboutBetterOdds], 'site/odds': [askAboutADayThen, askWhen(/ seasons? /, askAboutSeasons), askAboutMyChances, askAboutChangedOdds, askAboutThenAndNow, askAboutRank, askWhen(/ (why|how come|differ\w*|already|included?|includes) /, askAboutPercent)],
  'site/best': [askWhen(/ seasons? /, askAboutSeasons), askAboutMostOpen, askAboutMyGround, askAboutPointsLeft, askAboutHardest, askAboutRank, askAboutKind], 'site/open': [askAboutItsSites, askAboutMostOpen, askAboutReopen, askAboutPointsLeft, askAboutUntried, askAboutTries, askAboutSeasonDays, askAboutRank, askAboutKind], 'site/easy': [askAboutHardest, askAboutRank, askAboutSigns], 'region/about': [askAboutNear, askAboutRank], 'site/prize': [askAboutOption, askAboutNamed], 'site/closed': [askAboutSignAt, askAboutReopen, askAboutCannotGo, askAboutTwice], 'site/again': [askAboutTryAgain, askAboutReopen, askAboutTwice], 'site/both': [askAboutHalves, askAboutTwoOdds, askAboutSpreading], 'whatif/try': [askAboutInfluenceWon, askAboutTrying], 'compare/moves': [askAboutBackOrTry, askAboutWhyEver, askAboutWage], 'others/': [askAboutSafer],
  'why/luck': [askAboutWentWrong, askAboutLuck, askAboutLucky], 'explain/luck': [askAboutFuture, askAboutWentWrong, askAboutTimes, askAboutLuck, askWhen(/ (do|must|should|can|have|need) (i |to )*(roll|throw) | where .*(dice|die|roll) /, askAboutRolling), askAboutDice], 'facts/load': [askWhen(ASK_ROLLS, askAboutDice), askAboutDevices], 'facts/save': [askAboutDevices], 'facts/undo': [askAboutAnswering, askWhen(ASK_ROLLS, askAboutDice)], 'explain/game': [askAboutPercentSigns, askAboutKindsOfMatch, askAboutRolling], 'explain/sites': [askAboutKinds, askAboutRolling],
  // goods, making things and loans
  'goods/find': [askAboutFound, askAboutOnlyThere, askAboutMarket, askAboutBuying, askAboutFinds], 'goods/where': [askAboutBestThere, askAboutOnlyThere, askAboutMarket, askAboutBuying], 'goods/buy': [askAboutMarket], 'goods/worth': [askAboutBestThere, askAboutMarket], 'goods/low': [askAboutOversold, askAboutPrice], 'explain/prices': [askAboutWeekdays, askAboutOversold, askAboutBulk, askAboutPriceMap], 'goods/why': [askAboutOversold, askAboutBackingPrice, askAboutThenAndNow, askAboutPriceMap], 'goods/sell': [askAboutRoom, askAboutRiskToday, askAboutSellFirst, askAboutWhenSell], 'goods/keep': [askAboutWhenSell], 'goods/trade': [askWhen(/ (with|to) (the |my )?(him|her|it|them|rival|opponent|other (player|side|one)|computer) /, askAboutBags)], 'goods/with': [askAboutOwnGoods, askAboutMaking], 'goods/craft': [askAboutMaking], 'explain/craft': [askAboutFailing, askAboutMaking, askAboutCraft], 'facts/bag': [askAboutRoom, askAboutBag],
  'explain/loan': [askAboutNoLoan, askAboutItsLoans, askAboutOwing, askAboutLoan, askAboutDue], 'loan/repay': [askAboutNoLoan, askAboutOwing, askAboutDue], 'loan/owe': [askAboutNoLoan, askAboutItsLoans, askAboutOwing, askAboutDue], 'loan/borrow': [askAboutNoLoan, askAboutItsLoans, askAboutLastLoan], 'loan/end': [askAboutLastLoan, askAboutOwing, askAboutDue],
  // seasons, weather and the characters
  'facts/level': [askAboutSkills, askAboutLevelUp], 'facts/season': [askAboutNow, askAboutReopen, askAboutSeasonDays, askAboutSeason, askAboutSeasons], 'site/wait': [askAboutSeasons], 'facts/weather': [askAboutADayThen, askAboutWeather, askAboutSky], 'explain/ability': [askAboutSkills, askAboutFreeTrip, askAboutBeating, askAboutAbility, askAboutOwnPlay, askAboutGift], 'explain/character': [askAboutMyGround, askAboutBeating, askAboutOwnPlay, askAboutWho],
  // the other side
  'rival/hurt': [askAboutSpots], 'rival/cheat': [askAboutOpenCards, askAboutMemory, askAboutItsRuin, askAboutCheating, askAboutLucky], 'rival/how': [askAboutADayThen, askAboutThatDay, askAboutGap, askAboutWhoIsBetter, askAboutItsDay, askAboutSpent, askAboutLucky], 'rival/did': [askAboutADayThen, askAboutThatDay, askAboutItsAnswer, askAboutItsTrips, askAboutItsDay], 'rival/threat': [askAboutIfItIsRuined, askAboutFinished, askAboutOnlyMeans, askAboutItsRuin], 'rival/cash': [askAboutADayThen, askAboutThatDay, askAboutGap, askAboutIfItIsRuined, askAboutFinished, askAboutOnlyMeans, askAboutItsLoans, askAboutItsDay, askAboutSpent, askAboutItsRuin], 'facts/broke': [askAboutIfItIsRuined, askAboutStranded, askAboutMinus, askAboutItsRuin], 'facts/cash': [askAboutMinus], 'rival/next': [askAboutIfItComes, askAboutItsChoice, askAboutLeaving, askAboutKnowing], 'rival/bag': [askAboutBags], 'rival/who': [askAboutMemory, askAboutPerson], 'handover/known': [askAboutMemory], 'facts/players': [askAboutDevices, askAboutPerson], 'facts/new': [askAboutKindsOfMatch], 'facts/history': [askAboutADayThen, askAboutThatDay, askAboutNewsAgain, askAboutBoxes, askAboutKindsOfMatch], 'facts/difficulty': [askAboutLevel, askAboutKindsOfMatch],
  // the adviser, the Co-Pilot, the plan and the screen
  'because/not': [askAboutLeavingOpen, askAboutSignAt, askAboutMayBack, askAboutBetMore, askAboutWhyEver, askAboutCannotGo, askAboutSellFirst], 'because/': [askAboutLeavingOpen, askAboutSignAt, askAboutMayBack, askAboutBetMore, askAboutChangedOdds, askAboutWhyEver, askAboutSellFirst, askAboutWhyWork, askWhen(/ plan .*(adviser|advisor|you|tab) | (adviser|advisor|you) .*plan /, askWhen(/ (which|different|other|contradict\w*) /, askAboutAdvice))], 'because/how': [askAboutFuture, askAboutTrust, askAboutAdvice], 'because/sure': [askWhen(/ (how often|so far|track record|usually|until now) /, askAboutTrust)], 'explain/copilot': [askAboutPilot], 'handover/on': [askAboutLimits, askAboutPilot], 'handover/limits': [askAboutLimits], 'why/line': [askAboutThatDay, askAboutLostLead, askAboutBothDays, askAboutWentWrong, askAboutJumps, askAboutChance],
  'explain/plan': [askAboutPlanTab], 'explain/map': [askAboutSignAt, askAboutArrows, askAboutMapSigns, askAboutBoxes], 'explain/screen': [askAboutNewsAgain, askAboutBoxes, askAboutMapSigns, askAboutWay], 'facts/settings': [askAboutSkipping, askAboutBoxes, askAboutKindsOfMatch, askAboutSettings], 'facts/stuck': [askAboutCannotGo, askAboutNewsAgain, askAboutStuck],
  // more about this very moment
  'why/chance': [askAboutADayThen, askAboutOnlyMeans], 'standing/need': [askAboutNeeding, askAboutStillToCome, askAboutHowManyLand, askAboutOnlyMeans, askAboutFinished], 'rival/coming': [askAboutIfItComes, askAboutLeaving], 'region/stay': [askAboutLeavingOpen, askAboutEvenings, askAboutPaidAway, askAboutLeaving], 'rival/follow': [askAboutLeaving],
  'explain/meet': [askAboutSameSite, askAboutLeaving], 'last/night': [askAboutThatDay, askAboutMyDay, askAboutNewsAgain], 'explain/worth': [askAboutAverage], 'explain/chance': [askAboutPercentSigns], 'explain/number': [askAboutTired, askAboutRatio, askAboutArrows, askAboutPercentSigns],
  'site/bother': [askAboutWhyEver], 'region/against': [askAboutStar, askAboutWeakest, askAboutHowManyLand, askAboutOwnerPay], 'region/fade': [askAboutStar, askAboutInfluence, askAboutHowLong], 'region/pay': [askAboutStar, askAboutPaidAway, askAboutLandPoints, askAboutOwnerPay], 'region/stop': [askAboutHowManyLand],
  'plan/': [askAboutTomorrowsPlan], 'move/spend': [askAboutSaving], 'goods/there': [askAboutBestThere], 'loan/invest': [askAboutTooDear], 'because/lost': [askAboutWentWrong],
  // everyday questions, answered first
  'explain/both': [askAboutWhoIsBetter], 'explain/investments': [askAboutCounting, askAboutOwning], 'rival/site': [askAboutAnswering, askAboutSameSite, askAboutItsSites], 'rival/said': [askAboutItsAnswer, askAboutSkipping, askAboutNewsAgain], 'rival/where': [askAboutItsTrips], 'facts/event': [askAboutWeekdays, askAboutEvents], 'facts/tomorrow': [askAboutADayThen, askAboutEvents], 'whatif/extra': [askAboutExtraPrice], 'region/since': [askAboutADayThen, askAboutLostLead],
  'move/': [askAboutPointsFor, askAboutRiskToday], 'plan/amount': [askAboutMoneyLater], 'facts/worst': [askAboutToday], 'chat/side': [askAboutHonesty, askAboutEvents, askAboutFuture], 'chat/hello': [askAboutAsking, askAboutFuture], 'facts/help': [askAboutNewsAgain, askAboutBoxes, askAboutAsking], 'site/story': [askAboutSignAt], 'goods/trend': [askAboutWeekdays], 'plan/last': [askAboutTheEnd], 'recover/risk': [askAboutProtecting],
  'handover/why': [askAboutADayThen],
  'goods/sold': [askAboutADayThen]
};

/** The answer of a topic with the direct reply first, when the question comes from a side that is known here. */
export function askAngled(c: AskTable, r: AskRequest, said: AskSaid): AskSaid {
  const words = ` ${r.words} `, side: AskSide = { c, r, said, has: pattern => pattern.test(words) };
  for (const angle of [...askPointed(`${r.kind}/${r.about}`), ...(ASK_ANGLES[`${r.kind}/${r.about}`] ?? [])]) { const found = angle(side); if (found !== null) return typeof found === 'string' ? askFirstly(said, found) : found; }
  return said;
}
