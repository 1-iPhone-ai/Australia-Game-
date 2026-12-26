// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, LOAN_AMOUNT, LOAN_INTEREST_RATE } from '../data/regions-challenges-goods';
import { atlasPercent } from '../../atlas/layout';
import { type KernelEvent } from '../../kernel/tables';
import { kernelChapterOn } from '../../kernel/state';
import { kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelFare, kernelHolder, kernelIncome } from '../../kernel/play';
import { kernelFaded, kernelFadingShare, kernelLandPay } from '../../kernel/night';
import { atlasCash, atlasList, atlasMany, atlasOffer, atlasPlus } from '../play/atlas-quotes';
import { atlasChance, atlasGoalWords, atlasGoods, atlasOpen, atlasRegionName, atlasWorth } from '../play/atlas-view';
import { atlasByInfluence, atlasInSight } from '../play/atlas-contest';
import { atlasAssets } from '../play/atlas-assets';
import { type AskRequest } from './ask-request';
import {
  ASK_NO_REQUEST, askCountsMoney, askDo, askEventName, askFacts, askMapped, askNextSeason, askRow, type AskSaid, askSaleIn, askStanding, type AskTable,
  askText,
} from './ask-parts';
import { askFirst } from './ask-moves';
import { askOddsOf, askSayFacts, askShare } from './ask-rules';
import { askTurns } from './ask-contest';
import { askEventDoes } from './ask-days';
import { askIdle } from './ask-outlook';
// </imports>
// ============================================================================
// ASK: WHAT A NIGHT, AN EVENT AND A NEW SEASON CHANGE, AND HOW LONG SPENDING PAYS
// ============================================================================

/** The order of a night, with this evening's own numbers. */
export function askSayNightRule(c: AskTable): AskSaid {
  const { s, alone, foe } = c, { contest } = s.rules, interest = Math.round(s.sides[0].loans.length * LOAN_AMOUNT * LOAN_INTEREST_RATE), pay = contest ? kernelLandPay(s) : null, turn = askNextSeason(s), day = s.over ? null : turn, asset = s.rules.assets && !contest;
  return {
    title: `First loans charge interest, then ${contest ? 'regions and businesses pay' : asset ? 'your businesses pay' : 'prices and weather change'}${contest || asset ? ', then everything else changes' : ', and a new day begins'}.`,
    blocks: [
      askFacts([
        askRow('Loans', interest > 0 && !s.over ? `take ${atlasCash(interest)} from your cash tonight` : `take ${askShare(LOAN_INTEREST_RATE)} of what was borrowed`),
        contest ? askRow('Regions', `pay whoever holds them in the evening${pay && !s.over && (pay[0] > 0 || pay[1] > 0) ? `: tonight you ${atlasPlus(pay[0])}${alone ? '' : `, ${foe} ${atlasPlus(pay[1])}`}` : ''}`) : asset ? askRow('Businesses', 'pay their owner') : null,
        askRow(`Less than ${atlasCash(BANKRUPTCY_THRESHOLD)}`, `goods are sold for less until you have it; after ${BANKRUPTCY_STREAK_DAYS} nights in a row below it the match is lost`),
        askRow('Weather, prices, events', 'are drawn anew'), askRow('Your actions', 'come back, and tiredness halves'),
        day === null ? null : askRow(`The night to day ${day}`, `the season turns: ${askTurns(s, day)}${contest ? '. Regions have paid before that' : ''}`)
      ])
    ],
    next: ['What changed overnight?', contest ? 'Do I get money from my region?' : 'When do the sites open again?', 'What should I do now?']
  };
}

/** "Wine Festival: 40% for wine and +15 points, points of what?" */
export function askSayEvent(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, t = s.rules.tables, here = s.sides[0].region, ahead = atlasInSight(s).filter(sky => sky.event !== null && sky.event !== undefined), next = ['What should I do now?', 'Should I sell now?', 'What changed overnight?'], said = (e: KernelEvent): boolean => ` ${askEventName(e).toLowerCase()} `.split(' ').some(word => word.length > 3 && ` ${r.words} `.includes(` ${word} `)), named = s.events.filter(e => e.region === r.region || said(e)), shown = named.length > 0 ? named : s.events;
  const other = s.events.some(said) ? undefined : t.events.find(e => ` ${r.words} `.includes(` ${askEventName(e).toLowerCase()} `)) ?? t.events.find(e => ` ${r.words} `.includes(` ${askEventName(e).toLowerCase().split(' ').at(-1)!} `));
  const coming = ahead.map(sky => askRow(`From day ${sky.day}`, `${askEventName(sky.event!)} in ${atlasRegionName(s, sky.event!.region)}: ${askEventDoes(s, sky.event!)}`));
  const lasts = (e: KernelEvent): string => (e.left <= 1 ? 'today is its last day' : `for ${atlasMany(Math.ceil(e.left), 'more day')}`);
  if (other) return { title: `${askEventName(other)}: ${askEventDoes(s, other)}, for ${atlasMany(Math.max(1, Math.ceil(other.left)), 'day')}.`, blocks: [askText(`It is not running now. It can begin in ${atlasRegionName(s, other.region)} on any morning: one morning in five an event begins somewhere, and nobody can choose which.`), ...(s.events.length > 0 ? [askFacts(s.events.map(e => askRow(`Running now: ${askEventName(e)}, ${atlasRegionName(s, e.region)}`, `${askEventDoes(s, e)}, ${lasts(e)}`)))] : []), ...(coming.length > 0 ? [askFacts(coming)] : [])], next };
  if (shown.length === 0) return { title: 'No event is running now.', blocks: [askText('One morning in five an event begins somewhere. For some days it changes the price of a good, the odds in one region or the trips there.'), ...(coming.length > 0 ? [askFacts(coming)] : [])], next };
  const rows = shown.flatMap(e => {
    const goods = e.price.flatMap((factor, g) => (factor && factor !== 1 && s.sides[0].goods[g] >= 1 ? [g] : [])), open = atlasOpen(s, e.region).map(site => atlasOffer(s, site, c.bet)).sort((a, b) => atlasWorth(s, b) - atlasWorth(s, a)), changed = t.sitesIn[e.region].some(site => (e.chance[site] ?? 0) !== 0), fare = kernelFare(s, 0, e.region);
    return [
      e === shown[0] ? null : askRow(`${askEventName(e)}, ${atlasRegionName(s, e.region)}`, `${askEventDoes(s, e)}, ${lasts(e)}`),
      goods.length > 0 ? askRow('For you', `${atlasList(goods.map(g => `your ${atlasGoods(s, [[g, Math.floor(s.sides[0].goods[g])]])} ${Math.floor(s.sides[0].goods[g]) === 1 ? 'sells' : 'sell'} for ${atlasCash(askSaleIn(s, here, g))} here`))}`) : null,
      changed ? askRow(`Sites in ${atlasRegionName(s, e.region)}`, open.length === 0 ? 'none is open for you now' : `${open.slice(0, 2).map(o => `${t.sites[o.site].name} ${atlasPercent(o.chance)}`).join(', ')}, counted already`) : null,
      e.region !== here && !s.over ? askRow('The trip there', fare > 0 ? atlasCash(fare) : 'free') : null
    ];
  });
  const lines = shown.some(e => e.chance.some(n => n !== 0)), prices = shown.some(e => e.price.some(factor => factor && factor !== 1));
  return {
    title: `${askEventName(shown[0])} in ${atlasRegionName(s, shown[0].region)}: ${askEventDoes(s, shown[0])}, ${lasts(shown[0])}.`,
    blocks: [askFacts([...rows, ...coming]), askText([lines ? 'Points are added to the chance of an attempt: with 15 points more, 50% becomes 65%.' : '', prices ? 'The price holds in every region, not only there.' : '', `An event ends by itself${scene.rival === '' ? '' : ', and it changes the same for both sides'}.`].filter(x => x !== '').join(' '))], next
  };
}

/** "Tomorrow begins spring. What should I still do today?" */
export function askSayBefore(c: AskTable): AskSaid {
  const { s, scene, foe, best } = c, t = s.rules.tables, { contest } = s.rules, turn = askNextSeason(s), here = s.sides[0].region, next = ['When does influence fade again?', 'What is the plan for the next five days?', 'What should I do now?'];
  if (turn === null) return { title: `The season does not turn again: day ${s.rules.totalDays - 1} is the last one.`, blocks: askSayFacts(c, { ...ASK_NO_REQUEST, about: 'season' }).blocks.slice(0, 1), next: ['What should I do on the last day?', ...next.slice(1)] };
  const left = turn - s.day, coming = (s.season + 1) % t.seasons.length, open = atlasOpen(s, here).map(site => atlasOffer(s, site, c.bet)).filter(o => o.worth > 0 || s.rules.goal === 'challenges'), influence = atlasByInfluence(s) && kernelChapterOn(s.rules, turn) !== kernelChapterOn(s.rules, turn - 1);
  const lead = (i: number, more = 0): number => kernelFaded(s.sides[0].influence[i] + more, contest!.keep) - kernelFaded(s.sides[1].influence[i], contest!.keep), lost = influence ? askMapped(s).filter(i => kernelHolder(s, i) === 0 && lead(i) < contest!.lead) : [];
  const short = (i: number): number => { let more = 1; while (more < 40 && lead(i, more) < contest!.lead) more++; return more; }, button = best && scene.wait === '' && !s.over ? askFirst(c) : [], dearer = t.seasonFare[coming] / t.seasonFare[s.season];
  return {
    title: `${left === 1 ? 'Tomorrow' : `In ${left} days, on day ${turn},`} ${t.seasons[coming].toLowerCase()} begins. ${open.length > 0 ? `Win what is open here ${left === 1 ? 'today' : 'before that'}: then every site opens again anyway.` : 'Then every site opens again, also the ones won here.'}`,
    blocks: [
      askFacts([
        askRow('Open here', open.length === 0 ? 'nothing that pays is left' : open.slice(0, 3).map(o => `${t.sites[o.site].name} (${atlasPercent(o.chance)})`).join(', ')),
        influence ? askRow('Influence', `${kernelFadingShare(contest!.keep)} of it fades in the night to day ${turn}, after that night's pay. One backing brings ${contest!.push}, a won site 1`) : null,
        ...(!influence ? [] : lost.length === 0 ? [askRow('Regions you would lose', 'none')] : lost.map(i => askRow(`${atlasRegionName(s, i)} would be lost`, `you ${s.sides[0].influence[i]} to ${s.sides[1].influence[i]} now, ${kernelFaded(s.sides[0].influence[i], contest!.keep)} to ${kernelFaded(s.sides[1].influence[i], contest!.keep)} then; ${short(i)} more before that would keep it`))),
        askRow('Trips', Math.abs(dearer - 1) < 0.01 ? 'cost the same afterwards' : `${dearer > 1 ? `cost ${Math.round((dearer - 1) * 100)}% more afterwards: a trip you want anyway is cheaper now` : `cost ${Math.round((1 - dearer) * 100)}% less afterwards`}`),
        askRow(`Odds in ${t.seasons[coming].toLowerCase()}`, `${askOddsOf(t, t.seasonChance[coming])}; now ${askOddsOf(t, t.seasonChance[s.season])}`)
      ]), ...(button.length > 0 ? [askText('This comes first now:'), askDo(button)] : []), ...(influence && !c.alone ? [askText(`The same holds for ${foe}.`)] : [])
    ],
    offers: button, next: influence ? next : ['When do the sites open again?', ...next.slice(1)]
  };
}

/** "When do I stop buying stuff and just sit on the cash?": how long each way of spending still pays for itself. */
export function askSayUntil(c: AskTable): AskSaid {
  const { s, scene, alone } = c, { contest } = s.rules, last = s.rules.totalDays - 1, nights = s.rules.totalDays - s.day, next = ['What should I do on the last day?', 'What should I spend my money on?', 'What should I do now?'], money = askCountsMoney(s) && !scene.aim;
  if (s.over) return { title: 'The match is over.', blocks: [askText(askStanding(c))], next: ['Where did my money go?'] };
  const until = (need: number): string => { const day = s.rules.totalDays - need; return day < s.day ? 'too late now' : day >= last ? 'until the last day' : `until day ${day}`; };
  const land = contest && contest.lead > 0 ? askMapped(s).map(i => ({ i, need: Math.max(1, Math.ceil(kernelBackingPrice(s, 0) / Math.max(1, kernelIncome(s, i)))) })).sort((a, b) => a.need - b.need)[0] : undefined;
  const firms = (contest && contest.owners > 0 ? askMapped(s).filter(i => s.owners[i] !== 1 && s.levels[i] < contest.owners).map(i => ({ price: kernelBusinessPrice(s, i, 0), pay: kernelBusinessPay(s, i, 0) })) : atlasAssets(s).filter(x => !x.own).map(x => ({ price: x.price, pay: x.nightly }))).map(x => Math.ceil(x.price / Math.max(1, x.pay))).sort((a, b) => a - b), idle = alone || s.rules.goal === 'regions' ? null : askIdle(c).chance, p = scene.ahead.chance;
  return {
    title: money && idle !== null && idle >= 0.95 ? `You could from now on: even if you only end the days, you win ${atlasChance(idle)} of the time.` : `Not altogether before the end: good odds pay until the evening of day ${last}.`,
    blocks: [
      askFacts([
        askRow('Sites', 'until the last evening, because a win pays at once'), askRow('Trips', 'until the last day, as long as an action is left after them'),
        land ? askRow('Backing a region', `${until(land.need)}: one night pays ${land.need === 1 ? 'more than it costs' : 'less than it costs'} where it wins or saves the region`) : null, firms.length > 0 ? askRow('A business', `${until(firms[0]!)}: the quickest one needs ${atlasMany(firms[0]!, 'night')} to pay for itself, and ${nights} ${nights === 1 ? 'is' : 'are'} left`) : null,
        askRow('Parts for the workshop', 'as long as you can still make and sell the result'), idle !== null && p !== null ? askRow('If you only ended the days', `${atlasChance(idle)} to win; played on, ${atlasChance(p)}`) : null
      ]), askText(!money ? `This match counts ${atlasGoalWords(s)}, so money that is left over is worth nothing: spend it as long as it still buys something.` : s.rules.goal === 'netWorth' ? 'Your net worth is your result: what you buy has to pay for itself by the end, and goods count at their market price.' : 'Your cash is your result, so everything has to pay for itself by the end. Sell what you carry by the last evening.')
    ], next
  };
}
