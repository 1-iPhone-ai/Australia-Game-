// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { V101_PAYOUT_FLOOR } from '../rules/pay-and-challenge-balance';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { atlasPercent } from '../../atlas/layout';
import { atlasRegionKnown } from '../../atlas/panels';
import { kernelCopy } from '../../kernel/state';
import { kernelBackingPrice, kernelFare, kernelHolder, type KernelMove, kernelPrize, kernelPurchase, kernelSale, kernelStakeLimit, kernelStakeToTake } from '../../kernel/play';
import { kernelMeanFind } from '../../kernel/expect';
import { MIND_STEADY, mindStake } from '../../mind/forage';
import { mindRivalGives } from '../../mind/rival';
import { atlasCash, atlasList, atlasMany, atlasOffer, type AtlasOffer, atlasPlus, atlasSales, atlasStakes } from '../play/atlas-quotes';
import {
  atlasAbout, atlasActions, atlasBagWorth, atlasChance, atlasGoalWords, atlasGoods, atlasOpen, atlasPoints, atlasReason, atlasRecipes, atlasRegionName,
  atlasSum, atlasTake, atlasTenths, atlasTitle, atlasWorth,
} from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import { atlasWantsLand } from '../play/atlas-aim';
import { type AskRequest } from './ask-request';
import {
  askAttempted, askButton, askChange, askCounts, askDo, askExtraPay, askFacts, askFails, askFare, askHead, askInstead, askLandCounts, askLate, askMapped,
  askNextSeason, askOffer, askOffers, type AskOutcome, askPlayed, askPriceIn, askRow, type AskSaid, askSaleIn, askShort, askSite, askStanding,
  type AskTable, askText, askTrend, askTries, askTrip, askUpper, askVerdict, askWhere,
} from './ask-parts';
import { askSaleButton, askSayMove } from './ask-moves';
import { askSayFacts, askTalentsOf } from './ask-rules';
import { askClosedBy, askContestRegion, askEasy, askHeld, askLandRows, askOnce, askSecond } from './ask-contest';
import { askSayStory } from './ask-story';
import { askSayChanged, askSayFares, askSaySold, askSayWait, askSayWay } from './ask-days';
// </imports>
// ============================================================================
// ASK: REGIONS, SITES, GOODS
// ============================================================================

// ---- Regions ---------------------------------------------------------------------------------------------------------

/** What takes a region, what a trip there brings, and what holding one is good for in this match. */
export function askSayRegion(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe, best } = c, t = s.rules.tables, here = s.sides[0].region, region = askWhere(c, r), name = atlasRegionName(s, region), counts = s.rules.goal === 'regions', held = t.regions.map((_, i) => i).filter(i => kernelHolder(s, i) === 0);
  const holderOf = (i: number): string => { const h = kernelHolder(s, i); return h === 0 ? 'you hold it' : h === 1 ? `${foe} holds it` : 'nobody holds it'; };
  const idle = `region you hold pays nothing by itself, and ${s.rules.cashOut ? 'only half of the stake comes back' : 'the stake does not come back'}.`, pointless = askLandCounts(c, r.region ?? -1);
  const way = r.about === 'fare' || r.about === 'cheap' || r.about === 'go' ? askSayWay(c, r) : askContestRegion(c, r);
  if (way) return way;
  if (r.about === 'cheap') return askSayCheap(c);
  if (r.about === 'fare') return askSayFares(c, r);
  if (r.about === 'go' && r.region === null) return askSayMove(c, { ...r, kind: 'move', about: 'travel' });
  if (r.about === 'about') return askSayPlace(c, region, askHeld(c, region));
  if (r.about === 'mine' || (r.about === 'who' && r.region === null)) {
    const rows = t.regions.map((_, i) => i).filter(i => kernelHolder(s, i) !== null).map(i => askRow(atlasRegionName(s, i), `${holderOf(i)}: you ${atlasCash(s.stakes[i])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + i])}`}`));
    const theirs = alone ? 0 : t.regions.filter((_, i) => kernelHolder(s, i) === 1).length;
    return { title: `${held.length === 0 ? 'You hold no region' : `You hold ${atlasList(held.map(i => atlasRegionName(s, i)))}`}${alone ? '' : `, ${foe} ${theirs === 0 ? 'none' : theirs}`}.`, blocks: [...(rows.length > 0 ? [askFacts(rows)] : []), askText(`The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least.${pointless}`)], next: ['Which region should I take next?', ...(held.length > 0 ? ['Is my region safe?'] : ['What is a region good for?']), 'What should I do now?'] };
  }
  if (r.about === 'worth') return {
    title: / (both|same|share|shared|together|two of us) /.test(` ${r.words} `) ? 'Only one side can hold a region.' : counts ? 'Regions decide this match: whoever holds more of them wins.' : s.rules.contest ? 'A region pays its holder every night.' : scene.aim ? `Nothing: ${askCounts(c)}.` : `Nothing in this match: it counts ${atlasGoalWords(s)}.`,
    blocks: [askText(`The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least. With equal stakes nobody does.${s.rules.contest ? '' : ' Winning its sites changes nothing about that.'}${alone ? '' : ` ${foe} can take it back by staking more there.`}`), askText(counts ? 'Take the cheapest ones first, and win sites on the way to pay for them.' : s.rules.contest ? 'It also gives you better odds at its sites.' : `So the money is better used on sites: a stake on a region pays nothing by itself, and ${s.rules.cashOut ? 'only half of it comes back' : 'it does not come back'}.`)],
    next: counts ? ['Which region should I take next?', 'Is my region safe?', 'What should I do now?'] : ['What should I spend my money on?', 'Which site is best?', 'What should I do now?']
  };
  if (r.about === 'stop') return askSayStop(c, r.region ?? (kernelHolder(s, here) === 0 ? here : s.sides[1].region));
  if (r.about === 'which' || (r.about === 'take' && r.region === null)) {
    const rows = t.regions.map((_, i) => i).filter(i => i !== here || kernelHolder(s, i) !== 0).filter(i => kernelHolder(s, i) !== 0).map(i => ({ i, cost: atlasTake(s, i) + (i === here ? 0 : kernelFare(s, 0, i)) })).sort((a, b) => a.cost - b.cost).slice(0, 3);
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
    const need = atlasTake(s, region), trial = askPlayed(c, '', [...trip, { t: 'stake', region, amount: need }], true), offer = askButton(c, trip[0] ?? { t: 'stake', region, amount: need });
    return {
      title: `${trip.length > 0 ? `Travel to ${name} and stake` : 'Stake'} ${atlasCash(need)}${trip.length > 0 ? '' : ' here'}.`,
      blocks: [askFacts([trip.length > 0 ? askRow('The trip', `${atlasCash(kernelFare(s, 0, region))}, ${atlasActions(s, trip[0])}`) : null, askRow('The stake', `${atlasCash(need)}, 1 action; ${holderOf(region)}`), askRow('Your cash', atlasCash(Math.floor(s.sides[0].cash)))]), askText(`${s.rules.contest || !/ (win|won|winning|sites|challenges) /.test(` ${r.words} `) ? '' : 'Winning its sites does not change who holds it: only the stakes count. '}${trial.said ? (atlasWantsLand(scene.aim, region) ? '' : askChange(c, trial)) : `Not today: ${trial.why}`}${pointless}`.trim()), askDo([offer])],
      offers: [offer], next: ['Which region should I take next?', `Should I go to ${name}?`, 'What should I do now?']
    };
  }
  if (r.about === 'who') return { title: `${name}: ${holderOf(region)}.`, blocks: [askText(`Staked there: you ${atlasCash(s.stakes[region])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + region])}`}.${pointless}`)], next: [`How do I take ${name}?`, 'Which regions do I own?', 'What should I do now?'] };
  const found = kernelMeanFind(s, 0, region), fare = trip.length > 0 ? kernelFare(s, 0, region) : 0, after = Math.floor(s.sides[0].cash - fare), facts = askFacts([
    trip.length > 0 ? askRow('The trip', `${atlasCash(fare)}, ${atlasActions(s, trip[0])}${after >= 0 ? `; you keep ${atlasCash(after)}` : `; you have ${atlasCash(Math.floor(s.sides[0].cash))}`}`) : null, askRow('Open sites', sites.length === 0 ? 'none' : `${sites.length}, the best worth ${points ? `${atlasTenths(best3)} points` : atlasPlus(best3)} on average`),
    trip.length > 0 && found >= 1 ? askRow('What you find', `sells for about ${atlasCash(Math.round(found / 10) * 10)}`) : null, askRow('Held by', askHeld(c, region)), ...askLandRows(c, region), !alone && s.sides[1].region === region ? askRow(foe, 'is there now') : null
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
  const { s, scene, best } = c, here = s.sides[0].region, trips = askMapped(s).filter(i => i !== here).map(i => ({ i, fare: kernelFare(s, 0, i), open: atlasOpen(s, i).length })).sort((a, b) => a.fare - b.fare || b.open - a.open), low = trips[0], same = trips.filter(x => x.fare === low.fare);
  const rows = trips.slice(0, 3).map(({ i, fare, open }) => askRow(atlasRegionName(s, i), `${fare > 0 ? atlasCash(fare) : 'free'}, ${atlasMany(open, 'open site')}`, askShort(c, { t: 'travel', to: i }, 'Travel'))), own = best?.t === 'travel' ? best.to : null;
  return {
    title: `${low.fare > 0 ? atlasCash(low.fare) : 'Free now'}: ${same.length > 3 ? `${same.slice(0, 3).map(x => atlasRegionName(s, x.i)).join(', ')} and ${same.length - 3} more` : atlasList(same.map(x => atlasRegionName(s, x.i)))}.`,
    blocks: [askFacts(rows), askText(own !== null ? `I would go to ${atlasRegionName(s, own)}${kernelFare(s, 0, own) > 0 ? ` for ${atlasCash(kernelFare(s, 0, own))}` : ''}. ${atlasReason(scene, best)}` : 'The cheapest trip is not always the best one: what is open there matters more than the fare. A region next door is cheapest, and fares change with weather and season.')],
    offers: askOffers(rows), next: ['Where should I go?', 'What does a trip cost in general?', 'What should I do now?']
  };
}

/** One region: its four sites, what it sells and pays, who holds it. */
function askSayPlace(c: AskTable, region: number, holder: string): AskSaid {
  const { s, alone, foe, bet } = c, t = s.rules.tables, here = s.sides[0].region, name = atlasRegionName(s, region), open = atlasOpen(s, region), offers = open.map(site => atlasOffer(s, site, bet)).sort((a, b) => atlasWorth(s, b) - atlasWorth(s, a)), points = s.rules.goal === 'challenges';
  const rows = [
    ...offers.map(offer => askRow(t.sites[offer.site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points ? ` and ${atlasMany(atlasPoints(s, offer.site), 'point')}` : ''}`, region === here ? askShort(c, offer.move, 'Try it') : undefined)),
    ...t.sitesIn[region].filter(site => s.sides[0].closed[site]).map(site => askRow(t.sites[site].name, `closed: ${askClosedBy(c, site)}`)),
    askRow('Found there', atlasList(t.found[region].slice(0, 5).map(g => t.goods[g]))), askRow('Held by', holder), ...askLandRows(c, region), ...(region === here ? [] : [askRow('The trip', atlasCash(kernelFare(s, 0, region)))]), ...(!alone && s.sides[1].region === region ? [askRow(foe, 'is there now')] : [])
  ], trip = region === here ? [] : [askButton(c, { t: 'travel', to: region })];
  return { title: `${name}: ${open.length === 0 ? 'no site is open for you' : `${atlasMany(open.length, 'site')} open for you`}${region === here ? ', and you are there' : ''}.`, blocks: [askFacts(rows), ...(trip.length > 0 ? [askDo(trip)] : [])], offers: [...trip, ...askOffers(rows)], next: region === here ? ['Which site is best here?', 'What should I do now?', 'Where should I go?'] : [`Should I go to ${name}?`, `What sells well in ${name}?`, 'What should I do now?'] };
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
    case 'stake': return askSayStake(c, r); case 'good': return askSayGoodOdds(c, r); case 'pays': return askSayPays(c, r); case 'closed': return askSayClosed(c, r); case 'again': return askSayAgain(c, r); case 'sure': return askSaySureWin(c);
    case 'changed': return askSayChanged(c, r); case 'wait': return askSayWait(c, r); case 'max': return askSayMost(c); case 'points': return askSayPoints(c, r); case 'open': return askSayOpen(c, r); case 'both': return askSayBoth(c, r); case 'story': return askSayStory(c, r);
  }
  if (r.about === 'best' || r.about === 'easy' || r.about === 'prize') {
    const near = r.scope === 'near', only = r.region ?? (r.scope === 'here' ? here : null), by = (o: AtlasOffer): number => (r.about === 'easy' ? o.chance : r.about === 'prize' ? o.prize : worth(o));
    const all = t.sites.flatMap((site, k) => (s.sides[0].closed[k] || !atlasRegionKnown(t.regions[site.region]) || (only !== null && site.region !== only) || (near && site.region !== here && !t.near[here][site.region]) ? [] : [atlasOffer(s, k, bet)])).sort((a, b) => by(b) - by(a));
    if (all.length === 0) return only !== null ? { title: `No site is open for you in ${atlasRegionName(s, only)}.`, blocks: askSayFacts(c, { ...r, about: 'season' }).blocks.slice(0, 1), next: ['Where should I go?', 'Which site is best?', 'What should I do now?'] } : askSayFacts(c, { ...r, about: 'season' });
    const top = all.slice(0, 4), own = all.find(o => t.sites[o.site].region === here), shown = own && !top.includes(own) ? [...top.slice(0, 3), own] : top, first = all[0], place = t.sites[first.site], where = only === here ? '' : ` in ${atlasRegionName(s, place.region)}`;
    const rows = shown.map(offer => { const at = t.sites[offer.site].region; return askRow(t.sites[offer.site].name, `${only !== null ? '' : `${at === here ? 'here' : atlasRegionName(s, at)}: `}${tell(offer)}`, at === here ? askShort(c, offer.move, 'Try it') : askShort(c, { t: 'travel', to: at }, 'Travel')); });
    return {
      title: r.about === 'easy' ? `${place.name}${where}: ${atlasPercent(first.chance)} to win.` : r.about === 'prize' ? `${place.name}${where} pays most: ${atlasCash(first.prize)}.` : `${place.name}${where}, worth ${points ? `${atlasTenths(worth(first))} points` : atlasPlus(first.worth)} on average.`,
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
    return { title: `You lose ${atlasCash(offer.move.stake)}, and nothing else.`, blocks: [askText(`${place.name} stays open, so you can try again.${again}`), askText(chance !== null && scene.ahead.chance !== null ? `Your win chance would ${askInstead(chance, scene.ahead.chance)}. A loss comes up ${atlasPercent(1 - offer.chance)} of the time.` : lost ? `You would be likely to finish with ${atlasAbout(s, lost.end[0])} instead of ${atlasAbout(s, scene.ahead.end[0])}.` : `A loss comes up ${atlasPercent(1 - offer.chance)} of the time.`)], next: ['How much should I stake?', 'Could I still win after two losses?', 'What is the safest option?'] };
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
  const place = t.sites[site], offer = askOffer(c, site, r.amount), { stake } = offer.move, limit = kernelStakeLimit(s, 0, site), cash = Math.floor(s.sides[0].cash), asked = r.amount === 'all' ? cash : r.amount === 'half' ? Math.floor(cash / 2) : r.amount, there = place.region === s.sides[0].region, button = askButton(c, there ? offer.move : { t: 'travel', to: place.region });
  const trial = there && offer.chance < 1 && scene.wait === '' ? askAttempted(c, site, stake) : null, after = trial?.won && trial.lost && trial.won.chance !== null && scene.ahead.chance !== null ? askRow('Your win chance', `${atlasChance(trial.won.chance)} if it works, ${atlasChance(trial.lost.chance!)} if not; ${atlasChance(scene.ahead.chance)} now`) : null;
  const less = asked !== null && asked > stake ? (stake >= limit ? ` One attempt takes ${atlasCash(limit)} at most.` : ` You have ${atlasCash(cash)}, so more is not possible.`) : '', others = [...new Set([...atlasStakes(s, scene.stake).options.filter(x => x !== stake && x <= cash)])].slice(0, 2).map(x => { const o = atlasOffer(s, site, x); return askRow(`${atlasCash(o.move.stake)} staked`, `wins ${atlasCash(o.prize)}`); });
  return {
    title: `${place.name}: a stake of ${atlasCash(stake)} wins ${atlasCash(offer.prize)}.`,
    blocks: [askFacts([askRow('If it works', `${atlasPlus(offer.prize)}, and you keep the stake`), offer.chance >= 1 ? askRow('If it fails', 'it cannot fail today') : askRow('If it fails', atlasPlus(-stake)), askRow('Your odds', atlasPercent(offer.chance)), after, ...others]), askText(`A win pays the prize on top: the stake stays yours. A larger stake does not change the odds.${less}${there ? '' : ` It is in ${atlasRegionName(s, place.region)}, so the trip comes first.`}`), askDo([button])],
    offers: [button], next
  };
}

/** How much to stake: for the cash there is, or one amount against another. */
function askSayStake(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, t = s.rules.tables, side = s.sides[0], stakes = atlasStakes(s, scene.stake), site = askSite(c, r), next = ['Which plan is best?', 'What happens if I lose?', 'What should I do now?'], has = / (have|got|with|own|left) /.test(` ${r.words} `);
  const limit = Math.max(...t.sites.map((_, k) => kernelStakeLimit(s, 0, k))), two = r.amounts.filter(x => x >= MINIMUM_WAGER).slice(0, 2);
  if (site !== null && !side.closed[site] && atlasOffer(s, site, c.bet).chance < 1 && (two.length === 2 || (two.length === 1 && !has && two[0] !== stakes.bet))) { // one amount against another, or against the usual one
    const pair = (two.length === 2 ? two : [two[0], stakes.bet]).map(x => ({ asked: x, offer: atlasOffer(s, site, Math.min(x, Math.floor(side.cash))), trial: askAttempted(c, site, x) })), [a, b] = pair, name = t.sites[site].name;
    if (a.trial.said && b.trial.said && a.offer.move.stake !== b.offer.move.stake) {
      const rank = (x: AskOutcome): number => (c.own ? x.end[0] / Math.max(1, scene.ahead.end[0]) : x.chance!), gap = rank(a.trial.said) - rank(b.trial.said), top = gap >= 0 ? a : b, close = Math.abs(gap) < 0.01;
      const rows = pair.map(({ asked, offer, trial }) => askRow(atlasCash(offer.move.stake), `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}; worth ${atlasPlus(offer.worth)}; ${c.own ? `likely finish ${atlasAbout(s, trial.said!.end[0])}` : `win chance ${atlasChance(trial.won!.chance!)} or ${atlasChance(trial.lost!.chance!)}`}${asked > offer.move.stake ? ` (${atlasCash(asked)} is not possible)` : ''}`));
      return { title: close ? `It hardly matters for the match: ${atlasCash(a.offer.move.stake)} or ${atlasCash(b.offer.move.stake)} on ${name}.` : `${atlasCash(top.offer.move.stake)} on ${name}.`, blocks: [askFacts(rows), askText(`More money wins more and loses more. I would not put more than about half of your cash on one attempt. The limit for one site is ${atlasCash(limit)}.`)], next };
    }
  }
  const cash = has && two.length === 1 ? two[0] : Math.floor(side.cash), rich = kernelCopy(s); rich.sides[0].cash = cash;
  const at = site ?? t.sitesIn[side.region][0], sums = [0.5, 0.65, 0.8].map(p => ({ p, sum: Math.max(MINIMUM_WAGER, mindStake(rich, 0, at, p, MIND_STEADY)) })), rows = sums.map(({ p, sum }) => askRow(`At ${Math.round(p * 100)}%`, atlasCash(sum))), full = cash >= MINIMUM_WAGER && sums.every(({ sum }) => sum === limit), offer = site === null || side.closed[site] ? null : atlasOffer(s, site, c.bet);
  return {
    title: cash < MINIMUM_WAGER ? `The smallest stake is ${atlasCash(MINIMUM_WAGER)}.` : offer && cash === Math.floor(side.cash) ? `${atlasCash(offer.move.stake)} on ${t.sites[offer.site].name}.` : `With ${atlasCash(cash)}: ${atlasCash(Math.max(MINIMUM_WAGER, mindStake(rich, 0, at, 0.65, MIND_STEADY)))} at fair odds.`,
    blocks: full ? [askText(`With ${atlasCash(cash)} in cash I would stake the most a site takes, ${atlasCash(limit)}, at any odds worth trying: a loss of that size does not hurt you.`), ...(c.old ? [] : [askText('You can choose the most you will stake in the tab of the region.')])] : [askFacts(rows), askText(`These are stakes for ${atlasCash(cash)} in cash: more when the odds are good, never more than about half of it.${s.rules.totalDays - s.day > 7 ? ' The match is long enough for the average to work for you.' : ''} One site takes ${atlasCash(limit)} at most.`), ...(c.old ? [] : [askText('You can choose the most you will stake in the tab of the region.')])], next
  };
}

/** Why a site cannot be tried again, and when it can. */
function askSayClosed(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, t = s.rules.tables, day = askNextSeason(s), next = ['Which site is best?', 'Where should I go?', 'What should I do now?'], opens = day === null ? 'It does not open again in this match.' : `It opens again on day ${day}, when the season turns.`, shut = s.sides[0].closed;
  if (r.site !== null && !shut[r.site]) return { ...askSaySite(c, { ...r, about: 'odds' }), title: `${t.sites[r.site].name} is open for you: ${atlasPercent(atlasOffer(s, r.site, c.bet).chance)}.` };
  const by = s.rules.contest?.shared ? undefined : 0;
  if (r.site !== null) { const won = scene.past.winner(r.site, by); return { title: won?.seat === 1 ? `${c.foe} has won ${t.sites[r.site].name}, on day ${won.day}.` : `You have won ${t.sites[r.site].name} already${won ? `, on day ${won.day}` : ''}.`, blocks: [askText(`${askOnce(c)} ${opens}`)], next }; }
  const list = t.sites.flatMap((site, k) => { const won = scene.past.winner(k, by); return shut[k] ? [{ on: won?.day ?? 0, name: site.name, region: site.region, foe: won?.seat === 1 }] : []; }).sort((a, b) => b.on - a.on).map(x => askRow(x.name, `${atlasRegionName(s, x.region)}${x.on > 0 ? `, won ${x.foe ? `by ${c.foe} ` : ''}on day ${x.on}` : ''}`)), sites = s.rules.contest?.shared ? 'Closed sites' : 'Sites you have won';
  return { title: list.length === 0 ? 'Every site is open for you now.' : day === null ? `${sites} stay closed until the end.` : `${sites} open again on day ${day}.`, blocks: [askText(`${askOnce(c)} ${list.length > 0 ? `${atlasMany(list.length, 'site')} ${list.length === 1 ? 'is' : 'are'} closed for you now${list.length > 5 ? ', the last ones you won first' : ''}:` : 'A site you lose stays open.'}`), ...(list.length > 0 ? [askFacts(list.slice(0, 5))] : [])], next };
}

/** Another try after a loss. */
function askSayAgain(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, side = s.sides[0], lost = [...askTries(scene.past, 0)].reverse().find(x => !x.won), site = r.site ?? (lost && !side.closed[lost.site] ? lost.site : null), { second } = side.who.talents, next = ['What should I do now?', 'How much should I stake?', 'Was I unlucky?'];
  if (site !== null && side.closed[site]) return askSayClosed(c, { ...r, site });
  const offer = site !== null ? atlasOffer(s, site, bet) : null, there = offer !== null && t.sites[offer.site].region === side.region, button = offer && there ? [askButton(c, offer.move)] : [], again = side.retry !== null && side.abilityLeft >= 1;
  const own = second >= 0 ? ` ${side.who.ability} lets you try once more at once, ${askSecond(second)} and without an action${again ? '' : side.abilityLeft >= 1 ? '; it is ready for your next loss' : '; it is used up for today'}.` : '';
  return {
    title: offer ? `${t.sites[offer.site].name} is still open for you, at ${atlasPercent(offer.chance)}.` : 'A site you lose stays open.',
    blocks: [askText(`You can try as often as you like, also on the same day. Every try takes an action and a new stake, and the odds do not change because you lost.${s.rules.contest?.shared ? ` It closes for you when ${c.foe} wins it first.` : ''}${own}`), ...(button.length > 0 ? [askDo(button)] : [])], offers: button, next
  };
}

/** Where to use the character's own ability today. */
function askSaySureWin(c: AskTable): AskSaid {
  const { s, bet, best } = c, t = s.rules.tables, side = s.sides[0], { ability, talents } = side.who, here = side.region, left = side.abilityLeft >= 1, next = ['How does my ability work?', 'What should I do now?', 'Which site is best?'], gone = `${ability} is used up${s.day >= s.rules.totalDays - 1 ? ', and this is the last day' : ' today. It is back tomorrow'}.`;
  if (talents.sure > 0) {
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
      askText(`The stake does not change your odds, only what you win or lose.${old ? '' : ` The ${atlasStakes(s, null).options.length === 2 ? 'two' : 'three'} buttons above the sites are quick choices. For any other stake tell me, for example: "try the best site here with $120".`}`), askText(atlasByInfluence(s) ? `A region takes no stakes in this match: backing it has a fixed price, ${atlasCash(kernelBackingPrice(s, 0))} now.` : `A stake on a region is something else: it holds the region, from ${atlasCash(REGION_MIN_CONTROL_STAKE)} on, and has no upper limit.`)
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
  const { s, bet } = c, t = s.rules.tables, here = s.sides[0].region, text = ` ${r.words} `, shares = [...text.matchAll(/(\d+(?:\.\d+)?) ?(?:%|percent)/g)].map(x => Number(x[1]) / 100).filter(p => p > 0 && p < 1), sites = [...new Set(r.sites)].filter(site => !s.sides[0].closed[site]);
  const times = Math.max(2, Math.min(6, r.count !== null && r.count >= 2 && r.count <= 6 && Number.isInteger(r.count) ? r.count : / (three|triple|thrice) /.test(text) ? 3 : / four /.test(text) ? 4 : 2));
  const best = [...atlasOpen(s, here)].sort((a, b) => atlasOffer(s, b, bet).worth - atlasOffer(s, a, bet).worth).slice(0, times), named = sites.length >= 2 ? sites.slice(0, 5) : shares.length > 0 ? [] : best.length >= 2 ? best : [];
  const chances = named.length > 0 ? named.map(site => atlasOffer(s, site, bet).chance) : shares.length >= 2 ? shares.slice(0, 5) : Array.from({ length: times }, () => shares[0] ?? 0.6), n = chances.length, all = chances.reduce((a, p) => a * p, 1), none = chances.reduce((a, p) => a * (1 - p), 1), one = chances.reduce((sum, p, i) => sum + p * chances.reduce((a, q, k) => (k === i ? a : a * (1 - q)), 1), 0);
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

export function askSayGoods(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, t = s.rules.tables, side = s.sides[0], here = side.region, bag = side.goods.flatMap((units, good) => (units >= 1 ? [[good, Math.floor(units)] as const] : [])), good = r.good, name = good === null ? 'your goods' : t.goods[good];
  const next = ['Where do my goods sell best?', 'Will prices go up?', 'What should I do now?'];
  if (r.about === 'craft' || r.about === 'buy' || r.about === 'with') return askSayMake(c, r);
  if (r.about === 'low' || r.about === 'why') return askSayPrice(c, r);
  if (r.about === 'there') return askSayThere(c, r);
  if (r.about === 'find') return askSayFind(c, r);
  if (r.about === 'trade') return askSayTrade(c, r);
  if (r.about === 'sold') return askSaySold(c, r);
  const two = r.goods.filter((g, i) => r.goods.indexOf(g) === i && side.goods[g] >= 1);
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
    return {
      title: tonight && !last ? 'Nobody can know: a new trend is drawn tonight.' : share !== 0 ? `Prices are ${share > 0 ? 'rising' : 'falling'} until ${last ? 'the end of the match' : `day ${until - 1}`}.` : `Nobody can tell: prices are ${word}.`,
      blocks: [...(shown.length === 0 ? [] : [askFacts(shown.map(g => { const usual = t.basePrice[g], tomorrow = s.prices[g] + 0.12 * (usual - s.prices[g]) + (until === s.day + 1 ? 0 : share * usual); return askRow(t.goods[g], `${atlasCash(s.prices[g])} today, usually ${atlasCash(usual)}${s.day + 1 < s.rules.totalDays ? `, about ${atlasCash(tomorrow)} tomorrow` : ''}`); }))]),
        askText(`${last ? '' : tonight ? `Prices are ${word} now. ` : `A new trend is drawn on day ${until}, and nobody can know it. `}Prices always drift back towards their usual level. Money in your hand can be staked today, which is nearly always worth more than waiting for a better price.`)],
      next: ['Should I sell now?', ...next.slice(0, 1), next[2]]
    };
  }
  const carried = good === null ? bag : bag.filter(([g]) => g === good), regions = askMapped(s);
  if ((r.about === 'worth' && good !== null) || carried.length === 0) {
    if (good === null) return { title: 'You have nothing to sell.', blocks: [askText('Every trip finds something, and some regions pay more for it than others.')], next: ['Where should I go?', 'What should I buy?', next[2]] };
    const ranked = regions.map(i => ({ i, price: askPriceIn(s, i, good) })).sort((a, b) => b.price - a.price), top = ranked[0], own = askPriceIn(s, here, good), units = carried[0]?.[1] ?? 0;
    return { title: r.about === 'where' && top.price > own ? `${atlasRegionName(s, top.i)} pays most for ${name}: ${atlasCash(top.price)}.` : r.about === 'sell' ? `You carry no ${name}. It sells for ${atlasCash(own)} here.` : `${name} sells for ${atlasCash(own)} here${units > 1 ? `, all ${units} for ${atlasCash(askSaleIn(s, here, good))}` : ''}.`, blocks: [askFacts([askRow('Usually', atlasCash(t.basePrice[good])), top.price > own ? askRow('Best price', `${atlasCash(top.price)} in ${atlasRegionName(s, top.i)}`) : askRow('Best price', 'no region pays more'), askRow('You carry', units > 0 ? atlasMany(units, 'unit') : 'none')])], next };
  }
  const total = askSaleIn(s, here, good), ranked = regions.map(i => ({ i, sum: askSaleIn(s, i, good) })).sort((a, b) => b.sum - a.sum), top = ranked[0], rows = ranked.filter(x => x.i !== here).slice(0, 3).map(x => askRow(atlasRegionName(s, x.i), `${atlasCash(x.sum)}, and ${askFare(kernelFare(s, 0, x.i))}`));
  const goes = best?.t === 'travel' ? best.to : null, wait = goes !== null && askSaleIn(s, goes, good) > total + 1, sales = atlasSales(s).filter(move => good === null || (move.t === 'sell' && move.good === good)), button = sales.length === 1 ? askSaleButton(c, sales[0]) : askButton(c, { t: 'sell', good: 0, units: 1 });
  if (r.about === 'worth') return { title: `Everything you carry sells for ${atlasCash(total)} here.`, blocks: [askFacts(bag.slice(0, 6).map(([g, units]) => askRow(atlasGoods(s, [[g, units]]), atlasCash(askSaleIn(s, here, g))))), askText('Selling uses no action.'), askDo([button])], offers: [button], next: ['Should I sell now?', next[0], next[2]] };
  if (r.about === 'where') return { title: top.sum > total ? `${atlasRegionName(s, top.i)} pays most for ${name}: ${atlasCash(top.sum)}.` : `Here: ${atlasCash(total)}, and nobody pays more.`, blocks: [askFacts([askRow('Here', atlasCash(total), { ...button, title: 'Sell' }), ...rows]), askText('Some regions pay 10% to 20% more for certain goods. A trip for the price alone seldom pays.')], offers: [button], next: ['Should I sell now?', 'Will prices go up?', next[2]] };
  return {
    title: wait ? `Take ${good === null ? 'them' : 'it'} along: ${atlasRegionName(s, goes!)} pays ${atlasCash(askSaleIn(s, goes!, good))}.` : `Sell ${good === null ? 'everything' : 'it'}: ${atlasCash(total)} here.`,
    blocks: [askText(wait ? `That is where I would go next anyway. Here ${good === null ? 'they bring' : 'it brings'} ${atlasCash(total)}.` : `Selling uses no action, and the money can be staked today. Goods do not go off, but they earn nothing in your bag either.${top.sum > total + 1 ? ` ${atlasRegionName(s, top.i)} would pay ${atlasCash(top.sum)}, but the trip ${kernelFare(s, 0, top.i) > 0 ? `costs ${atlasCash(kernelFare(s, 0, top.i))}` : 'takes an action'}.` : ''}`), askDo([button])], offers: [button], next
  };
}

/** Whether to buy or make something, and what can be made out of one good. */
function askSayMake(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, here = s.sides[0].region, all = atlasRecipes(s, scene.wait), next = ['How does crafting work?', 'What should I do now?', 'What is the safest option?'];
  if (r.about === 'with' && r.good !== null) {
    const good = r.good, name = t.goods[good], uses = new Set(t.recipes.flatMap(recipe => (recipe.inputs.some(([input]) => input === good) ? [t.goods[recipe.output]] : []))), rows = all.filter(x => uses.has(x.row.label)).slice(0, 3).map(x => x.row);
    return rows.length === 0 ? { title: `Nothing is made out of ${name}.`, blocks: [askText('It can only be sold. Selling uses no action.')], next: [`Where can I sell ${name}?`, 'What is worth making?', 'What should I do now?'] } : { title: `${atlasList([...uses].slice(0, 4))}${uses.size > 4 ? ` and ${uses.size - 4} more` : ''}.`, blocks: [askFacts(rows), ...(s.sides[0].goods[good] >= 1 ? [askText(`Sold as it is, your ${name} brings ${atlasCash(askSaleIn(s, here, good))} here, and selling uses no action.`)] : [])], offers: askOffers(rows), next: ['How does crafting work?', `Where can I sell ${name}?`, 'What should I do now?'] };
  }
  const bag = s.sides[0].goods.flatMap((units, g) => (units >= 1 ? [g] : [])), mine = r.about === 'with', fits = mine && bag.length > 0 ? new Set(t.recipes.flatMap(recipe => (recipe.inputs.some(([input]) => bag.includes(input)) ? [t.goods[recipe.output]] : []))) : null;
  if (fits?.size === 0) return { title: `Nothing: ${atlasList(bag.slice(0, 4).map(g => t.goods[g]))} can only be sold.`, blocks: [askText(`Sold here ${bag.length > 1 ? 'they bring' : 'it brings'} ${atlasCash(askSaleIn(s, here, null))}, and selling uses no action.`)], next: ['Should I sell now?', 'What is worth making?', 'What should I do now?'] };
  const list = all.filter(x => !fits || fits.has(x.row.label)), paying = list.filter(x => x.ready || x.rate > V101_WORK_WAGE).slice(0, 3), rows = (paying.length > 0 ? paying : list.slice(0, 2)).map(x => x.row), site = Math.max(0, ...atlasOpen(s, here).map(k => atlasOffer(s, k, bet).worth)), buying = r.about === 'buy';
  return {
    title: buying ? `Buying pays only to make something${paying.length > 0 ? `. Best now: ${paying[0].row.label}` : ', and nothing pays today'}.` : mine && bag.length === 0 ? 'Nothing yet: your bag is empty.' : paying.length > 0 ? `${paying[0].row.label} pays best.` : `${mine ? 'Nothing that pays' : 'No recipe pays'} more than plain work today.`,
    blocks: [askText(`${mine && bag.length === 0 ? 'You would have to buy every part first. ' : ''}${buying ? 'Goods cost more than they sell for, and you find some on every trip. Parts for something you make are the exception.' : 'A recipe takes one action for every good you buy and one to make it.'}${paying.length > 0 ? ` ${paying[0].row.label} brings about ${atlasPlus(paying[0].rate)} for each action.${paying[0].rate < site ? ` The best site here brings ${atlasPlus(site)}.` : ''}` : ''}`), askFacts(rows)], offers: askOffers(rows), next
  };
}

/** High or low, and why: today's price against the usual one, and what moves it. */
function askSayPrice(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, side = s.sides[0], here = side.region, next = ['Will prices go up?', 'Should I sell now?', 'Where do my goods sell best?'], off = (now: number, usual: number): string => { const n = Math.round((now / Math.max(1, usual) - 1) * 100); return n === 0 ? 'as usual' : `${Math.abs(n)}% ${n > 0 ? 'above' : 'below'} usual`; };
  if (r.good === null) {
    const bag = side.goods.flatMap((units, g) => (units >= 1 && g < t.priced ? [g] : [])), order = Array.from({ length: t.priced }, (_, g) => g).sort((a, b) => s.prices[b] / t.basePrice[b] - s.prices[a] / t.basePrice[a]), shown = bag.length > 0 ? bag.slice(0, 5) : [...order.slice(0, 2), ...order.slice(-2)], high = order.filter(g => s.prices[g] > 1.05 * t.basePrice[g]).length, low = order.filter(g => s.prices[g] < 0.95 * t.basePrice[g]).length;
    return { title: high > low ? 'Most prices are high now.' : low > high ? 'Most prices are low now.' : 'Prices are about as usual now.', blocks: [askFacts(shown.map(g => askRow(t.goods[g], `${atlasCash(s.prices[g])}, usually ${atlasCash(t.basePrice[g])}: ${off(s.prices[g], t.basePrice[g])}`))), askText('Compare a price with the usual one. It never leaves 40% to 200% of that, and it always drifts back towards it.')], next };
  }
  const g = r.good, name = t.goods[g], own = askPriceIn(s, here, g), usual = t.basePrice[g], list = g < t.priced ? s.prices[g] : usual, season = t.seasonPrice[s.season]?.[g] ?? 1, sold = Math.floor(s.sold[g] ?? 0), { word } = askTrend(s), events = s.events.filter(e => e.price[g] && e.price[g] !== 1);
  const rows = [
    askRow('On the market', `${atlasCash(list)}, usually ${atlasCash(usual)}: ${off(list, usual)}`), askRow('In this region', t.demand[here][g] > 1 ? `${Math.round((t.demand[here][g] - 1) * 100)}% more than the market price` : 'the market price'),
    season !== 1 ? askRow('The season', `${t.seasons[s.season]}: ${Math.round(Math.abs(season - 1) * 100)}% ${season > 1 ? 'more' : 'less'}`) : null, ...events.map(e => askRow('An event', `${Math.round(Math.abs(e.price[g] - 1) * 100)}% ${e.price[g] > 1 ? 'more' : 'less'} for ${atlasMany(Math.max(1, Math.ceil(e.left)), 'day')}`)),
    sold > 0 ? askRow('Sold lately', `${atlasMany(sold, 'unit')}, which lowers the price for a while`) : null
  ];
  return { title: `${name} sells for ${atlasCash(own)} here: ${off(own, usual)}.`, blocks: [askFacts(rows), askText(`Prices are ${word} at the moment. They move a little every night and drift back towards the usual level.`)], next: [`Where can I sell ${name}?`, 'Will prices go up?', 'What should I do now?'] };
}

/** What sells well in one region, or which region pays more for what. */
function askSayThere(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, side = s.sides[0], here = side.region, region = askWhere(c, r), name = atlasRegionName(s, region), bag = side.goods.flatMap((units, g) => (units >= 1 ? [g] : [])), extra = askExtraPay(s, region);
  if (r.region === null && r.scope !== 'here') return {
    title: 'It depends on the region: most pay more for some goods.',
    blocks: [askFacts(askMapped(s).map(i => askRow(atlasRegionName(s, i), askExtraPay(s, i) || 'the market price for everything'))), askText('Everything else brings the market price, the same in every region. A trip for the price alone seldom pays.')],
    next: ['Where do my goods sell best?', 'Should I sell now?', 'What should I do now?']
  };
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
  const price = over ? null : kernelPurchase(s, 0, good, 1)[0] ?? null, rows = from.map(i => askRow(atlasRegionName(s, i), i === here ? 'you are here: only a trip finds goods, so you would have to come back' : `${kernelFare(s, 0, i) > 0 ? `${atlasCash(kernelFare(s, 0, i))} fare` : 'free trip'}, one of ${t.found[i].length} goods found there`, i === here || over ? undefined : askShort(c, { t: 'travel', to: i }, 'Travel')));
  return {
    title: from.length === 0 ? `No trip finds ${name}.` : `${name}: on trips to ${atlasList(from.map(i => atlasRegionName(s, i)))}.`,
    blocks: [...(rows.length > 0 ? [askFacts(rows)] : []), askText(`${from.length > 0 ? 'What a trip finds is drawn by chance. ' : ''}${price === null ? '' : `The market sells it everywhere, here for ${atlasCash(price)}; each one takes an action.`}`)], offers: askOffers(rows), next
  };
}

/** Buying here to sell elsewhere: what is left after the fare and the actions. */
function askSayTrade(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, here = s.sides[0].region, others = askMapped(s).filter(i => i !== here), units = Math.max(1, Math.min(10, r.count !== null && Number.isInteger(r.count) && r.count >= 1 ? r.count : 1)), next = ['What is worth making?', 'Where do my goods sell best?', 'What should I do now?'];
  const why = `Buying costs 10% more than the market price and takes an action for every good, and no region pays more than 20% extra. So trading goods you bought seldom pays. What you find on trips is free.`;
  if (r.amounts.length >= 2) { // the prices are given
    const [buy, sell] = r.amounts, gain = units * (sell - buy);
    return { title: `Before the fare: ${atlasPlus(gain)}${units > 1 ? ` for ${units}` : ''}.`, blocks: [askFacts([askRow('Bought', `${units > 1 ? `${units} × ` : ''}${atlasCash(buy)}`), askRow('Sold', `${units > 1 ? `${units} × ` : ''}${atlasCash(sell)}`), askRow('Actions', `${atlasMany(units, 'purchase')} and a trip`)]), askText(`Take off the fare, ${atlasCash(Math.min(...others.map(i => kernelFare(s, 0, i))))} or more today, and ${atlasCash(V101_WORK_WAGE)} of wages for every action. ${why}`)], next };
  }
  const gain = (good: number, to: number): { readonly cost: number; readonly price: number; readonly fare: number; readonly left: number } => {
    const there = kernelCopy(s); there.sides[0].region = to; there.sides[0].goods[good] = units;
    const cost = atlasSum(kernelPurchase(s, 0, good, units)), price = atlasSum(kernelSale(there, 0, good, units)), fare = kernelFare(s, 0, to);
    return { cost, price, fare, left: price - cost - fare };
  };
  const goods = r.good !== null ? [r.good] : Array.from({ length: t.priced }, (_, g) => g), places = r.region !== null && r.region !== here ? [r.region] : others;
  if (r.good !== null && t.crafted[r.good]) return { title: `${t.goods[r.good]} cannot be bought, only made.`, blocks: [askText('What you make sells for the same in most regions, and selling uses no action.')], next };
  const all = goods.flatMap(good => places.map(to => ({ good, to, ...gain(good, to) }))).sort((a, b) => b.left - a.left), top = all[0], actions = units + 1, name = t.goods[top.good], wages = actions * V101_WORK_WAGE;
  return {
    title: `${units > 1 ? `${units} × ` : ''}${name} to ${atlasRegionName(s, top.to)}: ${atlasPlus(top.left)}.`,
    blocks: [askFacts([askRow('Buy here', atlasPlus(-top.cost)), askRow('The trip', top.fare > 0 ? atlasPlus(-top.fare) : 'free'), askRow(`Sell in ${atlasRegionName(s, top.to)}`, atlasPlus(top.price)), askRow('Actions', `${actions}; working would bring ${atlasPlus(wages)}`)]), askText(`${top.left > wages ? 'That is more than work brings. ' : `${r.good === null ? 'That is the best there is today. ' : ''}`}${why}`)], next
  };
}
