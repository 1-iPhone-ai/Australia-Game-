// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { V101_PAYOUT_FLOOR } from '../rules/pay-and-challenge-balance';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { atlasRegionKnown } from '../../atlas/panels';
import { KERNEL_ANY_WEATHER } from '../../kernel/tables';
import { kernelCopy, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  KERNEL_SPACE, kernelActionsLeft, kernelBackingPrice, kernelChance, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder, type KernelMove,
  kernelMoveCost, kernelPrize, kernelPurchase, kernelRefusal, kernelSale, kernelStakeLimit, kernelStakeToTake,
} from '../../kernel/play';
import { kernelExpectNight, kernelMeanFind } from '../../kernel/expect';
import { mindRegionStake } from '../../mind/goal';
import { MIND_STEADY, mindStake } from '../../mind/forage';
import { mindIf } from '../../mind/news';
import { mindRivalGives } from '../../mind/rival';
import { atlasCash, atlasList, atlasMany, atlasOffer, type AtlasOffer, atlasPlus, atlasSales, atlasShopping, atlasStakes, atlasValue } from '../play/atlas-quotes';
import {
  atlasAbout, atlasActions, atlasBagWorth, atlasChance, atlasChoices, atlasGoalWords, atlasGoods, atlasMoveOf, atlasOpen, atlasPoints, atlasReason,
  atlasRecipes, atlasRegionName, atlasSameMove, atlasSum, atlasTake, atlasTenths, atlasTitle, atlasWorth,
} from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import { atlasWantsLand } from '../play/atlas-aim';
import { type AskRequest } from './ask-request';
import {
  askAttempted, askButton, askChange, askCounts, askCountsMoney, askDo, askExtraPay, askFacts, askFails, askFare, askHead, askInstead, askLandCounts,
  askLastDay, askLate, askMapped, askMoved, askNextSeason, askOffer, askOffers, askOutcome, type AskOutcome, askPlayed, askPriceIn, askRow, type AskSaid,
  askSaleIn, askShort, askSite, askStanding, type AskTable, askText, askTrend, askTries, askTrip, askUpper, askVerb, askVerdict, askWhere,
} from './ask-parts';
import { askMain, askSaleButton, askSayMove } from './ask-moves';
import { askSayFacts, askShare, askTalentsOf } from './ask-rules';
import { askClosedBy, askContestRegion, askEasy, askHeld, askLandRows, askOnce, askSecond } from './ask-contest';
import { askSayStory } from './ask-story';
import { askSayChanged, askSayFares, askSaySold, askSayWait, askSayWay } from './ask-days';
import { askMeanSays, askOpenOffers, askSayKeep, askSayLeave } from './ask-versus';
import { askSayAgainst, askSayFade, askSayKick, askSayPay, askSayPayoff, askSaySellIt } from './ask-land';
import { askSayBother, askSayWorthIt } from './ask-outlook';
import { ASK_EVERY, ASK_FOR_EVER, askForEver, askSayAllThere, askSkyRow } from './ask-asides';
import { ASK_BUYS } from './ask-replies';
import { askSaySince } from './ask-record';
// </imports>
// ============================================================================
// ASK: REGIONS, SITES, GOODS
// ============================================================================

// ---- Regions ---------------------------------------------------------------------------------------------------------

/** What takes a region, what a trip there brings, and what holding one is good for in this match. */
/** The regions the player does not hold, the cheapest first: what it takes to hold each of them, the trip included. */
export const askLandPrices = (s: KernelState): Array<{ readonly i: number; readonly cost: number }> => s.rules.tables.regions.map((_, i) => i).filter(i => kernelHolder(s, i) !== 0).map(i => ({ i, cost: atlasTake(s, i) + (i === s.sides[0].region ? 0 : kernelFare(s, 0, i)) })).sort((a, b) => a.cost - b.cost);
/** In a match for regions: the cheapest one against the best site, in numbers. */
function askAgainstSites(c: AskTable): string {
  const { s } = c, land = askLandPrices(s)[0], site = askOpenOffers(c, s.sides[0].region)[0];
  return !land ? '' : ` The cheapest is ${atlasRegionName(s, land.i)} for ${atlasCash(land.cost)}${land.i === s.sides[0].region ? '' : ' with the trip'}${site && site.worth > 0 ? `; the best site here brings ${atlasPlus(site.worth)} on average, so ${atlasMany(Math.max(1, Math.ceil(land.cost / site.worth)), 'attempt')} like that ${Math.ceil(land.cost / site.worth) <= 1 ? 'pays' : 'pay'} for it` : ''}.`;
}
/** The site somebody named together with its region: "should I go to Kakadu?" */
function askNamedSite(c: AskTable, r: AskRequest, region: number): AtlasRow | null {
  const { s } = c, t = s.rules.tables, { site } = r; if (site === null || t.sites[site].region !== region) return null;
  if (s.sides[0].closed[site]) return askRow(t.sites[site].name, `closed: ${askClosedBy(c, site)}`);
  const offer = atlasOffer(s, site, c.bet), points = atlasPoints(s, site); return askRow(t.sites[site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points > 0 ? ` and ${atlasMany(points, 'point')}` : ''}: ${askMeanSays(s, offer)} on average`);
}
/** What both have staked on a region, and what takes it. Only where the larger stake decides the match. */
const askStakedRow = ({ s, alone, foe }: AskTable, region: number): AtlasRow[] => (s.rules.goal !== 'regions' || s.rules.contest || s.rules.talks ? [] : [askRow('Staked there', `you ${atlasCash(s.stakes[region])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[s.rules.tables.regions.length + region])}`}${kernelHolder(s, region) === 0 ? '' : `; ${atlasCash(atlasTake(s, region))} more take${atlasTake(s, region) === 1 ? 's' : ''} it`}`)]);
/** What the seller adds to a price: the character, a perk, today's rumours. */
function askSellerRows({ s }: AskTable, good: number): AtlasRow[] {
  const { who, mods } = s.sides[0], craft = s.rules.tables.crafted[good] ? who.craftSale.reduce((all, x) => all * x, 1) : 1;
  return [...(who.talents.sale > 1 ? [askRow(`You, the ${who.name}`, `${askShare(who.talents.sale - 1)} more for everything you sell`)] : []), ...(craft > 1 ? [askRow('Made by you', `${askShare(craft - 1)} more`)] : []), ...(mods.rumours < 1 ? [askRow('Sabotage', `${askShare(1 - mods.rumours)} less today`)] : [])];
}
/** The best thing a good could become, when it is a part of something that pays. */
function askIsPart(c: AskTable, good: number): AtlasRow | null {
  const { s } = c, t = s.rules.tables, made = new Set(t.recipes.flatMap(recipe => (recipe.inputs.some(([input]) => input === good) ? [t.goods[recipe.output]] : []))), top = atlasRecipes(s, '').filter(x => made.has(x.row.label) && Number.isFinite(x.rate)).sort((a, b) => b.rate - a.rate)[0];
  return top && top.rate > 0 ? askRow('A part for', `${top.row.label}: about ${atlasPlus(top.rate)} for each action`) : null;
}
/** " It takes 3 actions, and you have 1 left today: …", or nothing when today is long enough. */
function askTooLong(s: KernelState, takes: number): string {
  const left = s.rules.limited && !s.over ? Math.floor(kernelActionsLeft(s, 0)) : Infinity;
  return takes <= left ? '' : ` It takes ${atlasMany(takes, 'action')}, and you have ${left > 0 ? left : 'none'} left today. ${askLastDay(s) ? 'This is the last day, so it can no longer be finished.' : 'Parts keep overnight, so you can finish it tomorrow.'}`;
}

export function askSayRegion(c: AskTable, r: AskRequest): AskSaid {
  if (r.region === null && r.site !== null && ['go', 'fare', 'about'].includes(r.about)) return askSayRegion(c, { ...r, region: c.s.rules.tables.sites[r.site].region }); // "how do I get to Uluru?"
  const { s, scene, alone, foe, best } = c, t = s.rules.tables, here = s.sides[0].region, region = askWhere(c, r), name = atlasRegionName(s, region), counts = s.rules.goal === 'regions', held = t.regions.map((_, i) => i).filter(i => kernelHolder(s, i) === 0);
  const holderOf = (i: number): string => { const h = kernelHolder(s, i); return h === 0 ? 'you hold it' : h === 1 ? `${foe} holds it` : 'nobody holds it'; };
  const idle = `region you hold pays nothing by itself, and ${s.rules.cashOut ? 'only half of the stake comes back' : 'the stake does not come back'}.`, pointless = askLandCounts(c, r.region ?? -1);
  switch (r.about) {
    case 'stay': return askSayLeave(c, r); case 'pay': return askSayPay(c, r); case 'fade': return askSayFade(c, r); case 'against': return askSayAgainst(c, r); case 'kick': return askSayKick(c, r);
    case 'payoff': return askSayPayoff(c, r); case 'sellit': return askSaySellIt(c, r); case 'since': return askSaySince(c, r);
  }
  const every = r.region !== null && ['take', 'go', 'about', 'worth'].includes(r.about) && ASK_EVERY.test(` ${r.words} `) ? askSayAllThere(c, r.region) : null; // "what if I win all four in Queensland?"
  if (every) { if (!ASK_FOR_EVER.test(` ${r.words} `)) return every; const [title, text] = askForEver(c, r.region!, r.words); return { ...every, title, blocks: [askText(`${text} ${every.title}`), ...every.blocks] }; }
  const way = r.about === 'fare' || r.about === 'cheap' || r.about === 'go' ? askSayWay(c, r) : askContestRegion(c, r);
  if (way) return way;
  if (r.about === 'cheap') return askSayCheap(c);
  if (r.about === 'fare') return askSayFares(c, r);
  if (r.about === 'go' && r.region === null) return askSayMove(c, { ...r, kind: 'move', about: 'travel' });
  if (r.about === 'about') return askSayPlace(c, region, askHeld(c, region), r.words);
  if (r.about === 'mine' || (r.about === 'who' && r.region === null)) {
    const rows = t.regions.map((_, i) => i).filter(i => kernelHolder(s, i) !== null).map(i => askRow(atlasRegionName(s, i), `${holderOf(i)}: you ${atlasCash(s.stakes[i])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + i])}`}`));
    const theirs = alone ? 0 : t.regions.filter((_, i) => kernelHolder(s, i) === 1).length;
    return { title: `${held.length === 0 ? 'You hold no region' : `You hold ${atlasList(held.map(i => atlasRegionName(s, i)))}`}${alone ? '' : `, ${foe} ${theirs === 0 ? 'none' : theirs}`}.`, blocks: [...(rows.length > 0 ? [askFacts(rows)] : []), askText(`The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least.${pointless}`)], next: ['Which region should I take next?', ...(held.length > 0 ? ['Is my region safe?'] : ['What is a region good for?']), 'What should I do now?'] };
  }
  if (r.about === 'worth') return {
    title: / (both|same|share|shared|together|two of us) /.test(` ${r.words} `) ? 'Only one side can hold a region.' : counts ? 'Regions decide this match: whoever holds more of them wins.' : s.rules.contest ? 'A region pays its holder every night.' : scene.aim ? `Nothing: ${askCounts(c)}.` : `Nothing in this match: it counts ${atlasGoalWords(s)}.`,
    blocks: [askText(`The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least. With equal stakes nobody does.${s.rules.contest ? '' : ' Winning its sites changes nothing about that.'}${alone ? '' : ` ${foe} can take it back by staking more there.`}`), askText(counts ? `Take the cheapest ones first, and win sites on the way to pay for them.${askAgainstSites(c)}` : s.rules.contest ? 'It also gives you better odds at its sites.' : `So the money is better used on sites: a stake on a region pays nothing by itself, and ${s.rules.cashOut ? 'only half of it comes back' : 'it does not come back'}.`)],
    next: counts ? ['Which region should I take next?', 'Is my region safe?', 'What should I do now?'] : ['What should I spend my money on?', 'Which site is best?', 'What should I do now?']
  };
  if (r.about === 'stop') return askSayStop(c, r.region ?? (kernelHolder(s, here) === 0 ? here : s.sides[1].region));
  if (r.about === 'which' || (r.about === 'take' && r.region === null)) {
    const rows = askLandPrices(s).slice(0, 3);
    const top = rows[0], target = counts && best?.t === 'stake' ? best.region : counts && best?.t === 'travel' && kernelHolder(s, best.to) !== 0 ? best.to : top?.i;
    if (target === undefined) return { title: 'You hold every region already.', blocks: [askText(askStanding(c))], next: ['Is my region safe?', 'What should I do now?'] };
    const facts = rows.map(({ i, cost }) => askRow(atlasRegionName(s, i), `${atlasCash(cost)}${i === here ? ', you are here' : ' with the trip'}; ${holderOf(i)}`, askShort(c, i === here ? { t: 'stake', region: i, amount: atlasTake(s, i) } : { t: 'travel', to: i }, i === here ? 'Hold it' : 'Travel')));
    return { title: counts ? `${atlasRegionName(s, target)} next.` : `None is needed: ${askCounts(c)}.`, blocks: [askText(counts ? 'The side that holds more regions at the end wins this match. The cheapest ones to take now:' : `${s.rules.contest ? '' : `A ${idle} `}The cheapest ones, if you want one on the map:`), askFacts(facts)], offers: askOffers(facts), next: ['Where should I go?', 'What should I do now?', 'Which regions do I own?'] };
  }
  if (r.about === 'safe') {
    const list = (r.region !== null ? [region] : held).filter(i => kernelHolder(s, i) === 0), { cash } = s.sides[1], at = s.sides[1].region;
    if (list.length === 0) return { title: r.region !== null ? `You do not hold ${name}: ${holderOf(region)}.` : 'You hold no region, so there is none to lose.', blocks: [askText(`${r.region !== null ? `${atlasCash(atlasTake(s, region))} would take it. ` : ''}${pointless.trim()}`)], next: [`How do I take ${name}?`, 'What should I do now?', 'Am I winning?'] };
    const rows = list.map(i => ({ i, need: kernelStakeToTake(s, 1, i), row: askRow(atlasRegionName(s, i), alone ? `you staked ${atlasCash(s.stakes[i])}` : `${foe} needs ${atlasCash(kernelStakeToTake(s, 1, i))} there and has ${atlasCash(Math.floor(cash))}`) })), sought = !alone && (counts || s.rules.contest !== null || atlasWantsLand(scene.aim)), there = rows.find(row => row.i === at);
    // The other side takes a region only where it stands, and does not give all it has for it.
    const next = sought && there && there.need <= mindRivalGives(s, scene.level ?? 'medium') ? there : undefined;
    return { title: alone ? 'Nobody plays against you.' : !sought ? `${foe} does not go after regions in this match.` : next ? `${foe} is there and can take ${atlasRegionName(s, next.i)} on its next turn.` : there ? `For now: ${foe} is there, but it has to earn more first.` : `For now: ${foe} is in ${atlasRegionName(s, at)} and has to travel first.`, blocks: [askFacts(rows.map(row => row.row)), askText(`A larger stake of your own makes it dearer to take. You have to be there to raise it.${pointless}`)], next: [`What will ${foe} do next?`, `What if I put $100 into ${atlasRegionName(s, list[0])}?`, 'What should I do now?'] };
  }
  const trip: KernelMove[] = askTrip(s, region), sites = atlasOpen(s, region).map(site => atlasOffer(s, site, c.bet)), points = s.rules.goal === 'challenges', best3 = Math.max(0, ...sites.map(offer => (points ? offer.chance * atlasPoints(s, offer.site) : offer.worth)));
  if (r.about === 'take') {
    if (kernelHolder(s, region) === 0) return { title: `You hold ${name} already.`, blocks: [askText(`${alone ? '' : `${foe} would need ${atlasCash(kernelStakeToTake(s, 1, region))} to take it. `}${pointless.trim()}`)], next: ['Is my region safe?', 'Which region should I take next?', 'What should I do now?'] };
    const need = atlasTake(s, region), trial = askPlayed(c, '', [...trip, { t: 'stake', region, amount: need }], true), offer = askButton(c, trip[0] ?? { t: 'stake', region, amount: need }), x = kernelCopy(s); x.sides[0].region = region; x.sides[0].cash -= trip.length > 0 ? kernelFare(s, 0, region) : 0;
    const own = counts && !alone ? mindRegionStake(x, 0, region) : 0; x.stakes[region] += own; // on the last days more than the least: the other side may still answer
    const two = r.amounts.length > 1 || (r.amounts.length === 1 && / (button|plan|tab|adviser|advisor|says|said|which) /.test(` ${r.words} `)), lasts = ASK_FOR_EVER.test(` ${r.words} `);
    return {
      title: two && !alone ? `The smaller one takes it: ${atlasCash(need)} is the least for ${name} now. More only makes it dearer for ${foe} to take back.` : lasts ? askForEver(c, region, r.words)[0] : `${trip.length > 0 ? `Travel to ${name} and stake` : 'Stake'} ${atlasCash(need)}${trip.length > 0 ? '' : ' here'}.`,
      blocks: [askFacts([trip.length > 0 ? askRow('The trip', `${atlasCash(kernelFare(s, 0, region))}, ${atlasActions(s, trip[0])}`) : null, askRow('The stake', `${atlasCash(need)}, 1 action; ${holderOf(region)}`), s.stakes[region]! > 0 ? askRow('Staked there so far', `you ${atlasCash(s.stakes[region]!)}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + region]!)}`}`) : null, own > need + 50 ? askRow('I would put in', `${atlasCash(own)}: then ${foe} needs ${atlasCash(kernelStakeToTake(x, 1, region))} to take it back`) : null, askRow('Your cash', atlasCash(Math.floor(s.sides[0].cash)))]), askText(`${s.rules.contest || !/ (win|won|winning|sites|challenges) /.test(` ${r.words} `) ? '' : 'Winning its sites does not change who holds it: only the stakes count. '}${trial.said ? (atlasWantsLand(scene.aim, region) ? '' : askChange(c, trial)) : `Not today: ${trial.why}`}${pointless}`.trim()), askDo([offer])],
      offers: [offer], next: ['Which region should I take next?', `Should I go to ${name}?`, 'What should I do now?']
    };
  }
  if (r.about === 'who') return { title: `${name}: ${holderOf(region)}.`, blocks: [askText(`Staked there: you ${atlasCash(s.stakes[region])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + region])}`}.${pointless}`)], next: [`How do I take ${name}?`, 'Which regions do I own?', 'What should I do now?'] };
  const found = kernelMeanFind(s, 0, region), fare = trip.length > 0 ? kernelFare(s, 0, region) : 0, after = Math.floor(s.sides[0].cash - fare), facts = askFacts([
    trip.length > 0 ? askRow('The trip', `${atlasCash(fare)}, ${atlasActions(s, trip[0])}${after >= 0 ? `; you keep ${atlasCash(after)}` : `; you have ${atlasCash(Math.floor(s.sides[0].cash))}`}`) : null, askRow('Open sites', sites.length === 0 ? 'none' : `${sites.length}, the best worth ${points ? `${atlasTenths(best3)} points` : atlasPlus(best3)} on average`),
    askNamedSite(c, r, region), trip.length > 0 && found >= 1 ? askRow('What you find', `sells for about ${atlasCash(Math.round(found / 10) * 10)}`) : null, askRow('Held by', askHeld(c, region)), ...askLandRows(c, region), askSkyRow(c, r, region), !alone && s.sides[1].region === region ? askRow(foe, 'is there now') : null
  ]);
  if (trip.length === 0) return { title: `You are in ${name} already.`, blocks: [facts, askText(best?.t === 'travel' ? `I would go on to ${atlasRegionName(s, best.to)}. ${atlasReason(scene, best)}` : `${askLate(s)}${atlasTitle(s, best)} ${atlasReason(scene, best)}`)], ...(best && scene.wait === '' ? { offers: [askButton(c, best)] } : {}), next: ['Where should I go?', 'What are my odds here?', 'What should I do now?'] };
  const wants = best?.t === 'travel' && best.to === region, trial = askPlayed(c, '', trip), offer = askButton(c, trip[0]);
  return {
    title: wants ? `${name} is where I would go now.` : trial.said === null ? `Not today: the trip costs ${atlasCash(fare)}.` : sites.length === 0 && !counts ? `Nothing is open for you in ${name}.` : askVerdict(c, trial),
    blocks: [facts, askText(wants ? atlasReason(scene, best) : trial.said === null ? trial.why : scene.wait === '' && best ? `I would rather do this first: ${askButton(c, best).title}. ${atlasReason(scene, best)}` : askStanding(c)), askDo([offer])],
    offers: [offer, ...(best && !wants && scene.wait === '' ? [askButton(c, best)] : [])], next: ['Where should I go?', `What is there in ${name}?`, 'What should I do now?']
  };
}

/** The cheapest trips from here. */
function askSayCheap(c: AskTable): AskSaid {
  const { s, scene, best } = c, here = s.sides[0].region, trips = askMapped(s).filter(i => i !== here).map(i => { const open = askOpenOffers(c, i); return { i, fare: kernelFare(s, 0, i), open: open.length, best: open[0] ? askMeanSays(s, open[0]) : '' }; }).sort((a, b) => a.fare - b.fare || b.open - a.open), low = trips[0], same = trips.filter(x => x.fare === low.fare);
  const rows = trips.slice(0, 3).map(({ i, fare, open, best: worth }) => askRow(atlasRegionName(s, i), `${fare > 0 ? atlasCash(fare) : 'free'}, ${atlasMany(open, 'open site')}${worth === '' ? '' : `, the best worth ${worth}`}`, askShort(c, { t: 'travel', to: i }, 'Travel'))), own = best?.t === 'travel' ? best.to : null;
  const paying = scene.wait !== '' || s.over || scene.aim ? [] : atlasChoices(s, c.bet, scene.rival).flatMap(({ move, rate }) => (move.t === 'travel' ? [{ i: move.to, rate }] : [])), near = paying.find(x => trips.slice(0, 3).some(trip => trip.i === x.i)), goes = paying.find(x => x.i === own), points = s.rules.goal === 'challenges', cheap = trips.slice(0, 3).some(trip => trip.i === own);
  const verdict = !near ? '' : goes && near.i !== goes.i && cheap ? `Of these I would take ${atlasRegionName(s, goes.i)}. ${atlasReason(scene, best)} ` : goes && near.i !== goes.i && near.rate >= 0.9 * goes.rate && !points ? `Of these I would take ${atlasRegionName(s, near.i)}: with the fare counted it brings about as much for each action as ${atlasRegionName(s, goes.i)}, ${atlasPlus(near.rate)} against ${atlasPlus(goes.rate)}, for less money today. ` : goes && near.i !== goes.i ? `Of these I would take ${atlasRegionName(s, near.i)}. But ${atlasRegionName(s, goes.i)} is worth its ${atlasCash(kernelFare(s, 0, goes.i))}${points ? '' : `: about ${atlasPlus(goes.rate)} for each action, fare included, against ${atlasPlus(near.rate)}`}. ` : `Of these ${atlasRegionName(s, near.i)} pays best${goes ? ', and it is where I would go' : ''}. `;
  return {
    title: `${low.fare > 0 ? `Cheapest today: ${atlasCash(low.fare)} to` : 'Free today:'} ${same.length > 3 ? `${same.slice(0, 3).map(x => atlasRegionName(s, x.i)).join(', ')} and ${same.length - 3} more` : atlasList(same.map(x => atlasRegionName(s, x.i))).replace(' and ', low.fare > 0 ? ' or ' : ' and ')}.`,
    blocks: [askFacts(rows), askText(verdict !== '' ? `${verdict}${own === null && best ? `${askButton(c, best).title} comes first, though.` : 'A region next door is the cheapest; fares change with weather and season.'}` : own !== null ? `I would go to ${atlasRegionName(s, own)}${kernelFare(s, 0, own) > 0 ? ` for ${atlasCash(kernelFare(s, 0, own))}` : ''}. ${atlasReason(scene, best)}` : 'The cheapest trip is not always the best one: what is open there matters more than the fare. A region next door is cheapest, and fares change with weather and season.')],
    offers: askOffers(rows), next: ['Where should I go?', 'What does a trip cost in general?', 'What should I do now?']
  };
}

/** One region: its four sites, what it sells and pays, who holds it. */
function askSayPlace(c: AskTable, region: number, holder: string, words = ''): AskSaid {
  const { s, alone, foe, bet } = c, t = s.rules.tables, here = s.sides[0].region, name = atlasRegionName(s, region), open = atlasOpen(s, region), offers = open.map(site => atlasOffer(s, site, bet)).sort((a, b) => atlasWorth(s, b) - atlasWorth(s, a)), points = s.rules.goal === 'challenges';
  const rows = [
    ...offers.map(offer => askRow(t.sites[offer.site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points ? ` and ${atlasMany(atlasPoints(s, offer.site), 'point')}` : ''}`, region === here ? askShort(c, offer.move, 'Try it') : undefined)),
    ...t.sitesIn[region].filter(site => s.sides[0].closed[site]).map(site => askRow(t.sites[site].name, `closed: ${askClosedBy(c, site)}`)),
    askRow('Found there', atlasList(t.found[region].slice(0, 5).map(g => t.goods[g]))), askRow('Held by', holder), ...askLandRows(c, region), ...askStakedRow(c, region), ...(region === here ? [] : [askRow('The trip', atlasCash(kernelFare(s, 0, region)))]), ...(!alone && s.sides[1].region === region ? [askRow(foe, 'is there now')] : [])
  ], trip = region === here ? [] : [askButton(c, { t: 'travel', to: region })];
  const staked = askStakedRow(c, region).length > 0 && / (put|puts|putting|stake|stakes|staked|invest|invested|spent|spend|deposit\w*|paid|money) /.test(` ${words} `) ? `${name}: you have staked ${atlasCash(s.stakes[region])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + region])}`}.` : '';
  return { title: staked !== '' ? staked : `${name}: ${open.length === 0 ? 'no site is open for you' : `${atlasMany(open.length, 'site')} open for you`}${region === here ? ', and you are there' : ''}.`, blocks: [askFacts(rows), ...(trip.length > 0 ? [askDo(trip)] : [])], offers: [...trip, ...askOffers(rows)], next: region === here ? ['Which site is best here?', 'What should I do now?', 'Where should I go?'] : [`Should I go to ${name}?`, `What sells well in ${name}?`, 'What should I do now?'] };
}

/** How to keep the other side out of a region. */
function askSayStop(c: AskTable, region: number): AskSaid {
  const { s, scene, alone, foe } = c, t = s.rules.tables, name = atlasRegionName(s, region), here = s.sides[0].region, mine = s.stakes[region], theirs = s.stakes[t.regions.length + region], cash = Math.floor(s.sides[1].cash), counts = s.rules.goal === 'regions';
  if (alone) return { title: 'You need not: nobody plays against you.', blocks: [askText(askStanding(c))], next: ['What should I do now?', 'How do I win?'] };
  if (!counts && !s.rules.contest && !atlasWantsLand(scene.aim)) return { title: `You need not: a region brings ${foe} nothing here.`, blocks: [askText(`${scene.aim ? `${askUpper(askCounts(c))}.` : `This match counts ${atlasGoalWords(s)}, and ${foe} does not go after regions in it.`} Money you stake on ${name} would only be missing at the sites.`)], next: ['What should I do now?', `What will ${foe} do next?`, 'Am I winning?'] };
  const gives = mindRivalGives(s, scene.level ?? 'medium'), need = Math.max(atlasTake(s, region) > 10 ? atlasTake(s, region) : 0, Math.ceil(Math.max(0, gives + theirs - mine) / 10) * 10), there = region === here, button = need > 0 && need <= Math.floor(s.sides[0].cash) - (there ? 0 : kernelFare(s, 0, region)) ? askButton(c, there ? { t: 'stake', region, amount: need } : { t: 'travel', to: region }) : null;
  const own = Math.floor(s.sides[0].cash) - (there ? 0 : kernelFare(s, 0, region)), short = need > own;
  return {
    title: need === 0 ? `Your stake in ${name} is more than ${foe} can beat now.` : short ? `You cannot keep ${foe} out of ${name} for good now.` : `Stake ${atlasCash(need)} more in ${name}: ${foe} could not beat that now.`,
    blocks: [askFacts([askRow('Staked there', `you ${atlasCash(mine)}, ${foe} ${atlasCash(theirs)}`), askRow(foe, `has ${atlasCash(cash)} and would stake up to ${atlasCash(gives)} of it`), askRow('You have', atlasCash(Math.floor(s.sides[0].cash)))]), askText(`${short ? `That would take ${atlasCash(need)} more there. ` : ''}${there ? '' : 'You have to be there to stake. '}It earns money every day, so a stake only holds it off for some time. Taking another free region is often cheaper than fighting over one.`), ...(button ? [askDo([button])] : [])],
    offers: button ? [button] : [], next: ['Which region should I take next?', 'Is my region safe?', 'What should I do now?']
  };
}

// ---- Sites -----------------------------------------------------------------------------------------------------------

export function askSaySite(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, here = s.sides[0].region, points = s.rules.goal === 'challenges', worth = (offer: AtlasOffer): number => (points ? offer.chance * atlasPoints(s, offer.site) : offer.worth);
  const tell = (offer: AtlasOffer): string => `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points ? ` and ${atlasMany(atlasPoints(s, offer.site), 'point')}` : ''}, worth ${points ? `${atlasTenths(worth(offer))} points` : atlasPlus(offer.worth)}`;
  switch (r.about) {
    case 'stake': return askSayStake(c, r); case 'good': return askSayGoodOdds(c, r); case 'pays': return askSayPays(c, r); case 'closed': return askSayClosed(c, r); case 'again': return askSayAgain(c, r); case 'sure': return askSaySureWin(c, r);
    case 'changed': return askSayChanged(c, r); case 'wait': return askSayWait(c, r); case 'max': return askSayMost(c); case 'points': return askSayPoints(c, r); case 'open': return askSayOpen(c, r); case 'both': return askSayBoth(c, r); case 'story': return askSayStory(c, r); case 'risk': return askSayWorthIt(c, r); case 'bother': return askSayBother(c, r);
  }
  if (r.about === 'best' || r.about === 'easy' || r.about === 'prize') {
    const near = r.scope === 'near', only = r.region ?? (r.scope === 'here' ? here : null), by = (o: AtlasOffer): number => (r.about === 'easy' ? o.chance : r.about === 'prize' ? o.prize : worth(o));
    const all = t.sites.flatMap((site, k) => (s.sides[0].closed[k] || !atlasRegionKnown(t.regions[site.region]) || (only !== null && site.region !== only) || (near && site.region !== here && !t.near[here][site.region]) ? [] : [atlasOffer(s, k, bet)])).sort((a, b) => by(b) - by(a));
    if (all.length === 0) return only !== null ? { title: `No site is open for you in ${atlasRegionName(s, only)}.`, blocks: askSayFacts(c, { ...r, about: 'season' }).blocks.slice(0, 1), next: ['Where should I go?', 'Which site is best?', 'What should I do now?'] } : askSayFacts(c, { ...r, about: 'season' });
    const top = all.slice(0, 4), own = all.find(o => t.sites[o.site].region === here), shown = own && !top.includes(own) ? [...top.slice(0, 3), own] : top, first = all[0], place = t.sites[first.site], where = only === here ? '' : ` in ${atlasRegionName(s, place.region)}`;
    const rows = shown.map(offer => { const at = t.sites[offer.site].region; return askRow(t.sites[offer.site].name, `${only !== null ? '' : `${at === here ? 'here' : atlasRegionName(s, at)}: `}${tell(offer)}`, at === here ? askShort(c, offer.move, 'Try it') : askShort(c, { t: 'travel', to: at }, 'Travel')); });
    return {
      title: r.about === 'easy' ? `${place.name}${where}: ${atlasPercent(first.chance)} to win.` : r.about === 'prize' ? `${askUpper(atlasSiteAs(place.name))}${where} pays most: ${atlasCash(first.prize)}.` : `${place.name}${where}, worth ${points ? `${atlasTenths(worth(first))} points` : atlasPlus(first.worth)} on average.`,
      blocks: [askFacts(rows), askText(`${r.about === 'prize' ? `Prizes for a stake of ${atlasCash(first.move.stake)}. A large prize mostly means poor odds. ` : ''}${only === here ? '' : 'Fares are not counted here. '}${s.rules.contest?.shared ? 'A closed site' : 'A site you have won'} ${askNextSeason(s) === null ? 'stays closed until the end' : 'opens again when the season turns'}.`)],
      offers: askOffers(rows), next: ['What should I do now?', r.about === 'best' ? 'Which site is the easiest?' : 'Which site is best?', only === here ? 'Where should I go?' : 'What are my odds here?']
    };
  }
  const site = askSite(c, r);
  if (site === null) return { title: `No site is open for you in ${atlasRegionName(s, askWhere(c, r))}.`, blocks: askSayFacts(c, { ...r, about: 'season' }).blocks.slice(0, 1), next: ['Where should I go?', 'What should I do now?', 'Which site is best?'] };
  if (s.sides[0].closed[site]) return askSayClosed(c, { ...r, site });
  const place = t.sites[site], offer = r.about === 'odds' && r.amount !== null ? askOffer(c, site, r.amount) : atlasOffer(s, site, bet), there = place.region === here;
  const trip = there ? '' : ` It is in ${atlasRegionName(s, place.region)}, so the trip comes first.`, sure = offer.chance >= 1;
  const certain = `${s.sides[0].who.ability} makes one easy site a day certain, so nothing is at risk.${trip}`;
  if (sure && r.about === 'lose') return { title: 'You cannot lose there today.', blocks: [askText(certain)], next: ['How much should I stake?', 'Which site is best?', 'What should I do now?'] };
  const trial = there && !sure && scene.wait === '' ? askAttempted(c, site) : null;
  if (r.about === 'lose') {
    const again = s.sides[0].who.talents.second >= 0 && s.sides[0].abilityLeft >= 1 ? ` ${s.sides[0].who.ability} would give you a second try at once, ${s.sides[0].who.talents.second > 0 ? 'with better odds' : 'at the same odds'}.` : '';
    const lost = trial?.lost, chance = lost?.chance ?? null;
    return { title: `You lose ${atlasCash(offer.move.stake)}, and nothing else.`, blocks: [askText(`${askUpper(atlasSiteAs(place.name))} stays open, so you can try again.${again}`), askText(chance !== null && scene.ahead.chance !== null ? `Your win chance would ${askInstead(chance, scene.ahead.chance)}. A loss comes up ${atlasPercent(1 - offer.chance)} of the time.` : lost ? `You would be likely to finish with ${atlasAbout(s, lost.end[0])} instead of ${atlasAbout(s, scene.ahead.end[0])}.` : `A loss comes up ${atlasPercent(1 - offer.chance)} of the time.`)], next: ['How much should I stake?', 'Could I still win after two losses?', 'What is the safest option?'] };
  }
  const button = askButton(c, there ? offer.move : { t: 'travel', to: place.region }), rows = r.site === null && there ? atlasOpen(s, here).filter(k => k !== site).map(k => atlasOffer(s, k, bet)).map(o => askRow(t.sites[o.site].name, tell(o), askShort(c, o.move, 'Try it'))) : [];
  const change = trial?.won && trial.lost && trial.won.chance !== null && scene.ahead.chance !== null ? ` Your win chance: ${atlasChance(scene.ahead.chance)} now, ${atlasChance(trial.won.chance)} if it works, ${atlasChance(trial.lost.chance!)} if not.` : '';
  return {
    title: sure ? `${place.name}: certain to win ${atlasCash(offer.prize)}.` : `${place.name}: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}.`,
    blocks: [askText(sure ? certain : `You stake ${atlasCash(offer.move.stake)} and lose it if it fails, ${askFails(offer.chance)} of the time. Worth ${atlasPlus(offer.worth)} on average.${change}${trip}`), askDo([button]), ...(rows.length > 0 ? [askHead('The other open sites here'), askFacts(rows)] : [])],
    offers: [button, ...askOffers(rows)], next: ['What do these odds depend on?', 'How much should I stake?', 'What happens if I lose?']
  };
}

/** "Is 60% good enough?": an attempt is worth its stake from a certain chance on, and a hard site needs less. */
function askSayGoodOdds(c: AskTable, r: AskRequest): AskSaid {
  const { s, bet } = c, t = s.rules.tables, here = s.sides[0].region, next = ['Which site is best?', 'How much should I stake?', 'What is the safest option?'];
  const worth = (site: number, p: number): number => p * kernelPrize(s, 0, site, bet, p) - (1 - p) * bet, from = t.sites.map((_, site) => { let n = 10; while (n < 95 && worth(site, n / 100) <= 0) n++; return n; }), of = (hard: number): number => Math.max(...from.filter((_, k) => (hard ? t.sites[k].difficulty >= 3 : t.sites[k].difficulty === 1)));
  const own = atlasOpen(s, here).map(site => atlasOffer(s, site, bet)).sort((a, b) => b.worth - a.worth)[0], p = r.percent !== null ? r.percent / 100 : own?.chance ?? null, limits = `An attempt pays from about ${of(1)}% on at a hard site and from ${of(0)}% at an easy one: a win pays more the harder the site is.`;
  if (p === null) return { title: `From about ${of(0)}% on every site is worth a stake.`, blocks: [askText(limits)], next };
  const paying = from.filter(n => n <= Math.round(p * 100)).length, mean = atlasSum(t.sites.map((_, site) => worth(site, p))) / t.sites.length, shown = `${Math.round(p * 100)}%`, all = paying === from.length;
  return {
    title: all ? `${shown} is worth a stake at every site.` : paying === 0 ? `At ${shown} an attempt costs more than it brings.` : `${shown} is only enough at the harder sites: ${paying} of ${from.length}.`,
    blocks: [askFacts([askRow(`${atlasCash(bet)} at ${shown}`, `worth ${atlasPlus(mean)} on average`), askRow('It fails', `${Math.round(100 - p * 100)} times in 100, and the stake is gone`), own && r.percent !== null ? askRow('The best one here', `${t.sites[own.site].name}: ${atlasPercent(own.chance)}, worth ${atlasPlus(own.worth)}`) : null]), askText(p >= 0.8 ? `Nothing is wrong with good odds: they only pay less. Up to 50% a win pays in full; above that less and less, down to ${Math.round(V101_PAYOUT_FLOOR * 100)}% of it.` : `${limits} Stake less when the odds are lower, so that some losses in a row do not break you.`)], next
  };
}

/** "What do I get at the zoo for $300?" */
function askSayPays(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, t = s.rules.tables, site = askSite(c, r), next = ['What are my odds there?', 'How much should I stake?', 'What happens if I lose?'];
  if (site === null) return askSaySite(c, { ...r, about: 'best' });
  if (s.sides[0].closed[site]) return askSayClosed(c, { ...r, site });
  if (/ (tomorrow|next (day|turn)) /.test(` ${r.words} `) && s.day + 1 < s.rules.totalDays && !s.over) { // the same attempt with tomorrow's sky and what the night brings
    const morning = kernelCopy(s); kernelExpectNight(morning); morning.turn = 0; morning.weather = s.skies[0] ? s.skies[0].weather : KERNEL_ANY_WEATHER;
    const then = askOffer(c, site, null, morning), most = atlasOffer(morning, site, Math.min(kernelStakeLimit(morning, 0, site), Math.floor(morning.sides[0].cash))), place = t.sites[site], far = place.region !== s.sides[0].region, trip: KernelMove = { t: 'travel', to: place.region }, points = s.rules.goal === 'challenges' ? ` and ${atlasMany(atlasPoints(s, site), 'point')}` : '';
    return {
      title: `${place.name} tomorrow: up to ${atlasCash(most.prize)}, at about ${atlasPercent(most.chance)}.`,
      blocks: [askFacts([askRow('The most', `${atlasCash(most.move.stake)} staked wins ${atlasCash(most.prize)}${points}`), then.move.stake !== most.move.stake ? askRow('As I would stake', `${atlasCash(then.move.stake)} wins ${atlasCash(then.prize)}${points}`) : null, askRow('On average', `${atlasPlus(most.worth)} for an attempt with the most`), askRow('Today', `${atlasPercent(kernelChance(s, 0, site))} there`), far ? askRow('Getting there', `${kernelFare(s, 0, place.region) > 0 ? `${atlasCash(kernelFare(s, 0, place.region))} today` : 'free'}, one action`) : null]), askText(`${s.skies[0] ? 'The forecast for tomorrow is counted in.' : 'Nobody knows the weather of tomorrow, so the odds are an average.'}${far ? ` It is in ${atlasRegionName(s, place.region)}: travel there today, and you can try it first thing tomorrow.` : ''}`), ...(far && scene.wait === '' && kernelRefusal(s, 0, trip) === null ? [askDo([askButton(c, trip)])] : [])],
      offers: far && scene.wait === '' && kernelRefusal(s, 0, trip) === null ? [askButton(c, trip)] : [], next
    };
  }
  const place = t.sites[site], offer = askOffer(c, site, r.amount), { stake } = offer.move, limit = kernelStakeLimit(s, 0, site), cash = Math.floor(s.sides[0].cash), asked = r.amount === 'all' ? cash : r.amount === 'half' ? Math.floor(cash / 2) : r.amount, there = place.region === s.sides[0].region, button = askButton(c, there ? offer.move : { t: 'travel', to: place.region });
  const trial = there && offer.chance < 1 && scene.wait === '' ? askAttempted(c, site, stake) : null, after = trial?.won && trial.lost && trial.won.chance !== null && scene.ahead.chance !== null ? askRow('Your win chance', `${atlasChance(trial.won.chance)} if it works, ${atlasChance(trial.lost.chance!)} if not; ${atlasChance(scene.ahead.chance)} now`) : null;
  const less = asked !== null && asked > stake ? (stake >= limit ? ` One attempt takes ${atlasCash(limit)} at most.` : ` You have ${atlasCash(cash)}, so more is not possible.`) : '', others = [...new Set([...atlasStakes(s, scene.stake).options.filter(x => x !== stake && x <= cash)])].slice(0, 2).map(x => { const o = atlasOffer(s, site, x); return askRow(`${atlasCash(o.move.stake)} staked`, `wins ${atlasCash(o.prize)}`); });
  return {
    title: `${place.name}: ${offer.chance >= 1 ? 'certain' : atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)} with a stake of ${atlasCash(stake)}.`,
    blocks: [askFacts([askRow('If it works', `${atlasPlus(offer.prize)}, and you keep the stake`), offer.chance >= 1 ? askRow('If it fails', 'it cannot fail today') : askRow('If it fails', atlasPlus(-stake)), askRow('Your odds', atlasPercent(offer.chance)), after, ...others]), askText(`A win pays the prize on top: the stake stays yours. A larger stake does not change the odds.${less}${there ? '' : ` It is in ${atlasRegionName(s, place.region)}, so the trip comes first.`}`), askDo([button])],
    offers: [button], next
  };
}

/** How much to stake: for the cash there is, or one amount against another. */
function askSayStake(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, t = s.rules.tables, side = s.sides[0], stakes = atlasStakes(s, scene.stake), site = askSite(c, r), next = ['Which plan is best?', 'What happens if I lose?', 'What should I do now?'], has = / (have|got|with|own|left) /.test(` ${r.words} `);
  const limit = Math.max(...t.sites.map((_, k) => kernelStakeLimit(s, 0, k))), two = r.amounts.filter(x => x >= MINIMUM_WAGER).slice(0, 2);
  if (site !== null && !side.closed[site] && atlasOffer(s, site, c.bet).chance < 1 && (two.length === 2 || (two.length === 1 && !has && two[0] !== stakes.bet))) { // one amount against another, or against the usual one
    const pair = (two.length === 2 ? two : [two[0], stakes.bet]).map(x => ({ asked: x, offer: atlasOffer(s, site, Math.min(x, Math.floor(side.cash))), trial: askAttempted(c, site, x) })), [a, b] = pair, name = atlasSiteAs(t.sites[site].name);
    if (a.trial.said && b.trial.said && a.offer.move.stake !== b.offer.move.stake) {
      const rank = (x: AskOutcome): number => (c.own ? x.end[0] / Math.max(1, scene.ahead.end[0]) : x.chance!), gap = rank(a.trial.said) - rank(b.trial.said), top = gap >= 0 ? a : b, close = Math.abs(gap) < 0.01;
      const rows = pair.map(({ asked, offer, trial }) => askRow(atlasCash(offer.move.stake), `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}; worth ${atlasPlus(offer.worth)}; ${c.own ? `likely finish ${atlasAbout(s, trial.said!.end[0])}` : `win chance ${atlasChance(trial.won!.chance!)} or ${atlasChance(trial.lost!.chance!)}`}${asked > offer.move.stake ? ` (${atlasCash(asked)} is not possible)` : ''}`));
      return { title: close ? `It hardly matters for the match: ${atlasCash(a.offer.move.stake)} or ${atlasCash(b.offer.move.stake)} on ${name}.` : `${atlasCash(top.offer.move.stake)} on ${name}.`, blocks: [askFacts(rows), askText(`More money wins more and loses more. I would not put more than about half of your cash on one attempt. The limit for one site is ${atlasCash(limit)}.`)], next };
    }
  }
  const cash = has && two.length === 1 ? two[0] : Math.floor(side.cash), rich = kernelCopy(s); rich.sides[0].cash = cash;
  const at = site ?? t.sitesIn[side.region][0], sums = [0.5, 0.65, 0.8].map(p => ({ p, sum: Math.max(MINIMUM_WAGER, mindStake(rich, 0, at, p, MIND_STEADY)) })), rows = sums.map(({ p, sum }) => askRow(`At ${Math.round(p * 100)}%`, atlasCash(sum))), full = cash >= MINIMUM_WAGER && sums.every(({ sum }) => sum === limit), offer = site === null || side.closed[site] ? null : atlasOffer(s, site, c.bet);
  return {
    title: cash < MINIMUM_WAGER ? `The smallest stake is ${atlasCash(MINIMUM_WAGER)}.` : offer && cash === Math.floor(side.cash) ? `${atlasCash(offer.move.stake)} on ${atlasSiteAs(t.sites[offer.site].name)}.` : `With ${atlasCash(cash)}: ${atlasCash(Math.max(MINIMUM_WAGER, mindStake(rich, 0, at, 0.65, MIND_STEADY)))} at fair odds.`,
    blocks: full ? [askText(`With ${atlasCash(cash)} in cash I would stake the most a site takes, ${atlasCash(limit)}, at any odds worth trying: a loss of that size does not hurt you.`), ...(c.old ? [] : [askText('You can choose the most you will stake in the tab of the region.')])] : [askFacts(rows), askText(`These are stakes for ${atlasCash(cash)} in cash: more when the odds are good, never more than about half of it.${s.rules.totalDays - s.day > 7 ? ' The match is long enough for the average to work for you.' : ''} One site takes ${atlasCash(limit)} at most.`), ...(c.old ? [] : [askText('You can choose the most you will stake in the tab of the region.')])], next
  };
}

/** Why a site cannot be tried again, and when it can. */
function askSayClosed(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, t = s.rules.tables, day = askNextSeason(s), next = ['Which site is best?', 'Where should I go?', 'What should I do now?'], opens = day === null ? 'It does not open again in this match.' : `It opens again on day ${day}, when the season turns.`, shut = s.sides[0].closed;
  if (r.site !== null && !shut[r.site]) {
    const at = t.sites[r.site].region, there = at === s.sides[0].region, said = askSaySite(c, { ...r, about: 'odds' });
    return { ...said, title: there ? `${askUpper(atlasSiteAs(t.sites[r.site].name))} is open for you: ${atlasPercent(atlasOffer(s, r.site, c.bet).chance)}.` : `${askUpper(atlasSiteAs(t.sites[r.site].name))} is open, but it is in ${atlasRegionName(s, at)}.`, blocks: there ? said.blocks : [askText(`A site can only be tried where you stand, and you are in ${atlasRegionName(s, s.sides[0].region)}. The trip there ${kernelFare(s, 0, at) > 0 ? `costs ${atlasCash(kernelFare(s, 0, at))} and an action` : 'takes an action'}.`), ...said.blocks] };
  }
  const by = s.rules.contest?.shared ? undefined : 0;
  if (r.site !== null) { const won = scene.past.winner(r.site, by); return { title: won?.seat === 1 ? `${c.foe} has won ${atlasSiteAs(t.sites[r.site].name)}, on day ${won.day}.` : `You have won ${atlasSiteAs(t.sites[r.site].name)} already${won ? `, on day ${won.day}` : ''}.`, blocks: [askText(`${askOnce(c)} ${opens}`)], next }; }
  if (r.region !== null) {
    const at = r.region, here = s.sides[0].region, place = atlasRegionName(s, at), all = t.sitesIn[at], open = askOpenOffers(c, at), gone = all.filter(k => shut[k]), fare = kernelFare(s, 0, at), trip: KernelMove = { t: 'travel', to: at }, go = at !== here && open.length > 0 && scene.wait === '' && !s.over && kernelRefusal(s, 0, trip) === null ? [askButton(c, trip)] : [], until = day === null ? 'until the end' : `until day ${day}`;
    const rows = [...open.map(o => askRow(t.sites[o.site].name, `open: ${atlasPercent(o.chance)} to win ${atlasCash(o.prize)}`)), ...gone.map(k => { const won = scene.past.winner(k, by); return askRow(t.sites[k].name, `closed: ${won?.seat === 1 ? `${c.foe} won it` : 'you won it'}${won ? ` on day ${won.day}` : ''}`); })];
    return {
      title: at !== here && open.length > 0 ? `You are in ${atlasRegionName(s, here)}: the sites in ${place} can only be tried there.` : gone.length === all.length ? `Every site in ${place} is closed for you ${until}.` : gone.length === 0 ? `Every site in ${place} is open for you.` : `${gone.length} of ${all.length} sites in ${place} ${gone.length === 1 ? 'is' : 'are'} closed for you ${until}.`,
      blocks: [askText(`${at === here ? '' : `The trip to ${place} ${fare > 0 ? `costs ${atlasCash(fare)} and an action` : 'takes an action'}. `}${gone.length > 0 ? askOnce(c) : 'These are its sites:'}`), askFacts(rows), ...(go.length > 0 ? [askDo(go)] : [])], offers: go, next
    };
  }
  const list = t.sites.flatMap((site, k) => { const won = scene.past.winner(k, by); return shut[k] ? [{ on: won?.day ?? 0, name: site.name, region: site.region, foe: won?.seat === 1 }] : []; }).sort((a, b) => b.on - a.on).map(x => askRow(x.name, `${atlasRegionName(s, x.region)}${x.on > 0 ? `, won ${x.foe ? `by ${c.foe} ` : ''}on day ${x.on}` : ''}`)), sites = s.rules.contest?.shared ? 'Closed sites' : 'Sites you have won';
  return { title: list.length === 0 ? 'Every site is open for you now.' : day === null ? `${sites} stay closed until the end.` : `${sites} open again on day ${day}.`, blocks: [askText(`${askOnce(c)} ${list.length > 0 ? `${atlasMany(list.length, 'site')} ${list.length === 1 ? 'is' : 'are'} closed for you now${list.length > 5 ? ', the last ones you won first' : ''}:` : 'A site you lose stays open.'}`), ...(list.length > 0 ? [askFacts(list.slice(0, 5))] : []), askText(`A site can only be tried in the region where you stand: you are in ${atlasRegionName(s, s.sides[0].region)}.`)], next };
}

/** Another try after a loss. */
function askSayAgain(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, side = s.sides[0], lost = [...askTries(scene.past, 0)].reverse().find(x => !x.won), site = r.site ?? (lost && !side.closed[lost.site] ? lost.site : null), { second } = side.who.talents, next = ['What should I do now?', 'How much should I stake?', 'Was I unlucky?'];
  if (site !== null && side.closed[site]) { const said = askSayClosed(c, { ...r, site }), shut = { ...said, title: `Not now: ${said.title.replace(/^You /, 'you ')}` }; return second >= 0 ? { ...shut, blocks: [...shut.blocks, askText(`At an open site ${side.who.ability} lets you try once more at once after a loss, ${askSecond(second)} and without an action.`)] } : shut; }
  const offer = site !== null ? atlasOffer(s, site, bet) : null, there = offer !== null && t.sites[offer.site].region === side.region, button = offer && there ? [askButton(c, offer.move)] : [], again = side.retry !== null && side.abilityLeft >= 1;
  const own = second >= 0 ? ` ${side.who.ability} lets you try once more at once, ${askSecond(second)} and without an action${again ? '' : side.abilityLeft >= 1 ? '; it is ready for your next loss' : '; it is used up for today'}.` : '';
  const after = offer && there && offer.chance < 1 && scene.wait === '' ? mindIf(s, offer.move, false) : null, twice = after && offer ? (1 - offer.chance) * (1 - atlasOffer(after, offer.site, offer.move.stake).chance) : null, asks = / (lose|loose|losing|cost|costs|risk|pay) /.test(` ${r.words} `) && / (twice|two|both|second|double|again|retry|1000|each) /.test(` ${r.words} `);
  const rows = offer && twice !== null ? [askFacts([askRow('One attempt', `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, ${askFails(offer.chance)} to lose ${atlasCash(offer.move.stake)}`), askRow('Tried again after a loss', `${atlasPercent(twice)} that both fail: ${atlasPlus(-2 * offer.move.stake)}`), askRow('Each attempt is worth', `${atlasPlus(offer.worth)} on average`)])] : [];
  const wants = offer !== null && scene.wait === '' && !s.over && / (should|shall|worth|better|wise|smart|sensible|idea|or|would you|recommend) /.test(` ${r.words} `), main = wants ? askMain(c) : null, own1 = main?.t === 'challenge' && main.site === offer?.site;
  const verdict = !wants || !offer ? null : own1 ? `Worth another try: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, and nothing better is open now.` : offer.worth <= 0 && askCountsMoney(s) ? `Rather not: ${atlasSiteAs(t.sites[offer.site].name)} loses ${atlasCash(-offer.worth)} on average.` : main ? `Not first: ${askButton(c, main).title} comes before it, and ${atlasSiteAs(t.sites[offer.site].name)} stays open at ${atlasPercent(offer.chance)}.` : null;
  return {
    title: verdict ?? (offer && twice !== null && asks ? `${atlasCash(2 * offer.move.stake)} at most, and that happens ${atlasPercent(twice)} of the time.` : offer ? `${askUpper(atlasSiteAs(t.sites[offer.site].name))} is still open for you, at ${atlasPercent(offer.chance)}.` : 'A site you lose stays open.'),
    blocks: [...rows, askText(`You can try as often as you like, also on the same day. Every try takes an action and a new stake, and the odds do not change because you lost.${s.rules.contest?.shared ? ` It closes for you when ${c.foe} wins it first.` : ''}${own}`), ...(button.length > 0 ? [askDo(button)] : [])], offers: button, next
  };
}

/** Where to use the character's own ability today. */
function askSaySureWin(c: AskTable, r: AskRequest): AskSaid {
  const { s, bet, best } = c, t = s.rules.tables, side = s.sides[0], { ability, talents } = side.who, here = side.region, left = side.abilityLeft >= 1, next = ['How does my ability work?', 'What should I do now?', 'Which site is best?'], gone = `${ability} is used up${s.day >= s.rules.totalDays - 1 ? ', and this is the last day' : ' today. It is back tomorrow'}.`;
  if (talents.sure > 0) {
    const named = r.site, place = named === null ? null : t.sites[named]; // "does my sure win work on the crocodiles?"
    if (named !== null && place && place.difficulty > talents.sure) {
      const offer = atlasOffer(s, named, bet), fits = t.sites.flatMap((site, k) => (side.closed[k] || site.difficulty > talents.sure || !atlasRegionKnown(t.regions[site.region]) ? [] : [k])).sort((a, b) => Number(t.sites[b].region === here) - Number(t.sites[a].region === here)).slice(0, 3);
      return { title: `Not there: ${ability} only works at sites of ${askEasy(talents.sure)}, and ${atlasSiteAs(place.name)} has difficulty ${place.difficulty}.`, blocks: [askFacts([askRow(place.name, side.closed[named] ? `closed: ${askClosedBy(c, named)}` : `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}: its own odds count`), ...(fits.length > 0 ? [askRow('Where it works', atlasList(fits.map(k => `${t.sites[k].name}${t.sites[k].region === here ? '' : ` (${atlasRegionName(s, t.sites[k].region)})`}`)))] : [])]), askText(`${left ? 'It is ready' : 'It is used up for today'}, and trying a harder site does not use it up.`)], next };
    }
    if (named !== null && place && left && !side.closed[named]) {
      const offer = atlasOffer(s, named, bet), there = place.region === here, move: KernelMove = there ? offer.move : { t: 'travel', to: place.region }, button = askButton(c, move);
      return { title: `It works there: ${atlasSiteAs(place.name)} is certain to win ${atlasCash(offer.prize)}${there ? '' : `, once you are in ${atlasRegionName(s, place.region)}`}.`, blocks: [askText(`${askUpper(atlasSiteAs(place.name))} is a site of ${askEasy(talents.sure)}, and those are the ones that ${ability} makes certain, one a day. Take the largest stake: nothing is at risk.`), askDo([button])], offers: [button], next };
    }
    if (!left) return { title: gone, blocks: [askText(`It makes one site of ${askEasy(talents.sure)} a day a certain win.`)], next };
    const easy = t.sites.flatMap((site, k) => (side.closed[k] || site.difficulty > talents.sure || !atlasRegionKnown(t.regions[site.region]) ? [] : [atlasOffer(s, k, bet)])).sort((a, b) => b.prize - a.prize), mine = easy.filter(o => t.sites[o.site].region === here), shown = [...mine.slice(0, 3), ...easy.filter(o => t.sites[o.site].region !== here).slice(0, mine.length > 0 ? 1 : 3)];
    if (shown.length === 0) return { title: 'No easy site is open for you now.', blocks: [askText(`${ability} only works at sites of ${askEasy(talents.sure)}.`)], next };
    const rows = shown.map(o => { const at = t.sites[o.site].region; return askRow(t.sites[o.site].name, `${at === here ? '' : `${atlasRegionName(s, at)}: `}certain to win ${atlasCash(o.prize)}`, at === here ? askShort(c, o.move, 'Try it') : askShort(c, { t: 'travel', to: at }, 'Travel')); });
    return { title: `${t.sites[shown[0].site].name}: ${atlasCash(shown[0].prize)} for certain.`, blocks: [askFacts(rows), askText(`Use it where the prize is largest, and with the largest stake: nothing is at risk. It works once a day, and an unused one is lost overnight.`)], offers: askOffers(rows), next };
  }
  if (talents.second >= 0) return { title: left ? `Keep ${ability} for a loss: it gives you a second try.` : gone, blocks: [askText(`After a loss you may try the same site once more at once, ${askSecond(talents.second)} and without an action. You need not choose a site for it before.`), ...(best && c.scene.wait === '' ? [askText(`Now I would do this: ${askButton(c, best).title}.`), askDo([askButton(c, best)])] : [])], offers: best && c.scene.wait === '' ? [askButton(c, best)] : [], next };
  return { title: `Nothing to choose: what makes the ${side.who.name} special works all the time.`, blocks: [askText(askTalentsOf(side.who, true)), askText('There is nothing to switch on.')], next };
}

/** The largest and the smallest stake that one attempt takes. */
function askSayMost(c: AskTable): AskSaid {
  const { s, bet, old } = c, t = s.rules.tables, side = s.sides[0], limits = t.sites.map((_, k) => kernelStakeLimit(s, 0, k)), low = Math.min(...limits), high = Math.max(...limits), cash = Math.floor(side.cash);
  return {
    title: `${low === high ? atlasCash(high) : `${atlasCash(low)} to ${atlasCash(high)}`} on one attempt${low === high ? '' : ': the harder the site, the more'}.`,
    blocks: [
      askFacts([askRow('Most', `${low === high ? atlasCash(high) : `${atlasCash(low)} at an easy site, ${atlasCash(high)} at the hardest`}`), askRow('Least', atlasCash(MINIMUM_WAGER)), askRow('You have', atlasCash(cash)), s.over ? null : askRow('I would stake now', `${atlasCash(bet)} at most`)]),
      askText(`The stake does not change your odds, only what you win or lose.${old ? '' : ` The ${atlasStakes(s, null).options.length === 2 ? 'two' : 'three'} buttons above the sites are quick choices. For any other stake tell me, for example: "try the best site here with $120".`}`), askText(atlasByInfluence(s) ? `A region takes no stakes in this match: backing it ${kernelBackingPrice(s, 0) > 0 ? `has a fixed price, ${atlasCash(kernelBackingPrice(s, 0))} now` : 'costs you no money'}.` : `A stake on a region is something else: it holds the region, from ${atlasCash(REGION_MIN_CONTROL_STAKE)} on, and has no upper limit.`)
    ],
    next: ['How much should I stake?', 'What happens if I lose?', 'What should I do now?']
  };
}

/** What a site counts in a match for points, and that it counts none in every other. */
function askSayPoints(c: AskTable, r: AskRequest): AskSaid {
  const { s, bet, old } = c, t = s.rules.tables, here = s.sides[0].region, by = [1, 2, 3].map(hard => ({ hard, all: t.sites.filter(site => site.difficulty === hard) })).filter(x => x.all.length > 0), from = Math.min(...t.sites.map(site => site.points)), to = Math.max(...t.sites.map(site => site.points)), words = ['easy', 'medium', 'hard'];
  if (s.rules.goal !== 'challenges') return {
    title: `None: ${askCounts(c)}.`, blocks: [askText('A won site brings money, experience and a longer row of wins. There is another kind of match that counts points: 1 for an easy site, 3 for a hard one.'), askText(`What a match counts is chosen before it begins, ${old ? 'in the settings under "How to win".' : 'in the setup under "What counts"; it stays fixed while a match runs.'}`)],
    next: ['What do I win at a site?', 'What counts in this match?', 'What should I do now?']
  };
  const named = r.site, offers = (named !== null && !s.sides[0].closed[named] ? [named] : atlasOpen(s, here)).map(site => atlasOffer(s, site, bet)).sort((a, b) => b.chance * atlasPoints(s, b.site) - a.chance * atlasPoints(s, a.site)), rows = offers.slice(0, 4).map(offer => askRow(t.sites[offer.site].name, `${atlasMany(atlasPoints(s, offer.site), 'point')}, ${atlasPercent(offer.chance)}: ${atlasTenths(offer.chance * atlasPoints(s, offer.site))} on average`, t.sites[offer.site].region === here && !s.over ? askShort(c, offer.move, 'Try it') : undefined));
  return {
    title: named !== null ? `${t.sites[named].name}: ${atlasMany(atlasPoints(s, named), 'point')}.` : `${from} to ${to} points: the harder the site, the more.`,
    blocks: [askFacts(by.map(({ hard, all }) => askRow(`${askUpper(words[hard - 1] ?? 'hard')} sites`, `${atlasMany(all[0].points, 'point')} each; there are ${all.length}`))), ...(rows.length > 0 && !s.over ? [askHead(named !== null ? 'Now' : 'Open here'), askFacts(rows)] : []), askText(`Only a win brings points, once a season at each site${s.rules.contest?.shared ? `, for you or for ${c.foe}` : ''}. The number on the "Best value" map is the points an attempt brings on average.`)],
    offers: s.over ? [] : askOffers(rows), next: ['Which site is best?', 'Am I winning?', 'What should I do now?']
  };
}

/** Which sites are still open, here or on the whole map. */
function askSayOpen(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, here = s.sides[0].region, turn = askNextSeason(s), again = turn === null ? `What you${s.rules.contest?.shared ? ` or ${c.foe}` : ''} win now stays closed until the end.` : `Every site opens again on day ${turn}.`, next = ['Which site is best?', 'Where should I go?', 'When do the sites open again?'];
  if (r.region === null && (r.scope === 'map' || r.scope === 'near')) {
    const places = askMapped(s).filter(i => r.scope === 'map' || i === here || t.near[here][i]).map(i => ({ i, open: atlasOpen(s, i).length, fare: i === here ? 0 : kernelFare(s, 0, i) })).sort((a, b) => Number(b.i === here) - Number(a.i === here) || b.open - a.open || a.fare - b.fare), all = atlasSum(places.map(x => x.open)), rows = places.map(({ i, open, fare }) => askRow(atlasRegionName(s, i), `${open} of ${t.sitesIn[i].length}${i === here ? ', you are here' : `, ${fare > 0 ? `${atlasCash(fare)} fare` : 'free trip'}`}`, i === here || open === 0 ? undefined : askShort(c, { t: 'travel', to: i }, 'Travel')));
    return { title: `${all} of ${atlasSum(places.map(({ i }) => t.sitesIn[i].length))} sites are open for you${r.scope === 'near' ? ' here and next door' : ''}.`, blocks: [askFacts(rows), askText(again)], offers: askOffers(rows).slice(0, 3), next };
  }
  const region = askWhere(c, r), name = atlasRegionName(s, region), offers = atlasOpen(s, region).map(site => atlasOffer(s, site, bet)).sort((a, b) => atlasWorth(s, b) - atlasWorth(s, a)), points = s.rules.goal === 'challenges';
  const open = offers.map(offer => askRow(t.sites[offer.site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points ? ` and ${atlasMany(atlasPoints(s, offer.site), 'point')}` : ''}`, region === here ? askShort(c, offer.move, 'Try it') : undefined));
  const shut = t.sitesIn[region].filter(site => s.sides[0].closed[site]).map(site => askRow(t.sites[site].name, `closed: ${askClosedBy(c, site)}`)), trip = region === here || offers.length === 0 ? [] : [askButton(c, { t: 'travel', to: region })];
  return { title: `${offers.length === 0 ? 'No site is' : `${offers.length} of ${t.sitesIn[region].length} sites are`} open for you in ${name}.`, blocks: [askFacts([...open, ...shut]), askText(again), ...(trip.length > 0 ? [askDo(trip)] : [])], offers: [...trip, ...askOffers(open)], next };
}

/** Several attempts that should all work: "at 60% and 70%", "twice in a row", "the reef and the opera house". */
function askSayBoth(c: AskTable, r: AskRequest): AskSaid {
  if (r.region !== null && r.region !== c.s.sides[0].region && r.sites.length < 2) { const every = askSayAllThere(c, r.region); if (every) return every; }
  const { s, bet } = c, t = s.rules.tables, here = s.sides[0].region, text = ` ${r.words} `, shares = [...text.matchAll(/(\d+(?:\.\d+)?) ?(?:%|percent)/g)].map(x => Number(x[1]) / 100).filter(p => p > 0 && p < 1), sites = [...new Set(r.sites)].filter(site => !s.sides[0].closed[site]);
  const times = Math.max(2, Math.min(6, r.count !== null && r.count >= 2 && r.count <= 6 && Number.isInteger(r.count) ? r.count : / (three|triple|thrice) /.test(text) ? 3 : / four /.test(text) ? 4 : 2));
  const best = [...atlasOpen(s, here)].sort((a, b) => atlasWorth(s, atlasOffer(s, b, bet)) - atlasWorth(s, atlasOffer(s, a, bet))).slice(0, times), named = sites.length >= 2 ? sites.slice(0, 5) : shares.length > 0 ? [] : best.length >= 2 ? best : [];
  const chances = named.length > 0 ? named.map(site => atlasOffer(s, site, bet).chance) : shares.length >= 2 ? shares.slice(0, 5) : Array.from({ length: times }, () => shares[0] ?? 0.6), n = chances.length, all = chances.reduce((a, p) => a * p, 1), none = chances.reduce((a, p) => a * (1 - p), 1), one = chances.reduce((sum, p, i) => sum + p * chances.reduce((a, q, k) => (k === i ? a : a * (1 - q)), 1), 0);
  const { scene } = c, more = { price: 0, times: 0 }, tried = (x: KernelState, site: number): KernelState | null => { // with an extra action where none is left
    let y: KernelState | null = x; if (s.rules.limited && kernelActionsLeft(x, 0) < 1) { more.price += kernelExtraPrice(x, 0); more.times++; y = mindIf(x, { t: 'extra' }, true); }
    return y ? mindIf(y, atlasOffer(y, site, bet).move, true) : null;
  };
  const ends = named.length >= 2 && named.every(site => t.sites[site].region === here) && scene.wait === '' && !s.over ? named.reduce<KernelState | null>((x, site) => (x ? tried(x, site) : null), s) : null, then = ends && !scene.aim?.tour ? askOutcome(scene.foresee(ends)) : null, whole = n === 2 ? 'both' : `all ${n}`;
  if (then && ends && / (am i|will i|would i|then|back in|ahead|enough|win both|win all|what if|catch|chance) /.test(text)) {
    const value = (x: KernelState, seat: KernelSeat): string => atlasValue(s, Math.floor(kernelGoalValue(x, seat, s.rules.goal)));
    return {
      title: `With ${whole} won${more.times > 0 ? ' today' : ''} ${askMoved(c, then)}.`,
      blocks: [askFacts([...named.map((site, i) => askRow(t.sites[site].name, `${atlasPercent(chances[i])} to win ${atlasCash(atlasOffer(s, site, bet).prize)}${s.rules.goal === 'challenges' ? ` and ${atlasMany(atlasPoints(s, site), 'point')}` : ''}`)), askRow(`That ${whole} work`, atlasPercent(all)), more.times > 0 ? askRow('Actions', `${atlasMany(more.times, 'extra action')} needed, for ${atlasCash(more.price)}`) : null, askRow('You would have', value(ends, 0)), c.alone ? null : askRow(c.foe, `${value(ends, 1)} now`)]), askText(`${c.own || then.chance === null || scene.ahead.chance === null || scene.ahead.chance >= 0.45 ? '' : then.chance >= 0.45 ? 'That would put you back in it. ' : 'That is a step, not the turn yet: it takes several days like this one. '}Every attempt is rolled on its own, so ${whole} work less often than one.`)],
      next: ['How can I recover?', 'Which site is best?', 'What should I do now?']
    };
  }
  return {
    title: `${named.length === 0 && shares.length < 2 ? `At ${atlasPercent(chances[0])} each, ${n === 2 ? 'both' : `all ${n}`}` : n === 2 ? 'Both' : `All ${n}`} work ${atlasPercent(all)} of the time.`,
    blocks: [
      ...(named.length > 0 ? [askFacts(named.map((site, i) => askRow(t.sites[site].name, atlasPercent(chances[i]))))] : []),
      askFacts([askRow(n === 2 ? 'Both work' : `All ${n} work`, atlasPercent(all)), askRow(n === 2 ? 'Only one works' : 'Some work, some not', atlasPercent(n === 2 ? one : 1 - all - none)), askRow('None works', atlasPercent(none))]),
      askText(`Every attempt is rolled on its own, so the chances are multiplied: ${chances.map(p => atlasPercent(p)).join(' × ')}.`), askText('Two small stakes bring the same on average as one large stake at the same odds. They go up and down less, but each attempt takes an action.')
    ],
    next: ['Which site is best?', 'How much should I stake?', 'What is the safest option?']
  };
}

// ---- Goods -----------------------------------------------------------------------------------------------------------

/** The better of two places for one good, first. */
const askHereOrThere = (s: KernelState, name: string, here: number, there: number, price: number): string => (Math.abs(price - here) < 0.5 ? `It makes no difference: ${askVerb(name, 'sells')} for ${atlasCash(here)} here and in ${atlasRegionName(s, there)}.` : price > here ? `In ${atlasRegionName(s, there)}: ${askVerb(name, 'sells')} for ${atlasCash(price)} there, and for ${atlasCash(here)} here.` : `Here: ${askVerb(name, 'sells')} for ${atlasCash(here)}, and for ${atlasCash(price)} in ${atlasRegionName(s, there)}.`);
export function askSayGoods(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, t = s.rules.tables, side = s.sides[0], here = side.region, bag = side.goods.flatMap((units, good) => (units >= 1 ? [[good, Math.floor(units)] as const] : [])), good = r.good, name = good === null ? 'your goods' : t.goods[good];
  const next = ['Where do my goods sell best?', 'Will prices go up?', 'What should I do now?'];
  if (r.about === 'craft' || r.about === 'buy' || r.about === 'with') return askSayMake(c, r);
  if (r.about === 'low' || r.about === 'why') return askSayPrice(c, r);
  if (r.about === 'there') return askSayThere(c, r);
  if (r.about === 'find') return askSayFind(c, r);
  if (r.about === 'trade') return askSayTrade(c, r);
  if (r.about === 'sold') return askSaySold(c, r);
  if (r.about === 'keep') return askSayKeep(c, r);
  const two = r.goods.filter((g, i) => r.goods.indexOf(g) === i && side.goods[g] >= 1), there = r.region !== null && r.region !== here && (r.about === 'where' || r.about === 'sell') ? r.region : null;
  if (r.about === 'sell' && two.length > 1) { // "the coral or the gold?"
    const rows = two.slice(0, 4).map(g => askRow(atlasGoods(s, [[g, Math.floor(side.goods[g])]]), `${atlasCash(askSaleIn(s, here, g))} here`, { ...askSaleButton(c, { t: 'sell', good: g, units: Math.floor(side.goods[g]) }), title: 'Sell' }));
    return { title: `Sell ${two.length === 2 ? 'both' : 'all of them'}: selling uses no action.`, blocks: [askFacts(rows), askText('So you need not choose between them. The money can be staked today, and goods never bring more by waiting for certain.')], offers: askOffers(rows), next };
  }
  if (r.about === 'end') {
    const counts = s.rules.goal === 'netWorth', last = s.rules.totalDays - 1, worth = atlasBagWorth(s), button = worth > 0 ? [askButton(c, { t: 'sell', good: 0, units: 1 })] : [];
    return {
      title: counts ? 'Goods count here, at their market price.' : s.rules.goal === 'money' ? `Sell everything by the evening of day ${last}: goods do not count.` : `Goods do not count: this match counts ${atlasGoalWords(s)}.`,
      blocks: [askText(`${counts ? 'You can still sell what you carry: cash can be staked, goods cannot. ' : s.rules.goal === 'money' ? 'Only cash minus loans is compared at the end. ' : ''}Selling uses no action, so there is no reason to wait for the last day: money in your hand can win more money.${counts ? '' : ' Buy nothing that you cannot use or sell by then.'}`), ...(button.length > 0 ? [askDo(button)] : [])], offers: button, next: ['Should I sell now?', next[0], next[2]]
    };
  }
  if (r.about === 'trend') {
    const { word, until, share } = askTrend(s), shown = (good !== null ? [good] : bag.map(([g]) => g)).filter(g => g < t.priced).slice(0, 4), last = until > s.rules.totalDays - 1, tonight = until === s.day + 1;
    const later = (g: number): number => s.prices[g] + 0.12 * (t.basePrice[g] - s.prices[g]) + (tonight ? 0 : share * t.basePrice[g]), one = good !== null && good < t.priced && s.day + 1 < s.rules.totalDays ? Math.round(later(good)) - Math.round(s.prices[good]) : null;
    return {
      title: one !== null ? `${one > 0 ? 'Probably a little higher' : one < 0 ? 'Probably a little lower' : 'Probably about the same'}: ${name} ${atlasCash(s.prices[good!])} today, about ${atlasCash(later(good!))} tomorrow${tonight ? ', but a new trend is drawn tonight' : ''}.` : tonight && !last ? 'Nobody can know: a new trend is drawn tonight.' : share !== 0 ? `Prices are ${share > 0 ? 'rising' : 'falling'} until ${last ? 'the end of the match' : `day ${until - 1}`}.` : `Nobody can tell: prices are ${word}.`,
      blocks: [...(shown.length === 0 ? [] : [askFacts(shown.map(g => askRow(t.goods[g], `${atlasCash(s.prices[g])} today, usually ${atlasCash(t.basePrice[g])}${s.day + 1 < s.rules.totalDays ? `, about ${atlasCash(later(g))} tomorrow` : ''}`)))]),
        askText(`${last ? '' : tonight ? `Prices are ${word} now. ` : `A new trend is drawn on day ${until}, and nobody can know it. `}Prices always drift back towards their usual level. Money in your hand can be staked today, which is nearly always worth more than waiting for a better price.`)],
      next: ['Should I sell now?', ...next.slice(0, 1), next[2]]
    };
  }
  const carried = good === null ? bag : bag.filter(([g]) => g === good), regions = askMapped(s);
  if (there !== null && carried.length > 0) { // "sell it here or in Victoria?"
    const now = askSaleIn(s, here, good), then = askSaleIn(s, there, good), fare = kernelFare(s, 0, there), goes = best?.t === 'travel' && best.to === there, sale = askButton(c, { t: 'sell', good: 0, units: 1 }), one = atlasSales(s).filter(move => good === null || (move.t === 'sell' && move.good === good)), button = one.length === 1 ? askSaleButton(c, one[0]) : sale;
    const more = then - now, take = more > 1 && (goes || more > fare);
    return {
      title: more <= 1 ? `Here: ${atlasRegionName(s, there)} pays no more for ${good === null ? 'them' : 'it'}.` : take ? `In ${atlasRegionName(s, there)}: ${atlasCash(then)} against ${atlasCash(now)} here.` : `Here: the ${atlasCash(more)} more in ${atlasRegionName(s, there)} do not pay for the trip.`,
      blocks: [askFacts([askRow('Here', atlasCash(now), { ...button, title: 'Sell' }), askRow(atlasRegionName(s, there), `${atlasCash(then)}, and ${askFare(fare)}`)]), askText(`${take && !goes ? '' : goes && more > 1 ? 'I would go there next anyway, so they can come along. ' : 'Money in your hand can be staked today. '}Selling uses no action, in every region.`)],
      offers: [button], next: ['Should I sell now?', 'Will prices go up?', next[2]]
    };
  }
  if ((r.about === 'worth' && good !== null) || carried.length === 0) {
    if (good === null) return { title: 'You have nothing to sell.', blocks: [askText('Every trip finds something, and some regions pay more for it than others.')], next: ['Where should I go?', 'What should I buy?', next[2]] };
    const ranked = regions.map(i => ({ i, price: askPriceIn(s, i, good) })).sort((a, b) => b.price - a.price), top = ranked[0], own = askPriceIn(s, here, good), units = carried[0]?.[1] ?? 0;
    return { title: there !== null ? askHereOrThere(s, name, own, there, askPriceIn(s, there, good)) : r.about === 'where' && top.price > own ? `${atlasRegionName(s, top.i)} pays most for ${name}: ${atlasCash(top.price)}.` : r.about === 'where' ? `Here: no region pays more for ${name} than ${atlasCash(own)}.` : r.about === 'sell' ? `You carry no ${name}. One would bring ${atlasCash(own)} here.` : `${askVerb(name, 'sells')} for ${atlasCash(own)} here${units > 1 ? `, all ${units} for ${atlasCash(askSaleIn(s, here, good))}` : ''}.`, blocks: [askFacts([askRow('Usually', atlasCash(t.basePrice[good])), top.price > own ? askRow('Best price', `${atlasCash(top.price)} in ${atlasRegionName(s, top.i)}`) : askRow('Best price', 'no region pays more'), askRow('You carry', units > 0 ? atlasMany(units, 'unit') : 'none'), t.crafted[good] ? askRow('To get one', 'you have to make it in the Workshop') : askRow('To buy one', `${atlasCash(atlasSum(kernelPurchase(s, 0, good, 1)))} and an action`), askIsPart(c, good)])], next };
  }
  const total = askSaleIn(s, here, good), ranked = regions.map(i => ({ i, sum: askSaleIn(s, i, good) })).sort((a, b) => b.sum - a.sum), top = ranked[0], rows = ranked.filter(x => x.i !== here).slice(0, 3).map(x => askRow(atlasRegionName(s, x.i), `${atlasCash(x.sum)}, and ${askFare(kernelFare(s, 0, x.i))}`));
  const goes = best?.t === 'travel' ? best.to : null, wait = goes !== null && askSaleIn(s, goes, good) > total + 1, sales = atlasSales(s).filter(move => good === null || (move.t === 'sell' && move.good === good)), button = sales.length === 1 ? askSaleButton(c, sales[0]) : askButton(c, { t: 'sell', good: 0, units: 1 });
  if (r.about === 'worth') return { title: `Everything you carry sells for ${atlasCash(total)} here.`, blocks: [askFacts(bag.slice(0, 6).map(([g, units]) => askRow(atlasGoods(s, [[g, units]]), atlasCash(askSaleIn(s, here, g))))), askText(`Selling uses no action.${s.rules.goal === 'money' && !scene.aim ? ` With everything sold you would have ${atlasCash(Math.floor(side.cash) + total)}${c.alone ? '' : `, and ${c.foe} has ${atlasCash(Math.floor(s.sides[1].cash))}${s.sides[1].held >= 1 ? ' and goods of its own' : ''}`}.` : ''}`), askDo([button])], offers: [button], next: ['Should I sell now?', next[0], next[2]] };
  if (r.about === 'where') return { title: top.sum > total ? `${atlasRegionName(s, top.i)} pays most for ${name}: ${atlasCash(top.sum)}.` : `Here: ${atlasCash(total)}, and nobody pays more.`, blocks: [askFacts([askRow('Here', atlasCash(total), { ...button, title: 'Sell' }), ...rows]), askText('Some regions pay 10% to 20% more for certain goods. A trip for the price alone seldom pays.')], offers: [button], next: ['Should I sell now?', 'Will prices go up?', next[2]] };
  return {
    title: wait ? `Take ${good === null ? 'them' : 'it'} along: ${atlasRegionName(s, goes!)} pays ${atlasCash(askSaleIn(s, goes!, good))}.` : `Sell ${good === null ? 'everything' : 'it'}: ${atlasCash(total)} here.`,
    blocks: [askText(wait ? `That is where I would go next anyway. Here ${good === null ? 'they bring' : 'it brings'} ${atlasCash(total)}.` : `Selling uses no action, and the money can be staked today. Goods do not go off, but they earn nothing in your bag either.${top.sum > total + 1 ? ` ${atlasRegionName(s, top.i)} would pay ${atlasCash(top.sum)}, but the trip ${kernelFare(s, 0, top.i) > 0 ? `costs ${atlasCash(kernelFare(s, 0, top.i))}` : 'takes an action'}.` : ''}`), askDo([button])], offers: [button], next
  };
}

/** Whether to buy or make something, and what can be made out of one good. */
/** The quickest ways to a sum that is missing: what the bag brings, wages, and the best site here. */
function askShortOf(c: AskTable, short: number): { readonly way: string; readonly rows: AtlasRow[] } {
  const { s } = c, bag = atlasSales(s).length > 0 ? atlasBagWorth(s) : 0, left = Math.floor(Math.min(99, kernelActionsLeft(s, 0))), times = Math.ceil(short / V101_WORK_WAGE), site = askOpenOffers(c, s.sides[0].region).find(offer => kernelRefusal(s, 0, offer.move) === null), sale: KernelMove = { t: 'sell', good: 0, units: 1 };
  const rows = [
    bag > 0 ? askRow('Sell what you carry', `${atlasPlus(bag)} at once, without an action`, askShort(c, sale, 'Sell')) : null, askRow('Work for wages', `${atlasPlus(V101_WORK_WAGE)} for an action${times > 1 ? `, so ${times} times` : ': enough'}`, askShort(c, { t: 'work' }, 'Work')),
    site ? askRow(s.rules.tables.sites[site.site].name, `${atlasPercent(site.chance)} to win ${atlasCash(site.prize)}, ${atlasCash(site.move.stake)} at risk`, askShort(c, site.move, 'Try it')) : null
  ].filter((row): row is AtlasRow => row !== null);
  return { way: bag >= short ? `sell what you carry, that brings ${atlasCash(bag)}` : times <= Math.max(1, left) && times <= 3 ? `work ${times === 1 ? 'once' : times === 2 ? 'twice' : `${times} times`} for ${atlasCash(times * V101_WORK_WAGE)}, then buy the parts` : 'win a site first', rows };
}
export function askSayMake(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, here = s.sides[0].region, all = atlasRecipes(s, scene.wait), next = ['How does crafting work?', 'What should I do now?', 'What is the safest option?'];
  if (r.about === 'with' && r.good !== null) {
    const good = r.good, name = t.goods[good], uses = new Set(t.recipes.flatMap(recipe => (recipe.inputs.some(([input]) => input === good) ? [t.goods[recipe.output]] : []))), rows = all.filter(x => uses.has(x.row.label)).slice(0, 3).map(x => x.row);
    return rows.length === 0 ? { title: `Nothing is made out of ${name}.`, blocks: [askText('It can only be sold. Selling uses no action.')], next: [`Where can I sell ${name}?`, 'What is worth making?', 'What should I do now?'] } : { title: `${atlasList([...uses].slice(0, 4))}${uses.size > 4 ? ` and ${uses.size - 4} more` : ''}.`, blocks: [askFacts(rows), ...(s.sides[0].goods[good] >= 1 ? [askText(`Sold as it is, your ${name} brings ${atlasCash(askSaleIn(s, here, good))} here, and selling uses no action.`)] : [])], offers: askOffers(rows), next: ['How does crafting work?', `Where can I sell ${name}?`, 'What should I do now?'] };
  }
  if (r.about === 'buy' && r.good !== null && !t.crafted[r.good] && !s.over) {
    const good = r.good, name = t.goods[good], cost = kernelPurchase(s, 0, good, 1)[0] ?? null, sale = askPriceIn(s, here, good), top = askMapped(s).map(i => ({ i, price: askPriceIn(s, i, good) })).sort((a, b) => b.price - a.price)[0], uses = new Set(t.recipes.flatMap(recipe => (recipe.inputs.some(([input]) => input === good) ? [t.goods[recipe.output]] : []))), parts = all.filter(x => uses.has(x.row.label) && (x.ready || x.rate > V101_WORK_WAGE)).slice(0, 2);
    if (cost !== null) return {
      title: parts.length > 0 ? `Only as a part of ${parts[0].row.label}: just to sell on, ${askVerb(name, 'costs')} more than it brings.` : `Not to sell on: ${askVerb(name, 'costs')} ${atlasCash(cost)} here, and one sells for ${atlasCash(sale)}.`,
      blocks: [askFacts([askRow('To buy one', `${atlasCash(cost)} and an action, however many you buy`), askRow('To sell one', `${atlasCash(sale)} here${top.price > sale + 0.5 ? `, ${atlasCash(top.price)} in ${atlasRegionName(s, top.i)}` : ', and nobody pays more'}`), ...parts.map(x => x.row)]), askText(`Every trip finds some goods for nothing. ${uses.size > 0 ? `${name} can also become ${atlasList([...uses].slice(0, 3))}${uses.size > 3 ? ` and ${uses.size - 3} more` : ''}${parts.length > 0 ? '' : ', but none of that pays more than plain work now'}.` : `Nothing is made out of ${name}.`}`)],
      offers: askOffers(parts.map(x => x.row)), next: [`Where can I sell ${name}?`, 'What is worth making?', 'What should I do now?']
    };
  }
  const made = r.about === 'with' ? undefined : r.goods.find(g => t.recipes.some(x => x.output === g)), one = made === undefined ? undefined : all.find(x => x.row.label === t.goods[made]);
  if (one && scene.wait === '' && !s.over) {
    const ranked = atlasChoices(s, bet, scene.rival), main = askMain(c), other = ranked.find(x => r.site !== null && (x.move.t === 'challenge' ? x.move.site === r.site : x.move.t === 'travel' && x.move.to === t.sites[r.site].region)) ?? (main ? ranked.find(x => atlasSameMove(x.move, main)) : undefined) ?? ranked[0], money = askCountsMoney(s) && !scene.aim, better = one.rate > (money ? other?.rate ?? V101_WORK_WAGE : V101_WORK_WAGE), name = one.row.label, button = other ? askButton(c, other.move) : null, points = s.rules.goal === 'challenges', late = askTooLong(s, one.takes), parts = atlasShopping(s, Number(one.row.key.split(':')[1])), short = parts ? Math.ceil(atlasSum(parts.map(move => kernelMoveCost(s, 0, move))) - s.sides[0].cash - 1e-6) : 0, help = short > 0 ? askShortOf(c, short) : null;
    const rows = [one.row, ...(other && button ? [askRow(button.title, points && other.move.t === 'challenge' ? other.text : `about ${atlasPlus(other.rate)} for each action`, { ...button, title: 'Do it' })] : [])];
    return {
      title: help ? `You are ${atlasCash(short)} short for ${name}: ${help.way}.` : !money ? `${name} brings only money: about ${atlasPlus(one.rate)} for each action.` : better ? `${name} is worth it: about ${atlasPlus(one.rate)} for each action.` : `${button ? button.title : 'Plain work'} brings more for each action: ${atlasPlus(other?.rate ?? V101_WORK_WAGE)} against ${atlasPlus(one.rate)}.`,
      blocks: [...(help ? [askFacts(help.rows)] : []), askFacts(rows), askText(`The price it sells for is not what it brings: the parts, the actions for buying them and the chance that it fails come off.${money ? ' What counts is what each of your actions brings.' : ` ${askUpper(askCounts(c))}.`}${late}`)], offers: [...(help ? askOffers(help.rows) : []), ...askOffers(rows)], next
    };
  }
  const bag = s.sides[0].goods.flatMap((units, g) => (units >= 1 ? [g] : [])), mine = r.about === 'with', fits = mine && bag.length > 0 ? new Set(t.recipes.flatMap(recipe => (recipe.inputs.some(([input]) => bag.includes(input)) ? [t.goods[recipe.output]] : []))) : null;
  if (fits?.size === 0) return { title: `Nothing: ${atlasList(bag.slice(0, 4).map(g => t.goods[g]))} can only be sold.`, blocks: [askText(`Sold here ${bag.length > 1 ? 'they bring' : 'it brings'} ${atlasCash(askSaleIn(s, here, null))}, and selling uses no action.`)], next: ['Should I sell now?', 'What is worth making?', 'What should I do now?'] };
  const list = all.filter(x => !fits || fits.has(x.row.label)), paying = list.filter(x => x.ready || x.rate > V101_WORK_WAGE).slice(0, 3), rows = (paying.length > 0 ? paying : list.slice(0, 2)).map(x => x.row), buying = r.about === 'buy', count = askCountsMoney(s) && !scene.aim && !s.over, rival = count ? atlasChoices(s, bet, scene.rival)[0] : undefined, more = rival && paying.length > 0 && rival.rate > paying[0].rate ? atlasMoveOf(s, rival.move, '').title : '';
  const asks = r.about === 'craft' && / (worth|should|better|pay|pays|smart|good|useful|use|bother|sense|or|rather|instead|profit|profits|profitable|than|versus|vs|sell|selling) /.test(` ${r.words} `) && (count || paying.length === 0), raw = asks && bag.length > 0 ? ` Sold as they are, your goods bring ${atlasCash(askSaleIn(s, here, null))} here, and selling uses no action.` : '';
  return {
    title: asks ? (paying.length === 0 ? 'Not today: no recipe pays more than plain work.' : more !== '' ? `Not worth the actions now: ${atlasSiteAs(more)} brings about ${atlasPlus(rival!.rate)} for each of them, ${paying[0].row.label} ${atlasPlus(paying[0].rate)}.` : `Worth it: ${paying[0].row.label} brings about ${atlasPlus(paying[0].rate)} for each action, more than anything else now.`) : buying ? `Buying pays only to make something${paying.length > 0 ? `. Best now: ${paying[0].row.label}` : ', and nothing pays today'}.` : mine && bag.length === 0 ? 'Nothing yet: your bag is empty.' : paying.length > 0 ? `${paying[0].row.label} pays best${more !== '' ? `, but ${more} brings more` : ''}.` : `${mine ? 'Nothing that pays' : 'No recipe pays'} more than plain work today.`,
    blocks: [askText(`${mine && bag.length === 0 ? 'You would have to buy every part first. ' : ''}${buying ? 'Goods cost more than they sell for, and you find some on every trip. Parts for something you make are the exception.' : 'Each kind of part you buy takes one action, however many of it, and making it takes one more.'}${paying.length > 0 ? ` ${paying[0].row.label} brings about ${atlasPlus(paying[0].rate)} for each action.${more !== '' ? ` ${more} brings about ${atlasPlus(rival!.rate)}.` : ''}${askTooLong(s, paying[0].takes)}` : ''}${raw}`), askFacts(rows)], offers: askOffers(rows), next
  };
}

/** High or low, and why: today's price against the usual one, and what moves it. */
/** Somebody compares a price with an earlier one, and not with what they paid. */
const ASK_FELL = / (yesterday|last (night|evening|time)|before|earlier|used to|overnight|since|dropped|drop|drops|fell|fall|fallen|falling|(went|gone|going) down|crashed|sank|sinking) /, ASK_BOUGHT = / (bought|buy|buying|paid|pay|cost|costs) /;
/** What one unit brings now and brought last evening, where this side stood then, and what made the largest difference. */
function askSinceEvening({ s, scene }: AskTable, g: number): { readonly now: number; readonly then: number; readonly from: number; readonly why: string } | null {
  const { evening } = scene.past, t = s.rules.tables; if (!evening) return null;
  const here = s.sides[0].region, from = evening.sides[0].region, now = askPriceIn(s, here, g), without = (change: (x: KernelState) => void): number => { const x = kernelCopy(s); change(x); return askPriceIn(x, here, g); };
  const causes: ReadonlyArray<readonly [string, number]> = [
    [`the market price went from ${atlasCash(evening.prices[g] ?? 0)} to ${atlasCash(s.prices[g] ?? 0)}`, g < t.priced ? without(x => { x.prices[g] = evening.prices[g]; }) : 0], ['every unit sold lowers the price by 1% for a while', without(x => { x.sold[g] = evening.sold[g]; })],
    [`${t.seasons[s.season]} has begun`, without(x => { x.season = evening.season; })], ['an event has changed it', without(x => { x.events = evening.events; })], ['sabotage lowers your prices today', without(x => { x.sides[0].mods = evening.sides[0].mods; })], [`${atlasRegionName(s, from)} pays more for it than ${atlasRegionName(s, here)}`, askPriceIn(s, from, g)]
  ];
  return { now, then: askPriceIn(evening, from, g), from, why: [...causes].filter(([, n]) => n > now + 0.5).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '' };
}
function askSayPrice(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, side = s.sides[0], here = side.region, next = ['Will prices go up?', 'Should I sell now?', 'Where do my goods sell best?'], off = (now: number, usual: number): string => { const n = Math.round((now / Math.max(1, usual) - 1) * 100); return n === 0 ? 'as usual' : `${Math.abs(n)}% ${n > 0 ? 'above' : 'below'} usual`; };
  if (r.good === null) {
    const bag = side.goods.flatMap((units, g) => (units >= 1 && g < t.priced ? [g] : [])), order = Array.from({ length: t.priced }, (_, g) => g).sort((a, b) => s.prices[b] / t.basePrice[b] - s.prices[a] / t.basePrice[a]), shown = bag.length > 0 ? bag.slice(0, 5) : [...order.slice(0, 2), ...order.slice(-2)], high = order.filter(g => s.prices[g] > 1.05 * t.basePrice[g]).length, low = order.filter(g => s.prices[g] < 0.95 * t.basePrice[g]).length;
    return { title: high > low ? 'Most prices are high now.' : low > high ? 'Most prices are low now.' : 'Prices are about as usual now.', blocks: [askFacts(shown.map(g => askRow(t.goods[g], `${atlasCash(s.prices[g])}, usually ${atlasCash(t.basePrice[g])}: ${off(s.prices[g], t.basePrice[g])}`))), askText('Compare a price with the usual one. It never leaves 40% to 200% of that, and it always drifts back towards it.')], next };
  }
  const g = r.good, name = t.goods[g], own = askPriceIn(s, here, g), usual = t.basePrice[g], list = g < t.priced ? s.prices[g] : usual, season = t.seasonPrice[s.season]?.[g] ?? 1, sold = Math.floor(s.sold[g] ?? 0), { word } = askTrend(s), events = s.events.filter(e => e.price[g] && e.price[g] !== 1);
  const rows = [
    askRow('On the market', `${atlasCash(list)}, usually ${atlasCash(usual)}: ${off(list, usual)}`), g < t.priced && c.scene.past.evening ? askRow('Yesterday', atlasCash(c.scene.past.evening.prices[g])) : null, ...askSellerRows(c, g), askRow('In this region', t.demand[here][g] > 1 ? `${Math.round((t.demand[here][g] - 1) * 100)}% more than the market price` : 'the market price'),
    season !== 1 ? askRow('The season', `${t.seasons[s.season]}: ${Math.round(Math.abs(season - 1) * 100)}% ${season > 1 ? 'more' : 'less'}`) : null, ...events.map(e => askRow('An event', `${Math.round(Math.abs(e.price[g] - 1) * 100)}% ${e.price[g] > 1 ? 'more' : 'less'} for ${atlasMany(Math.max(1, Math.ceil(e.left)), 'day')}`)),
    sold > 0 ? askRow('Sold lately', `${atlasMany(sold, 'unit')}, which lowers the price for a while`) : null
  ];
  const fell = ASK_FELL.test(` ${r.words} `) && !ASK_BOUGHT.test(` ${r.words} `) ? askSinceEvening(c, g) : null;
  if (fell) return {
    title: fell.now < fell.then - 0.5 ? `${askVerb(name, 'sells')} for ${atlasCash(fell.now)} here, last evening for ${atlasCash(fell.then)}${fell.from === here ? '' : ` in ${atlasRegionName(s, fell.from)}`}${fell.why === '' ? '' : `: ${fell.why}`}.` : `It is not worth less: ${askVerb(name, 'sells')} for ${atlasCash(fell.now)} here, and last evening it was ${atlasCash(fell.then)}${fell.from === here ? '' : ` in ${atlasRegionName(s, fell.from)}`}.`,
    blocks: [askFacts(rows), askText(g >= t.priced ? 'Its market price is the same every day. What changes is what a region pays on top, and every unit you sell lowers the price by 1% for a while.' : `Prices are ${word} at the moment. They move a little every night and drift back towards the usual level, and every unit sold lowers them by 1% for a while.`)], next: [`Where can I sell ${name}?`, 'Will prices go up?', 'What should I do now?']
  };
  const less = / (bought|buy|buying|paid|pay|cost|costs|dropped|drop|drops|fell|fall|fallen|falling|less|lower|lost|down|cheaper|worthless|crashed) /.test(` ${r.words} `), costs = less && !t.crafted[g] && !s.over ? kernelPurchase(s, 0, g, 1)[0] ?? null : null, fixed = g >= t.priced;
  const why = !less ? '' : `${costs === null ? '' : `One costs ${atlasCash(costs)} to buy here now, and selling one brings ${atlasCash(own)}: on the spot buying always costs more than selling brings. `}${fixed ? 'Its market price is the same every day. What changes is what a region pays on top, and every unit you sell lowers the price by 1% for a while.' : 'Every unit sold lowers the price by 1% for a while, too.'} `;
  return { title: costs !== null && costs > own ? `Buying costs more than selling brings: ${askVerb(name, 'costs')} ${atlasCash(costs)} here, and one sells for ${atlasCash(own)}.` : `${askVerb(name, 'sells')} for ${atlasCash(own)} here: ${off(own, usual)}.`, blocks: [askFacts(rows), askText(`${why}${fixed ? '' : `Prices are ${word} at the moment. They move a little every night and drift back towards the usual level.`}`.trim())], next: [`Where can I sell ${name}?`, 'Will prices go up?', 'What should I do now?'] };
}

/** What sells well in one region, or which region pays more for what. */
function askSayThere(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, side = s.sides[0], here = side.region, region = askWhere(c, r), name = atlasRegionName(s, region), bag = side.goods.flatMap((units, g) => (units >= 1 ? [g] : [])), extra = askExtraPay(s, region);
  if (r.region === null && r.scope !== 'here') return {
    title: 'It depends on the region: most pay more for some goods.',
    blocks: [askFacts(askMapped(s).map(i => askRow(atlasRegionName(s, i), askExtraPay(s, i) || 'the market price for everything'))), askText('Everything else brings the market price, the same in every region. A trip for the price alone seldom pays.')],
    next: ['Where do my goods sell best?', 'Should I sell now?', 'What should I do now?']
  };
  if (r.good !== null) {
    const g = r.good, name = t.goods[g], units = Math.floor(side.goods[g]), own = askPriceIn(s, here, g), there = askPriceIn(s, region, g), fare = kernelFare(s, 0, region), more = region !== here && units >= 1 ? askSaleIn(s, region, g) - askSaleIn(s, here, g) : 0, pays = t.demand[region][g];
    return {
      title: region === here ? `${askVerb(name, 'sells')} for ${atlasCash(own)} here${pays > 1 ? `, ${Math.round((pays - 1) * 100)}% more than the market price` : ', the market price'}.` : askHereOrThere(s, name, own, region, there),
      blocks: [askFacts([units >= 1 ? askRow(atlasGoods(s, [[g, units]]), `${atlasCash(askSaleIn(s, region, g))} ${region === here ? 'here' : `there, ${atlasCash(askSaleIn(s, here, g))} here`}`) : askRow('You carry', 'none'), region === here ? null : askRow('The trip', fare > 0 ? `${atlasCash(fare)} and an action` : 'free'), askRow('Usually', atlasCash(t.basePrice[g]))]), askText(region === here || more <= 0 ? 'Selling uses no action.' : more > fare ? `The ${atlasCash(more)} more pay for the trip.` : `The ${atlasCash(more)} more do not pay for the trip alone. Take them along when you go there anyway.`)],
      next: [region === here ? 'Should I sell now?' : `Should I go to ${atlasRegionName(s, region)}?`, `Where can I sell ${name}?`, 'What should I do now?']
    };
  }
  const list = (bag.length > 0 ? bag : Array.from({ length: t.priced }, (_, g) => g)).map(g => ({ g, there: askPriceIn(s, region, g), own: askPriceIn(s, here, g) })).sort((a, b) => b.there - a.there).slice(0, 5), all = bag.length > 0 ? askSaleIn(s, region, null) : 0;
  return {
    title: bag.length > 0 ? `Your goods sell for ${atlasCash(all)} in ${name}${region === here ? '' : `, ${atlasCash(askSaleIn(s, here, null))} here`}.` : `${atlasList(list.slice(0, 3).map(x => t.goods[x.g]))} bring most in ${name}.`,
    blocks: [askFacts([...list.map(({ g, there, own }) => askRow(t.goods[g], `${atlasCash(there)} there${region === here ? '' : `, ${atlasCash(own)} here`}`)), askRow('Found there', atlasList(t.found[region].slice(0, 5).map(g => t.goods[g])))]), askText(`${extra ? `${name} pays ${extra}. For everything else it pays the market price.` : `${name} pays the market price for everything.`}${region === here ? '' : ` The trip costs ${atlasCash(kernelFare(s, 0, region))}: a price alone is seldom worth it.`}`)],
    next: [region === here ? 'Should I sell now?' : `Should I go to ${name}?`, 'Where do my goods sell best?', 'What should I do now?']
  };
}

/** Where a good comes from: the trips that find it, the market, the workshop. */
function askSayFind(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, here = s.sides[0].region, over = s.over !== null, next = ['Where do my goods sell best?', 'Where should I go?', 'What should I do now?'];
  if (r.good === null) {
    const rows = (r.region !== null ? [r.region] : askMapped(s)).map(i => askRow(atlasRegionName(s, i), atlasList(t.found[i].slice(0, 5).map(g => t.goods[g])), i === here || over ? undefined : askShort(c, { t: 'travel', to: i }, 'Travel')));
    return { title: 'Every trip finds something from the region where you arrive.', blocks: [askFacts(rows), askText('Each trip finds one of these, by chance. The market also sells every good, for more than you get for it.')], offers: askOffers(rows).slice(0, 3), next };
  }
  const good = r.good, name = t.goods[good], from = askMapped(s).filter(i => t.found[i].includes(good)), recipe = t.recipes.find(x => x.output === good);
  if (t.crafted[good]) return { title: `${name} is made, not found.`, blocks: [askText(recipe ? `It takes ${atlasGoods(s, recipe.inputs)}. The workshop is in the tab of the region where you stand, under "More you can do here".` : 'Nothing in this match makes it.')], next: ['What is worth making?', 'How does crafting work?', next[2]] };
  const price = over ? null : kernelPurchase(s, 0, good, 1)[0] ?? null, wanted = Math.min(50, Math.floor(r.count ?? 1)), more = price === null || wanted < 2 ? null : atlasSum(kernelPurchase(s, 0, good, wanted)), rows = from.map(i => askRow(atlasRegionName(s, i), i === here ? 'you are here: only a trip finds goods, so you would have to come back' : `${kernelFare(s, 0, i) > 0 ? `${atlasCash(kernelFare(s, 0, i))} fare` : 'free trip'}, one of ${t.found[i].length} goods found there`, i === here || over ? undefined : askShort(c, { t: 'travel', to: i }, 'Travel')));
  const sum = more ?? price, words = ` ${r.words} `;
  if (sum !== null && (more !== null ? / (buy|buying|need|cheap|cheaper|cheapest|price|cost|costs|market|purchase) /.test(words) : ASK_BUYS.test(words) && / (where|cheap|cheaper|cheapest|best|lowest) /.test(words))) { // "I need three iron ore, where is it cheapest?"
    const move: KernelMove = { t: 'buy', good, units: wanted }, makes = t.recipes.filter(x => x.inputs.some(([input]) => input === good)).slice(0, 3).map(x => t.goods[x.output]), at = (region: number): number => { const x = kernelCopy(s); x.sides[0].region = region; return atlasSum(kernelPurchase(x, 0, good, wanted)); };
    const low = askMapped(s).map(i => ({ i, cost: at(i) })).sort((a, b) => a.cost - b.cost || Number(b.i === here) - Number(a.i === here))[0], best = low === undefined || low.cost > sum - 1, all = wanted > 1 ? `${wanted} × ${name}` : name; // a region that pays more for a good also asks more for it
    return {
      title: best ? `Nowhere cheaper than here: ${all} for ${atlasCash(sum)}.` : `${atlasRegionName(s, low.i)}: ${all} for ${atlasCash(low.cost)} instead of ${atlasCash(sum)} here.`,
      blocks: [askFacts([askRow('Here, on the market', `${atlasCash(sum)}, one action ${wanted > 1 ? 'for all of them' : 'however many you buy'}`, { ...askButton(c, move), title: 'Buy' }), best ? null : askRow(`In ${atlasRegionName(s, low.i)}`, `${atlasCash(low.cost)}, but the trip costs ${atlasCash(kernelFare(s, 0, low.i))}`), ...rows, askRow('You carry', String(Math.floor(s.sides[0].goods[good])))]), askText(`${from.length > 0 ? 'A trip finds one good of the region by chance, without paying for it. ' : ''}${makes.length > 0 ? `${name} is a part for ${atlasList(makes)}. ` : ''}Sold again at once they would bring less than they cost.`)],
      offers: [askButton(c, move), ...askOffers(rows)], next: [`Is ${name} worth keeping?`, 'What is worth making?', next[2]]
    };
  }
  return {
    title: from.length === 0 ? `No trip finds ${name}.` : `${name}: on trips to ${atlasList(from.map(i => atlasRegionName(s, i)))}.`,
    blocks: [...(rows.length > 0 ? [askFacts(rows)] : []), askText(`${from.length > 0 ? 'What a trip finds is drawn by chance. ' : ''}${price === null ? '' : `The market sells it everywhere, here for ${atlasCash(price)}${more === null ? '' : `, ${wanted} for ${atlasCash(more)}`}. One purchase takes one action, however many you buy.`}`)], offers: askOffers(rows), next
  };
}

/** Buying here to sell elsewhere: what is left after the fare and the actions. */
function askSayTrade(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, here = s.sides[0].region, others = askMapped(s).filter(i => i !== here), units = Math.max(1, Math.min(10, r.count !== null && Number.isInteger(r.count) && r.count >= 1 ? r.count : 1)), next = ['What is worth making?', 'Where do my goods sell best?', 'What should I do now?'];
  const why = `Buying costs 10% more than the market price and takes an action, and no region pays more than 20% extra. So trading goods you bought seldom pays. What you find on trips is free.`;
  const text = ` ${r.words} `, paid = / (?:fares?|trip|flight|ticket)(?: is| of| costs?| for| at)? \$?(\d+) | \$?(\d+) (?:fare|for the (?:trip|fare|flight|ticket)) /.exec(text), many = / (\d+) (?:units?|pieces?|of them|times|x) | (?:units?|x) (\d+) /.exec(text), given = [...text.matchAll(/ \$?(\d+)(?= )/g)].map(x => Number(x[1])), prices = [paid, many].reduce((list, hit) => { const n = hit ? Number(hit[1] ?? hit[2]) : null, at = n === null ? -1 : list.lastIndexOf(n); return at < 0 ? list : list.filter((_, i) => i !== at); }, given);
  if (paid && prices.length >= 2) { // the prices and the fare are given
    const fare = Number(paid[1] ?? paid[2]), n = many ? Math.max(1, Math.min(KERNEL_SPACE, Number(many[1] ?? many[2]))) : units, [buy, sell] = prices, gain = n * (sell - buy) - fare, wages = 2 * V101_WORK_WAGE;
    return { title: `${gain > 0 ? 'Correct' : 'No profit'}: ${atlasPlus(gain)} for ${n} after the fare. ${gain > wages ? 'That beats two actions of work.' : `Two actions of work bring ${atlasCash(wages)}.`}`, blocks: [askFacts([askRow('Bought', `${n > 1 ? `${n} × ` : ''}${atlasCash(buy)}`), askRow('Sold', `${n > 1 ? `${n} × ` : ''}${atlasCash(sell)}`), askRow('The fare', atlasCash(fare)), askRow('Actions', 'one for the purchase and one for the trip'), sell > buy ? askRow('It pays from', `${Math.floor(fare / (sell - buy)) + 1} units on`) : null]), askText(why)], next };
  }
  if (r.amounts.length >= 2) { // the prices are given
    const [buy, sell] = r.amounts, gain = units * (sell - buy);
    return { title: `Before the fare: ${atlasPlus(gain)}${units > 1 ? ` for ${units}` : ''}.`, blocks: [askFacts([askRow('Bought', `${units > 1 ? `${units} × ` : ''}${atlasCash(buy)}`), askRow('Sold', `${units > 1 ? `${units} × ` : ''}${atlasCash(sell)}`), askRow('Actions', 'one for the purchase and one for the trip')]), askText(`Take off the fare, ${atlasCash(Math.min(...others.map(i => kernelFare(s, 0, i))))} or more today, and ${atlasCash(V101_WORK_WAGE)} of wages for every action. ${why}`)], next };
  }
  const gain = (good: number, to: number): { readonly cost: number; readonly price: number; readonly fare: number; readonly left: number } => {
    const there = kernelCopy(s); there.sides[0].region = to; there.sides[0].goods[good] = units;
    const cost = atlasSum(kernelPurchase(s, 0, good, units)), price = atlasSum(kernelSale(there, 0, good, units)), fare = kernelFare(s, 0, to);
    return { cost, price, fare, left: price - cost - fare };
  };
  const goods = r.good !== null ? [r.good] : Array.from({ length: t.priced }, (_, g) => g), places = r.region !== null && r.region !== here ? [r.region] : others;
  if (r.good !== null && t.crafted[r.good]) return { title: `${t.goods[r.good]} cannot be bought, only made.`, blocks: [askText('What you make sells for the same in most regions, and selling uses no action.')], next };
  const all = goods.flatMap(good => places.map(to => ({ good, to, ...gain(good, to) }))).sort((a, b) => b.left - a.left), top = all[0], actions = 2, name = t.goods[top.good], wages = actions * V101_WORK_WAGE;
  return {
    title: r.good === null && top.left <= 0 ? `Nothing you buy here pays ${r.region !== null && r.region !== here ? `in ${atlasRegionName(s, top.to)}` : 'anywhere'} today: the best, ${name}, ends at ${atlasPlus(top.left)}.` : `${units > 1 ? `${units} × ` : ''}${name} to ${atlasRegionName(s, top.to)}: ${atlasPlus(top.left)}.`,
    blocks: [askFacts([askRow('Buy here', atlasPlus(-top.cost)), askRow('The trip', top.fare > 0 ? atlasPlus(-top.fare) : 'free'), askRow(`Sell in ${atlasRegionName(s, top.to)}`, atlasPlus(top.price)), askRow('Actions', `${actions}; working would bring ${atlasPlus(wages)}`)]), askText(`${top.left > wages ? 'That is more than work brings. ' : `${r.good === null && top.left > 0 ? 'That is the best there is today. ' : ''}`}${why}`)], next
  };
}
