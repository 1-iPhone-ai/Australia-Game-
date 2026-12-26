// <imports> written by `npm run imports`: do not edit this block
import { type AtlasRow } from '../../atlas/types';
import { atlasPercent } from '../../atlas/layout';
import { kernelNightsLeft, kernelRise, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelBackedToday, kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelFare, kernelHolder, kernelIncome,
  type KernelMove, kernelMoveActions,
} from '../../kernel/play';
import { kernelFaded, kernelFadingShare, kernelLandPay } from '../../kernel/night';
import { type MindForecast } from '../../mind/forecast';
import { atlasCash, atlasList, atlasMany, atlasOffer, atlasPlus } from '../play/atlas-quotes';
import { atlasActions, atlasChance, atlasChange, atlasOpen, atlasRegionName } from '../play/atlas-view';
import {
  atlasAnswers, atlasAsked, atlasBusiness, atlasByInfluence, atlasDecideReason, atlasDecisionName, atlasHoldingRule, atlasOptionDoes, atlasOptionName,
  atlasUntil,
} from '../play/atlas-contest';
import { regionalAdvice, regionalRows } from '../play/regional-decision';
import { type AskRequest } from './ask-request';
import {
  askButton, askDo, askFacts, askHead, askMapped, askMoved, askOffers, askPlayed, askRow, type AskSaid, askShort, askStanding, type AskTable, askText,
  type AskTrial, askTrip, askWhere,
} from './ask-parts';
import { askSayWhatIf, askWaiting } from './ask-moves';
import { askExplain } from './ask-rules';
import { askSayAssets } from './ask-assets';
import { askSayComing, askThreat } from './ask-land';
import { ASK_FOR_EVER, askForEver } from './ask-asides';
// </imports>
// ============================================================================
// ASK: A CONTESTED MAP
// ============================================================================
// Under contested rules influence holds a region, regions and businesses pay every night, and a site that one side wins
// is closed to both. These are the answers about that; everything else is answered as in any other match. Every number
// comes from the rulebook or from the forecast.
// ============================================================================

const askGrip = (s: KernelState, r: number): number => s.sides[0].influence[r] - s.sides[1].influence[r];
/** How often to back a region: "once", "twice", or "on 3 days" where once a day is the most. */
const askTimes = (n: number, once = false): string => (n === 1 ? 'once' : once ? `on ${n} days` : n === 2 ? 'twice' : `${n} times`);
export const askGripOf = ({ s, foe }: AskTable, r: number): string => `you ${s.sides[0].influence[r]}, ${foe} ${s.sides[1].influence[r]}`;
const askHolder = ({ s, foe }: AskTable, r: number): string => { const holder = kernelHolder(s, r); return holder === 0 ? 'you' : holder === 1 ? foe : 'nobody'; };
const askIsStar = (s: KernelState, r: number): boolean => r === s.star && (s.rules.contest?.star ?? 1) > 1;
/** The first morning on which part of all influence is gone, or null when nothing fades any more. */
export const askFades = (s: KernelState): number | null => { const day = s.day + kernelNightsLeft(s.rules, s.day); return day < s.rules.totalDays ? day : null; };
/** What a second try at the same site is worth: "with 20 points better odds", or "at the same odds". */
export const askSecond = (second: number): string => (second > 0 ? `with ${Math.round(second * 100)} points better odds` : 'at the same odds');

/** Who won a closed site, and when: "you won it on day 6". */
export function askClosedBy({ s, scene, foe }: AskTable, site: number): string {
  const won = scene.past.winner(site, s.rules.contest?.shared ? undefined : 0);
  return `${won?.seat === 1 ? foe : 'you'} won it${won ? ` on day ${won.day}` : ''}`;
}
/** How often a site can be won. */
export const askOnce = ({ s, foe }: AskTable): string => (s.rules.contest?.shared ? `A site is won once a season, by you or by ${foe}, and then it is closed to both.` : 'Each side can win a site once a season.');
/** What the turn of the season does besides the weather. */
export const askTurns = (s: KernelState, day: number): string => (s.rules.contest && askFades(s) === day ? `every site opens again, ${kernelFadingShare(s.rules.contest.keep)} of all influence fades and another region becomes the star region` : 'every site opens again');
/** What backing a region costs a side besides the action: " for $400", or nothing. */
const askBackingFor = (s: KernelState, seat: KernelSeat = 0): string => (kernelBackingPrice(s, seat) > 0 ? ` for ${atlasCash(kernelBackingPrice(s, seat))}` : '');

/** Who holds a region and what that pays: "you hold it, for $300 a night". Without the pay where regions pay nothing. */
export function askHeld({ s, foe }: AskTable, r: number): string {
  const holder = kernelHolder(s, r), who = holder === 0 ? 'you hold it' : holder === 1 ? `${foe} holds it` : 'nobody holds it';
  if (!s.rules.contest) return who;
  return `${who}${holder === null ? '; it pays' : ', for'} ${atlasCash(kernelIncome(s, r))} a night${askIsStar(s, r) ? ' as the star region' : ''}`;
}
/** What only a contested map has to say about a region: its influence and its business. */
export function askLandRows(c: AskTable, r: number): AtlasRow[] {
  const { s, scene } = c, business = atlasBusiness(s, scene.rival, r), at = business.indexOf(': ');
  return [...(atlasByInfluence(s) ? [askRow('Influence', askGripOf(c, r))] : []), ...(at > 0 ? [askRow(business.slice(0, at), business.slice(at + 2).replace(/\.$/, ''))] : [])];
}
/** What a sure win needs: "difficulty 1", or "difficulty 2 or less". */
export const askEasy = (sure: number): string => `difficulty ${sure}${sure > 1 ? ' or less' : ''}`;
/** What draws somebody to a region of a contested map, besides its sites. */
export function askLandDraws({ s }: AskTable, r: number): string[] {
  const need = s.rules.contest?.lead ?? 0, grip = askGrip(s, r);
  return need <= 0 ? [] : [...(askIsStar(s, r) ? ['double pay as the star region'] : []), ...(grip >= need && grip < need + 3 ? ['a region to take from you'] : grip <= -need && grip > -need - 2 ? ['a region of its own that you could take'] : [])];
}

// ---- Influence, the star region, backing, businesses -------------------------------------------------------------------

const ASK_NO_CONTEST = 'That belongs to "Contested Australia", a trial you can choose before a match against one rival.';

/** How a region is held and what that does. */
function askSayInfluence(c: AskTable): AskSaid {
  const { s, foe } = c, { contest } = s.rules, next = ['Which region should I take next?', 'Which regions do I own?', 'What should I do now?'];
  if (!contest || contest.lead <= 0) return { title: 'There is no influence in this match.', blocks: [askText(`${ASK_NO_CONTEST} Here the larger stake holds a region.`)], next };
  const day = askFades(s), ground = Math.round(contest.ground * 100);
  return {
    title: `A lead of ${contest.lead} in influence holds a region.`,
    blocks: [
      askFacts([
        askRow('A site you win', 'adds 1 in its region'), askRow('Backing a region', `adds ${contest.push}${askBackingFor(s) === '' ? ' for an action and no money' : `${askBackingFor(s)} and an action`}, where you stand${contest.once ? '; once a day is the most' : ''}`), askRow('Holding one', `pays ${atlasCash(kernelRise(s.rules, contest.income, s.chapter))} a night now${contest.star > 1 ? ', the star region twice as much' : ''}`),
        ground > 0 ? askRow('Odds there', `${ground} points better for the side that holds it, ${ground} worse for the other`) : null, day === null ? null : askRow(`On day ${day}`, `${kernelFadingShare(contest.keep)} of all influence fades, yours and ${foe}'s`)
      ]), askText(`Nothing has to be claimed: the lead alone makes a region yours, at once, and it stays yours until the lead is gone. It does not matter who stands there. The tab of a region shows the influence of both sides.`)
    ], next
  };
}

/** Which region pays double, and until when. */
function askSayStar(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, { contest } = s.rules, next = ['Which region should I take next?', 'How does influence work?', 'What should I do now?'];
  if (!contest || contest.star <= 1) return { title: 'There is no star region in this match.', blocks: [askText(ASK_NO_CONTEST)], next };
  const asked = r.region, star = s.star, holds = kernelHolder(s, star), more = contest.lead - askGrip(s, star), other = asked !== null && asked !== star ? atlasRegionName(s, asked) : '';
  return askTellStar(c, star, other, holds === 0 ? `You hold it, so it is good for you.` : `${holds === 1 ? `${c.foe} holds it, so it is good for ${c.foe} now.` : 'Nobody holds it yet, so it pays nobody.'} With ${more} more influence of yours there the ${atlasCash(kernelIncome(s, star))} a night are yours.`);
}
function askTellStar(c: AskTable, r: number, other: string, whose: string): AskSaid {
  const { s, scene, bet } = c, next = ['Which region should I take next?', 'How does influence work?', 'What should I do now?'];
  const name = atlasRegionName(s, r), here = s.sides[0].region === r, trip = askTrip(s, r), sites = atlasOpen(s, r), top = sites.map(site => atlasOffer(s, site, bet)).sort((a, b) => b.worth - a.worth)[0], button = scene.wait === '' && !s.over ? [askButton(c, trip[0] ?? { t: 'back', region: r })] : [];
  return {
    title: other !== '' ? `The star is on ${name}, not on ${other}. It pays double there: ${atlasCash(kernelIncome(s, r))} a night ${atlasUntil(s)}.` : `${name} pays double ${atlasUntil(s)}: ${atlasCash(kernelIncome(s, r))} a night.`,
    blocks: [
      askFacts([
        askRow('Held by', askHolder(c, r)), askRow('Influence', askGripOf(c, r)), askRow('Open sites', top ? `${sites.length}, the best worth ${atlasPlus(top.worth)} on average` : 'none until the season turns'),
        here ? askRow('You', 'are there now') : askRow('The trip', `${atlasCash(kernelFare(s, 0, r))}, ${atlasActions(s, trip[0])}`)
      ]), askText(whose), askText(`On the map it has a white star.${askFades(s) === null ? '' : ' When the season turns, another region takes its place.'}`), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next
  };
}

/** Backing a region once, or, where a day has no limit for that, as often as the money somebody named and the actions of today allow. */
export function askBacked(c: AskTable, r: AskRequest): AskTrial & { readonly times: number; readonly asked: number | null; readonly fare: number } {
  const { s } = c, region = askWhere(c, r), trip = askTrip(s, region), fare = trip.length > 0 ? kernelFare(s, 0, region) : 0, cash = Math.floor(s.sides[0].cash - fare), left = Math.floor(kernelActionsLeft(s, 0) - (trip.length > 0 ? kernelMoveActions(s, 0, trip[0]) : 0));
  const asked = r.amount === 'all' ? cash : r.amount === 'half' ? Math.floor(cash / 2) : r.amount, times = s.rules.contest?.once ? 1 : Math.max(1, Math.min(9, left, asked === null ? r.count ?? 1 : Math.floor(asked / Math.max(1, kernelBackingPrice(s, 0)))));
  return { ...askPlayed(c, `Back ${atlasRegionName(s, region)}${times > 1 ? ` ${askTimes(times)}` : ''}`, [...trip, ...Array.from({ length: times }, (): KernelMove => ({ t: 'back', region }))], true), times, asked, fare };
}
/** "And if it just backs it again?" */
const ASK_ANSWERED = / (he|she|it|they|rival|opponent|other side|scientist|businessman|explorer|tourist)( \w+)? (back|backs|backing|take|takes|answer|answers|respond|responds|retake|retakes|does|do|counter|counters) /;
/** Whether to back a region: what it changes and what it costs. */
/** What is left when influence fades the next time, with `more` of the player's on top. Null when it does not fade again. */
function askAfterFading(c: AskTable, region: number, more: number): AtlasRow | null {
  const { s, foe } = c, { lead, keep } = s.rules.contest!, day = askFades(s); if (day === null) return null;
  const mine = kernelFaded(s.sides[0].influence[region] + more, keep), its = kernelFaded(s.sides[1].influence[region], keep);
  return askRow(`After day ${day - 1}, when ${kernelFadingShare(keep)} fades`, `you ${mine}, ${foe} ${its}: ${mine - its >= lead ? 'still yours' : its - mine >= lead ? `${foe} holds it` : 'nobody holds it'}, as it stands now`);
}

export function askSayBacking(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe } = c, { contest } = s.rules, region = askWhere(c, r), next = ['How does influence work?', 'Which region should I take next?', 'What should I do now?'];
  if (scene.wait !== '') return askWaiting(c);
  if (!contest || contest.lead <= 0) return askSayWhatIf(c, { ...r, kind: 'whatif', about: 'stake' });
  const done = (i: number): boolean => contest.once && kernelBackedToday(s.sides[0], i), other = done(region) ? r.regions.find(i => i !== region && !done(i)) : undefined;
  if (other !== undefined) { const said = askSayBacking(c, { ...r, region: other, regions: [other] }); return { ...said, blocks: [askText(`${atlasRegionName(s, region)} has had its backing for today. ${atlasRegionName(s, other)} has not: once a day is the most in each region.`), ...said.blocks] }; }
  const trial = askBacked(c, r), { times: n, asked, fare } = trial, price = kernelBackingPrice(s, 0), cash = Math.floor(s.sides[0].cash - fare), rule = `One backing costs ${price > 0 ? `${atlasCash(price)} and an action` : 'an action and no money'}, and adds ${contest.push} to your influence there.${contest.once && !kernelBackedToday(s.sides[0], region) ? ' Once a day is the most in each region.' : ''}`, business = atlasBusiness(s, scene.rival, region);
  const asks = ` ${r.words} `, meaning = !done(region) && / (mean|means|meaning|paying for|what is|what does|what do i get|explain|actually do|for what|good for) /.test(asks), gift = / (free|for nothing|no money|costs? nothing|costs? no|zero) /.test(asks) && / (why|how come|is|now) /.test(asks), because = / (why|how come) /.test(asks);
  const reads = gift ? (price > 0 ? `It is not free: ${atlasCash(price)} and an action.` : `${because ? `Because you are the ${s.sides[0].who.name}: for that character backing a region costs` : `Free for the ${s.sides[0].who.name}: backing a region costs that character`} an action and no money.`) : meaning ? `Backing adds ${contest.push} to your influence there, and a lead of ${contest.lead} makes the region yours.` : '';
  if (!trial.said || !trial.after) {
    const name = atlasRegionName(s, region), yours = kernelHolder(s, region) === 0 && !c.alone, safe = yours && askThreat(c, region).after >= contest.lead, last = s.sides[0].region !== region && s.rules.limited && kernelActionsLeft(s, 0) >= 1 && kernelActionsLeft(s, 0) - kernelMoveActions(s, 0, { t: 'travel', to: region }) < 1, grip = askGrip(s, region), backed = done(region), wait = backed || (s.rules.limited && kernelActionsLeft(s, 0) < 1), fades = wait && askFades(s) === s.day + 1, then = (fades ? kernelFaded(s.sides[0].influence[region], contest.keep) - kernelFaded(s.sides[1].influence[region], contest.keep) : grip) + contest.push, free = price > 0 ? '' : ` For the ${s.sides[0].who.name} that costs no money: it is part of the character.`;
    return {
      title: reads !== '' ? reads : backed ? `${name} has had its backing for today${kernelHolder(s, region) === 0 ? ', and it is yours' : ''}.` : last && yours && / (can|could|able|still|possible|also|as well|too|today) /.test(asks) ? `Not today: the trip to ${name} takes the action you have left. It is yours already, by ${grip}.` : yours ? `${name} is yours already, by ${grip}${safe ? `: ${foe} cannot end that in one turn, so backing it now would be wasted` : ''}.` : last ? `Not today: the trip to ${name} takes the action you have left.` : `${name} cannot be backed right now.`,
      blocks: [
        askText(backed ? `Once a day is the most in each region. Others can still be backed today: you have to be there, and each backing takes an action.` : last ? `The trip takes one action and the backing another, and you have one left today.` : trial.why),
        askFacts([askRow('Influence', askGripOf(c, region)), askRow(backed ? 'Backed again tomorrow' : wait ? 'Backed tomorrow' : 'One backing', then >= contest.lead ? `${grip >= contest.lead ? 'you go on holding it' : 'you hold it'}, for ${atlasCash(kernelIncome(s, region))} a night` : -then >= contest.lead ? `${foe} still holds it` : 'nobody holds it yet'), askAfterFading(c, region, wait && fades ? 0 : contest.push)]), askText(`${rule}${free}`)
      ], next
    };
  }
  const holder = kernelHolder(trial.after, region), nights = kernelNightsLeft(s.rules, s.day), pay = kernelIncome(s, region), button = askButton(c, trial.moves[0]), mine = kernelHolder(s, region) === 0 && !c.alone, danger = mine ? askThreat(c, region) : null, held = (lead: number): string => (lead >= contest.lead ? 'you still hold it' : -lead >= contest.lead ? `${foe} holds it` : 'nobody holds it any more'), gain = n * contest.push;
  const words = ` ${r.words} `, grip = askGrip(s, region) + gain, short = contest.lead - grip, was = kernelHolder(s, region), { foe: rival } = c, its = kernelBackingPrice(s, 1), answers = !c.alone && !danger && (s.sides[1].region === region || ASK_ANSWERED.test(words)) && s.sides[1].cash >= its, after = grip - contest.push;
  const wantsPay = short > 0 && (/ (get|gets|getting|paid|pay|pays|earn|a night|nightly|per night|every night|each night) /.test(words) || r.amounts.some(sum => Math.abs(sum - pay) < 1)), again = answers && ASK_ANSWERED.test(words);
  const then = after >= contest.lead ? 'you still hold it' : -after >= contest.lead ? `${rival} holds it again` : 'nobody holds it';
  return {
    title: reads !== '' ? reads : again ? `Then ${gain === contest.push ? 'the lead is as it was' : 'you still gain'}: you ${s.sides[0].influence[region] + gain}, ${rival} ${s.sides[1].influence[region] + contest.push}, and ${then}.` : wantsPay ? `Not by that alone: ${was === 1 ? `it ends ${rival}’s hold, but` : 'it adds to your influence, but'} you need ${short} more to get the ${atlasCash(pay)} a night.` : danger && danger.after >= contest.lead ? `Enough for now: ${foe} cannot end your hold on ${atlasRegionName(s, region)} in one turn.` : danger && danger.after + gain >= contest.lead ? `It would make ${atlasRegionName(s, region)} safe for this turn. ${atlasChange(scene, scene.ahead, trial.said)}` : `${trial.label}? ${atlasChange(scene, scene.ahead, trial.said)}`,
    blocks: [
      ...(reads !== '' ? [askText(`${trial.label} now? ${atlasChange(scene, scene.ahead, trial.said)}`)] : []), askFacts([
        askRow('Influence', `${askGripOf(c, region)} now; then you have ${s.sides[0].influence[region] + n * contest.push}`), askRow('Then', `${holder === 0 ? `you hold it: ${atlasCash(pay)} a night, ${atlasCash(pay * nights)} ${atlasUntil(s)}` : holder === 1 ? `${foe} still holds it` : 'nobody holds it'}`),
        danger ? askRow(`In one turn ${foe} can add`, `${danger.how}. As it is, ${held(danger.after)}; with this backing, ${held(danger.after + gain)}`) : null, askRow('Your cash', price > 0 ? `${atlasCash(cash - n * price)} left after ${atlasCash(n * price)}${fare > 0 ? ` and ${atlasCash(fare)} for the trip` : ''}` : fare > 0 ? `${atlasCash(cash)} left after ${atlasCash(fare)} for the trip` : `stays at ${atlasCash(cash)}: the ${s.sides[0].who.name} backs for free`), short > 0 ? askRow('To hold it yourself', `${short} more after that: ${atlasMany(Math.ceil(short / contest.push), 'more backing')}${contest.once ? ', one a day' : ''}, or sites won there, 1 each`) : null, answers ? askRow(`If ${rival} backs it in return`, `you ${s.sides[0].influence[region] + gain}, ${rival} ${s.sides[1].influence[region] + contest.push}: ${then}${its === price && price > 0 ? `. The lead is as before, and it has paid ${atlasCash(its)} and an action, too` : ''}`) : null, askAfterFading(c, region, gain)
      ]), ...(again ? [askText(`${its > 0 ? `Your ${atlasCash(n * price)} then only made it pay ${atlasCash(its)} and an action, too.` : `Its answer costs it no money, only an action.`} Whether it answers at all is open: with all that it may do, ${askMoved(c, trial.said)} when you back it now.`)] : []), askText(`${rule}${!contest.once && asked !== null && asked >= (n + 1) * price ? ` So ${askTimes(n)} is the most for today.` : ''}${asked !== null && business !== '' ? ` The other way to put money there is its business. ${business}` : ''}`), askDo([button])
    ],
    offers: [button], next
  };
}

/** Whether a business pays for itself: the one here, or the one somebody named, and better ones elsewhere. */
export function askSayBusiness(c: AskTable, r: AskRequest): AskSaid {
  const { s, foe, scene } = c, { contest } = s.rules, t = s.rules.tables, here = s.sides[0].region, region = askWhere(c, r), next = ['Which region should I take next?', 'How does influence work?', 'What should I do now?'];
  if (!contest || contest.owners < 1) return s.rules.assets ? askSayAssets(c, r) : askExplain(c, 'investments', r);
  const nights = s.rules.totalDays - s.day, kept = s.rules.goal === 'netWorth', { name } = t.business[region], owner = s.owners[region], steps = s.levels[region];
  const of = (i: number): { i: number; price: number; pay: number; net: number } => { const price = kernelBusinessPrice(s, i, 0), pay = kernelBusinessPay(s, i, 0); return { i, price, pay, net: pay * nights - (kept ? 0 : price) - (i === here ? 0 : kernelFare(s, 0, i)) }; };
  const mine = of(region), can = owner !== 1 && steps < contest.owners, other = askMapped(s).filter(i => i !== region && s.owners[i] !== 1 && s.levels[i] < contest.owners).map(of).filter(x => x.net > 0).sort((a, b) => b.net - a.net).slice(0, 2);
  const tell = (x: typeof mine): string => `${atlasCash(x.price)}, pays ${atlasCash(x.pay)} a night: ${atlasPlus(x.net)} until the end${x.i === here ? '' : ', fare counted'}`;
  const rows = other.map(x => askRow(`${t.business[x.i].name}, ${atlasRegionName(s, x.i)}`, tell(x), scene.wait === '' && x.i !== here ? askShort(c, { t: 'travel', to: x.i }, 'Travel') : undefined)), button = can && scene.wait === '' ? [askButton(c, region === here ? { t: 'invest', region } : { t: 'travel', to: region })] : [];
  return {
    title: owner === 1 ? `${name} belongs to ${foe}.` : !can ? `${name} is yours and fully built.` : steps > 0 ? `${name} is yours: ${atlasCash(steps * mine.pay)} a night. One more step ${mine.net > 0 ? `brings ${atlasPlus(mine.net)} until the end` : 'does not pay for itself any more'}.` : mine.net > 0 ? `${name}: ${atlasPlus(mine.net)} until the end, its price counted.` : `${name} does not pay for itself any more.`,
    blocks: [
      askFacts([
        owner === 1 ? askRow('It pays', `${atlasCash(steps * kernelBusinessPay(s, region, 1))} a night to ${foe}`) : steps > 0 ? askRow('It pays you', `${atlasCash(steps * mine.pay)} a night; step ${steps} of ${contest.owners}`) : null,
        can ? askRow(steps > 0 ? 'One more step' : 'Its price', `${atlasCash(mine.price)}, and it pays ${atlasCash(mine.pay)} a night from tonight`) : null, can ? askRow('Until the end', `${atlasMany(nights, 'night')}, ${atlasCash(mine.pay * nights)}`) : null
      ]), askText(`${owner === 1 ? `You cannot buy it from ${foe}, and it stays with ${foe} until the end. ` : ''}Every region has one business, and only one side can own it${contest.owners > 1 ? `; its owner can build it up to ${contest.owners} steps` : ''}. It pays its owner, whoever holds the region.${kept ? ' In this match its price counts as yours, too.' : ''}`),
      ...(button.length > 0 ? [askDo(button)] : []), ...(rows.length > 0 ? [askHead('Others that pay'), askFacts(rows)] : [])
    ],
    offers: [...button, ...askOffers(rows)], next
  };
}

// ---- Decisions -------------------------------------------------------------------------------------------------------

/** The next decision nobody has met yet: "The next one comes on day 12: The Winter Games, Tasmania." Empty when none will come. */
export function askNextDecision(s: KernelState): string {
  if (s.over) return '';
  if (s.asked && s.asked.day > s.day) return `The next one comes on day ${s.asked.day}: ${atlasDecisionName(s, s.asked)}.`;
  const day = askFades(s) ?? s.day + kernelNightsLeft(s.rules, s.day);
  return day < s.rules.totalDays - 1 ? `The next one comes soon after day ${day}, when the season turns.` : 'No other one comes in this match.';
}
/** Today's decision: which option leads furthest and what each one does. On other days: when the next one comes. */
export function askSayDecision(c: AskTable): AskSaid {
  const { s, scene, foe } = c, open = atlasAsked(s), next = ['How do the decisions work?', 'What should I do now?', 'Am I winning?'];
  if (!s.rules.contest) {
    const said = regionalAdvice(scene), asks = scene.regional?.open;
    if (said && asks) { const rows = regionalRows(scene, asks); return { title: said.title, blocks: [askFacts(rows), askText(said.text)], offers: askOffers(rows), next: ['What is the plan for the next five days?', ...next.slice(1)] }; }
    return { title: 'There is no decision to make now.', blocks: [askText(scene.regional ? `Now and then a region asks you to decide something. It then stands here, with what every answer costs and brings${scene.regional.owed.length > 0 ? '; what your earlier answers still pay is in the Plan tab' : ''}.` : 'A decision for both sides comes once a season in "Contested Australia", a trial you can choose before a match against one rival.')], next: next.slice(1) };
  }
  if (!open) {
    const made = s.asked?.day === s.day ? s.sides[0].answer : undefined;
    return { title: made === undefined || made < 0 ? 'There is no decision to make today.' : `You have decided for today: “${atlasOptionName(s, made)}”.`, blocks: [askText(askNextDecision(s) || 'The match is over.')], next };
  }
  if (scene.wait !== '') return askWaiting(c);
  const { options, none, best } = atlasAnswers(scene)!, chance = askLeadsTo, top = best?.t === 'decide' ? best.option : null, is = top === null ? '' : chance(options[top]), rows = askAnswers(c);
  return {
    title: top === null ? `Better give no answer: that leaves your win chance at ${chance(none)}.` : `“${atlasOptionName(s, top)}” fits best: win chance ${is}, ${is === chance(none) ? 'the same as' : `${chance(none)}`} without an answer.`,
    blocks: [askFacts(rows), askText(`${foe} makes its own choice. You may also leave it: no answer changes nothing.`)], offers: askOffers(rows), next: next.slice(0, 2)
  };
}
const askLeadsTo = (said: MindForecast | null): string => (said?.chance === null || !said ? '' : atlasChance(said.chance));
/** Today's answers with what each does and the win chance it leads to; `but` leaves one out. */
function askAnswers({ s, scene, foe, ...c }: AskTable, but = -1): AtlasRow[] {
  return atlasAnswers(scene)!.options.flatMap((said, option) => (option === but ? [] : [askRow(atlasOptionName(s, option), `${atlasOptionDoes(s, foe, option)}${said ? ` Win chance ${askLeadsTo(said)}.` : ''}`, askShort({ s, scene, foe, ...c }, { t: 'decide', option }, 'Choose'))]));
}
/** What stands beside a recommended answer: the other two. Empty for every other kind of move. */
export const askOtherAnswers = (c: AskTable): AtlasRow[] => (c.best?.t === 'decide' && atlasAsked(c.s) ? askAnswers(c, c.best.option) : []);
/** Why this answer and not another. */
export function askSayWhyAnswer(c: AskTable, option: number): AskSaid {
  const { s, scene, best } = c, { options, none } = atlasAnswers(scene)!, is = askLeadsTo(options[option]), alike = options.some((said, i) => said !== null && i !== option && askLeadsTo(said) === is), rows = askOtherAnswers(c);
  return {
    title: `“${atlasOptionName(s, option)}” leads to ${alike ? 'as good a win chance as any other answer' : 'the best win chance'}: ${is}.`,
    blocks: [askText(`${atlasDecideReason(s, c.foe, option)} Without an answer your win chance is ${askLeadsTo(none)}.`), askHead('The other answers'), askFacts(rows), askText('I play the rest of the match on for every answer, as it would go on average, and take the one with the best chance. Where two are alike, the one that is worth more comes first.')],
    offers: [askButton(c, best!), ...askOffers(rows)], next: ['How do the decisions work?', 'What should I do now?', 'Am I winning?']
  };
}
/** What decisions are, when they come and what they cost. */
export function askSayDecisions(c: AskTable): AskSaid {
  const { s, foe } = c, next = ['What should I decide today?', 'What should I do now?', 'What is the plan for the next five days?'];
  if (!s.rules.contest) return askSayDecision(c);
  return {
    title: 'Once a season something happens that both sides answer.',
    blocks: [
      askFacts([
        askRow('When', 'on the third, fourth or fifth day of a season; the Plan tab shows which'), askRow('The answers', `three to choose from; you and ${foe} each choose for yourselves`), askRow('It takes', 'no action, unless the answer says so'),
        askRow('No answer', 'changes nothing'), askRow('Where', 'in the Adviser tab on that day, with the win chance each answer leads to')
      ]), ...(askNextDecision(s) === '' ? [] : [askText(askNextDecision(s))])
    ], next
  };
}

// ---- Regions ---------------------------------------------------------------------------------------------------------

/** What it takes to hold a region, and what that brings. */
function askSayTaking(c: AskTable, region: number, words = ''): AskSaid {
  const { s, scene, foe } = c, { lead, push, once } = s.rules.contest!, name = atlasRegionName(s, region), more = lead - askGrip(s, region), times = Math.ceil(more / push), price = kernelBackingPrice(s, 0), trip = askTrip(s, region), open = atlasOpen(s, region).length, wait = scene.wait !== '';
  const backs = Array.from({ length: once ? 1 : times }, (): KernelMove => ({ t: 'back', region })), trial = wait ? null : askPlayed(c, '', [...trip, ...backs], true), button = wait ? [] : [askButton(c, trip[0] ?? backs[0])], next = ['Which region should I take next?', 'How does influence work?', 'What should I do now?'];
  const late = once && times > s.rules.totalDays - s.day - (s.turn !== 0 || trial?.said === null ? 1 : 0); // today counts as long as it can still be backed today
  const lasts = ASK_FOR_EVER.test(` ${words} `), won = `${atlasMany(open, 'site')} ${open === 1 ? 'is' : 'are'} open there, and each one won adds 1: ${name} takes ${more} more`; // "if I win all of them, is it mine for ever?"
  return {
    title: lasts ? `Not for ever: ${name} is yours only while you lead by ${lead} there.` : late ? `Too late for ${name} by backing alone: it takes ${more} more influence.` : `${name} takes ${more} more influence: back it ${askTimes(times, once)}${price > 0 ? `, ${atlasCash(times * price)}` : ''}${open > 0 ? ', or win sites there' : ''}.`,
    blocks: [
      askFacts([
        askRow('Influence', `${askGripOf(c, region)}; a lead of ${lead} holds it`), askRow('A site you win', open > 0 ? `adds 1; ${atlasMany(open, 'site')} ${open === 1 ? 'is' : 'are'} open there${open >= more ? `, and ${open === more ? (open === 1 ? 'winning it' : 'winning all of them') : `winning ${more} of them`} takes it` : `, not enough without backing`}` : 'adds 1, but none is open there now'), askRow('One backing', `adds ${push}${price > 0 ? ` for ${atlasCash(price)} and an action` : ' for an action and no money'}${once ? '; once a day is the most' : ''}`),
        askRow('It pays', `${atlasCash(kernelIncome(s, region))} a night ${atlasUntil(s)}${askIsStar(s, region) ? ', as the star region' : ''}${kernelHolder(s, region) === 1 ? `; now ${foe} gets it` : ''}`), trip.length > 0 ? askRow('The trip', `${atlasCash(kernelFare(s, 0, region))}, ${atlasActions(s, trip[0])}`) : null, askAfterFading(c, region, more)
      ]), ...(lasts ? [askText(`${askForEver(c, region)[1]}${open === 0 ? '' : ` ${won}.`}`)] : []), askText(`Then it is yours until ${foe} has made up the lead, wherever you are.${s.sides[1].region === region ? ` ${foe} is there now, and that does not matter for taking it: only influence counts.` : ''}`), ...(trial ? [askText(trial.said ? `${once && times > 1 ? `Backing it once today${late ? '' : ', as a first step'}: ` : ''}${atlasChange(scene, scene.ahead, trial.said)}` : `${once ? 'Not today' : 'All of it today is not possible'}: ${trial.why}`)] : []), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next
  };
}

/** Which region is worth taking: what it pays until influence fades, against what backing it costs. */
function askSayNextRegion(c: AskTable): AskSaid {
  const { s, scene, foe, best } = c, { lead, push, once } = s.rules.contest!, here = s.sides[0].region, counts = s.rules.goal === 'regions', nights = kernelNightsLeft(s.rules, s.day), price = kernelBackingPrice(s, 0), next = ['How does influence work?', 'Is my region safe?', 'What should I do now?'];
  const free = askMapped(s).filter(i => kernelHolder(s, i) !== 0), all = free.map(i => { const times = Math.ceil((lead - askGrip(s, i)) / push), fare = i === here ? 0 : kernelFare(s, 0, i), theirs = kernelHolder(s, i) === 1; return { i, times, fare, theirs, cost: times * price + fare, brings: kernelIncome(s, i) * Math.max(0, nights - (once ? times - 1 : 0)) * (theirs ? 2 : 1) }; }).filter(x => !once || x.times <= s.rules.totalDays - s.day).sort((a, b) => (counts ? a.cost - b.cost : b.brings - b.cost - (a.brings - a.cost)));
  if (all.length === 0) return { title: free.length === 0 ? 'You hold every region already.' : 'Too late: backing alone takes no region any more.', blocks: [askText(free.length === 0 ? askStanding(c) : 'Backing works once a day, and every other region needs it more often than there are days left. Only sites you win there could still do it.')], next: ['Is my region safe?', 'What should I do now?'] };
  const wanted = best?.t === 'back' ? best.region : best?.t === 'travel' && kernelHolder(s, best.to) !== 0 ? best.to : null, pays = counts || wanted !== null || all[0].brings > all[0].cost, top = wanted ?? all[0].i, wait = scene.wait !== '';
  const rows = all.slice(0, 3).map(x => askRow(atlasRegionName(s, x.i), `back it ${askTimes(x.times, once)}${price > 0 ? `, ${atlasCash(x.times * price)}${x.fare > 0 ? ` and ${atlasCash(x.fare)} for the trip` : ''}` : x.fare > 0 ? `, ${atlasCash(x.fare)} for the trip` : ''}; ${atlasCash(kernelIncome(s, x.i))} a night${askIsStar(s, x.i) ? ' as the star region' : ''}${x.theirs ? `, now to ${foe}` : ''}`, wait || (x.i === here && once && kernelBackedToday(s.sides[0], here)) ? undefined : askShort(c, x.i === here ? { t: 'back', region: x.i } : { t: 'travel', to: x.i }, x.i === here ? 'Back it' : 'Travel')));
  return {
    title: pays ? `${atlasRegionName(s, top)} next.` : 'None just for its income now: backing one costs more than it still pays.',
    blocks: [askText(counts ? `The side that holds more regions at the end wins this match. The cheapest ones to take now:` : `What a region pays counts ${atlasUntil(s)}. Sites you win there make it cheaper: each one adds 1 to your influence.`), askFacts(rows)], offers: askOffers(rows), next
  };
}

/** Which regions both sides hold, and what the map pays tonight. */
function askSayHoldings(c: AskTable): AskSaid {
  const { s, foe } = c, t = s.rules.tables, all = t.regions.map((_, i) => i), of = (seat: KernelSeat): number[] => all.filter(i => kernelHolder(s, i) === seat), mine = of(0), theirs = of(1), [pays, itPays] = kernelLandPay(s), names = (list: readonly number[]): string => atlasList(list.map(i => (mine.length + theirs.length > 5 ? t.regions[i] : atlasRegionName(s, i)))); // many regions: as they stand on the map
  const owned = (seat: KernelSeat): string => atlasList(all.filter(i => s.owners[i] === seat).map(i => t.business[i].name)), row = (i: number): AtlasRow => askRow(atlasRegionName(s, i), `${askGripOf(c, i)}; ${atlasCash(kernelIncome(s, i))} a night${askIsStar(s, i) ? ' as the star region' : ''}`);
  return {
    title: `You hold ${mine.length === 0 ? 'no region' : names(mine)}; ${foe} holds ${theirs.length === 0 ? 'none' : names(theirs)}.`,
    blocks: [askFacts([...mine.map(row), ...theirs.map(row), owned(0) !== '' ? askRow('Your businesses', owned(0)) : null, owned(1) !== '' ? askRow(`${foe}'s businesses`, owned(1)) : null, askRow('Tonight the map pays', `you ${atlasCash(pays)}, ${foe} ${atlasCash(itPays)}`)]), askText(atlasHoldingRule(s))],
    next: ['Which region should I take next?', ...(mine.length > 0 ? ['Is my region safe?'] : ['What is a region good for?']), 'What should I do now?']
  };
}

/** Whether the other side can end the player's hold on a region, and what the turn of the season leaves of it. */
function askSaySafe(c: AskTable, region: number | null): AskSaid {
  const { s, scene, foe } = c, { lead, push, keep, once } = s.rules.contest!, side = s.sides[1], price = kernelBackingPrice(s, 1), held = s.rules.tables.regions.map((_, i) => i).filter(i => kernelHolder(s, i) === 0), list = region === null ? held : held.filter(i => i === region), next = [`What will ${foe} do next?`, 'Which region should I take next?', 'What should I do now?'];
  if (list.length === 0) return region === null ? { title: 'You hold no region, so there is none to lose.', blocks: [askText(atlasHoldingRule(s))], next } : { title: `You do not hold ${atlasRegionName(s, region)}: ${askHeld(c, region)}.`, blocks: [askFacts(askLandRows(c, region))], next: [`How do I take ${atlasRegionName(s, region)}?`, ...next.slice(1)] };
  const rows = list.map(i => {
    const need = askGrip(s, i) - lead + 1, there = side.region === i, fare = there ? 0 : kernelFare(s, 1, i), moves = s.rules.actions[1] - (there ? 0 : kernelMoveActions(s, 1, { t: 'travel', to: i }));
    const backs = Math.max(0, Math.min(once ? 1 : moves, moves, price > 0 ? Math.floor((side.cash - fare) / price) : moves)), wins = Math.min(moves - backs, atlasOpen(s, i).length); // the most it could do in one turn
    return { i, need, there, chance: scene.heading.find(h => h.region === i)?.chance ?? 0, soon: backs * push + wins >= need };
  }).sort((a, b) => a.need - b.need || b.chance - a.chance), risk = rows.find(x => x.soon && (x.there || x.chance >= 0.2)), day = askFades(s);
  const stays = day === null ? [] : list.filter(i => kernelFaded(s.sides[0].influence[i], keep) - kernelFaded(s.sides[1].influence[i], keep) >= lead), names = (all: readonly number[]): string => atlasList(all.map(i => atlasRegionName(s, i)));
  return {
    title: risk ? `${foe} ${risk.there ? 'is there and' : 'may go there and'} could end your hold on ${atlasRegionName(s, risk.i)} on its next turn.` : `For now: ${foe} is in ${atlasRegionName(s, side.region)} and ${rows.some(x => x.there) ? 'cannot end your hold in one turn' : 'has to travel first'}.`,
    blocks: [
      askFacts(rows.slice(0, 4).map(x => askRow(atlasRegionName(s, x.i), `${askGripOf(c, x.i)}; ${x.need} more for ${foe} would end your hold${x.there ? ', and it is there now' : x.chance >= 0.08 ? `; ${atlasPercent(x.chance)} likely to go there next` : ''}`))),
      ...(day === null ? [] : [askText(`On day ${day} ${kernelFadingShare(keep)} of all influence fades. As it stands now, ${stays.length === 0 ? `you would not hold ${list.length === 1 ? 'it' : 'any of them'} any more` : stays.length === list.length ? `you would still hold ${list.length === 1 ? 'it' : 'all of them'}` : `you would only hold ${names(stays)}`} then.`)]), askText(`A site you win there adds 1 to your lead, backing adds ${push}${once ? ' once a day' : ''}. You have to be there for both. With a lead below ${lead} nobody holds a region, and nobody is paid for it.`)
    ], next
  };
}

/** How to keep the other side out of a region, or to end its hold. */
function askSayKeepOut(c: AskTable, region: number): AskSaid {
  const { s, scene, foe } = c, { lead, push, once } = s.rules.contest!, name = atlasRegionName(s, region), holder = kernelHolder(s, region), here = s.sides[0].region === region, likely = scene.heading.find(h => h.region === region)?.chance ?? 0;
  if (holder === 0) return askSaySafe(c, region);
  const n = holder === 1 ? 1 - lead - askGrip(s, region) : lead + askGrip(s, region), button = scene.wait === '' ? [askButton(c, here ? { t: 'back', region } : { t: 'travel', to: region })] : [];
  return {
    title: holder === 1 ? `${foe} holds ${name} already: ${n} more influence of yours ends that.` : `${foe} needs ${n} more influence to hold ${name}.`,
    blocks: [
      askFacts([askRow('Influence', `${askGripOf(c, region)}; a lead of ${lead} holds it`), askRow('It pays', `${atlasCash(kernelIncome(s, region))} a night ${atlasUntil(s)}${askIsStar(s, region) ? ', as the star region' : ''}`), askRow(foe, s.sides[1].region === region ? 'is there now' : likely >= 0.08 ? `${atlasPercent(likely)} likely to go there next` : `is in ${atlasRegionName(s, s.sides[1].region)}`)]),
      askText(`Every point of yours there counts against it. A site you win adds 1 and is closed to ${foe}, too; backing adds ${push}${askBackingFor(s)}${once ? ', once a day' : ''}.`), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next: ['Which region should I take next?', 'How does influence work?', 'What should I do now?']
  };
}

/** What holding a region is good for. */
function askSayRegionWorth(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, contest = s.rules.contest!, counts = s.rules.goal === 'regions', now = kernelRise(s.rules, contest.income, s.chapter), later = contest.income.map((_, i) => ({ i, pay: kernelRise(s.rules, contest.income, i) })).filter(x => x.i > s.chapter && x.i * 7 + 1 < s.rules.totalDays), ground = Math.round(contest.ground * 100);
  return {
    title: / (both|same|share|shared|together|two of us) /.test(` ${r.words} `) ? 'Only one side can hold a region.' : counts ? 'Regions decide this match, and they pay every night, too.' : `It pays every night: ${atlasCash(now)} now.`,
    blocks: [
      askFacts([
        contest.star > 1 && s.star >= 0 ? askRow('The star region', `${atlasRegionName(s, s.star)} pays ${atlasCash(kernelIncome(s, s.star))} a night ${atlasUntil(s)}`) : null, later.length > 0 ? askRow('Later', later.map(x => `${atlasCash(x.pay)} from day ${x.i * 7 + 1}`).join(', ')) : null,
        ground > 0 ? askRow('Odds', `${ground} points better for you at its sites, and ${ground} worse for the other side`) : null
      ]), askText(atlasHoldingRule(s))
    ],
    next: ['Which region should I take next?', 'Is my region safe?', 'What should I do now?']
  };
}

/** The answers about regions where influence holds them. Null = the usual one fits. */
export function askContestRegion(c: AskTable, r: AskRequest): AskSaid | null {
  const { s, scene } = c, here = s.sides[0].region, region = askWhere(c, r), name = atlasRegionName(s, region);
  switch (r.about) {
    case 'influence': return askSayInfluence(c);
    case 'star': return askSayStar(c, r);
    case 'back': return askSayBacking(c, r);
    case 'business': return askSayBusiness(c, r);
  }
  if (!atlasByInfluence(s)) return null;
  switch (r.about) {
    case 'mine': return askSayHoldings(c);
    case 'who': return r.region === null ? askSayHoldings(c) : { title: `${name}: ${askHeld(c, region)}.`, blocks: [askFacts(askLandRows(c, region)), askText(atlasHoldingRule(s))], next: [kernelHolder(s, region) === 0 ? 'Is my region safe?' : `How do I take ${name}?`, 'Which regions do I own?', 'What should I do now?'] };
    case 'worth': return askSayRegionWorth(c, r);
    case 'which': return askSayNextRegion(c);
    case 'take': return r.region === null ? askSayNextRegion(c) : kernelHolder(s, region) === 0 ? { ...askSaySafe(c, region), title: `You hold ${name} already.` } : askSayTaking(c, region, r.words);
    case 'safe': return r.region !== null && kernelHolder(s, r.region) !== 0 && !c.alone ? askSayComing(c, r) : askSaySafe(c, r.region); // "does he take it when I leave?"
    case 'stop': return askSayKeepOut(c, r.region ?? scene.heading[0]?.region ?? here);
    default: return null;
  }
}
