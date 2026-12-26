// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS } from '../data/regions-challenges-goods';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasRow } from '../../atlas/types';
import { atlasPercent } from '../../atlas/layout';
import { kernelChapterOn, kernelNightsLeft, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelDebt, kernelFare, kernelHolder, kernelIncome, type KernelMove, kernelMoveActions,
  kernelRefusal, kernelStakeToTake,
} from '../../kernel/play';
import { kernelFaded, kernelFadingShare, kernelLandPay } from '../../kernel/night';
import { atlasCash, atlasList, atlasMany, atlasOffer, atlasPlus, atlasSales } from '../play/atlas-quotes';
import { atlasBagWorth, atlasNamed, atlasOpen, atlasRegionName, atlasSum, atlasTake } from '../play/atlas-view';
import { atlasByInfluence, atlasUntil } from '../play/atlas-contest';
import { atlasAssets } from '../play/atlas-assets';
import { type AskRequest } from './ask-request';
import {
  ASK_NO_REQUEST, askButton, askCounts, askDo, askFacts, askHead, askMapped, askMoneyOf, askMoved, askOffers, askPlayed, askRow, type AskSaid, askShort,
  askStanding, type AskTable, askText, askTrip, askUpper, askVerdict, askWhere,
} from './ask-parts';
import { askSayLoan } from './ask-moves';
import { askExplain } from './ask-rules';
import { askHeld, askSayBusiness } from './ask-contest';
import { askOpenOffers } from './ask-versus';
// </imports>
// ============================================================================
// ASK: WHAT THE MAP PAYS, AND WHO MAY TAKE IT AWAY
// ============================================================================
// Who gets the money of a region and when, when influence fades, how a hold ends, where the other side goes next and what
// it can do there, and when a business has paid for itself. Every number comes from the rulebook or from the forecast.
// ============================================================================

/** A question about what the other side has: "how much does he get", "the Tourist's regions". */
export const askIsHis = (c: AskTable, r: AskRequest): boolean => !c.alone && (/ (he|him|his|she|her|they|them|their|theirs|rival|opponent|enemy|computer|bot) /.test(` ${r.words} `) || r.who === c.s.sides[1].who.name && r.who !== c.s.sides[0].who.name);
/** Regions one side holds. */
export const askHolds = (s: KernelState, seat: KernelSeat): number[] => s.rules.tables.regions.flatMap((_, i) => (kernelHolder(s, i) === seat ? [i] : []));
/** What one side's regions pay it every night, without its businesses. */
export const askPays = (s: KernelState, seat: KernelSeat): number => atlasSum(askHolds(s, seat).map(i => kernelIncome(s, i)));
const askTheirs = (s: KernelState, seat: KernelSeat): number => atlasSum(s.owners.map((owner, i) => (owner === seat ? s.levels[i] * kernelBusinessPay(s, i, seat) : 0)));
const askNameOf = (c: AskTable, seat: KernelSeat): string => (seat === 0 ? 'you' : c.foe);
/** How much more influence the player needs to hold a region, and how much ends the other side's hold on it. */
export const askMissing = (s: KernelState, r: number): { readonly hold: number; readonly end: number } => { const lead = s.rules.contest!.lead, grip = s.sides[0].influence[r] - s.sides[1].influence[r]; return { hold: Math.max(0, lead - grip), end: Math.max(0, 1 - lead - grip) }; };

// ---- What a region pays ----------------------------------------------------------------------------------------------

/** Who gets paid for a region every night, and whether one has to be there. */
export function askSayPay(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe, alone } = c, { contest } = s.rules, his = askIsHis(c, r), next = ['How do I take {region}?', 'Which region should I take next?', 'What should I do now?'];
  if (r.region === null && / (work\w*|wages?|shifts?|jobs?|salary|pay ?check) /.test(` ${r.words} `)) return {
    title: `Wages come at once: ${atlasCash(V101_WORK_WAGE)} for every action you work.`,
    blocks: [askText(`They are in your cash as soon as you press the button, in every region, and nothing is paid later. Wins and sales pay at once, too.${contest && contest.lead > 0 ? ' Only regions and businesses pay overnight.' : ''}`)],
    next: ['Is it worth working?', 'What brings the most money?', next[2]]
  };
  if (!contest || contest.lead <= 0) {
    const counts = s.rules.goal === 'regions', paid = askTheirs(s, 0), night = scene.past.nights.at(-1);
    if (r.region === null && paid === 0 && askTheirs(s, 1) === 0 && / (night|nights|nightly|overnight) /.test(` ${r.words} `)) { // "in the night I get 60 and he gets 140, where does that come from?"
      const did = (seat: KernelSeat): string => askMoneyOf(scene.past.moves.filter(x => x.day === s.day - 1), seat) || 'nothing earned or spent';
      return {
        title: `Nothing is paid overnight in this match${alone ? '' : `, neither to you nor to ${foe}`}.`,
        blocks: [askFacts([night ? askRow('Last night', alone ? atlasPlus(night.sides[0].cash) : `you ${atlasPlus(night.sides[0].cash)}, ${foe} ${atlasPlus(night.sides[1].cash)}`) : null, night ? askRow('You, the day before', did(0)) : null, night && !alone ? askRow(`${foe}, the day before`, did(1)) : null, kernelDebt(s.sides[0]) > 0 ? askRow('Your loans', `cost ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} each a night`) : null]), askText(`Money comes in during the day, at once: from sites, from goods and from work.${counts ? ' A region pays nothing by itself: it counts for the win.' : ''}`)],
        next: ['What brings the most money?', 'Where did my money go?', next[2]]
      };
    }
    if (r.region === null && !his && !/ (regions?|states?|territor\w+|land|map|hold\w*|held|own\w*|stakes?|staked|there|it|that|this|them|away|leave|left) /.test(` ${r.words} `)) return { // "when do I get paid?"
      title: 'At once: every win, every sale and every shift of work pays on the spot.',
      blocks: [askFacts([askRow('Overnight', paid > 0 ? `your businesses bring ${atlasCash(paid)}` : s.rules.assets ? 'only a business pays, and you have none' : 'nothing comes in'), kernelDebt(s.sides[0]) > 0 ? askRow('Your loans', `cost ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} each a night`) : null, askRow('A region you hold', counts ? 'counts for the win and pays nothing' : 'pays nothing in this match')])],
      next: ['What brings the most money?', 'Where did my money go?', 'What should I do now?']
    };
    return {
      title: counts ? 'A region pays nothing by itself: it counts for the win.' : 'Holding a region pays nothing in this match.',
      blocks: [
        askText(counts ? `Whoever holds more regions on the last evening wins. The money comes from sites, trips and goods.` : `${askUpper(askCounts(c))}. ${s.rules.cashOut ? 'Only half of a stake on a region comes back' : 'A stake on a region does not come back'}, so the money is better used at the sites.`),
        ...(s.rules.assets ? [askText(`What pays every night here is a business${paid > 0 ? `: yours bring ${atlasCash(paid)} a night` : ', one in every region'}. It pays wherever you are.`)] : [])
      ],
      next: s.rules.assets ? ['Should I buy the business in this region?', 'What brings the most money?', 'What should I do now?'] : ['What brings the most money?', 'What should I spend my money on?', 'What should I do now?']
    };
  }
  const tonight = kernelLandPay(s), rule = `It is paid every night to the side that leads by ${contest.lead} in influence there. Nobody has to be there for it.${r.region === null && !his ? ' Wins, sales and wages pay at once.' : ''}`;
  const seen = [...new Set(r.regions)];
  if (seen.length > 1) { // "what do Victoria and Tasmania pay?"
    const of = (seat: KernelSeat | null): number[] => seen.filter(i => kernelHolder(s, i) === seat), sum = (list: readonly number[]): string => atlasCash(list.reduce((total, i) => total + kernelIncome(s, i), 0)), [mine, theirs, free] = [of(0), of(1), of(null)];
    return {
      title: `Together ${sum(seen)} a night: ${[mine.length > 0 ? `${mine.length === seen.length ? 'all of it' : sum(mine)} for you` : '', theirs.length > 0 ? `${theirs.length === seen.length ? 'all of it' : sum(theirs)} for ${foe}` : '', free.length > 0 ? `${free.length === seen.length ? 'nobody gets it yet' : `${sum(free)} that nobody gets yet`}` : ''].filter(text => text !== '').join(', ')}.`,
      blocks: [askFacts(seen.slice(0, 8).map(i => askRow(atlasRegionName(s, i), `${atlasCash(kernelIncome(s, i))} a night${i === s.star && contest.star > 1 ? ', double as the star region' : ''}; ${kernelHolder(s, i) === 0 ? 'you hold it' : kernelHolder(s, i) === 1 ? `${foe} holds it` : 'nobody holds it'}`))), askText(rule)],
      next: ['Is my region safe?', 'Which region should I take next?', 'What should I do now?']
    };
  }
  if (r.region === null) { // all regions of one side
    const seat: KernelSeat = his ? 1 : 0, held = askHolds(s, seat), who = seat === 0 ? 'You hold' : `${foe} holds`, land = askPays(s, seat), extra = askTheirs(s, seat), both = his && !alone && / (?:(?:i|we|us) (?:make|get|earn|have|receive|am making|am getting)|my|mine|both|each) /.test(` ${r.words} `), whole = (x: KernelSeat): string => atlasCash(Math.round(tonight[x]));
    return {
      title: both ? `You: ${whole(0)} a night. ${foe}: ${whole(1)}.` : held.length === 0 ? `${who} no region, so no region pays ${seat === 0 ? 'you' : 'it'}${extra > 0 ? `; its businesses bring ${atlasCash(extra)} a night`.replace('its', seat === 0 ? 'your' : 'its') : ''}.` : `${seat === 0 && / (there|another|away|elsewhere|leave|left|leaving|gone|present|travel|somewhere|when i am|if i am|even if) /.test(` ${r.words} `) ? `Wherever you are: the map pays you ${atlasCash(Math.round(tonight[0]))} a night.` : `${atlasCash(Math.round(tonight[seat]))} a night: that is what the map pays ${seat === 0 ? 'you' : foe} now.`}`,
      blocks: [
        askFacts([...held.map(i => askRow(atlasRegionName(s, i), `${atlasCash(kernelIncome(s, i))} a night${i === s.star && contest.star > 1 ? ', double as the star region' : ''}`)), extra > 0 ? askRow(held.length > 0 ? 'Businesses' : seat === 0 ? 'Your businesses' : 'Its businesses', `${atlasCash(extra)} a night`) : null, alone ? null : askRow(seat === 0 ? foe : 'You', `${atlasCash(Math.round(tonight[seat === 0 ? 1 : 0]))} a night`), held.length > 0 && land > 0 ? askRow('Until influence fades or the match ends', `${atlasCash(Math.round(tonight[seat]) * kernelNightsLeft(s.rules, s.day))} for ${atlasMany(kernelNightsLeft(s.rules, s.day), 'night')}`) : null]),
        askText(rule)
      ],
      next: [seat === 0 ? 'Is my region safe?' : `Can I do anything against ${foe}?`, 'Which region should I take next?', 'What should I do now?']
    };
  }
  const region = r.region, name = atlasRegionName(s, region), holder = kernelHolder(s, region), pay = kernelIncome(s, region), { hold } = askMissing(s, region), here = s.sides[0].region === region, move: KernelMove = here ? { t: 'back', region } : { t: 'travel', to: region };
  const button = holder !== 0 && scene.wait === '' && !s.over && kernelRefusal(s, 0, move) === null ? [askButton(c, move)] : [], star = region === s.star && contest.star > 1, own = s.owners[region];
  return {
    title: holder === 0 ? `${name} pays you ${atlasCash(pay)} a night, wherever you are.` : holder === 1 ? `Not you: ${name} pays ${foe} its ${atlasCash(pay)} a night.` : `Nobody yet: ${name} would pay ${atlasCash(pay)} a night.`,
    blocks: [
      askFacts([
        askRow('Influence', `you ${s.sides[0].influence[region]}, ${foe} ${s.sides[1].influence[region]}`), holder === 0 ? askRow('You get it', `from the night after you took it, ${atlasUntil(s)} at this height`) : askRow('To get it', `you need ${hold} more influence there`),
        own >= 0 ? askRow(s.rules.tables.business[region].name, `pays ${askNameOf(c, own as KernelSeat)} ${atlasCash(s.levels[region] * kernelBusinessPay(s, region, own as KernelSeat))} a night on top`) : null, askRow('Tonight the map pays', `you ${atlasCash(Math.round(tonight[0]))}, ${foe} ${atlasCash(Math.round(tonight[1]))}`)
      ]), askText(`${rule}${star ? ' As the star region it pays double.' : ''}`), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next: holder === 0 ? ['Is my region safe?', 'Which region should I take next?', 'What should I do now?'] : next.map(question => question.replace('{region}', name))
  };
}

/** When influence fades again, and what is left of every region then. */
export function askSayFade(c: AskTable, r: AskRequest = ASK_NO_REQUEST): AskSaid {
  const { s, foe } = c, { contest } = s.rules, next = ['Is my region safe?', 'Which region should I take next?', 'What should I do now?'];
  if (!contest || contest.lead <= 0) return askExplain(c, 'regions');
  const nights = kernelNightsLeft(s.rules, s.day), day = s.day + nights < s.rules.totalDays ? s.day + nights : null, half = kernelFadingShare(contest.keep), left = (seat: KernelSeat, i: number): number => kernelFaded(s.sides[seat].influence[i], contest.keep), touched = s.rules.tables.regions.flatMap((_, i) => (kernelHolder(s, i) !== null ? [i] : [])).sort((a, b) => (kernelHolder(s, a) ?? 2) - (kernelHolder(s, b) ?? 2));
  const then = (i: number): string => { const gap = left(0, i) - left(1, i); return gap >= contest.lead ? 'you hold it' : -gap >= contest.lead ? `${foe} holds it` : 'nobody holds it'; };
  const times = day === null ? [] : [day, day + 7, day + 14].filter(x => x < s.rules.totalDays && kernelChapterOn(s.rules, x) !== kernelChapterOn(s.rules, x - 1));
  const order = / (before|after) /.test(` ${r.words} `) && / (pay|pays|paid|payout|payouts|paying|income|money|nightly|cash) /.test(` ${r.words} `); // "does it halve before or after the payout?"
  return {
    title: order ? 'After: in that night the regions are paid first, by the influence of the evening.' : day === null ? 'Influence does not fade any more: what you have now stays until the end.' : `${times.length > 1 ? `${times.length === 2 ? 'Twice' : `${times.length} times`} more, next` : 'Once more'} on day ${day}: ${half} of all influence fades, yours and ${foe}'s.`,
    blocks: [
      ...(touched.length > 0 ? [askFacts(touched.slice(0, 6).map(i => askRow(atlasRegionName(s, i), day === null ? `you ${s.sides[0].influence[i]}, ${foe} ${s.sides[1].influence[i]}: ${kernelHolder(s, i) === 0 ? 'you hold it' : `${foe} holds it`}` : `you ${s.sides[0].influence[i]} to ${s.sides[1].influence[i]} now, ${left(0, i)} to ${left(1, i)} then: ${then(i)}`)))] : [askText('Nobody holds a region at the moment.')]),
      askText(day === null ? 'It fell for the last time when the season turned. A region can still be lost, but only to sites and backing.' : `A region needs a lead of ${contest.lead} also after that. Backing it or winning a site there before day ${day} keeps it.${times.length > 1 ? ` After that it fades again on day ${atlasList(times.slice(1).map(String))}.` : ' After that it stays until the end.'} In that night the regions are paid first, by the influence of the evening.`)
    ], next
  };
}

// ---- The other side's regions ----------------------------------------------------------------------------------------

/** The other side holds most of the map: where to begin. */
export function askSayAgainst(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe, best, alone } = c, theirs = askHolds(s, 1), here = s.sides[0].region, contested = atlasByInfluence(s), wait = scene.wait !== '' || s.over !== null, next = ['Which region should I take next?', 'How can I recover?', 'What should I do now?'];
  if (alone || theirs.length === 0) return { title: alone ? 'Nobody plays against you.' : `${foe} holds no region now.`, blocks: [askText(askStanding(c))], next };
  if (!contested && s.rules.goal !== 'regions') return { title: `Its regions bring ${foe} nothing here: ${askCounts(c)}.`, blocks: [askText('So leave them, and use your money at the sites.'), ...(best && !wait ? [askDo([askButton(c, best)])] : [])], offers: best && !wait ? [askButton(c, best)] : [], next: ['Am I winning?', 'How can I recover?', 'What should I do now?'] };
  const wanted = best?.t === 'travel' ? best.to : best ? here : -1;
  const list = theirs.map(i => ({ i, fare: i === here ? 0 : kernelFare(s, 0, i), need: contested ? askMissing(s, i).end : atlasTake(s, i), open: atlasOpen(s, i).length })).sort((a, b) => (contested ? a.need - b.need || a.fare - b.fare : a.need + a.fare - b.need - b.fare)), words = ` ${r.words} `, asked = r.region !== null && theirs.includes(r.region) ? r.region : theirs.includes(here) && (/ here /.test(words) || (contested && r.amounts.some(sum => Math.abs(sum - kernelIncome(s, here)) < 1))) ? here : contested ? theirs.find(i => r.amounts.some(sum => Math.abs(sum - kernelIncome(s, i)) < 1)) : undefined, top = list.find(x => x.i === asked) ?? list.find(x => x.i === wanted) ?? list[0], home = contested && top.i === here && !wait, site = home ? askOpenOffers(c, here)[0] : undefined;
  const tell = (x: typeof top): string => contested ? `${x.need} more influence of yours ends its hold; it pays ${foe} ${atlasCash(kernelIncome(s, x.i))} a night${x.open > 0 ? `; ${atlasMany(x.open, 'open site')}` : '; no open site'}` : `${atlasCash(x.need)} takes it${x.fare > 0 ? `, and ${atlasCash(x.fare)} for the trip` : ''}`;
  const to = (x: typeof top): KernelMove => (x.i !== here ? { t: 'travel', to: x.i } : contested ? { t: 'back', region: x.i } : { t: 'stake', region: x.i, amount: atlasTake(s, x.i) }), rows = [top, ...list.filter(x => x !== top)].slice(0, 4).map(x => askRow(atlasRegionName(s, x.i), tell(x), wait || kernelRefusal(s, 0, to(x)) !== null ? undefined : askShort(c, to(x), x.i !== here ? 'Travel' : contested ? 'Back it' : 'Hold it')));
  if (home) { // "anything I can do against its $4,400 a night here?"
    const back = kernelRefusal(s, 0, { t: 'back', region: here }), { push, once } = s.rules.contest!, buttons = [...(site ? [askButton(c, site.move)] : []), ...(back === null ? [askButton(c, { t: 'back', region: here })] : [])], name = atlasRegionName(s, here), pays = atlasCash(kernelIncome(s, here)), wins = site !== undefined && top.need <= 1, one = wins || (back === null && top.need <= push);
    return {
      title: `${one ? `${wins ? 'One site won here' : 'One backing'} ends it` : `${top.need} more influence of yours ends it`}: then ${foe} no longer gets the ${pays} a night for ${name}.`,
      blocks: [
        askFacts([
          askRow('Influence here', `you ${s.sides[0].influence[here]}, ${foe} ${s.sides[1].influence[here]}; it holds ${name} while it leads by ${s.rules.contest!.lead}`), site ? askRow(s.rules.tables.sites[site.site].name, `${atlasPercent(site.chance)} to win ${atlasCash(site.prize)}; a win adds 1`, askShort(c, site.move, 'Try it')) : askRow('Open sites here', 'none until the season turns'),
          askRow('Backing it', back === null ? `adds ${push}${once ? ', once a day' : ''}` : atlasNamed(s, back), back === null ? askShort(c, { t: 'back', region: here }, 'Back it') : undefined), askRow('To get the money yourself', `${askMissing(s, here).hold} more influence in all`)
        ]), ...(rows.length > 1 ? [askHead('Its other regions'), askFacts(rows.slice(1))] : [])
      ],
      offers: [...buttons, ...askOffers(rows.slice(1))], next
    };
  }
  return {
    title: `Begin with ${atlasRegionName(s, top.i)}: ${contested ? `${top.need} more influence of yours ends its hold there` : `${atlasCash(top.need)} takes it`}.`,
    blocks: [
      askText(contested ? `${foe} holds ${atlasMany(theirs.length, 'region')} and gets ${atlasCash(askPays(s, 1))} a night for them. A site you win adds 1 for you and is closed to ${foe}; backing adds ${s.rules.contest!.push}${s.rules.contest!.once ? ', once a day' : ''}. ${top.i === wanted && top !== list[0] ? `My recommendation leads to ${atlasRegionName(s, top.i)} anyway.` : 'Where its lead is small, one good day is enough.'}` : `${foe} holds ${atlasMany(theirs.length, 'region')}. The larger stake holds a region, so the smallest ones to beat come first.`),
      askFacts(rows)
    ],
    offers: askOffers(rows), next
  };
}

/** Why one win ends somebody's hold on a region, or does not. */
export function askSayKick(c: AskTable, r: AskRequest): AskSaid {
  const { s, foe } = c, { contest } = s.rules, region = r.region ?? (r.site !== null ? s.rules.tables.sites[r.site].region : s.sides[0].region), name = atlasRegionName(s, region), next = [`How do I take ${name}?`, 'How does influence work?', 'What should I do now?'];
  if (!contest || contest.lead <= 0) return { title: 'A win at a site changes nothing about who holds a region here.', blocks: [askText(`The larger stake holds it. ${askUpper(askHeld(c, region))}.`)], next };
  const mine = s.sides[0].influence[region], its = s.sides[1].influence[region], holder = kernelHolder(s, region), after = mine + 1 - its; if (holder === 0) next[0] = `Is ${name} safe?`;
  const then = after >= contest.lead ? 'you hold it' : -after >= contest.lead ? `${foe} still holds it` : 'nobody holds it any more';
  return {
    title: holder === 1 ? (-after < contest.lead ? `Because ${foe} leads by only ${its - mine} there, and holding a region takes ${contest.lead}.` : `One win is not enough in ${name}: ${foe} leads by ${its - mine}.`) : holder === 0 ? `You hold ${name} already, by ${mine - its}.` : after >= contest.lead ? `Because you lead by ${mine - its} in ${name}, and one more makes ${contest.lead}.` : `Nobody holds ${name}: it takes a lead of ${contest.lead}.`,
    blocks: [
      askFacts([askRow('Influence now', `you ${mine}, ${foe} ${its}`), askRow('After one win of yours', `you ${mine + 1}, ${foe} ${its}: ${holder === null && after < contest.lead ? 'still nobody holds it' : then}`), askRow('It pays', `${atlasCash(kernelIncome(s, region))} a night${holder === 1 ? `, now to ${foe}` : ''}`)]),
      askText(`Every site you win adds 1 to your influence in its region, and backing adds ${contest.push}. Whoever leads by ${contest.lead} holds it; with less than that nobody does.`)
    ], next
  };
}

/** Whether the other side comes to a region, and what it could do there. */
export interface AskThreat { readonly most: number; readonly how: string; readonly after: number; readonly backs: number; readonly wins: number }
/** The most influence the other side can add in a region within one turn, and what your lead there would be then. */
export function askThreat(c: AskTable, region: number): AskThreat {
  const { s } = c, t = s.rules.tables, { lead, push, once } = s.rules.contest!, there = s.sides[1].region === region, open = t.sitesIn[region].filter(site => !s.sides[1].closed[site]).length;
  const price = kernelBackingPrice(s, 1), fare = there ? 0 : kernelFare(s, 1, region), moves = s.rules.actions[1] - (there ? 0 : kernelMoveActions(s, 1, { t: 'travel', to: region })), backs = Math.max(0, Math.min(once ? 1 : moves, moves, price > 0 ? Math.floor((s.sides[1].cash - fare) / price) : moves)), wins = Math.max(0, Math.min(moves - backs, open)), most = backs * push + wins;
  return { most, how: `up to ${most}: ${backs > 0 ? `${push} by backing` : 'no backing'}${wins > 0 ? ` and 1 for each of ${atlasMany(wins, 'site')}` : ''}`, after: s.sides[0].influence[region] - s.sides[1].influence[region] - most, backs, wins };
}
export function askSayComing(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe, alone, bet } = c, t = s.rules.tables, me = s.sides[0].region, it = s.sides[1].region, likely = (i: number): number => scene.heading.find(h => h.region === i)?.chance ?? 0;
  if (alone) return { title: 'Nobody plays against you, so nobody comes.', blocks: [askText(askStanding(c))], next: ['What should I do now?', 'What is the plan for the next five days?'] };
  const held = askHolds(s, 0), region = r.region ?? (r.site !== null ? t.sites[r.site].region : [...held].sort((a, b) => likely(b) - likely(a))[0] ?? me), name = atlasRegionName(s, region), chance = likely(region), there = it === region, top = scene.heading[0], open = t.sitesIn[region].filter(site => !s.sides[1].closed[site]).length, contested = atlasByInfluence(s), wait = scene.wait !== '' || s.over !== null;
  const next = [`What will ${foe} do next?`, contested ? 'Is my region safe?' : `Should I follow ${foe} or keep away?`, 'What should I do now?'];
  const title = there ? `${foe} is in ${name} already.` : scene.heading.length === 0 ? `${foe} is in ${atlasRegionName(s, it)} now.` : chance < 0.05 ? `Hardly: ${foe} is more likely to go to ${top ? `${atlasRegionName(s, top.region)}, ${atlasPercent(top.chance)}` : 'another region'}.` : `${atlasPercent(chance)} likely: that is how often ${foe} would go to ${name} next.`;
  if (!contested) {
    const land = s.rules.goal === 'regions' && kernelHolder(s, region) === 0;
    return {
      title, blocks: [askFacts([askRow(`Open for ${foe} there`, atlasMany(open, 'site')), land ? askRow('To take the region', `it needs ${atlasCash(kernelStakeToTake(s, 1, region))} there and has ${atlasCash(Math.floor(s.sides[1].cash))}`) : null]), askText(land ? 'A larger stake of yours makes it dearer to take.' : 'It is not bad for you: each side has its own sites, so what it wins there closes nothing for you, and it cannot take money from you.')], next
    };
  }
  const { lead, push } = s.rules.contest!, { most, how, after, backs } = askThreat(c, region), grip = s.sides[0].influence[region] - s.sides[1].influence[region], holder = kernelHolder(s, region), takes = holder !== 1 && -after >= lead, bad = holder === 0 && after < lead, sites = atlasOpen(s, region).map(site => atlasOffer(s, site, bet)).sort((a, b) => b.worth - a.worth), back = kernelRefusal(s, 0, { t: 'back', region }) === null;
  const moves2: KernelMove[] = me === region && !wait ? [...(back ? [{ t: 'back', region } as const] : []), ...(sites[0] && kernelRefusal(s, 0, sites[0].move) === null ? [sites[0].move] : [])] : [], buttons = moves2.map(move => askButton(c, move));
  // "Does it take the region when I leave?", about a region that is not yours
  const safe = r.about !== 'safe' || holder === 0 ? title : holder === 1 ? `${foe} holds ${name} already, by ${s.sides[1].influence[region]} to ${s.sides[0].influence[region]}.` : !takes ? `Not in one turn: ${foe} would need more for ${name} than it can add tonight.` : there ? `Quite likely: ${foe} is there, and ${backs > 0 && grip - push <= -lead ? 'one backing is' : 'one good turn is'} enough for it to hold ${name}.` : chance < 0.1 ? `Not likely: ${foe} is hardly expected there next. If it came, one good turn would be enough.` : `It could: ${foe} goes there next ${atlasPercent(chance)} of the time, and then one good turn is enough.`;
  return {
    title: safe, blocks: [
      askFacts([
        askRow('Influence', `you ${s.sides[0].influence[region]}, ${foe} ${s.sides[1].influence[region]}`), askRow('In one turn it can add', how),
        askRow('Then', holder === 0 ? (bad ? `${-after >= lead ? `${foe} holds it` : 'nobody holds it any more'}, and you lose ${atlasCash(kernelIncome(s, region))} a night` : 'you still hold it') : holder === 1 ? 'it holds it already' : -after >= lead ? `it holds it, for ${atlasCash(kernelIncome(s, region))} a night` : 'nobody holds it'), open > 0 ? askRow('Sites it could take', `${open} ${open === 1 ? 'is' : 'are'} open there; what it wins is closed to you until the season turns`) : null
      ]),
      askText(bad ? `That is bad for you, but only if everything works for it. ${grip - most + push >= lead ? 'Backing the region once would keep it safe for this turn.' : 'Every site you win there first takes one from it and adds 1 for you.'}` : holder === 0 ? 'So your hold is safe for this turn.' : `You do not hold ${name} now, so you lose no pay${takes ? `; but ${foe} would get its ${atlasCash(kernelIncome(s, region))} a night` : ''}.${open > 0 ? ' The open sites are a race.' : ''}`), ...(buttons.length > 0 ? [askDo(buttons)] : [])
    ],
    offers: buttons, next
  };
}

// ---- Businesses ------------------------------------------------------------------------------------------------------

/** After how many nights a business has paid for itself. */
export function askSayPayoff(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe } = c, { contest } = s.rules, t = s.rules.tables, here = s.sides[0].region, region = askWhere(c, r), nights = s.rules.totalDays - s.day, next = ['Which business is the best?', 'What should I spend my money on?', 'What should I do now?'];
  const asset = contest ? null : atlasAssets(s).find(x => x.region === region) ?? null, open = contest ? contest.owners > 0 : asset !== null;
  if (!open) return askExplain(c, 'investments', r);
  const { name } = t.business[region], label = name === '' ? `The business in ${atlasRegionName(s, region)}` : name, price = contest ? kernelBusinessPrice(s, region, 0) : asset!.price, pay = contest ? kernelBusinessPay(s, region, 0) : asset!.nightly, all = contest ? pay * nights : asset!.all;
  if (contest && s.owners[region] === 1) return { ...askSayBusiness(c, r), title: `${label} belongs to ${foe}, so it pays only ${foe}.` };
  if ((contest && s.levels[region] >= contest.owners) || asset?.own) return { title: `${label} is yours already, and pays ${atlasCash(contest ? s.levels[region] * pay : pay)} a night.`, blocks: [askText(`${contest ? 'It is fully built. ' : ''}Until the end that makes ${atlasCash((contest ? s.levels[region] * pay : pay) * nights)}.`)], next };
  const need = asset && asset.nights > 0 ? asset.nights : Math.max(1, Math.ceil(price / Math.max(1, pay))), kept = s.rules.goal === 'netWorth', brings = all, trip = askTrip(s, region), move: KernelMove = { t: 'invest', region }, trial = scene.wait === '' && !s.over ? askPlayed(c, '', [...(contest ? trip : []), move], true) : null;
  const button = trial && trial.said ? [askButton(c, trial.moves[0])] : [], late = need > nights;
  return {
    title: kept ? (/ (worth|should|smart|good|sense|useful|still) /.test(` ${r.words} `) ? (trial?.said && /^I would not/.test(askVerdict(c, trial)) ? `It pays, but the money does more elsewhere: ${askMoved(c, trial.said)}.` : `Worth it: its price counts as yours in this match, and it pays ${atlasCash(pay)} a night on top.`) : `At once: in this match its price counts as yours, and it pays ${atlasCash(pay)} a night on top.`) : late ? `Not any more: it takes ${need} nights to pay back, and ${nights} ${nights === 1 ? 'is' : 'are'} left.` : `After ${atlasMany(need, 'night')}, on day ${s.day + need}. Until the end it brings ${atlasPlus(brings - price)}.`,
    blocks: [
      askFacts([askRow(contest && s.levels[region] > 0 ? 'One more step' : label, `${atlasCash(price)}, pays ${atlasCash(pay)} a night`), askRow('Nights left', `${nights}, tonight included: ${atlasCash(brings)}`), contest && here !== region ? askRow('The trip', atlasCash(kernelFare(s, 0, region))) : null]),
      askText(trial === null ? 'It pays from the night after you buy it, whoever holds the region.' : trial.said ? `${askVerdict(c, trial)}${late || kept ? '' : ' The same money can also be staked at sites today.'}` : `Not today: ${trial.why}`), ...(button.length > 0 && !late ? [askDo(button)] : [])
    ],
    offers: late ? [] : button, next
  };
}

/** Whether what lies in a business or a region can be turned into money again, and what brings cash instead. */
export function askSaySellIt(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, { contest } = s.rules, region = askWhere(c, r), t = s.rules.tables, bag = atlasSales(s).length > 0 ? atlasBagWorth(s) : 0, wait = scene.wait !== '' || s.over !== null, land = / (region|state|stake|deposit|land|back out) /.test(` ${r.words} `) || (!contest && !s.rules.assets);
  const yours = contest ? s.owners.flatMap((owner, i) => (owner === 0 ? [i] : [])) : atlasAssets(s).filter(x => x.own).map(x => x.region), one = yours.includes(region) ? region : yours[0], pays = one === undefined ? 0 : contest ? s.levels[one] * kernelBusinessPay(s, one, 0) : atlasAssets(s).find(x => x.region === one)!.nightly;
  const sale = bag > 0 && !wait ? askButton(c, atlasSales(s)[0]) : null, rows = [
    bag > 0 ? askRow('Your goods', `${atlasCash(bag)} here, without an action`, sale ? { ...sale, title: 'Sell' } : undefined) : null, askRow('A loan', `${atlasCash(LOAN_AMOUNT)} at once, for ${atlasCash(Math.round(LOAN_AMOUNT * LOAN_INTEREST_RATE))} a night`, wait || kernelRefusal(s, 0, { t: 'borrow' }) !== null ? undefined : askShort(c, { t: 'borrow' }, 'Borrow')), askRow('Work', `${atlasCash(V101_WORK_WAGE)} for an action`, wait || kernelRefusal(s, 0, { t: 'work' }) !== null ? undefined : askShort(c, { t: 'work' }, 'Work'))
  ].filter((row): row is AtlasRow => row !== null);
  return {
    title: land ? (s.rules.cashOut && !contest ? 'You can give a region up, and half of your stake comes back.' : 'Money you put into a region does not come back.') : 'A business cannot be sold again.',
    blocks: [
      askText(land ? (contest ? 'Backing buys influence, and influence cannot be sold.' : s.rules.cashOut ? 'You have to stand in the region, and it takes an action.' : `It stays there and only counts for who holds the region. When ${c.alone ? 'somebody' : c.foe} stakes more you lose the region, not your claim: your stake still counts, and you only have to add the difference.`) : one === undefined ? 'You own none at the moment. Think of the price as gone, and of what it pays every night as what comes back.' : `${t.business[one].name || atlasRegionName(s, one)} pays you ${atlasCash(pays)} a night: ${atlasCash(pays * (s.rules.totalDays - s.day))} until the end.${s.rules.goal === 'netWorth' ? ' Its price counts as yours in this match.' : ''}`),
      askHead('What brings cash now'), askFacts(rows)
    ],
    offers: askOffers(rows), next: ['How do I get more money fast?', 'What should I do now?', 'What happens when I have no money left?']
  };
}

/** Borrowing for a business: what the loans cost against what it pays. */
export function askSayBorrowToBuy(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, { contest } = s.rules, t = s.rules.tables, here = s.sides[0].region, nights = s.rules.totalDays - s.day, cash = Math.floor(s.sides[0].cash), rest = Math.max(0, MAX_ACTIVE_LOANS - s.sides[0].loans.length), a = Math.round(LOAN_AMOUNT * LOAN_INTEREST_RATE), next = ['Should I buy the business in this region?', 'How do loans work?', 'What should I do now?'];
  const own = contest ? (contest.owners > 0 ? askMapped(s).filter(i => s.owners[i] !== 1 && s.levels[i] < contest.owners).map(i => ({ i, price: kernelBusinessPrice(s, i, 0), pay: kernelBusinessPay(s, i, 0), fare: i === here ? 0 : kernelFare(s, 0, i) })) : []) : s.rules.assets ? atlasAssets(s).filter(x => !x.own).map(x => ({ i: x.region, price: x.price, pay: x.nightly, fare: 0 })) : [];
  if (own.length === 0) return { ...askSayLoan(c, { ...r, kind: 'loan', about: 'borrow' }), title: `There is no business to buy here, and every loan costs ${atlasCash(a)} a night.` };
  const kept = s.rules.goal === 'netWorth', of = (x: typeof own[number]): { loans: number; net: number } => { const short = x.price + x.fare - cash, loans = short <= 0 ? 0 : Math.ceil(short / LOAN_AMOUNT); return { loans, net: x.pay * nights - (kept ? 0 : x.price) - x.fare - loans * a * nights }; };
  const list = own.filter(x => r.region === null || x.i === r.region).map(x => ({ ...x, ...of(x) })).sort((x, y) => Number(y.loans <= rest) - Number(x.loans <= rest) || y.net - x.net), top = list[0] ?? { ...own[0], ...of(own[0]) }, name = `${t.business[top.i].name || `the business in ${atlasRegionName(s, top.i)}`}`, can = top.loans <= rest;
  const moves: KernelMove[] = [...Array.from({ length: top.loans }, (): KernelMove => ({ t: 'borrow' })), ...(contest ? askTrip(s, top.i) : []), { t: 'invest', region: top.i }], trial = can && scene.wait === '' && !s.over ? askPlayed(c, '', moves, true) : null, wins = trial?.said ? askVerdict(c, trial) : '', button = trial?.said && top.net > 0 && !wins.startsWith('I would not') ? [askButton(c, moves[0])] : [];
  const slow = LOAN_AMOUNT * top.pay / Math.max(1, top.price) < a;
  return {
    title: top.loans === 0 && slow ? `Not with loans: ${atlasCash(LOAN_AMOUNT)} in ${name} brings ${atlasCash(Math.round(LOAN_AMOUNT * top.pay / Math.max(1, top.price)))} a night, and the loan costs ${atlasCash(a)}.` : !can ? `Not enough even with every loan: ${name} costs ${atlasCash(top.price)}.` : top.loans === 0 ? `You need no loan for ${name}: it costs ${atlasCash(top.price)}, and you have ${atlasCash(cash)}.` : top.net > 0 ? `It can pay off once: ${name} would leave ${atlasPlus(top.net)} until the end, interest counted.` : `The interest eats it up: ${atlasPlus(top.net)} until the end.`,
    blocks: [
      askFacts([
        askRow('A loan', `${atlasCash(LOAN_AMOUNT)}, ${atlasCash(a)} a night until you pay it back; ${atlasMany(rest, 'more loan')} at most`), askRow(askUpper(name), `${atlasCash(top.price)}, pays ${atlasCash(top.pay)} a night${top.fare > 0 ? `; the trip there costs ${atlasCash(top.fare)}` : ''}`),
        askRow(`${atlasCash(LOAN_AMOUNT)} in it`, `brings ${atlasCash(Math.round(LOAN_AMOUNT * top.pay / Math.max(1, top.price)))} a night, and the loan for it costs ${atlasCash(a)}`)
      ]),
      askText(`${top.loans === 0 ? `You need none for it anyway: you have ${atlasCash(cash)}. ` : ''}${top.loans > 0 ? 'Borrowed money only makes sense for something that pays within a day or two: one good attempt at a site, never a business that pays slowly. ' : ''}${wins}`.trim()), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next
  };
}
