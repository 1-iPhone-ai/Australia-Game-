// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { MERCY_RATIO, MERCY_STREAK_DAYS } from '../rival/match-flow';
import { type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { kernelCopy, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelBackingPrice, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder, kernelIncome, type KernelMove, kernelRefusal,
  kernelStakeLimit,
} from '../../kernel/play';
import { MIND_STEADY } from '../../mind/forage';
import { mindCourse, mindNormal } from '../../mind/outlook';
import { mindFoe } from '../../mind/forecast';
import { atlasCash, atlasList, atlasMany, atlasOffer, atlasPlus, atlasStakes, atlasValue } from '../play/atlas-quotes';
import {
  atlasAbout, atlasBetween, atlasChance, atlasChoices, atlasFinish, atlasGoalWords, atlasLead, atlasLong, atlasOpen, atlasPoints, atlasRecipes,
  atlasRegionName, atlasStepsOf, atlasTenths, atlasWorth,
} from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import { type AskRequest } from './ask-request';
import {
  askAttempted, askButton, askCounts, askDo, askEnded, askFacts, askFails, askHead, askLower, askMapped, askNextSeason, askOffer, askOffers, askPace,
  askRow, type AskSaid, askShort, askSite, askStanding, type AskTable, askText,
} from './ask-parts';
import { askByDay, askFirst, askSayBecause, askSayPlan, askWaiting } from './ask-moves';
import { askLandPrices, askSaySite } from './ask-map';
import { askExplain, askTalentsOf } from './ask-rules';
import { askSeek } from './ask-screen';
import { askAimed, askAimStands } from './ask-aim';
// </imports>
// ============================================================================
// ASK: IS IT DECIDED, CAN IT BE REACHED, IS THE RISK WORTH IT
// ============================================================================
// How open the match still is, what doing nothing more would lead to, whether a sum is within reach, and what an attempt
// risks against what it brings. Every number comes from the one forecast or from the rulebook.
// ============================================================================

/** The match when the player does nothing any more: the days pass, the other side goes on. In a match for regions there is no chance, only who would hold how many. */
export function askIdle({ s, scene }: AskTable): { readonly chance: number | null; readonly end: readonly [number, number] } {
  const x = Object.assign(kernelCopy(s), { rules: { ...s.rules, limited: true, actions: [0, s.rules.actions[1]] as const, extraAllowed: false } });
  x.sides[0].used = 0; x.sides[0].granted = 0;
  if (s.rules.goal !== 'regions') { const { chance, end } = scene.foresee(x, undefined, true); return { chance, end }; }
  const { today, later } = atlasLong(scene, 'the course without another move', () => mindCourse(x, MIND_STEADY, mindFoe(s, scene.level ?? 'medium'))), last = later.gains[later.gains.length - 1], all = s.rules.tables.regions.length, of = (seat: KernelSeat): number => Math.max(0, Math.min(all, Math.round(kernelGoalValue(s, seat, 'regions') + today.gain[seat] + last[seat])));
  return { chance: null, end: [of(0), of(1)] };
}
/** The same in words, for the end of a row. */
export function askIdleSays(c: AskTable): string {
  const { chance, end } = askIdle(c);
  return chance === null ? `${c.foe} would likely hold ${atlasMany(end[1], 'region')} at the end, you ${end[0]}` : `${atlasChance(chance)} to win`;
}
const askFar = (c: AskTable): number => Math.max(1, c.s.rules.totalDays - c.s.day);
/** Ways a match ends before its last evening. */
export const askEarlyEnd = (s: KernelState): string => `It ends before that only when one side is below ${atlasCash(BANKRUPTCY_THRESHOLD)} for ${BANKRUPTCY_STREAK_DAYS} nights in a row${s.rules.mercy ? `, or when one side has ${MERCY_RATIO} times as much as the other for ${MERCY_STREAK_DAYS} nights` : ''}.`;

/** Whether the match is decided already: for the one who is ahead and for the one who is behind. */
export function askSayCatch(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe, best } = c, { ahead } = scene, last = s.rules.totalDays - 1, days = askFar(c), text = ` ${r.words} `, rest = days > 1 ? 'Play the rest of the match for me' : 'What should I do on the last day?';
  if (s.over) return { ...askEnded(c), next: ['How do I start a new match?'] };
  if (alone || ahead.chance === null) return { title: scene.aim ? askAimStands(scene) : 'Nobody plays against you: only your own result counts.', blocks: [askText(askStanding(c)), askText(`The match runs until the evening of day ${last}. ${askEarlyEnd(s)}`)], next: ['What is the plan for the next five days?', 'How much will I have at the end?', 'What should I do now?'] };
  const p = ahead.chance, wins = `you win ${atlasChance(p)} of the time from here`, lead = Math.round(atlasLead(s, scene.rival)), end = ahead.ahead[ahead.ahead.length - 1], anew = / (new|another|fresh|restart|again|quit|give|surrender|resign|start|reset|abandon) /.test(text), button = best && scene.wait === '' ? askFirst(c) : [];
  const sits = scene.wait === '' && / (spam|spamming|stop|stopping|relax|chill|coast|coasting|nothing|skip|skipping|idle|afk|lean back|sit|sits|sitting|just (end|press|pass|click|wait|sleep)|end (the |my )?(day|days|turn|turns)|put (it|this) (away|down)) /.test(text) ? askIdle(c) : null, stops = sits?.chance ?? null, land = sits !== null && stops === null ? sits.end : null; // in a match for regions the evening of the last day is counted instead
  const way = sits === null && scene.wait === '' && (p < 0.5 || / (how|way|ways) /.test(text)) ? askByDay(atlasStepsOf(scene, 3, 40).steps) : []; // "still doable? How?"
  const title = land !== null ? `${land[0] > land[1] ? 'You could' : 'Not yet'}: if you only end the days from now on, you likely hold ${atlasMany(land[0], 'region')} at the end, and ${foe} ${land[1]}.` : stops !== null ? (stops >= 0.9 ? `You could: even if you only end the days from now on, you win ${atlasChance(stops)} of the time.` : `Not yet: if you only end the days from now on, you win ${atlasChance(stops)} of the time.`) : p >= 0.98 ? `As good as won: ${wins}.` : p >= 0.9 ? `Nearly safe: ${wins}.` : p >= 0.7 ? `Not decided yet, but you are the favourite: ${wins}.` : p >= 0.5 ? `Still open: ${wins}.` : p >= 0.3 ? `Still open, with ${foe} the favourite: ${wins}.` : p >= 0.1 ? `Hard, but still possible: ${wins}.` : `Only with a lot of luck: ${wins}.`;
  return {
    title,
    blocks: [
      askFacts([
        askRow('The lead now', lead === 0 ? 'level' : `${lead > 0 ? 'you' : foe}, by ${atlasValue(s, Math.abs(lead))}${lead < 0 && days > 1 && s.rules.goal !== 'regions' ? askPace(s, -lead, days, foe) : ''}`), end ? askRow('Your lead at the end', `likely ${atlasFinish(s, end[1], true)}; 8 in 10 land ${atlasBetween(s, end, true)}`) : null, scene.wait === '' && sits === null ? askRow('If you did nothing more', askIdleSays(c)) : null,
        sits !== null ? askRow('Played on as I would', `${atlasChance(p)} to win`) : null, askRow('The last day', days === 1 ? 'is today' : `is day ${last}: ${days} days left, today included`)
      ]),
      askText(`${days === 1 ? 'This evening decides.' : `Every day has to be ended until day ${last}, yours or by the Co-Pilot.`} ${askEarlyEnd(s)}${anew && p < 0.5 ? ` A new match can be started at any time; this one is given up with it, and it is not lost yet: ${p >= 0.1 ? `about ${Math.max(1, Math.round(p * 10))} of 10 like it are still won` : 'but only few like it are still won'}.` : ''}`), ...(button.length > 0 ? [askText(p >= 0.9 ? 'This keeps it so:' : 'The best next step:'), askDo(button)] : []),
      ...(way.length > 0 ? [askHead('How I would go on'), { kind: 'log' as const, rows: way }] : [])
    ],
    offers: button, next: p >= 0.5 ? [rest, `What will ${foe} do next?`, 'What should I do now?'] : ['How can I recover?', 'Why am I behind?', anew ? 'How do I start a new match?' : 'Which plan is best?']
  };
}

/** Whether a sum, or a number of points or regions, can still be reached. */
/** "2 more: Victoria for $550, then Tasmania for $1,170": the regions that are cheapest to add. */
function askNextLand({ s }: AskTable, more: number): string {
  const land = s.rules.contest ? null : askLandPrices(s).slice(0, Math.min(3, more));
  return `${more} more${!land || land.length === 0 ? '' : `: now ${atlasList(land.map(({ i, cost }) => `${atlasRegionName(s, i)} for ${atlasCash(cost)}`))}${land.length < more ? ' first' : ''}`}`;
}

export function askSayTarget(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, { goal } = s.rules, counted = goal === 'challenges' || goal === 'regions', target = counted ? r.count ?? null : r.amounts[0] ?? null, now = kernelGoalValue(s, 0, goal), days = askFar(c), next = ['What is the plan for the next five days?', 'How do I get more money fast?', 'What should I do now?'];
  if (scene.aim || s.over) return askSayPlan(c, { ...r, kind: 'plan', about: 'amount' });
  if (target === null) return counted && r.amounts.length > 0 ? { title: `This match counts ${atlasGoalWords(s)}, so I only work out those.`, blocks: [askText(`You have ${atlasCash(Math.floor(s.sides[0].cash))} now. ${askStanding(c)}`)], next } : askSayPlan(c, { ...r, kind: 'plan', about: 'amount' });
  const { own } = scene.ahead, likely = scene.ahead.end[0], width = own ? (own[2] - own[0]) / 2 / 1.2816 : Math.max(0.5, 0.25 * likely), p = mindNormal((likely - target) / Math.max(1e-6, width)), show = (n: number): string => atlasValue(s, Math.round(n)), about = atlasAbout(s, likely);
  const { values } = scene.past, from = Math.max(0, values.length - 6), seen = values.length - 1 - from, pace = seen > 0 ? (values[values.length - 1][0] - values[from][0]) / seen : null, needs = (target - now) / days, step = counted ? 1 : 10, daily = (n: number): string => atlasValue(s, Math.round(n / step) * step), button = best && scene.wait === '' ? [askButton(c, best)] : [];
  const title = now >= target ? `You have it already: ${show(Math.floor(now))}.` : `${p >= 0.9 ? 'Very likely' : p >= 0.6 ? 'Likely' : p >= 0.4 ? 'About even' : p >= 0.1 ? 'Only with good luck' : 'Out of reach'}: from here you finish with about ${about}.`;
  return {
    title,
    blocks: [
      askFacts([
        askRow('You have', show(Math.floor(now))), askRow('Likely at the end', `${about}${own ? `, mostly ${atlasBetween(s, own, false)}` : ''}`), now >= target ? null : goal === 'regions' ? askRow(`To reach ${show(target)}`, askNextLand(c, Math.ceil(target - now))) : askRow(`To reach ${show(target)}`, `you need about ${daily(needs)} a day for ${atlasMany(days, 'day')}`), pace === null || now >= target || goal === 'regions' ? null : askRow('So far you made', `about ${daily(pace)} a day${seen < values.length - 1 ? ` in the last ${seen} days` : ''}`)
      ]),
      askText(now >= target ? askStanding(c) : `${p >= 0.6 ? 'That is with average luck and the moves I would make.' : `That is with average luck. What helps most: use every action, and stake as much as the limit allows where the odds are good.`}${counted ? '' : ' Later days bring more than early ones, because prizes and stakes grow with your cash.'}`), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next
  };
}

// ---- What counts -----------------------------------------------------------------------------------------------------

/** Whether the size of the win matters, and where results are kept. */
export function askSayScore(c: AskTable): AskSaid {
  const { s, scene, alone, foe } = c, lead = Math.round(atlasLead(s, scene.rival)), journal = askSeek('Past matches', 'Find “Past matches”');
  return {
    title: alone ? 'Only your own result counts: there is nobody to beat.' : 'It does not matter by how much: whoever is ahead at the end wins.',
    blocks: [
      askFacts([alone || lead === 0 ? null : askRow('The lead now', `${lead > 0 ? 'you' : foe}, by ${atlasValue(s, Math.abs(lead))}`), askRow('What decides', atlasGoalWords(s)), askRow({ money: 'Win by $1 or by thousands', netWorth: 'Win by $1 or by thousands', regions: 'Win by 1 region or by 5', challenges: 'Win by 1 point or by 50' }[s.rules.goal], 'the same win')]),
      askText('There is no list of high scores to climb. If you want to compare your matches, switch on “Past matches” in the settings: it keeps your results and your bests on this device.'), askDo([journal])
    ],
    next: ['What is my best result so far?', 'Am I winning?', 'What should I do now?']
  };
}

/** Whether every region has to be visited, or held. */
export function askSayMust(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { aim } = scene, side = s.sides[0], been = askMapped(s).filter(i => (side.visited & (1 << i)) !== 0).length, all = askMapped(s).length, held = askMapped(s).filter(i => kernelHolder(s, i) === 0).length, land = s.rules.goal === 'regions', next = ['How do I win?', 'Where should I go?', 'What should I do now?'];
  if (aim) return askAimed(c, { ...r, kind: 'facts', about: aim.tour ? 'stamps' : 'goals' }) ?? { title: askAimStands(scene), blocks: [askText(askStanding(c))], next };
  return {
    title: land ? `Not all of them: ${alone ? 'every region you hold counts' : `more regions than ${foe} is enough`}.` : `You may go wherever you like: only ${atlasGoalWords(s)} decide${s.rules.goal === 'challenges' ? '' : 's'}.`,
    blocks: [
      askFacts([land ? askRow('You hold', `${held} of ${all}${alone ? '' : `, ${foe} ${kernelGoalValue(s, 1, 'regions')}`}`) : askRow('You have been to', `${been} of ${all}`), askRow(`Open sites in ${atlasRegionName(s, side.region)}`, String(atlasOpen(s, side.region).length))]),
      askText(land ? 'Visiting a region is not enough, you have to hold it. Which ones you hold does not matter.' : 'Nobody has to visit every region. A trip pays when the sites elsewhere are worth more than what is left here; it costs a fare, and it finds something to sell.')
    ], next
  };
}

/** What money is good for where something else decides the match. */
export function askSayMoneyUse(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, { goal } = s.rules, t = s.rules.tables, cash = Math.floor(s.sides[0].cash), limit = Math.max(...t.sites.map((_, k) => kernelStakeLimit(s, 0, k))), tie = s.rules.ties.find(x => x !== goal), next = ['What should I spend my money on?', 'How do I win?', 'What should I do now?'];
  const craft = atlasRecipes(s, '')[0], site = s.over ? undefined : atlasChoices(s, bet, scene.rival).find(x => x.move.t === 'challenge'), offer = site?.move.t === 'challenge' ? atlasOffer(s, site.move.site, site.move.stake) : null, points = goal === 'challenges';
  if ((goal === 'money' || goal === 'netWorth') && !scene.aim && !s.over && scene.wait === '' && / (spend|buy|nothing|rich|lying|around|use|useful|pointless|do with|invest) /.test(` ${r.words} `)) { // nothing left to spend it on
    const { contest } = s.rules, nights = s.rules.totalDays - s.day, here = s.sides[0].region, choices = atlasChoices(s, bet, scene.rival), firm = choices.find(x => x.move.t === 'invest'), back: KernelMove = { t: 'back', region: here }, land = atlasByInfluence(s), extra: KernelMove = { t: 'extra' }, open = atlasOpen(s, here).length, can = (move: KernelMove): boolean => kernelRefusal(s, 0, move) === null;
    const rows = [
      askRow('Stakes', `${atlasCash(limit)} on one attempt is the most${bet < limit ? `; you use ${atlasCash(bet)} now` : ''}`),
      s.rules.limited && s.rules.extraAllowed ? askRow('One more action today', `${atlasCash(kernelExtraPrice(s, 0))}: it pays when an open site here is left over${open > 0 ? `, and ${open} ${open === 1 ? 'is' : 'are'} open` : ', and none is open'}`, can(extra) && kernelActionsLeft(s, 0) < 1 ? askShort(c, extra, 'Buy') : undefined) : null,
      land ? askRow(`Backing ${atlasRegionName(s, here)}`, `${kernelBackingPrice(s, 0) > 0 ? atlasCash(kernelBackingPrice(s, 0)) : 'no money'}: safer against a loss of ${atlasCash(kernelIncome(s, here))} a night`, can(back) ? askShort(c, back, 'Back it') : undefined) : null,
      contest && contest.owners > 0 || s.rules.assets ? askRow('A business', firm ? firm.text : `none pays for itself any more: ${atlasMany(nights, 'night')} left`, firm ? askShort(c, firm.move, 'Do it') : undefined) : null
    ].filter((row): row is AtlasRow => row !== null);
    return { title: goal === 'money' ? 'Keep what you do not need: this match counts money, so your cash is your result.' : 'Cash counts as it is: net worth is your cash, your goods and your businesses, minus loans.', blocks: [askHead('What it can still do'), askFacts(rows), askText(askStanding(c))], offers: askOffers(rows), next: ['What should I do now?', 'Which plan is best?', 'What brings the most money?'] };
  }
  if ((goal === 'money' || goal === 'netWorth') && !scene.aim) return { title: goal === 'money' ? 'It is what decides: this match counts money.' : 'It counts: net worth is your cash, your goods and your businesses, minus loans.', blocks: [askText(askStanding(c))], next };
  return {
    title: `Only as a means: ${askCounts(c)}, and money is what wins them.`,
    blocks: [
      askFacts([
        askRow('You have', atlasCash(cash)), askRow('One attempt takes', `up to ${atlasCash(limit)}`), s.rules.limited && s.rules.extraAllowed ? askRow('One more action today', atlasCash(kernelExtraPrice(s, 0))) : null, atlasByInfluence(s) ? askRow('Backing a region', kernelBackingPrice(s, 0) > 0 ? atlasCash(kernelBackingPrice(s, 0)) : 'no money, only an action') : goal === 'regions' ? askRow('Holding a region', `the larger stake, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least`) : null
      ]),
      askText(`${cash >= 6 * limit ? 'You have enough for all of that: more money would not help you any more, so spend it on extra actions rather than keep it.' : cash >= 2 * limit ? 'You can pay for the next attempts. Money is worth earning as long as it pays for larger stakes and more actions.' : 'You have little of it now, so an attempt that pays well is worth more than its points alone.'}${tie === 'money' || tie === 'netWorth' ? ` If ${goal === 'regions' ? 'regions' : 'points'} end equal, ${tie === 'money' ? 'money' : 'net worth'} decides.` : ''}`),
      ...(craft && offer && points ? [askText(`The workshop wins no points. The best thing to make brings about ${atlasPlus(craft.rate)} for each action; ${atlasSiteAs(t.sites[offer.site].name)} brings ${atlasTenths(offer.chance * atlasPoints(s, offer.site))} points and ${atlasPlus(offer.worth)} on average.`)] : [])
    ], next
  };
}

// ---- What an attempt risks -------------------------------------------------------------------------------------------

/** The site a question about a risk means: the one that is named, the one with this stake or prize, or the adviser's own. */
function askRisked(c: AskTable, r: AskRequest): number | null {
  const { s, bet } = c, here = s.sides[0].region, open = atlasOpen(s, here);
  if (r.site !== null) return s.sides[0].closed[r.site] ? null : r.site;
  const near = r.amounts.length === 0 ? [] : open.flatMap(site => { const offer = atlasOffer(s, site, bet), gap = Math.min(...r.amounts.map(n => Math.min(Math.abs(n - offer.prize), 1e9))); return gap <= 0.03 * offer.prize ? [{ site, gap }] : []; }).sort((a, b) => a.gap - b.gap);
  return near[0]?.site ?? askSite(c, r);
}
/** More to lose than to win: whether an attempt is still worth it. */
export function askSayWorthIt(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, side = s.sides[0], site = askRisked(c, r), next = ['How much should I stake?', 'What is the safest option?', 'What should I do now?'];
  if (site === null) { // no site was named, and none is open here
    const open = t.sites.flatMap((_, k) => (side.closed[k] ? [] : [atlasOffer(s, k, bet)])).sort((a, b) => atlasWorth(s, b) - atlasWorth(s, a)), again = askNextSeason(s), top = open[0], said = askSaySite(c, { ...r, about: 'best' });
    return top ? { ...said, title: `No site is open here. The best one now: ${atlasSiteAs(t.sites[top.site].name)} in ${atlasRegionName(s, t.sites[top.site].region)}.` } : { ...said, title: `Every site is closed for you now${again === null ? ', and none opens again' : `: all open again on day ${again}`}.` };
  }
  const offer = askOffer(c, site, r.amounts.length > 0 && Math.abs(r.amounts[0] - bet) > 1 && kernelRefusal(s, 0, { t: 'challenge', site, stake: r.amounts[0] }) === null ? r.amounts[0] : null), { stake } = offer.move, place = t.sites[site], there = place.region === side.region;
  if (offer.chance >= 1) return { title: `Nothing is at risk at ${atlasSiteAs(place.name)}: it is a sure win.`, blocks: [askText(`${side.who.ability} makes it certain, so the ${atlasCash(stake)} cannot be lost.`)], next };
  // A site in another region costs a trip first. The trip serves all the open sites there, and may be what I advise anyway.
  const fare = there ? 0 : kernelFare(s, 0, place.region), others = there ? 0 : atlasOpen(s, place.region).filter(k => k !== site && atlasOffer(s, k, bet).worth > 0).length, going = c.best?.t === 'travel' && c.best.to === place.region, where = atlasRegionName(s, place.region);
  const even = stake / (stake + offer.prize), wins = Math.round(10 * offer.chance), less = atlasStakes(s, scene.stake).options.filter(x => x < stake).slice(-2).map(x => atlasOffer(s, site, x)), good = offer.worth > 0, trial = there && scene.wait === '' ? askAttempted(c, site, stake) : null, button = there && scene.wait === '' && good ? [askButton(c, offer.move)] : [];
  return {
    title: good && fare > 0 ? (going ? `Worth it: I would go to ${where} now anyway, and it brings ${atlasPlus(offer.worth)} on average there.` : offer.worth <= fare ? `Not for this site alone: it brings ${atlasPlus(offer.worth)} on average, and the trip to ${where} costs ${atlasCash(fare)}.` : `Worth it even with the trip: ${atlasPlus(offer.worth)} on average, and the fare is ${atlasCash(fare)}.`) : good ? `Worth it on average: it pays when it works more than ${atlasPercent(even)} of the time, and it works ${atlasPercent(offer.chance)}.` : `Not for the money: it would have to work more than ${atlasPercent(even)} of the time, and it works ${atlasPercent(offer.chance)}.`,
    blocks: [
      askHead(`${place.name}, ${atlasCash(stake)} staked`),
      askFacts([
        askRow(`It works, ${atlasPercent(offer.chance)}`, `you win ${atlasCash(offer.prize)} and keep the stake`), askRow(`It fails, ${askFails(offer.chance)}`, `you lose ${atlasCash(stake)}`), askRow('Ten such attempts', `about ${wins} win ${atlasCash(wins * offer.prize)}, ${10 - wins} lose ${atlasCash((10 - wins) * stake)}`), askRow('On average', atlasPlus(offer.worth)),
        fare > 0 ? askRow('The trip', `${atlasCash(fare)} to ${where} and an action${others > 0 ? `; ${atlasMany(others, 'more site')} worth trying ${others === 1 ? 'is' : 'are'} open there` : ''}`) : null,
        ...less.map(x => askRow(`With ${atlasCash(x.move.stake)}`, `wins ${atlasCash(x.prize)}, ${atlasPlus(x.worth)} on average`)), trial?.won && trial.lost && trial.won.chance !== null ? askRow('Your win chance', `${atlasChance(trial.won.chance)} if it works, ${atlasChance(trial.lost.chance!)} if not`) : null
      ]),
      askText(`The better the odds, the smaller the prize: above 50% a win pays less than the stake grows. ${good ? `A smaller stake risks less and wins less, at the same odds.${stake > 0.5 * side.cash ? ' This one is more than half of your cash, so I would take less.' : ''}` : 'Only what else it brings, like points or influence, could make up for that.'}`), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next
  };
}

/** An attempt that hardly changes the chance to win: why it is still advised, and what a failure costs then. */
export function askSayBother(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, t = s.rules.tables, { ahead } = scene, points = s.rules.goal === 'challenges', land = atlasByInfluence(s), site = r.site ?? (best?.t === 'challenge' ? best.site : askSite(c, r)), next = ['Can I still lose this match?', 'What is the plan until the end?', 'What should I do now?'];
  if (scene.wait !== '') return askWaiting(c);
  if (site === null || s.sides[0].closed[site] || ahead.chance === null) return askSayBecause(c, { ...r, about: '', of: null });
  const place = t.sites[site], trial = askAttempted(c, site), offer = askOffer(c, site), here = place.region === s.sides[0].region; if (ahead.chance < 0.5) next[0] = 'How can I recover?';
  const button = here ? [askButton(c, offer.move)] : [], idle = askIdleSays(c), p = ahead.chance, won = trial.won?.chance ?? null, lost = trial.lost?.chance ?? null;
  const same = won !== null && lost !== null && Math.round(100 * won) - Math.round(100 * lost) <= 2, cheap = points && lost !== null && Math.round(100 * lost) >= Math.round(100 * p) - 1;
  return {
    title: p >= 0.9 && same ? 'Because the match is nearly won: no single attempt changes much any more.' : p <= 0.1 && same ? 'Because the match is nearly lost: one attempt alone does not turn it.' : cheap ? `Nearly free for the result: a failure costs the ${atlasCash(offer.move.stake)}, no points.` : same ? 'Because one attempt is only a small part of the match.' : `It does change something: ${won === null ? askStanding(c) : `${atlasChance(won)} if it works, ${atlasChance(lost!)} if not.`}`,
    blocks: [
      askFacts([
        askRow('Win chance now', atlasChance(p)), won === null ? null : askRow('If it works', `${atlasChance(won)}; ${atlasPlus(offer.prize)}${points ? ` and ${atlasMany(atlasPoints(s, site), 'point')}` : ''}`), lost === null ? null : askRow('If it fails', `${atlasChance(lost)}; ${atlasPlus(-offer.move.stake)}`),
        askRow('It is worth', `${points ? `${atlasTenths(offer.chance * atlasPoints(s, site))} points and ` : ''}${atlasPlus(offer.worth)} on average`), askRow('If you did nothing more until the end', idle)
      ]),
      askText(`${p >= 0.9 && same ? 'The chance is so high because it already counts on you to go on like this. Leave out one move and nothing happens; leave out all of them, and it is a different match.' : points || s.rules.goal === 'regions' ? `Money does not decide this match, so a lost stake only hurts when it is missing for the next attempts.${land ? ` A win also adds 1 to your influence in ${atlasRegionName(s, place.region)}.` : ''}` : 'Many small steps like this one make the difference at the end.'}`), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next
  };
}

// ---- Two characters --------------------------------------------------------------------------------------------------

/** What each side's character can do that the other one cannot. */
export function askSayBothSides(c: AskTable): AskSaid {
  const { s, alone, foe } = c, [me, it] = s.sides, names = ['strength', 'charisma', 'luck', 'intelligence'], better = (a: number, b: number): string => atlasList(names.filter((_, i) => s.sides[a].stats[i] > s.sides[b].stats[i])), next = ['How does my ability work?', `Does ${foe} cheat?`, 'Is my character a good choice?'];
  if (alone) return askExplain(c, 'ability');
  const [first] = askTalentsOf(it.who, false).split(/(?<=\.) /);
  return {
    title: first === '' || first === undefined ? `${foe} has no strength you do not have.` : `${foe}: ${askLower(first)}`,
    blocks: [
      askFacts([askRow(`${foe}, level ${it.level}`, askTalentsOf(it.who, false) || 'nothing special'), better(1, 0) === '' ? null : askRow('It is better in', better(1, 0)), askRow(`You, the ${me.who.name}, level ${me.level}`, askTalentsOf(me.who, true) || 'nothing special'), better(0, 1) === '' ? null : askRow('You are better in', better(0, 1))]),
      askText(`The characters are different on purpose, and each has something the others lack. Everything else is the same for both sides: the rules, the prices, the dice.${s.over ? '' : ' You choose yours before a match.'}`)
    ], next
  };
}
