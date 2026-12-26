// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { kernelCopy, kernelNightsLeft, type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelChance, kernelFare, kernelHolder, kernelIncome, type KernelMove,
  kernelMoveActions, kernelRefusal,
} from '../../kernel/play';
import { kernelExpect, kernelExpectNight, type KernelSpread } from '../../kernel/expect';
import { MIND_STEADY, type MindStyle } from '../../mind/forage';
import { mindIf } from '../../mind/news';
import { atlasCash, atlasList, atlasMany, atlasOffer, atlasPlus, atlasSales, atlasStakes, atlasTens, atlasValue } from '../play/atlas-quotes';
import {
  atlasAbout, atlasBagWorth, atlasBest, atlasChance, atlasFinish, atlasNamed, atlasPlanned, atlasPoints, atlasRecipes, atlasRegionName, atlasStepsOf,
  atlasSum, atlasTake,
} from '../play/atlas-view';
import { atlasByInfluence, atlasInSight } from '../play/atlas-contest';
import { type AskRequest } from './ask-request';
import {
  askButton, askCountsMoney, askDo, askFacts, askHead, askMapped, askMoney, askMoneyOf, askMoved, askOutcome, askRow, type AskSaid, askShort,
  type AskTable, askText, askTrip,
} from './ask-parts';
import { askByDay, askMain } from './ask-moves';
import { askClosedBy } from './ask-contest';
import { askMeanSays, askOpenOffers, askSayNot } from './ask-versus';
import { askRegionLine } from './ask-glance';
// </imports>
// ============================================================================
// ASK: WHAT AN ANSWER WOULD LEAVE OPEN
// ============================================================================
// The pieces that make an answer whole: why just that region, what the weather does to a trip, which buttons are off now
// and why, what the Co-Pilot spent, the boldest plan there is, every site of a region won, and a plan that ends where
// somebody wants to be.
// ============================================================================

// ---- Weather ---------------------------------------------------------------------------------------------------------

export const ASK_SKY = / (weather|storm|storms|stormy|rain|rains|rainy|raining|sun|sunny|sunshine|cloud|clouds|cloudy|forecast|wet) /;

/** What tomorrow's weather does to a site: its odds now and then. Null when nobody can know the weather yet, or when no day comes any more. */
export function askSkyThen(s: KernelState, site: number): { readonly sky: string; readonly weather: number; readonly now: number; readonly then: number } | null {
  const [sky] = atlasInSight(s); if (!sky || s.day + 1 >= s.rules.totalDays) return null;
  return { sky: (s.rules.tables.weathers[sky.weather] ?? 'Average').toLowerCase(), weather: sky.weather, now: kernelChance(s, 0, site), then: kernelChance({ ...s, weather: sky.weather }, 0, site) };
}
/** The weather for a trip somebody asks about: "cloudy tomorrow, as everywhere: Surf at Gold Coast then has 72% instead of 85%". */
export function askSkyRow(c: AskTable, r: AskRequest, region: number): AtlasRow | null {
  const { s } = c, words = ` ${r.words} `; if (!ASK_SKY.test(words)) return null;
  const top = askOpenOffers(c, region)[0], then = top ? askSkyThen(s, top.site) : null, feared = / (storm|storms|stormy) /.test(words) ? 3 : / (rain|rains|rainy|raining|wet) /.test(words) ? 2 : -1, [a, b] = then ? [atlasPercent(then.now), atlasPercent(then.then)] : ['', ''];
  if (!top || !then) return askRow('The weather', s.day + 1 >= s.rules.totalDays ? 'this is the last day' : 'nobody can know it before the morning, and it is the same in every region');
  return askRow('The weather tomorrow', `${feared >= 0 && feared !== then.weather ? `no ${feared === 3 ? 'storm' : 'rain'}, but ${then.sky}` : then.sky}, the same in every region: ${atlasSiteAs(s.rules.tables.sites[top.site].name)} ${a === b ? `stays at ${b}` : `then has ${b} instead of ${a}`}`);
}

// ---- Buttons that are off --------------------------------------------------------------------------------------------

/** The buttons that do nothing now, each with its reason: those of the region first, then the trips that cost too much. */
export function askOffNow(c: AskTable): AtlasRow[] {
  const { s } = c, side = s.sides[0], here = side.region, t = s.rules.tables, { contest } = s.rules, land = atlasByInfluence(s);
  const moves: KernelMove[] = [
    ...(land ? [{ t: 'back', region: here } as const] : []), ...((contest?.owners ?? 0) > 0 ? [{ t: 'invest', region: here } as const] : []), ...(!contest && s.rules.goal === 'regions' ? [{ t: 'stake', region: here, amount: atlasTake(s, here) } as const] : []),
    ...(s.rules.limited && s.rules.extraAllowed ? [{ t: 'extra' } as const] : []), ...askMapped(s).filter(to => to !== here).map(to => ({ t: 'travel', to } as const))
  ];
  const shut = t.sitesIn[here].filter(site => side.closed[site]).map(site => askRow(t.sites[site].name, `closed: ${askClosedBy(c, site)}`));
  const off = moves.flatMap(move => { const why = kernelRefusal(s, 0, move); return why === null ? [] : [askRow(askButton(c, move).title, atlasNamed(s, why).replace(/\.$/, '').replace(/^That costs/, 'it costs').replace(/^./, first => first.toLowerCase()))]; });
  return [...off, ...shut];
}
/** As many of them as an answer lists. */
export const ASK_OFF_LISTED = 5;
/** What still works where every site is closed: the region, its business, the workshop, the bag, a shift of work. */
export function askStillHere(c: AskTable): AtlasRow[] {
  const { s, scene } = c, here = s.sides[0].region, t = s.rules.tables, { contest } = s.rules, land = atlasByInfluence(s), can = (move: KernelMove): boolean => kernelRefusal(s, 0, move) === null, back: KernelMove = { t: 'back', region: here }, invest: KernelMove = { t: 'invest', region: here };
  const make = atlasRecipes(s, scene.wait).filter(x => x.row.move && !x.row.move.blocked && x.rate > V101_WORK_WAGE)[0], price = kernelBackingPrice(s, 0);
  return [
    land && can(back) ? askRow(`Back ${atlasRegionName(s, here)}`, `${price > 0 ? atlasCash(price) : 'an action and no money'}: ${contest!.push} more influence, and with a lead of ${contest!.lead} it pays you ${atlasCash(kernelIncome(s, here))} a night`, askShort(c, back, 'Back it')) : null,
    (contest?.owners ?? 0) > 0 && can(invest) ? askRow(`${t.business[here].name}, the business here`, `${atlasCash(kernelBusinessPrice(s, here, 0))}, pays ${atlasCash(kernelBusinessPay(s, here, 0))} a night`, askShort(c, invest, 'Buy it')) : null,
    make ? { ...make.row, label: `Make ${make.row.label}` } : null, atlasSales(s).length > 0 ? askRow('Sell everything', `${atlasPlus(atlasBagWorth(s))}, without an action`, askShort(c, { t: 'sell', good: 0, units: 1 }, 'Sell')) : null,
    can({ t: 'work' }) ? askRow('Work for wages', `${atlasPlus(V101_WORK_WAGE)} for the action`, askShort(c, { t: 'work' }, 'Work')) : null
  ].filter((row): row is AtlasRow => row !== null);
}

// ---- When a sum is together ------------------------------------------------------------------------------------------

/** On which day the cash reaches a sum when somebody plays on as advised, on averages. Null = not before the end. */
export function askCashWhen(c: AskTable, sum: number): number | null {
  const { s, scene } = c, x = kernelCopy(s), spread: KernelSpread = { v: [0, 0], strict: true }, last = s.rules.totalDays - 1; if (s.turn !== 0) { kernelExpectNight(x); x.turn = 0; }
  for (let n = 0; n < 400 && x.day <= last; n++) {
    if (x.sides[0].cash >= sum) return x.day;
    const move = atlasBest(x, atlasStakes(x, scene.stake).bet, 0, MIND_STEADY, false, scene.aim ?? null);
    if (!move) { if (x.day >= last) return null; kernelExpectNight(x); } else if (move.t === 'sell') for (const sale of atlasSales(x)) kernelExpect(x, 0, sale, spread); else kernelExpect(x, 0, move, spread);
  }
  return null;
}

// ---- Not for ever ----------------------------------------------------------------------------------------------------

export const ASK_FOR_EVER = / (forever|for ever|for good|permanent|permanently|always mine|mine always|safe forever|rest of the (match|game)|(till|until|til) the (very )?end) /;
/** "Is it mine for ever then?": what a region stays with, and what takes it away again. A title and what explains it. */
export function askForEver(c: AskTable, region: number, words = ''): readonly [title: string, text: string] {
  const { s, foe, alone } = c, name = atlasRegionName(s, region), sites = / (win|won|winning|sites|challenges) /.test(` ${words} `);
  if (atlasByInfluence(s)) { const { lead, push } = s.rules.contest!; return [`Not for ever: ${name} is yours only while you lead by ${lead} there.`, `${alone ? '' : `${foe} can back it, ${push} at a time, and win sites there again when the season turns. `}With every new season half of all influence fades.`]; }
  return [sites ? `Not by that: winning sites changes nothing about who holds ${name}.` : alone ? `Nobody plays against you, so ${name} stays yours.` : `Not for ever: ${foe} can take ${name} with a larger stake.`, `Whoever has the larger stake there holds it, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least.${alone || !sites ? '' : ` ${foe} can always stake more.`}`];
}

// ---- What the Co-Pilot spent -----------------------------------------------------------------------------------------

/** What the Co-Pilot did with the player's money in this match; where the money went when it never played. */
export function askSayPilotSpent(c: AskTable): AskSaid {
  const { s, scene } = c, moves = scene.past.moves.filter(m => m.by === 'copilot' && m.out.seat === 0), next = ['Where did my money go?', 'What is the Co-Pilot allowed to do?', 'What should I do now?'];
  const money = (seat: 0): ReadonlyArray<readonly [string, number]> => askMoney(scene.past, s, seat).filter(([, n]) => Math.round(n) !== 0);
  if (moves.length === 0) {
    const rows = money(0).filter(([, n]) => n < 0).sort((a, b) => a[1] - b[1]).slice(0, 4);
    return { title: 'Nothing: the Co-Pilot has not played in this match.', blocks: [askText(rows.length > 0 ? `Every move was your own. You have ${atlasCash(Math.floor(s.sides[0].cash))} now, and this is where money went:` : `Every move was your own, and you have ${atlasCash(Math.floor(s.sides[0].cash))} now.`), ...(rows.length > 0 ? [askFacts(rows.map(([label, n]) => askRow(label, atlasPlus(n))))] : [])], next: ['Play for me', ...next.slice(1)] };
  }
  const days = [...new Set(moves.map(m => m.day))], all = atlasSum(moves.map(m => m.out.cash));
  return {
    title: `It made ${atlasMany(moves.length, 'move')} for you on ${days.length === 1 ? `day ${days[0]}` : `${days.length} days`}: ${atlasPlus(all)} in all.`,
    blocks: [askFacts(days.slice(-5).map(day => askRow(`Day ${day}`, askMoneyOf(moves.filter(m => m.day === day), 0) || 'nothing that cost or brought money'))), askText(`What a region or a business pays comes later, every night. You have ${atlasCash(Math.floor(s.sides[0].cash))} now. Every single move stands in “What happened” in the menu.`)], next
  };
}

// ---- Why just there --------------------------------------------------------------------------------------------------

/** On which day the plan does something in a region, and what: "travel:6", "back:6", a site of it. */
function askPlanned(c: AskTable, region: number): { readonly day: number; readonly title: string } | null {
  const { s, scene } = c, t = s.rules.tables; if (scene.wait !== '' || s.over) return null;
  for (const step of atlasStepsOf(scene, 5, 40).steps) {
    const at = /^(\d+) (?:site (\d+)|(?:travel|back|invest|stake):(\d+))/.exec(step.key), where = at ? (at[2] !== undefined ? t.sites[Number(at[2])]?.region : Number(at[3])) : undefined;
    if (at && where === region) return { day: Number(at[1]), title: step.title };
  }
  return null;
}
/** "Why Victoria?": what speaks for the region that somebody names, when the plan goes there and when it does not. */
export function askSayWhyPlace(c: AskTable, r: AskRequest, region: number): AskSaid {
  const { s, foe, alone } = c, name = atlasRegionName(s, region), main = askMain(c), here = s.sides[0].region, step = askPlanned(c, region), land = atlasByInfluence(s), others = [...new Set(r.regions)].filter(i => i !== region), next = ['What is the plan for the next five days?', 'What else could I do?', 'Which plan is best?'];
  if (!step) {
    const said = askSayNot(c, { ...r, about: 'not', site: null, sites: [], regions: [region], region }), why = said.title.replace(/^./, first => first.toLowerCase());
    return main ? { ...said, title: `I do not recommend ${name} now: ${askButton(c, main).title} ${said.title.includes('not possible') ? 'comes first' : 'brings more'}.`, blocks: said.title.includes('not possible') ? [askText(said.title), ...said.blocks] : said.blocks, next } : { ...said, title: `I do not recommend ${name} now: ${why}` };
  }
  const open = askOpenOffers(c, region), [best] = open, holder = kernelHolder(s, region), pays = land ? kernelIncome(s, region) : 0, free = others.filter(i => land && kernelHolder(s, i) === null), nights = land ? kernelNightsLeft(s.rules, s.day) : 0;
  const here0 = askOpenOffers(c, here)[0], more = best !== undefined && region !== here && best.worth > 1.5 * Math.max(1, here0?.worth ?? 0);
  const reason = land && holder === 1 && !alone && !(more && best!.worth > 2 * pays) ? `taking it counts twice: ${atlasCash(pays)} a night for you, and no longer for ${foe}` : more ? `${atlasSiteAs(s.rules.tables.sites[best!.site].name)} there is worth ${atlasPlus(best!.worth)} on average${here0 ? `, and the best site here ${atlasPlus(here0.worth)}` : ', and no site is open here'}` : land && holder === null ? `nobody holds it yet, and it pays ${atlasCash(pays)} a night` : land && holder === 0 ? `it is yours, and that pays ${atlasCash(pays)} a night` : 'it leads furthest over the next days';
  const why = [
    !land || alone ? '' : holder === 1 ? `${foe} holds ${name}. Taking it counts twice: you gain ${atlasCash(pays)} a night, and ${foe} loses them.${free.length > 0 ? ` A region that nobody holds, like ${atlasList(free.slice(0, 3).map(i => atlasRegionName(s, i)))}, only adds to yours.` : ''}` : holder === 0 ? `${name} is yours, and a step there keeps its ${atlasCash(pays)} a night.` : `Nobody holds ${name} yet, and it pays ${atlasCash(pays)} a night: ${atlasCash(pays * nights)} until influence fades.`,
    best ? `${atlasMany(open.length, 'site')} ${open.length === 1 ? 'is' : 'are'} open there; ${atlasSiteAs(s.rules.tables.sites[best.site].name)} is worth most, ${askMeanSays(s, best)} on average.` : 'No site is open there now, so the plan goes there for the region itself.',
    `I play every way on for some days and keep the one that leads furthest: fares, actions, open sites${land ? ' and what regions pay' : ''} are all counted.`
  ].filter(text => text !== ''), first = main ? askButton(c, main) : null, isFirst = main !== null && ((main.t === 'travel' && main.to === region) || (here === region && step.day === s.day));
  return {
    title: `${name}, because ${reason}.`,
    blocks: [askText(`${isFirst ? `That is why “${step.title}” comes first.` : `It comes ${step.day === s.day ? 'later today' : `on day ${step.day}`} in the plan: ${step.title}.`} ${why.join(' ')}`), askFacts([...new Set([region, ...others, ...(region === here ? [] : [here])])].slice(0, 5).map(i => askRow(atlasRegionName(s, i), askRegionLine(c, i)))), ...(first ? [...(isFirst ? [] : [askText('Before that:')]), askDo([first])] : [])],
    offers: first ? [first] : [], next
  };
}

// ---- The boldest way -------------------------------------------------------------------------------------------------

const ASK_BOLDEST = / (?:(?:something|anything|one|sth|smth|idea|plan|go|get|be)(?: \w+)? (?:crazy|wild|insane|reckless|mad|nuts|bold|daring)|(?:crazy|wild|insane|reckless|mad|bold|daring|desperate|risky) (?:idea|ideas|plan|plans|move|moves|strategy|stunt|play|thing|things|way|tactic|gamble|shot|comeback)|craziest|wildest|boldest|riskiest|hail mary|long shot|longshot|yolo|miracle|all or nothing|risk it all|throw everything) /, ASK_CAREFUL = / (not|no|never|without|instead|less|stop|avoid|safe|safest|careful) /;
/** Whether somebody asks for such a plan; "instead of all this gambling" asks for the opposite. */
export const askSaysBold = (words: string): boolean => ASK_BOLDEST.test(` ${words} `) && !ASK_CAREFUL.test(` ${words} `);
/** The plan with the largest stakes and every action that can be bought, with its steps, and how often it wins. */
export function askSayBoldest(c: AskTable): AskSaid {
  const { s, scene, foe } = c, most = Math.max(...atlasStakes(s, null).options), style: MindStyle = { ...MIND_STEADY, nerve: 3, low: 0.5, high: 0.9, extra: 0.6 }, said = askOutcome(scene.foresee(s, { ...style, cap: most })), days = Math.min(3, s.rules.totalDays - s.day);
  const { steps } = atlasPlanned(scene, days, 40, { stake: most, style }), rows = askByDay(steps), open = askOpenOffers(c, s.sides[0].region).map(offer => atlasOffer(s, offer.site, Math.min(most, Math.max(MINIMUM_WAGER, atlasTens(s.sides[0].cash))))).filter(offer => kernelRefusal(s, 0, offer.move) === null).sort((a, b) => b.prize - a.prize)[0], button = open ? [askButton(c, open.move)] : [];
  const best = said.last[2];
  return {
    title: c.own ? `The boldest plan ends with about ${atlasAbout(s, said.end[0])}.` : `The boldest plan wins ${atlasChance(said.chance!)} of the time${scene.ahead.chance !== null ? `; playing on as I advise, ${atlasChance(scene.ahead.chance)}` : ''}.`,
    blocks: [
      askText(`It stakes up to ${atlasCash(most)} on every attempt, up to nine tenths of your cash, and buys one more action whenever that could pay. ${c.own ? '' : best >= 0 ? `With luck it works: in the best 1 of 10 matches you finish ${atlasFinish(s, best, true)} or better.` : `Even in the best 1 of 10 matches you finish ${atlasFinish(s, best, true)}, so nearly every attempt has to work, and ${foe} has to fail.`}`),
      ...(rows.length > 0 ? [askHead('How it goes'), { kind: 'log' as const, rows }] : []), ...(button.length > 0 ? [askText('The boldest thing you can do right here:'), askDo(button)] : [])
    ],
    offers: button, next: ['Which plan is best?', 'What should I do now?', c.own ? 'How do I get more money fast?' : 'Why am I behind?']
  };
}

// ---- Every site of a region ------------------------------------------------------------------------------------------

export const ASK_EVERY = / (win|won|winning|beat|beating|clear|cleared|clearing|finish|complete|do|get|take) (all|every|each|both|the lot|everything) /;
/** "What if I win all four in Queensland?": the money, how likely it is, who holds the region then, and the chance to win the match. */
export function askSayAllThere(c: AskTable, region: number): AskSaid | null {
  const { s, scene, bet, foe } = c, t = s.rules.tables, offers = askOpenOffers(c, region), n = offers.length, name = atlasRegionName(s, region), here = region === s.sides[0].region; if (n < 2 || scene.wait !== '' || s.over) return null;
  const x = kernelCopy(s); x.sides[0].granted += 12; // as if there were time for all of them today: at best it is that good
  const there = here ? x : mindIf(x, { t: 'travel', to: region }, true), won = there ? offers.reduce<KernelState | null>((y, offer) => (y ? mindIf(y, atlasOffer(y, offer.site, bet).move, true) : null), there) : null; if (!won) return null;
  won.sides[0].granted = Math.max(0, won.sides[0].granted - 12);
  const all = offers.reduce((product, offer) => product * offer.chance, 1), prizes = atlasSum(offers.map(offer => offer.prize)), points = s.rules.goal === 'challenges' ? atlasSum(offers.map(offer => atlasPoints(s, offer.site))) : 0, then = scene.aim?.tour ? null : askOutcome(scene.foresee(won)), land = atlasByInfluence(s), holder = kernelHolder(won, region), trip = here ? [] : askTrip(s, region), actions = n + (here ? 0 : kernelMoveActions(s, 0, trip[0])), first: KernelMove = here ? offers[0].move : trip[0], button = kernelRefusal(s, 0, first) === null ? [askButton(c, first)] : [], whole = n === 2 ? 'both' : `all ${n}`;
  return {
    title: `With ${whole} won in ${name} you have about ${atlasCash(prizes)} more${points > 0 ? ` and ${atlasMany(points, 'point')}` : ''}${then ? `, and ${askMoved(c, then)}` : ''}.`,
    blocks: [
      askFacts([
        ...offers.map(offer => askRow(t.sites[offer.site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points > 0 ? ` and ${atlasMany(atlasPoints(s, offer.site), 'point')}` : ''}`)), askRow(`That ${whole} work`, atlasPercent(all)), askRow('It takes', `${atlasMany(actions, 'action')}${here ? '' : `, the trip for ${atlasCash(kernelFare(s, 0, region))} included`}; you have ${Math.max(0, Math.floor(Math.min(99, kernelActionsLeft(s, 0))))} left today`),
        land ? askRow('The region', holder === 0 ? `yours then: ${atlasCash(kernelIncome(s, region))} a night${kernelHolder(s, region) === 1 ? `, which ${foe} gets now` : ''}` : `${holder === 1 ? `still ${foe}’s` : 'nobody’s'}: every site won adds 1 to your influence`) : null
      ]), askText(`${c.own || !then ? '' : 'The chance counts as if all of them were won at once: over two days it is a little less. '}Every attempt is rolled on its own, so ${whole} work less often than one.`), ...(button.length > 0 ? [askDo(button)] : [])
    ],
    offers: button, next: ['How can I recover?', 'Which site is best?', 'What should I do now?']
  };
}

// ---- A plan that ends somewhere --------------------------------------------------------------------------------------

export const ASK_ENDS_IN = / (finish|finishing|finished|end|ends|ending|end up|ending up|arrive|arriving|be back|get back|be in|land in|wind up) /;
/** The plan for some days with a last trip to the region where somebody wants to be, and what that costs. Null when the plan needs no such trip and says so by itself. */
export function askEndingIn(c: AskTable, region: number, days: number): AskSaid {
  const { s, scene } = c, { steps, brings, until, way } = atlasStepsOf(scene, days, 40), name = atlasRegionName(s, region), last = way[way.length - 1], money = askCountsMoney(s), rows = askByDay(steps), next = ['Which plan is best?', 'What should I do now?', 'What is the plan for the next five days?'];
  const x = kernelCopy(s); x.sides[0].region = last; const fare = last === region ? 0 : Math.round(kernelFare(x, 0, region) / 10) * 10, been = way.includes(region), total = money ? Math.round((brings - fare) / 10) * 10 : brings;
  const log = last === region ? rows : rows.map((row, i) => (i === rows.length - 1 ? `${row}, Travel to ${name} (about ${atlasCash(fare)})` : row));
  return {
    title: last === region ? `The plan until day ${until} ends in ${name} anyway: ${atlasValue(s, total, true)} on average.` : `The plan until day ${until}, with ${name} as its last stop: ${atlasValue(s, total, true)} on average.`,
    blocks: [
      ...(log.length > 0 ? [{ kind: 'log' as const, rows: log }] : []),
      askText(last === region ? `So your wish costs nothing. The plan is worked out again after every move.` : `Without your wish it would end in ${atlasRegionName(s, last)}${been ? `, although it passes through ${name} before` : ''}. The last trip costs about ${atlasCash(fare)} and one action, so leave out the least of that day if you have none left. The plan is worked out again after every move.`),
      ...(c.best && scene.wait === '' ? [askDo([askButton(c, c.best)])] : [])
    ],
    offers: c.best && scene.wait === '' ? [askButton(c, c.best)] : [], next
  };
}
