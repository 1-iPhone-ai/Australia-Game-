// <imports> written by `npm run imports`: do not edit this block
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasMove, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { RULE_STREAK_PAY } from '../../kernel/arithmetic';
import { kernelCopy, kernelNightsLeft, type KernelState } from '../../kernel/state';
import { kernelActionsLeft, kernelBackedToday, kernelBackingPrice, kernelFare, kernelHolder, kernelIncome, type KernelMove, kernelMoveActions, kernelRefusal } from '../../kernel/play';
import { kernelExpect, type KernelSpread } from '../../kernel/expect';
import { atlasCash, atlasList, atlasMany, atlasOffer, type AtlasOffer, atlasPlus, atlasSales } from '../play/atlas-quotes';
import {
  atlasAbout, atlasBagWorth, atlasChance, atlasChoices, atlasEnding, atlasGoods, atlasMoveOf, atlasOpen, type AtlasPaying, atlasPoints, atlasReason,
  atlasRecipes, atlasRegionName, atlasSameMove, atlasStepsOf, atlasTenths,
} from '../play/atlas-view';
import { type AskRequest } from './ask-request';
import {
  askAttempted, askButton, askCountsMoney, askDo, askFacts, askLastDay, askLower, askMapped, askMoved, askNextSeason, askOffers, askPlayed, askPriceIn,
  askRow, type AskSaid, askSaleIn, askShort, type AskTable, askText, askTrial, type AskTrial, askUpper, askWould,
} from './ask-parts';
import { ASK_END_DAY, askFree, askMain, askSaleButton, askSayBecause, askSayLeft, askWaiting } from './ask-moves';
import { askSayGoods, askSayMake, askSayRegion, askSaySite } from './ask-map';
import { askEasy } from './ask-contest';
// </imports>
// ============================================================================
// ASK: THIS MOVE OR THAT ONE
// ============================================================================
// The adviser says one thing and somebody has another one in mind: both side by side, with what each brings and what
// decides between them. Then the smaller questions of the same kind: leave a region or stay, keep a good or sell it,
// the whole of today in its order, and the one button to press.
// ============================================================================

/** What is set against each other: a site, or a region to travel to. */
interface AskThing { readonly name: string; readonly site: number | null; readonly region: number; readonly move: KernelMove }

/** A site with the stake the adviser would take, or a trip. */
function askThing(c: AskTable, choices: readonly AtlasPaying[], site: number | null, region: number): AskThing {
  const { s, bet } = c, t = s.rules.tables, name = site !== null ? t.sites[site].name : atlasRegionName(s, region);
  if (region !== s.sides[0].region) return { name, site, region, move: { t: 'travel', to: region } };
  const own = choices.find(x => x.move.t === 'challenge' && x.move.site === site)?.move;
  return { name, site, region, move: own ?? (site !== null ? atlasOffer(s, site, bet).move : { t: 'work' }) };
}
const askThingOffer = (c: AskTable, x: AskThing): AtlasOffer | null => (x.site === null ? null : atlasOffer(c.s, x.site, x.move.t === 'challenge' ? x.move.stake : c.bet));
/** What an attempt brings on average on the goal of the match, and in words. */
const askMean = (s: KernelState, offer: AtlasOffer): number => (s.rules.goal === 'challenges' ? offer.chance * atlasPoints(s, offer.site) : offer.worth);
export const askMeanSays = (s: KernelState, offer: AtlasOffer): string => (s.rules.goal === 'challenges' ? `${atlasTenths(askMean(s, offer))} points` : atlasPlus(offer.worth));
/** The open sites of a region, best first. */
export const askOpenOffers = (c: AskTable, region: number): AtlasOffer[] => atlasOpen(c.s, region).map(site => atlasOffer(c.s, site, c.bet)).sort((a, b) => askMean(c.s, b) - askMean(c.s, a));
/** What a region has to offer: "3 open sites, the best worth +$993; pays $1,400 a night". */
export function askPlaceSays(c: AskTable, region: number, land = true): string {
  const { s, foe } = c, open = askOpenOffers(c, region), pays = s.rules.contest && s.rules.contest.lead > 0 ? kernelIncome(s, region) : 0, holder = kernelHolder(s, region);
  return `${open.length === 0 ? 'no open site' : `${atlasMany(open.length, 'open site')}, the best worth ${askMeanSays(s, open[0])}`}${land && pays > 0 ? `; ${holder === null ? 'nobody gets its' : `pays ${holder === 0 ? 'you' : foe}`} ${atlasCash(pays)} a night${holder === null ? ' yet' : ''}` : ''}`;
}
/** One of the two as a row with its button. */
function askThingRow(c: AskTable, choices: readonly AtlasPaying[], x: AskThing, main: boolean, quiet = false): AtlasRow {
  const { s } = c, offer = askThingOffer(c, x), points = s.rules.goal === 'challenges', fare = x.region === s.sides[0].region ? 0 : kernelFare(s, 0, x.region), rate = choices.find(y => atlasSameMove(y.move, x.move))?.rate;
  const trip = x.region === s.sides[0].region ? '' : `; the trip ${fare > 0 ? `costs ${atlasCash(fare)}` : 'is free'}`, each = quiet || rate === undefined || points || (offer && x.region === s.sides[0].region && !s.rules.contest) ? '' : `; about ${atlasPlus(rate)} for each action`;
  const text = offer ? `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points ? ` and ${atlasMany(atlasPoints(s, offer.site), 'point')}` : ''}: ${askMeanSays(s, offer)} on average` : askPlaceSays(c, x.region);
  return askRow(x.name, `${text}${trip}${each}`, kernelRefusal(s, 0, x.move) === null ? askShort(c, x.move, main ? 'Do it' : x.move.t === 'travel' ? 'Travel' : 'Try it') : undefined);
}

/** The match after both attempts, on average; null when the rulebook refuses one of them. An ability that helped the first one is used up: the second is looked at again. */
function askAfterBoth(s: KernelState, first: AtlasOffer, second: AtlasOffer): KernelState | null {
  const x = kernelCopy(s);
  for (const { site, move: { stake } } of [first, second]) { const { move } = atlasOffer(x, site, stake); if (kernelRefusal(x, 0, move) !== null) return null; kernelExpect(x, 0, move, { v: [0, 0], strict: true }); }
  return x;
}
/** Two sites where the player stands: what speaks for the first one, and whether only the order differs. */
function askTwoHere(c: AskTable, a: AtlasOffer, b: AtlasOffer): { readonly both: boolean; readonly more: boolean; readonly text: string } {
  const { s } = c, t = s.rules.tables, side = s.sides[0], left = Math.floor(Math.min(99, kernelActionsLeft(s, 0))), [A, B] = [atlasSiteAs(t.sites[a.site].name), atlasSiteAs(t.sites[b.site].name)], points = s.rules.goal === 'challenges', more = askMean(s, a) > askMean(s, b) * 1.02 + (points ? 0.02 : 2);
  const orders = left >= 2 ? [askAfterBoth(s, a, b), askAfterBoth(s, b, a)] : [null, null], value = (x: KernelState): number => (points ? x.sides[0].points : x.sides[0].cash), gain = orders[0] && orders[1] ? value(orders[0]) - value(orders[1]) : 0, both = orders[0] !== null || orders[1] !== null;
  const row = side.streak, rises = (RULE_STREAK_PAY[Math.min(10, row + 2)] ?? 0) > (RULE_STREAK_PAY[Math.min(10, row + 1)] ?? 0);
  const why = b.chance >= 1 && a.chance < 1 && both ? `${side.who.ability} stays ready while you try ${A}, because it only counts for a site of ${askEasy(side.who.talents.sure)}. And it makes only one site a day certain: after the first one the others fall back to their own odds.`
    : a.chance < 1 && b.chance < 1 && a.chance < b.chance - 0.005 && more ? `The lower the odds, the more a win pays: ${A} fails more often and still brings more on average.`
      : !more && both && rises && b.prize > a.prize ? 'You are winning in a row, and each further win pays a little more. So the larger prize comes last.'
        : more ? `${askUpper(A)} brings more, so it comes first: every attempt tires you a little, and that costs the larger one more.` : both ? 'They are worth about the same, so hardly anything hangs on the order.' : `${askUpper(A)} is the better use of ${left >= 2 ? 'your cash' : 'the action you have left'}.`;
  const order = !both ? ` ${left >= 2 ? 'Your cash is not enough for both stakes today.' : `You have ${left < 1 ? 'no action' : 'one action'} left today, so only one of them fits.`} ${s.rules.contest?.shared ? 'The other one stays open unless the other side wins it.' : 'The other one stays open for you.'}` : ` Both are open here, and you have ${atlasMany(left, 'action')} left: you can try both today.`;
  const show = (n: number): string => (points ? `${atlasTenths(n)} points` : atlasCash(n)), worthIt = points ? 0.05 : 5;
  return { both, more, text: `${why}${order}${!both ? '' : gain >= worthIt ? ` ${askUpper(A)} first brings about ${show(gain)} more in all than the other way round.` : gain <= -worthIt ? ` Your order is as good: ${B} first even brings about ${show(-gain)} more in all today.` : ' In all, either order brings the same.'}` };
}
/** Two trips, or a trip and something here: what speaks for the first one. */
function askTwoPlaces(c: AskTable, a: AskThing, b: AskThing): string {
  const { s, foe } = c, here = s.sides[0].region, { contest } = s.rules, close = askNextSeason(s), still = close === null ? 'until the end' : `until day ${close}`;
  const quiet = b.region !== here && atlasOpen(s, b.region).length === 0 && contest !== null && contest.lead > 0 ? kernelIncome(s, b.region) : 0, short = quiet > 0 ? Math.max(0, contest!.lead - (s.sides[0].influence[b.region] - s.sides[1].influence[b.region])) : 0;
  if (quiet > 0) return `Nothing is open in ${b.name}: a trip there is for the land. It pays its holder ${atlasCash(quiet)} a night${b.region === s.star && contest!.star > 1 ? ', double as the star region' : ''}, and ${short > 0 ? `${short} more influence of yours would hold it` : 'you hold it already'}.`;
  if (a.region === here && b.region !== here) return `${b.name} costs a trip and an action first. ${contest?.shared ? `What is open there can still be won by ${foe}` : 'What is open there waits for you'}, and what is left here is worth more now.`;
  if (b.region === here) return `${b.site !== null ? `${b.name} stays open for you ${still}${contest?.shared ? `, unless ${foe} wins it` : ''}. But for` : atlasOpen(s, here).length > 0 ? `Whatever is open here stays open ${still}. But for` : 'For'} each action the trip brings more, with everything that is open there.`;
  const [x, y] = [a, b].map(z => ({ open: askOpenOffers(c, z.region).length, fare: kernelFare(s, 0, z.region), pays: contest && contest.lead > 0 ? kernelIncome(s, z.region) : 0, holder: kernelHolder(s, z.region) }));
  const pros = [x.open > y.open ? `${atlasMany(x.open, 'open site')} instead of ${y.open === 0 ? 'none' : y.open}` : '', x.fare < y.fare - 20 ? `a trip that costs ${atlasCash(y.fare - x.fare)} less` : '', x.pays > y.pays ? `${atlasCash(x.pays)} a night for whoever holds it instead of ${atlasCash(y.pays)}` : '', contest && x.holder === null && y.holder === 1 ? `nobody holds it, while ${foe} holds ${b.name}` : ''].filter(text => text !== '');
  return `${pros.length > 0 ? `${a.name} has ${atlasList(pros)}. ` : `Both are close. I play each trip on for some days, and the way on from ${a.name} goes better. `}The number on the map only shows the best site of a region: not the fare, and not what else is open there.`;
}

/** Why the adviser's move and not what somebody names: one against the other. */
export function askSayNot(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, bet } = c, t = s.rules.tables, side = s.sides[0], here = side.region, next = ['What should I do now?', 'What else could I do?', 'Which plan is best?'];
  const sites = [...new Set([...(r.site !== null ? [r.site] : []), ...r.sites])], regions = [...new Set([...(r.region !== null ? [r.region] : []), ...r.regions])].filter(region => !sites.some(site => t.sites[site].region === region));
  const made = r.goods.find(g => t.recipes.some(recipe => recipe.output === g));
  if (made !== undefined && sites.length + regions.length <= 1 && scene.wait === '' && !s.over) return askSayMake(c, { ...r, kind: 'goods', about: 'craft', good: made });
  if (sites.length + regions.length === 0) return askSayBecause(c, { ...r, about: '', of: null });
  if (sites.length === 1 && regions.length === 0 && side.closed[sites[0]]) return askSaySite(c, { ...r, site: sites[0], about: 'closed' });
  const choices = atlasChoices(s, bet, scene.rival), free = best !== null && askFree(best), main = askMain(c);
  if (sites.length === 0 && regions.length === 1 && regions[0] === here) return main?.t === 'travel' ? askSayLeave(c, r) : askSayRegion(c, { ...r, about: 'about', region: here });
  if (sites.length === 0 && regions.length === 1 && atlasOpen(s, regions[0]).length === 0 && scene.wait === '' && (choices.slice(0, 4).some(x => x.move.t === 'travel' && x.move.to === regions[0]) || atlasStepsOf(scene).steps.some(step => step.key.endsWith(` travel:${regions[0]}`)))) return askForLand(c, regions[0], main);
  const named = [...sites.filter(site => !side.closed[site]).map(site => askThing(c, choices, site, t.sites[site].region)), ...regions.filter(region => region !== here).map(region => askThing(c, choices, null, region))];
  const isMain = (x: AskThing): boolean => main !== null && (main.t === 'challenge' ? x.site === main.site : main.t === 'travel' && main.to === x.region), others = named.filter(x => !isMain(x)), button = main ? askButton(c, main) : null, before = free ? ` ${askButton(c, best).title} first: that uses no action.` : '';
  const own = !main ? null : main.t === 'challenge' ? askThing(c, choices, main.site, here) : main.t === 'travel' ? askThing(c, choices, named.find(isMain)?.site ?? null, main.to) : null;
  const agreed = others.length === 0 && main !== null && own !== null; // "why not Queensland?", when that is what I recommend
  if (others.length === 0 && main && own) { // only the recommended move is named: it stands against the runner-up
    if (main.t === 'travel' && atlasOpen(s, main.to).length === 0) return askForLand(c, main.to);
    for (const { move } of choices) if (others.length < 2 && !atlasSameMove(move, main) && (main.t === 'challenge' ? move.t === 'challenge' : move.t === 'travel' || move.t === 'challenge')) others.push(move.t === 'challenge' ? askThing(c, choices, move.site, here) : askThing(c, choices, null, (move as Extract<KernelMove, { t: 'travel' }>).to));
    if (others.length === 0) return { title: `${own.name} is what I recommend${free ? ' next' : ' now'}.`, blocks: [askText(`${atlasReason(scene, main)}${before}`), askDo([button!])], offers: [button!], next: ['How sure are you?', 'What else could I do?', 'Am I winning?'] };
  }
  const other = others[0];
  if (!other) return askSayBecause(c, { ...r, about: '', of: null });
  const rateOf = (move: KernelMove): number => choices.find(x => atlasSameMove(x.move, move))?.rate ?? 0, clash = main !== null && others.slice(0, 2).some(x => rateOf(x.move) > rateOf(main)); // what comes at once is not what the look ahead goes by: two numbers that say the opposite help nobody
  const rows = [own && main ? askThingRow(c, choices, own, true, clash) : button ? askRow(button.title, main!.t === 'extra' ? 'one more move today' : `about ${atlasPlus(choices.find(x => atlasSameMove(x.move, main!))?.rate ?? 0)} for each action`, { ...button, title: 'Do it' }) : null, ...others.slice(0, 2).map(x => askThingRow(c, choices, x, false, clash))].filter((row): row is AtlasRow => row !== null);
  const trial = other.region !== here && other.site !== null ? askAttempted(c, other.site) : askPlayed(c, '', [other.move]), now = main ? askPlayed(c, '', [main]) : null, plain = !scene.aim?.tour && trial.said !== null && now?.said != null;
  const compared = plain ? ` After ${atlasSiteAs(own?.name ?? button!.title)} ${askWould(c, now!.said!)}; after ${atlasSiteAs(other.name)} ${askWould(c, trial.said!)}.` : '';
  const [mine, theirs] = [own ? askThingOffer(c, own) : null, askThingOffer(c, other)], two = own && mine && theirs && own.region === here && other.region === here ? askTwoHere(c, mine, theirs) : null;
  return {
    title: trial.why !== '' && !two && !agreed ? `${other.name}: not possible today.` : !main ? `${askUpper(atlasSiteAs(other.name))} costs more than it brings today.`
      : two && mine && theirs ? (two.more ? `${askUpper(atlasSiteAs(own!.name))} brings more on average: ${askMeanSays(s, mine)} against ${askMeanSays(s, theirs)}.` : two.both ? `Only the order differs: ${own!.name} first, then ${other.name}.` : `${askUpper(atlasSiteAs(own!.name))} and ${atlasSiteAs(other.name)} are worth about the same.`)
        : `${agreed ? `That is ${main.t === 'travel' ? 'where I would go' : 'what I would do'}: ` : ''}${(agreed ? String : askUpper)(atlasSiteAs(own ? own.name : button!.title))} brings more ${main.t === 'travel' ? 'over the next days' : 'now'}${agreed ? ` than ${atlasSiteAs(other.name)}` : ''}.`,
    blocks: [askFacts(rows), askText(`${trial.why !== '' && !two ? trial.why : two ? two.text : own ? askTwoPlaces(c, own, other) : main ? atlasReason(scene, main) : 'It is not a bad move, only not the best one.'}${before}`), ...(compared === '' ? [] : [askText(compared.trim())])],
    offers: askOffers(rows), next
  };
}

/** A trip to a region without open sites: it goes there for what the region pays, or for the way on. */
function askForLand(c: AskTable, to: number, first: KernelMove | null = null): AskSaid {
  const { s, scene, foe } = c, { contest } = s.rules, name = atlasRegionName(s, to), move: KernelMove = { t: 'travel', to }, button = askButton(c, move), next = ['Which region should I take next?', 'What is the plan for the next five days?', 'What else could I do?'];
  if (!contest || contest.lead <= 0) return { title: `${name} is on the way to better places.`, blocks: [askText(atlasReason(scene, move)), askDo([button])], offers: [button], next };
  const later = first !== null && !(first.t === 'travel' && first.to === to) ? ` ${askButton(c, first).title} comes before it.` : '', buttons = later === '' ? [button] : [askButton(c, first!), button];
  const pay = kernelIncome(s, to), nights = kernelNightsLeft(s.rules, s.day), grip = s.sides[0].influence[to] - s.sides[1].influence[to], hold = Math.max(0, contest.lead - grip), price = kernelBackingPrice(s, 0), go = askPlayed(c, '', [move]), star = to === s.star && contest.star > 1;
  return {
    title: `For the region, not for its sites: ${name} pays ${atlasCash(pay)} a night.`,
    blocks: [
      askFacts([
        askRow('It pays', `${atlasCash(pay)} a night${star ? ', double as the star region' : ''}: ${atlasCash(pay * nights)} for the ${nights === 1 ? 'night' : `${nights} nights`} at this height`), askRow('Influence', `you ${s.sides[0].influence[to]}, ${foe} ${s.sides[1].influence[to]}`),
        hold > 0 ? askRow('To hold it', `${hold} more; backing adds ${contest.push}${price > 0 ? ` for ${atlasCash(price)}` : ' without money'}`) : askRow('You hold it', `backing makes it safer${price > 0 ? `, for ${atlasCash(price)}` : ''}`), askRow('The trip', kernelFare(s, 0, to) > 0 ? atlasCash(kernelFare(s, 0, to)) : 'free'), askRow('Open sites there', askNextSeason(s) === null ? 'none any more' : `none until day ${askNextSeason(s)}`)
      ]),
      askText(`A region can be backed only from inside it, so the trip comes first.${go.said && later === '' ? ` After the trip ${askMoved(c, go.said)}.` : ''}${later}`), askDo(buttons)
    ],
    offers: buttons, next
  };
}

/** Leave the region where the player stands, or stay: what is here against what is there. */
export function askSayLeave(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, bet, foe, alone } = c, here = s.sides[0].region, home = atlasRegionName(s, here), { contest } = s.rules, next = ['Where should I go?', 'What else could I do?', 'What is the plan for the next five days?'];
  if (scene.wait !== '') return askWaiting(c);
  const choices = atlasChoices(s, bet, scene.rival), main = askMain(c), trips = choices.flatMap(({ move }) => (move.t === 'travel' ? [move.to] : [])), to = r.region !== null && r.region !== here ? r.region : main?.t === 'travel' ? main.to : trips[0] ?? null;
  if (to === null) return { title: `Stay in ${home}: no trip pays more than it costs now.`, blocks: [askText(atlasReason(scene, main)), ...(main ? [askDo([askButton(c, main)])] : [])], offers: main ? [askButton(c, main)] : [], next };
  const there = atlasRegionName(s, to), move: KernelMove = { t: 'travel', to }, goes = main?.t === 'travel' && main.to === to, go = scene.aim?.tour ? null : askPlayed(c, '', [move]), stay = scene.aim?.tour ? null : askTrial(c, { ...r, about: 'stay', region: null }), fare = kernelFare(s, 0, to), button = main ? askButton(c, main) : null, trip = kernelRefusal(s, 0, move) === null ? askShort(c, move, 'Travel') : undefined;
  const grip = contest ? s.sides[0].influence[here] - s.sides[1].influence[here] : 0, holder = kernelHolder(s, here), pays = contest && contest.lead > 0 ? kernelIncome(s, here) : 0, need = contest ? contest.lead - grip : 0, backed = contest !== null && contest.once && kernelBackedToday(s.sides[0], here), risk = scene.heading.find(x => x.region === here)?.chance ?? 0;
  const land = pays <= 0 ? '' : holder === 0 ? `${home} goes on paying you ${atlasCash(pays)} a night while you are away. ${alone || s.sides[1].region === here ? '' : `${foe} goes there next ${atlasPercent(risk)} of the time. `}` : `${holder === 1 ? `${foe} gets` : 'Nobody gets'} the ${atlasCash(pays)} a night of ${home} now: you need ${need} more influence for it, ${backed ? 'and you have backed it today already' : `and backing adds ${contest!.push}`}. `;
  const show = (x: AskTrial | null): string => (x?.said ? (c.own ? `likely finish ${atlasAbout(s, x.said.end[0])}` : `win chance ${atlasChance(x.said.chance!)}`) : '');
  const rows = [askRow(`Here, ${home}`, askPlaceSays(c, here, false)), askRow(there, `${askPlaceSays(c, to)}; the trip ${fare > 0 ? `costs ${atlasCash(fare)}` : 'is free'}`, trip), show(go) === '' ? null : askRow('If you go now', show(go)), show(stay) === '' ? null : askRow('If you never left', show(stay))].filter((row): row is AtlasRow => row !== null);
  return {
    title: goes ? `I would go: ${there} has more to win now than what is left here.` : main?.t === 'travel' ? `Go, but to ${atlasRegionName(s, main.to)} rather than ${there}.` : `Stay for now: ${button ? button.title : 'nothing there pays more'} comes first.`,
    blocks: [askFacts(rows), askText(`${land}${goes ? askTwoPlaces(c, askThing(c, choices, null, to), askThing(c, choices, null, here)) : `What is open in ${there} ${contest?.shared ? `can still be won by ${foe}, but it does not run away today` : 'waits for you'}.`}`.trim()), ...(button && !goes ? [askDo([button])] : [])],
    offers: [...(button && !goes ? [button] : []), ...askOffers(rows)], next
  };
}

// ---- Keep it or sell it ----------------------------------------------------------------------------------------------

/** What a good is for, and whether it brings more as a part of something or sold as it is. */
export function askSayKeep(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, side = s.sides[0], here = side.region, has = (g: number): boolean => side.goods[g] >= 1, bag = side.goods.flatMap((_, g) => (has(g) ? [g] : [])), good = r.goods.find(has) ?? r.good ?? bag[0] ?? null, next = ['Where do my goods sell best?', 'What is worth making?', 'What should I do now?'];
  if (good === null) return askSayGoods(c, { ...r, kind: 'goods', about: 'sell' });
  const name = t.goods[good], units = Math.floor(side.goods[good]), uses = t.recipes.flatMap((recipe, i) => (recipe.inputs.some(([input]) => input === good) ? [i] : [])), wanted = uses.filter(i => r.goods.includes(t.recipes[i].output));
  const recipes = atlasRecipes(s, scene.wait), rated = (wanted.length > 0 ? wanted : uses).flatMap(i => recipes.filter(x => Number(x.row.key.split(':')[1]) === i)).sort((a, b) => b.rate - a.rate).slice(0, 2), top = rated[0], sum = askSaleIn(s, here, good), away = askMapped(s).map(i => ({ i, sum: askSaleIn(s, i, good) })).sort((a, b) => b.sum - a.sum)[0];
  const other = s.over ? undefined : atlasChoices(s, bet, scene.rival)[0], money = askCountsMoney(s) && !scene.aim, per = money ? other?.rate ?? V101_WORK_WAGE : V101_WORK_WAGE, keep = top !== undefined && Number.isFinite(top.rate) && top.rate > per, sales = atlasSales(s).filter(move => move.t === 'sell' && move.good === good), sell = units > 0 && sales.length > 0 ? [askSaleButton(c, sales[0])] : [], price = askPriceIn(s, here, good), it = units === 1 ? 'it' : 'them';
  const rows = [
    units > 0 ? askRow(`Sold here, ${atlasGoods(s, [[good, units]])}`, `${atlasCash(sum)}, without an action`, sell[0] ? { ...sell[0], title: 'Sell' } : undefined) : askRow('Sold here', `${atlasCash(price)} each; you carry none`), units > 0 && away && away.i !== here && away.sum > sum * 1.02 ? askRow(`Sold in ${atlasRegionName(s, away.i)}`, `${atlasCash(away.sum)}, if you go there anyway`) : null,
    ...rated.map(x => ({ ...x.row, label: `Made into ${x.row.label}`, text: `${x.row.text}${Number.isFinite(x.rate) ? ` That is ${atlasPlus(x.rate)} for each action.` : ''}` })), money && other && top ? askRow(atlasMoveOf(s, other.move, '').title, `about ${atlasPlus(other.rate)} for each action`) : null
  ].filter((row): row is AtlasRow => row !== null);
  return {
    title: units < 1 ? (uses.length > 0 ? `${name} is a part for ${atlasList(uses.slice(0, 3).map(i => t.goods[t.recipes[i].output]))}.` : `${name} is only for selling: ${atlasCash(price)} here.`) : keep ? `Keep ${it}: made into ${top.row.label}, ${it === 'it' ? 'it brings' : 'they bring'} more.` : `Sell ${it}: ${atlasCash(sum)} at once.`,
    blocks: [askFacts(rows), askText(`${uses.length === 0 ? `No recipe needs ${name}, so there is nothing to keep it for. ` : keep ? '' : `Making something takes ${money ? 'actions that bring more elsewhere' : 'actions, and only its price comes back'}. `}${units > 0 ? 'Selling takes no action, and the money can be staked today.' : 'Every trip finds something, and the market sells every good for a little more than you get for it.'}`), ...(sell.length > 0 && !keep ? [askDo(sell)] : [])],
    offers: [...(keep ? [] : sell), ...askOffers(rows.filter(row => row.move && !row.key.startsWith('Sold')))], next
  };
}

// ---- Today, and the one button ---------------------------------------------------------------------------------------

/** All of today in its order, and how tomorrow begins. */
/** "They take 3 of your 3 actions. ": what a row of moves needs, played with average luck. Nothing where actions are not limited. */
function askActionsOf(s: KernelState, moves: readonly KernelMove[]): string {
  if (!s.rules.limited) return '';
  const x = kernelCopy(s), spread: KernelSpread = { v: [0, 0], strict: true }; let takes = 0, bought = 0;
  for (const move of moves) { if (kernelRefusal(x, 0, move) !== null) continue; takes += kernelMoveActions(x, 0, move); if (move.t === 'extra') bought++; kernelExpect(x, 0, move, spread); }
  const left = Math.floor(kernelActionsLeft(s, 0)); return `Together they take ${atlasMany(takes, 'action')}: you have ${left} left${bought > 0 ? ` and buy ${bought === 1 ? 'one more' : `${bought} more`}` : ''}. `;
}

export function askSayToday(c: AskTable): AskSaid {
  const { s, scene, best, old } = c, next = ['Why?', 'What is the plan for the next five days?', 'What happens if I lose?'];
  if (scene.wait !== '') return askWaiting(c);
  const { today, next: morning, steps } = atlasStepsOf(scene), shown = today.filter(({ move }, n) => move.t !== 'challenge' || !today.slice(0, n).some(x => x.move.t === 'challenge' && x.move.site === move.site));
  if (shown.length === 0 || !best) return askSayLeft(c);
  const name = (title: string, n: number): string => (n === 0 ? title : askLower(title)), rows = shown.map((step, n) => askRow(`${n + 1}. ${step.title}`, step.all ? `${atlasPlus(atlasBagWorth(s))}, no action` : step.move.t === 'challenge' ? `${atlasPercent(step.chance)}, ${atlasCash(step.cost)} staked${steps.find(x => x.key === `${s.day} site ${(step.move as Extract<KernelMove, { t: 'challenge' }>).site}`)?.detail.includes('retry') ? '; once more if it fails' : ''}` : step.cost > 0 ? atlasCash(step.cost) : 'no money', n === 0 ? askShort(c, best, 'Do it') : undefined));
  const all = !old && !scene.aim?.tour && shown.length >= 2, play: AtlasMove = { key: 'pilot:steps', title: `Play today’s ${atlasMany(shown.length, 'step')}` };
  return {
    title: `${shown.slice(0, 3).map((step, n) => name(step.title, n)).join(', then ')}${shown.length > 3 ? ', and so on' : ''}.`,
    blocks: [
      askFacts(rows), askText(`${morning ? `The first step tomorrow: ${morning.title}. ` : askLastDay(s) ? 'This is the last day. ' : 'Then end the day. '}${askActionsOf(s, shown.map(step => step.move))}After every move I look again, so the rest can still change.${all ? ' You can press them one by one, or let the Co-Pilot play exactly these steps:' : ''}`), ...(all ? [askDo([play])] : [])
    ],
    offers: [askButton(c, best)], next
  };
}

/** For somebody who does not know the game: one button, and why. */
export function askSayPress(c: AskTable): AskSaid {
  const { s, scene, best, foe, alone } = c, last = s.rules.totalDays - 1, next = ['What is this game about?', 'Why?', 'What happens if I lose?'];
  if (s.over) return { title: 'None: the match is over.', blocks: [askText(atlasEnding(scene)), askDo([{ key: 'new-match', title: 'New match' }])], offers: [], next: ['What is this game about?', 'Why did it end like this?'] };
  if (scene.wait !== '') return askWaiting(c);
  const button = best ? askButton(c, best) : ASK_END_DAY, left = s.rules.limited ? Math.floor(Math.min(99, kernelActionsLeft(s, 0))) : 0;
  return {
    title: `Press this one: ${button.title}.`,
    blocks: [
      askDo([button]), askText(best ? atlasReason(scene, best) : 'Nothing that is left pays today, so the next day can begin.'),
      askText(`${left >= 1 ? `You have ${atlasMany(left, 'move')} left today; then “End Turn” starts the next day. ` : ''}${alone ? `The match runs until day ${last}.` : `Whoever has ${{ money: 'more money', netWorth: 'the higher net worth', regions: 'more regions', challenges: 'more points' }[s.rules.goal]} on the evening of day ${last} wins; ${foe} plays against you.`} Ask me the same again after every move.`)
    ],
    offers: [button], next
  };
}
