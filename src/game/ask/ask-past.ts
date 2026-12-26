// <imports> written by `npm run imports`: do not edit this block
import { type AtlasBlock } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { RULE_STREAK_PAY } from '../../kernel/arithmetic';
import { kernelSeasonOn } from '../../kernel/tables';
import { kernelCopy, type KernelSeat } from '../../kernel/state';
import { kernelActionsLeft, kernelDebt, kernelFare, kernelGoalValue, kernelHolder, type KernelMove } from '../../kernel/play';
import { type KernelChronicle, type KernelPast } from '../../kernel/chronicle';
import { kernelExpect, type KernelSpread } from '../../kernel/expect';
import { mindIf } from '../../mind/news';
import { atlasCash, atlasList, atlasMany, atlasPlus, atlasSales, atlasStakes, atlasValue } from '../play/atlas-quotes';
import { atlasAbout, atlasBest, atlasGoalWords, atlasGoods, atlasLead, atlasMoveOf, atlasOdds, atlasRegionName, atlasSum, atlasTenths } from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import {
  askDo, askFacts, askFare, askHead, askLower, askMapped, askMoneyOf, askMoneyRows, askRow, askStanding, type AskTable, askText, askTries, type AskTry,
  askUpper,
} from './ask-parts';
import { askLines } from './ask-match';
import { askOddsOf } from './ask-rules';
import { askOnly } from './ask-replies';
import { askDaySays } from './ask-everyday';
import { type AskAngle, askFirstly, type AskSide } from './ask-angles';
import { askChangedHands, askTookBy } from './ask-record';
import { askAbout } from './ask-answers';
// </imports>
// ============================================================================
// ASK: WHAT HAS HAPPENED, IN NUMBERS
// ============================================================================
// "How much did I spend on flights?", "which sites have I never tried?", "how many has it won?", "what was my best day?"
// Everything here is read from the journal of the match, for whichever side the question is about. Like the other direct
// replies these stand in the table of `ask-angles.ts`, and say nothing when the words or the match do not fit.
// ============================================================================

export const ASK_ITS = / (he|she|him|his|her|hers|they|their|rivals?|opponents?|enem(y|ies)|computer|bot|ai|other (player|side|one|guy)) /, ASK_MINE = / (i|me|my|mine|we|us|our) /;
/** Whose past is asked about: the rival's when it is named and the player is not. */
export const askSeat = ({ c, r, has }: AskSide): KernelSeat => (!c.alone && !has(ASK_MINE) && (r.kind === 'rival' || has(ASK_ITS) || has(new RegExp(` ${c.foe.toLowerCase()}s? `))) ? 1 : 0);
/** A question about what is still to come is none about the past. */
const ASK_AHEAD = / (will|would|should|shall|could|can|next|tomorrow|must|need|needs|if|every|each|per|better|best) /;

// ---- One day ---------------------------------------------------------------------------------------------------------

/** "What did the rival do on day 5?", "What happened on day 2?", "How much did I make on day 4?", "Which sites did I win on day 6?": that day, not the last one. */
export const askAboutThatDay: AskAngle = side => {
  const { c, r, said, has } = side, { s, scene, foe, alone, old } = c, now = r.day === null && r.about !== 'night' && has(/ (today|this morning) /) && has(/ (what|which) (have i|did i|i have|i) (\w+ )?(done|do|did|made|won|win|lost|lose) | what (has |have )?happened /) && !s.over, day = now ? s.day : r.day ?? (has(/ (first day|day one) /) && !has(/ seasons? /) ? 1 : has(/ yesterday /) && has(/ (what (has )?happened|what did (i|we)) /) && !has(/ (money|cash|much|earn\w*|win|lose|night|overnight) /) ? s.day - 1 : 0), { past } = scene;
  if (old || day < 1 || (!now && day >= s.day) || !has(/ (did|do|done|happen\w*|was|were|made|make|won|win|lost|lose|earn\w*|gain\w*|went|got|get|spent|spend|moves?|played|brought|bring) /) || has(/ (will|would|should|shall|could|must|if|until|till|by|from|since|before|after|between|undo|again|chances?|odds|plan|weather|prices?|wrong|mistakes?|better|why) /)) return null;
  const own = !alone && !has(ASK_MINE) && askSeat(side) === 0, shown: readonly KernelSeat[] = now ? [0] : own ? [0, 1] : [askSeat(side)], night = past.nights.find(n => n.day === day + 1), of = (seat: KernelSeat): KernelPast[] => past.moves.filter(m => m.day === day && m.out.seat === seat), who = (seat: KernelSeat): string => (seat === 0 ? 'you' : foe);
  const slept = (seat: KernelSeat): number => Math.round(night?.sides[seat].cash ?? 0), one = shown[0], tries = askTries({ ...past, moves: of(one) } as KernelChronicle, one), lost = has(/ (lost|lose) /) && !has(/ (won|win) /), hits = tries.filter(x => x.won !== lost), names = (all: readonly AskTry[]): string => atlasList([...new Set(all.map(x => atlasSiteAs(s.rules.tables.sites[x.site].name)))]);
  const rows = [...askMoneyRows(of(one), one), ['the night after it', slept(one)] as const].filter(([, n]) => Math.round(n) !== 0), sum = atlasSum(rows.map(([, n]) => n)), parts = [...rows].sort((a, b) => (sum >= 0 ? b[1] - a[1] : a[1] - b[1])).slice(0, 2).filter(([, n]) => n * sum >= 0).map(([label, n]) => `${askLower(label)} ${atlasPlus(n)}`);
  const title = shown.length === 1 && has(/ (how much|money|cash|earn\w*|gain\w*|profit|spend|spent) /) ? `Day ${day} ${sum >= 0 ? 'brought' : 'cost'} ${who(one)} ${atlasCash(Math.abs(sum))} in all${parts.length > 0 ? `: ${rows.length > parts.length ? 'mostly ' : ''}${atlasList(parts)}` : ''}.`
    : shown.length === 1 && has(/ (won|win|lost|lose) /) ? (tries.length === 0 ? `None: on day ${day} ${who(one)} tried no site.` : hits.length === 0 ? `None: on day ${day} ${who(one)} ${lost ? 'won' : 'lost'} ${tries.length === 1 ? 'the one attempt' : `all ${tries.length} attempts`}.` : `On day ${day} ${who(one)} ${lost ? 'lost at' : 'won'} ${names(hits)}.`)
      : askDaySays(s, `${now ? 'Today' : `Day ${day}`}: `, shown.map(seat => [who(seat), of(seat)] as const));
  if (now) return askOnly(said, of(0).length === 0 ? 'Nothing yet: your day has just begun.' : tries.length === 0 && has(/ (won|win|lost|lose) /) ? 'None: today you have tried no site yet.' : title.replace(`On day ${day} `, 'Today '), ...(of(0).length > 0 ? [{ kind: 'log' as const, rows: askLines(s, of(0), 'You') }, askText(`Together ${atlasPlus(atlasSum(of(0).map(m => m.out.cash)))} for your cash. ${kernelActionsLeft(s, 0) > 0 ? `${atlasMany(kernelActionsLeft(s, 0), 'action')} left today.` : 'No action is left today.'}`)] : []), ...(has(/ happened /) ? [askHead('Last night'), askText(askAbout(c, r, 'last/night').title), ...askAbout(c, r, 'last/night').blocks] : []));
  return askOnly(said, title, ...shown.flatMap((seat): AtlasBlock[] => { const moves = of(seat); return [...(shown.length > 1 ? [askHead(askUpper(who(seat)))] : []), ...(moves.length > 0 ? [{ kind: 'log' as const, rows: askLines(s, moves, seat === 0 ? 'You' : foe) }] : []), askText(`Together ${atlasPlus(atlasSum(moves.map(m => m.out.cash)))} for ${seat === 0 ? 'your' : 'its'} cash${slept(seat) === 0 ? '' : `, and ${atlasPlus(slept(seat))} in the night after it`}.`)]; }), askDo([{ key: `day:${day}`, title: `Look at day ${day}` }]), askText('The Plan tab shows every earlier day under “Look back, day by day”.'));
};

/** What a side had in cash on the morning of a day; null when something else than moves and nights changed it in between. */
function askCashOn(c: AskTable, seat: KernelSeat, day: number): number | null {
  const { s, scene: { past } } = c, until = (d: number): number => past.cash[seat] + atlasSum(past.moves.filter(m => m.day < d && m.out.seat === seat).map(m => m.out.cash)) + atlasSum(past.nights.filter(n => n.day <= d).map(n => n.sides[seat].cash));
  return Math.abs(until(s.day + 1) - s.sides[seat].cash) < 1 ? until(day) : null;
}

/** "How much did I have on day 5?", "What was the weather on day 4?", "What was my chance on day 5?", "Who held Victoria on day 6?", "What did I sell on day 7?", "Why did I go there on day 3?" */
export const askAboutADayThen: AskAngle = side => {
  const { c, r, said, has } = side, { s, scene, foe, alone, old } = c, { past } = scene, t = s.rules.tables, day = r.day ?? (has(/ yesterday /) && !has(/ (today|and) /) ? s.day - 1 : 0), look = askDo([{ key: `day:${day}`, title: `Look at day ${day}` }]), seat = askSeat(side), who = seat === 0 ? 'you' : foe;
  if (old || day < 1 || day >= s.day || has(/ (will|would|should|shall|could|must|if|until|till|from|since|before|after|between|tomorrow|better) /)) return null;
  const moves = past.moves.filter(m => m.day === day && m.out.seat === seat);
  if (has(/ (weather|rain|raining|sunny|stormy|sunshine) /) && r.site === null) {
    const weather = day === 1 ? past.first?.weather : past.nights.find(n => n.day === day)?.weather, season = kernelSeasonOn(day) % t.seasons.length; if (weather === undefined) return null;
    return askOnly(said, `Day ${day} was ${askLower(t.weathers[weather])}, in ${askLower(t.seasons[season])}.`, askFacts([askRow(t.weathers[weather], askOddsOf(t, t.weatherChance[weather])), askRow('Today', `${askLower(t.weathers[s.weather])}: ${askOddsOf(t, t.weatherChance[s.weather])}`)]), look);
  }
  if (r.region !== null && has(/ (who|whose|hold|held|holds|have|had|own|owned|mine) /) && !has(/ (influence|odds|chances?) /)) {
    const last = askChangedHands(c, r.region).filter(x => x.day <= day).at(-1), name = atlasRegionName(s, r.region), holder = last ? last.holder : null;
    return askFirstly(said, `On day ${day} ${holder === null ? 'nobody' : holder === 0 ? 'you' : foe} held ${name}${last && holder !== null && last.day < day ? `, since day ${last.day}` : ''}.`);
  }
  const goal = s.rules.goal, counted = (goal === 'challenges' && has(/ (points?|score) /)) || (goal === 'regions' && has(/ (regions?|states?|score) /)) || (goal === 'netWorth' && has(/ (net worth|worth|score) /)), then = past.values[day - 1];
  if (counted && then && has(/ (have|had|was|were|score) /) && !scene.aim) return askOnly(said, `On the morning of day ${day} you had ${atlasValue(s, then[0])}${alone ? '' : `, and ${foe} ${atlasValue(s, then[1])}`}.`, askText(askStanding(c)), look);
  if (has(/ (did|had) (i|we|he|she|it|they|the \w+) (still |already )?(have|had|own|hold) | (i|we|he|she|it|they) had | (cash|money|balance|account) (was|did|had|on) /) && !has(/ (sites?|goods|bag|regions?|actions?) /) || has(/ what was (my|his|her|its|their|the (rivals?|computers?)) (cash|money|balance|score) /)) {
    const mine = askCashOn(c, 0, day), its = alone ? null : askCashOn(c, 1, day); if (mine === null) return askOnly(said, `Press “Look at day ${day}”: the map shows that morning as it was, with the cash of both sides.`, look);
    return askOnly(said, `On the morning of day ${day} ${seat === 0 ? 'you' : foe} had ${atlasCash(Math.floor(seat === 0 ? mine : its ?? 0))}${its === null ? '' : `, and ${seat === 0 ? foe : 'you'} ${atlasCash(Math.floor(seat === 0 ? its : mine))}`}.`, askText(`Now it is ${atlasCash(Math.floor(s.sides[0].cash))}${alone ? '' : ` for you and ${atlasCash(Math.floor(s.sides[1].cash))} for ${foe}`}.`), look);
  }
  if (has(/ (sell|sold|selling) /) && r.good === null && !has(/ (mistake|right|wrong|good idea) /)) {
    const sold = moves.flatMap(({ out }) => (out.move.t === 'sell' ? [{ good: out.move.good, units: out.move.units, cash: out.cash }] : [])), goods = [...new Set(sold.map(x => x.good))]; 
    return askOnly(said, sold.length === 0 ? `Nothing: on day ${day} ${who} sold no goods.` : `On day ${day} ${who} sold ${atlasGoods(s, goods.map(good => [good, atlasSum(sold.filter(x => x.good === good).map(x => x.units))] as const))} for ${atlasCash(atlasSum(sold.map(x => x.cash)))}.`, ...(moves.length > 0 ? [{ kind: 'log' as const, rows: askLines(s, moves, seat === 0 ? 'You' : foe) }] : []), look);
  }
  if (has(/ why did (i|we) /) && moves.length > 0) return askOnly(said, askDaySays(s, `I only know what you did, not why. Day ${day}: `, [['you', moves]]), { kind: 'log', rows: askLines(s, moves, 'You') }, look, askText('The map of that morning shows the odds and prices you had in front of you.'));
  if (has(/ (chances?|odds|percent\w*|prices?|outlook|forecast|likely) /)) return askOnly(said, `Press “Look at day ${day}”: the map shows that morning as it was, with its odds, its prices and your win chance.`, look, askText('The Plan tab shows every earlier day under “Look back, day by day”.'));
  if (r.kind === 'facts' && r.about === 'history' && !has(/ (did|happen\w*|had|have|won|lost) /)) return askOnly(said, `Press “Look at day ${day}”: the map shows that morning as it was, and the Adviser tab what happened on it.`, look, askText('Looking changes nothing in the match. To play on from an earlier day is possible once the match is over.'), askText('The Plan tab shows every earlier day under “Look back, day by day”.'));
  return null;
};

// ---- Attempts --------------------------------------------------------------------------------------------------------

/** "How many sites has he won?", "what have I lost at so far?", "which sites did I win already?" */
export const askAboutTries: AskAngle = side => {
  const { c, said, has } = side, { s, scene, foe } = c, seat = askSeat(side), all = askTries(scene.past, seat), lost = has(/ (lose|lost|loses|losing|fail|fails|failed|failures?|failing|miss|missed) /), won = has(/ (win|wins|won|beat|beaten|done|completed|managed) /);
  if (all.length === 0 || (!won && !lost) || !has(/ (which|what|where|how many|how often|list|show) /) || has(ASK_AHEAD) || has(/ (left|days?|money|much|odds|chances?|today|now|again|streak|row|times|open|season|match|matches|games?|regions?|states?) /)) return null;
  const rows = all.filter(x => x.won === !lost), name = (x: AskTry): string => s.rules.tables.sites[x.site].name, shown = [...rows].reverse().filter((x, i, list) => list.findIndex(y => y.site === x.site) === i), start = `${seat === 0 ? 'You have' : `${foe} has`} ${lost ? 'lost' : 'won'}`;
  const title = has(/ how (many|often) /) || shown.length === 0 ? `${start} ${rows.length} of ${atlasMany(all.length, 'attempt')}.` : `${start} at ${atlasMany(shown.length, 'site')}, last at ${atlasSiteAs(name(shown[0]))} on day ${shown[0].day}.`;
  return title === said.title ? null : askOnly(said, title, askFacts([
    ...shown.slice(0, 8).map(x => askRow(name(x), `day ${x.day}: ${atlasPlus(x.cash)} at ${atlasPercent(x.chance)}`)), askRow('The odds promised', `${atlasTenths(atlasSum(all.map(x => x.chance)))} wins in ${atlasMany(all.length, 'attempt')}; it became ${all.filter(x => x.won).length}`)
  ]));
};

/** "I won at the Opera House. How much did that give me?" */
export const askAboutGave: AskAngle = side => {
  const { c, r, said, has } = side, { s, scene, foe } = c, seat = askSeat(side); if (r.site === null || !has(/ (did|gave|got|was|were|won|made|brought|earned|received|lost) /) || !has(/ (how much|what did|what was|what were) /) || has(ASK_AHEAD)) return null;
  const last = askTries(scene.past, seat).filter(x => x.site === r.site).at(-1), place = s.rules.tables.sites[r.site].name;
  return last ? askFirstly(said, `${askUpper(atlasSiteAs(place))} ${last.won ? 'brought' : 'cost'} ${seat === 0 ? 'you' : foe} ${atlasCash(Math.abs(last.cash))} on day ${last.day}, at ${atlasPercent(last.chance)}.`) : askFirstly(said, `${seat === 0 ? 'You have' : `${foe} has`} not tried ${atlasSiteAs(place)} in this match yet.`);
};

/** "Which site have I never tried?", "which regions have I not been to?" */
export const askAboutUntried: AskAngle = side => {
  const { c, said, has } = side, { s, scene, foe } = c, t = s.rules.tables, seat = askSeat(side); if (!has(/ (never|not|yet|untried|unvisited|missing) /) || !has(/ (tried|try|done|attempted|played|visited|been|seen|won) /) || !has(/ (which|what|how many|any|all|list) /) || has(/ (why|again|today|now|should|if|can|could) /)) return null;
  const you = seat === 0 ? 'You have' : `${foe} has`;
  if (has(/ (regions?|states?|places?|parts?) /) && !has(/ (sites?|challenges?) /)) {
    const missing = askMapped(s).filter(i => (s.sides[seat].visited & (1 << i)) === 0);
    return askOnly(said, missing.length === 0 ? `${you} been to every region.` : `${you} not been to ${missing.length === 1 ? atlasRegionName(s, missing[0]) : `${missing.length} regions`} yet.`, ...(missing.length > 1 ? [askFacts(missing.map(i => askRow(atlasRegionName(s, i), i === s.sides[0].region ? 'you are there now' : askFare(kernelFare(s, 0, i)))))] : []), askText('Nothing depends on it: no match asks you to see every region, except the Grand Tour.'));
  }
  const all = askTries(scene.past, seat), wins = has(/ won /), done = new Set(all.filter(x => !wins || x.won).map(x => x.site)), missing = t.sites.flatMap((site, k) => (askMapped(s).includes(site.region) && !done.has(k) ? [k] : [])), by = askMapped(s).map(i => ({ i, names: missing.filter(k => t.sites[k].region === i).map(k => t.sites[k].name) })).filter(x => x.names.length > 0);
  return askOnly(said, missing.length === 0 ? `${you} ${wins ? 'won at' : 'tried'} every site.` : `${you} not ${wins ? 'won at' : 'tried'} ${missing.length} of the ${t.sites.length} sites yet.`, askFacts(by.map(x => askRow(atlasRegionName(s, x.i), atlasList(x.names)))));
};

/** "What was my best decision?" */
export const askAboutBestMove: AskAngle = side => {
  const { c, said, has } = side, { s, scene, foe } = c, seat = askSeat(side), all = askTries(scene.past, seat); if (all.length === 0 || !has(/ (best|smartest|greatest|cleverest|luckiest|finest) /) || !has(/ (decisions?|moves?|choices?|turns?|things?|plays?|calls?|wins?|attempts?) /) || !has(/ (was|were|did|made|have|has|so far) /) || has(/ (now|next|today|should|would|day|odds) /)) return null;
  const won = all.filter(x => x.won), top = won.reduce<AskTry | null>((a, b) => (a && a.cash >= b.cash ? a : b), null), wise = all.reduce((a, b) => (a.worth >= b.worth ? a : b)), tell = (x: AskTry): string => `${atlasSiteAs(s.rules.tables.sites[x.site].name)} on day ${x.day}`; if (!top) return null;
  return askOnly(said, `${seat === 0 ? 'Your' : `${foe}'s`} best win was ${tell(top)}: ${atlasPlus(top.cash)} at ${atlasPercent(top.chance)}.`, askFacts([askRow('Best by the odds', `${askUpper(tell(wise))}: worth ${atlasPlus(wise.worth)} on average when it was made, and it ${wise.won ? `brought ${atlasPlus(wise.cash)}` : `failed at ${atlasPercent(wise.chance)}`}`), askRow('All wins together', `${atlasPlus(atlasSum(won.map(x => x.cash)))} in ${atlasMany(won.length, 'win')}`)]), askText('A good decision is one with good odds for its prize, whether the dice were kind or not.'));
};

// ---- Money -----------------------------------------------------------------------------------------------------------

interface AskSum { readonly words: RegExp; readonly of: (move: KernelMove, won?: boolean) => boolean; /** "12 trips have cost you $5,430 in fares so far" */ readonly tell: (n: number, sum: string, you: string) => string }
const askHave = (n: number): string => (n === 1 ? 'has' : 'have');
const ASK_SPENT_ON: readonly AskSum[] = [
  { words: / (flights?|fares?|trips?|travel\w*|tickets?|flying|journeys?|transport) /, of: move => move.t === 'travel', tell: (n, sum, you) => `${atlasMany(n, 'trip')} ${askHave(n)} cost ${you} ${sum} in fares so far.` },
  { words: / (extra|additional|bonus|more) (actions?|moves?|turns?) /, of: move => move.t === 'extra', tell: (n, sum, you) => `${atlasMany(n, 'extra action')} ${askHave(n)} cost ${you} ${sum} so far.` },
  { words: / (backing|influence|regions?|states?|business(es)?|investments?|land) /, of: move => move.t === 'back' || move.t === 'stake' || move.t === 'invest', tell: (n, sum, you) => `Regions have cost ${you} ${sum} so far, in ${atlasMany(n, 'payment')}.` },
  { words: / (goods|parts|ingredients|materials|shopping|buying) /, of: move => move.t === 'buy', tell: (n, sum, you) => `Buying goods has cost ${you} ${sum} so far, in ${atlasMany(n, 'purchase')}.` },
  { words: / (stakes?|bets?|betting|gambl\w+|challenges?|attempts?|sites?|failed|failing|fails) /, of: (move, won) => move.t === 'challenge' && won === false, tell: (n, sum, you) => `${atlasMany(n, 'lost attempt')} ${askHave(n)} cost ${you} ${sum} so far.` }
], ASK_EARNED_BY: readonly AskSum[] = [
  { words: / (work|working|wages?|jobs?) /, of: move => move.t === 'work', tell: (n, sum, you) => `Work has brought ${you} ${sum} so far, in ${atlasMany(n, 'action')}.` },
  { words: / (selling|sales?|sold|goods) /, of: move => move.t === 'sell', tell: (n, sum, you) => `Selling goods has brought ${you} ${sum} so far, in ${atlasMany(n, 'sale')}.` },
  { words: / (challenges?|sites?|attempts?|prizes?|wins|winning) /, of: (move, won) => move.t === 'challenge' && won === true, tell: (n, sum, you) => `${atlasMany(n, 'won site')} ${askHave(n)} brought ${you} ${sum} so far.` }
];
/** "How much did I spend on flights?", "what have extra actions cost me altogether?", "how much did I make with challenges?" */
export const askAboutSpent: AskAngle = side => {
  const { c, said, has } = side, { scene, foe } = c, seat = askSeat(side), you = seat === 0 ? 'you' : foe; if (!has(/ (how much|what|total|altogether|all together|sum) /) || !has(/ (did|have|has|spent|paid|made|earned|got|brought|gone|went|so far|already|until now|total|altogether|all together) /) || has(ASK_AHEAD) || has(/ (today|yesterday|now|tonight|does|per|a night|worth|left) /)) return null;
  if (has(/ (interest|loans?|borrowing|debts?) /) && has(/ (cost|costs|paid|spent|lost) /)) {
    const interest = atlasSum(scene.past.nights.map(night => Math.max(0, night.sides[seat].interest))); return askFirstly(said, interest > 0 ? `Interest has cost ${you} ${atlasCash(interest)} so far.` : `Loans have cost ${you} nothing so far.`);
  }
  const got = has(/ (earn|earned|make|made|brought|bring|get|got|gain|gained|income|profit|win|won) /), spent = has(/ (spend|spent|spending|cost|costs|paid|pay|waste|wasted|blown|blew|burnt|burned|lost|lose|gone|went) /), one = (spent ? ASK_SPENT_ON : got ? ASK_EARNED_BY : []).find(x => has(x.words)); if (!one) return null;
  const moves = scene.past.moves.filter(({ out }) => out.seat === seat && one.of(out.move, out.won)), sum = atlasSum(moves.map(({ out }) => out.cash)), last = moves.at(-1); if (moves.length === 0) return askFirstly(said, `Nothing so far: ${you === 'you' ? 'you have' : `${foe} has`} done none of that yet.`);
  return askFirstly(said, one.tell(moves.length, atlasCash(Math.abs(sum)), you), askText(`The last time was on day ${last!.day}, for ${atlasCash(Math.abs(last!.out.cash))}.`));
};

/** "How much money did the rival make yesterday?" */
export const askAboutItsDay: AskAngle = side => {
  const { c, r, said, has } = side, { s, scene, foe, alone } = c, all = scene.past.moves.filter(m => m.out.seat === 1), day = all.at(-1)?.day; if (alone || day === undefined || (r.kind !== 'rival' && askSeat(side) === 0) || !has(/ (yesterday|today|tonight|last (turn|day|night)|this (turn|morning)|that (turn|day)) /) || !has(/ (how much|money|cash|earn\w*|made|make|gain\w*) /) || has(/ (moves?|do|doing) /)) return null;
  const moves = all.filter(m => m.day === day), night = scene.past.nights.at(-1), land = night && night.day === day + 1 ? Math.round(night.land?.[1] ?? 0) : 0, sum = atlasSum(moves.map(m => m.out.cash)) + land;
  const rows = [...askMoneyRows(moves, 1), ['Its regions', land] as const].filter(([, n]) => Math.round(n) !== 0).sort((a, b) => (sum >= 0 ? b[1] - a[1] : a[1] - b[1])), parts = rows.slice(0, 2).filter(([, n]) => n * sum >= 0).map(([label, n]) => `${label.toLowerCase()} ${atlasPlus(n)}`);
  return askFirstly(said, `${foe} ${sum >= 0 ? 'made' : 'ended with less:'} ${sum >= 0 ? '' : '−'}${atlasCash(Math.abs(sum))} on day ${day}${parts.length > 0 ? `, ${rows.length > 2 ? 'mostly ' : ''}${atlasList(parts)}` : ''}.`, askText(rows.length > 2 ? `All of it: ${atlasList(rows.map(([label, n]) => `${label.toLowerCase()} ${atlasPlus(n)}`))}. ` : ''), askText(`It has ${atlasCash(Math.floor(s.sides[1].cash))} now, and you have ${atlasCash(Math.floor(s.sides[0].cash))}.`));
};

/** "What was the best day I had?" */
export const askAboutDays: AskAngle = side => {
  const { c, said, has } = side, { s, scene, foe } = c, seat = askSeat(side), { values, moves } = scene.past, worst = has(/ (worst|poorest|lowest|least|weakest) /); if (values.length < 3 || !has(/ days? /) || !(worst || has(/ (best|most|highest|biggest|richest|strongest|greatest) /)) || !has(/ (had|was|were|did|made|earned|so far|played|won) /) || has(/ (will|would|should|tomorrow|next|left|to (go|do|play)|last day|final) /)) return null;
  const days = values.slice(1).map((v, i) => ({ day: i + 1, gain: v[seat] - values[i][seat] })).sort((a, b) => b.gain - a.gain), ends = [days[0], days[days.length - 1]], [one, other] = worst ? [ends[1], ends[0]] : ends, whose = seat === 0 ? 'Your' : `${foe}'s`, tell = (day: number): string => askMoneyOf(moves.filter(m => m.day === day), seat) || 'no move that changed the cash';
  return askOnly(said, `${whose} ${worst ? 'worst' : 'best'} day was day ${one.day}: ${atlasAbout(s, one.gain, true)}.`, askFacts([askRow(`Day ${one.day}`, tell(one.day)), askRow(`The ${worst ? 'best' : 'worst'}, day ${other.day}`, `${atlasAbout(s, other.gain, true)}: ${tell(other.day)}`)]), askText('Counted from one morning to the next, with what the night brought.'), askText(said.title));
};

// ---- Goods, the lead and the other side ------------------------------------------------------------------------------

/** "What did I find on my last trip?" */
export const askAboutFound: AskAngle = side => {
  const { c, said, has } = side, { s, scene, foe } = c, seat = askSeat(side); if (!has(/ (find|found|get|got|bring|brought|pick\w*|receive\w*) /) || !has(/ (what|which|did) /) || !has(/ (last|latest|yesterday|today|just|on (my|the|his|her|its) (trip|way|flight))/) || has(ASK_AHEAD) || !has(/ (trip|trips|way|flight|travel\w*|fly|flying|flew|journey|goods?) /)) return null;
  const trip = scene.past.moves.filter(({ out }) => out.seat === seat && out.move.t === 'travel').at(-1), you = seat === 0 ? 'You have' : `${foe} has`; if (!trip || trip.out.move.t !== 'travel') return askFirstly(said, `${you} not travelled in this match yet.`);
  const units = new Map<number, number>(); for (const good of trip.out.gained ?? []) units.set(good, (units.get(good) ?? 0) + 1);
  return askFirstly(said, units.size > 0 ? `${atlasGoods(s, [...units])}, on the trip to ${atlasRegionName(s, trip.out.move.to)} on day ${trip.day}.` : `Nothing: on the trip to ${atlasRegionName(s, trip.out.move.to)} on day ${trip.day} there was no room in the bag.`);
};

/** "How many days in a row have I been behind?" */
export const askAboutInRow: AskAngle = ({ c, said, has }) => {
  const { s, scene, foe, alone } = c, { values } = scene.past; if (alone || scene.aim || values.length < 2 || !has(/ (in a row|straight|running|since when|how long|how many (days|mornings)) /) || !has(/ (behind|ahead|leading|trailing|in front|losing|winning) /) || has(/ (until|till|left|will|would|can|could|need|takes?) /)) return null;
  const signs = values.map(v => Math.sign(Math.round(v[0] - v[1]))), now = signs[signs.length - 1]; let n = 0; while (n < signs.length && signs[signs.length - 1 - n] === now) n++;
  const from = signs.length - n + 1; // values[i] is the morning of day i + 1
  return askFirstly(said, now === 0 ? `You and ${foe} are level this morning.` : n === 1 ? `Only since this morning: ${now > 0 ? 'you were not ahead' : 'you were not behind'} the morning before.` : `You have been ${now > 0 ? 'ahead' : 'behind'} for ${atlasMany(n, 'morning')} in a row, ${from <= 1 ? 'from the start' : `since day ${from}`}.`, askText(`This morning: ${atlasAbout(s, values[values.length - 1][0])} against ${atlasAbout(s, values[values.length - 1][1])}.`));
};

/** "What is my winning streak worth?" */
export const askAboutStreak: AskAngle = ({ c: { s }, said, has }) => {
  const { streak } = s.sides[0], next = RULE_STREAK_PAY[Math.min(10, streak + 1)], first = RULE_STREAK_PAY.findIndex(n => n > 0); if (s.over || !has(/ (my|mine|now|worth|next|current|i have|i am) /) || !has(/ (worth|bring|brings|pay|pays|bonus|get|value|next|now|good for) /)) return null;
  return askFirstly(said, next > 0 ? `You have won ${streak} in a row: the next win pays ${atlasPercent(next)} more.` : `${streak === 0 ? 'You have no row of wins now' : `You have won ${streak} in a row`}: it pays from win number ${first} in a row on, ${atlasPercent(RULE_STREAK_PAY[first])} more.`);
};

/** "How many points does he have?" where the topic explains what points are. */
export const askAboutPoints: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone } = c; if (alone || r.site !== null || !has(/ points? /) || !has(/ how (many|much) /) || !has(/ (have|has|got|did|scored?|is|are) /) || has(/ (need|needs|worth|per|each|give|gives|bring|brings|for|win|to win|more|left|level|influence|experience) /)) return null;
  return askFirstly(said, `${foe} has ${atlasMany(Math.floor(s.sides[1].points), 'point')}, and you have ${Math.floor(s.sides[0].points)}${s.rules.goal === 'challenges' ? '' : `; but this match counts ${atlasGoalWords(s)}`}.`);
};

/** "Does the rival have loans?" */
export const askAboutItsLoans: AskAngle = side => {
  const { c, said, has } = side, { s, foe, alone } = c; if (alone || askSeat(side) === 0 || !has(/ (loans?|debts?|owe|owes|borrow\w*) /)) return null;
  const debt = kernelDebt(s.sides[1]), taken = c.scene.past.moves.filter(({ out }) => out.seat === 1 && out.move.t === 'borrow').length;
  return askFirstly(said, debt > 0 ? `${foe} owes ${atlasCash(debt)} now, for ${atlasMany(s.sides[1].loans.length, 'loan')}.` : `${foe} owes nothing now${taken > 0 ? `; it has borrowed ${taken === 1 ? 'once' : `${taken} times`} so far` : ''}.`);
};

/** "Why does he have more regions than me?" */
export const askAboutItsLand: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone } = c, t = s.rules.tables; if (alone || r.region !== null || !has(/ (why|how) /) || !has(/ (regions?|states?|places?|map) /) || !has(/ (more|so many|most|all|everything|almost all|nearly all) /) || !has(/ (have|has|hold|holds|own|owns|got|get|gets|control|controls) /) || has(/ (i|we) (can|could|should|must|do) | (stop|take|against|break|need|back) /)) return null;
  const held = (seat: KernelSeat): number[] => t.regions.flatMap((_, i) => (kernelHolder(s, i) === seat ? [i] : [])), its = held(1), mine = held(0).length; if (its.length <= mine) return askFirstly(said, `It has not: you hold ${mine}, and ${foe} ${its.length}.`);
  const rows = its.map(i => ({ i, last: askChangedHands(c, i).at(-1) })).sort((a, b) => (b.last?.day ?? 0) - (a.last?.day ?? 0)), won = rows.filter(x => x.last?.out?.move.t === 'challenge').length, tell = (x: typeof rows[number]): string => (x.last ? `since day ${x.last.day}${askTookBy(s, x.last)}` : 'from the start');
  return askFirstly(said, `${foe} holds ${its.length} and you ${mine}: it took ${won * 2 >= rows.length ? 'most of them by winning sites' : atlasByInfluence(s) ? 'most of them by backing them' : 'them with larger stakes'}.`, askFacts(rows.slice(0, 8).map(x => askRow(atlasRegionName(s, x.i), tell(x)))));
};

/** "How many regions do I hold?" */
export const askAboutCount: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone } = c; if (r.region !== null || !has(/ how many /) || !has(/ (regions?|states?|places?|territor\w+) /) || has(/ (need|needs|win|more|left|must) /)) return null;
  const held = (seat: KernelSeat): number => s.rules.tables.regions.filter((_, i) => kernelHolder(s, i) === seat).length;
  return askFirstly(said, alone ? `You hold ${atlasMany(held(0), 'region')}.` : askSeat({ c, r, said, has }) === 1 ? `${foe} holds ${atlasMany(held(1), 'region')}, and you ${held(0)}.` : `You hold ${atlasMany(held(0), 'region')}, and ${foe} ${held(1)}.`);
};

// ---- What a day can bring --------------------------------------------------------------------------------------------

/** Today with everything working that I recommend, step by step. */
function askDayAtBest(c: AskTable): { readonly most: number; readonly gains: number; readonly costs: number; readonly all: number; readonly rows: readonly string[] } | null {
  const { s, scene } = c, x = kernelCopy(s), spread: KernelSpread = { v: [0, 0], strict: true }, rows: string[] = []; if (scene.wait !== '' || s.over || scene.aim) return null;
  let all = 1, gains = 0, costs = 0; const book = (before: number): void => { const change = x.sides[0].cash - before; if (change > 0) gains += change; else costs -= change; };
  for (let n = 0; n < 12; n++) {
    const move = n === 0 ? c.best : atlasBest(x, atlasStakes(x, scene.stake).bet), had = x.sides[0].cash; if (!move) break;
    if (move.t === 'sell') { for (const sale of atlasSales(x)) kernelExpect(x, 0, sale, spread); book(had); continue; }
    if (move.t !== 'challenge') { const { title } = atlasMoveOf(x, move, ''); kernelExpect(x, 0, move, spread); book(had); rows.push(title); continue; }
    const [chance] = atlasOdds(x, move), after = chance >= 1 ? null : mindIf(x, move, true), cash = x.sides[0].cash; all *= chance;
    if (after) Object.assign(x, after); else kernelExpect(x, 0, move, spread);
    book(cash);
    rows.push(`${s.rules.tables.sites[move.site].name}: ${atlasPercent(chance)} to win ${atlasCash(x.sides[0].cash - cash)}`);
  }
  return { most: kernelGoalValue(x, 0, s.rules.goal) - kernelGoalValue(s, 0, s.rules.goal), gains, costs, all, rows };
}
/** "What is the most money I can make today?", "could I overtake him today?" */
export const askAboutToday: AskAngle = ({ c, said, has }) => {
  const { s, scene, foe, alone } = c; if (s.over || scene.aim || scene.wait !== '' || s.rules.goal === 'regions' || !has(/ (today|this turn|tonight|this day|with (my|the|these|those) (\w+ )?actions) /)) return null;
  const pass = !alone && has(/ (overtake|overtaking|catch|pass|get ahead|take the lead|go ahead|get level|draw level) /), most = has(/ (most|max|maximum|highest|at best|best case|how much|at most) /) && has(/ (make|earn|win|get|gain|bring|brings|money|points|profit) /) && !has(/ (lose|risk|spend|cost|costs|stake|did|have i|made|earned|won) /) || has(/ best (that |thing |thing that )?(can|could|may|might) happen | best (possible )?(case|outcome|result) /); if (!pass && !most) return null;
  const day = askDayAtBest(c); if (!day || day.rows.length === 0 || (day.most <= 0 && (pass || day.gains <= 0))) return null;
  const gap = Math.round(-atlasLead(s, scene.rival)), log: AtlasBlock[] = [{ kind: 'log', rows: day.rows }, askText(`All of it works about ${atlasPercent(Math.max(0.01, day.all))} of the time.`)], best = atlasAbout(s, day.most, true);
  if (pass) return { ...askOnly(said, gap <= 0 ? `You are ahead already, by ${atlasAbout(s, -gap)}.` : day.most > gap ? `Only if all goes well: ${foe} is ${atlasAbout(s, gap)} ahead, and today can bring you ${best} at best.` : `Not today: ${foe} is ${atlasAbout(s, gap)} ahead, and your day brings ${best} at best.`, askText(said.title), ...log), next: said.next };
  return askOnly(said, day.most <= 0 ? `At best ${atlasCash(day.gains)} come in today, and ${atlasCash(day.costs)} go out for what pays later.` : `At best ${best}, if everything I recommend today works.`, ...log, askText(said.title));
};
