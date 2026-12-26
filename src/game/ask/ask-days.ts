// <imports> written by `npm run imports`: do not edit this block
import { type AtlasMove, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { RULE_FARE_FAR, RULE_FARE_FAST, RULE_FARE_NEAR, RULE_FARE_TASMANIA } from '../../kernel/arithmetic';
import { KERNEL_ANY_WEATHER, type KernelEvent } from '../../kernel/tables';
import { kernelCopy, type KernelSeat, type KernelState, PERK_FAST, PERK_GLOBE, PERK_NEGOTIATOR, PERK_PATHFINDER } from '../../kernel/state';
import { kernelActionsLeft, kernelChance, kernelDebt, kernelFare, kernelGoalValue, kernelHas, kernelSale } from '../../kernel/play';
import { kernelLandPay } from '../../kernel/night';
import { kernelExpectNight } from '../../kernel/expect';
import { atlasCash, atlasMany, atlasOffer, atlasPlus, atlasSales, atlasValue } from '../play/atlas-quotes';
import { atlasAbout, atlasBagWorth, atlasBetween, atlasChance, atlasFinish, atlasGoalWords, atlasGoods, atlasLead, atlasRegionName, atlasSum } from '../play/atlas-view';
import { askNamesIn, askRead } from './ask-words';
import { type AskRequest } from './ask-request';
import {
  askButton, askCountsMoney, askDo, askEventName, askFacts, askHead, askMapped, askMoneyOf, askNextSeason, askPoints, askRow, type AskSaid, askSite,
  askStanding, type AskTable, askText, askTrend, askTries, askUpper,
} from './ask-parts';
import { askLines } from './ask-match';
import { askSayGoods, askSaySite } from './ask-map';
import { askExplain, askFareOf, askOddsList, askOddsOf, askOddsParts } from './ask-rules';
import { askAimStands } from './ask-aim';
import { endingReason } from '../play/atlas-ending';
// </imports>
// ============================================================================
// ASK: YESTERDAY, TODAY, TOMORROW
// ============================================================================
// What has changed and what is still to change: what the night did, why the odds or a fare are not those of yesterday,
// when the other side is likely to overtake, whether it pays to wait. Yesterday is read from the journal of the match;
// tomorrow is worked out on average, from no more than everybody can see.
// ============================================================================

// ---- The match so far ------------------------------------------------------------------------------------------------

/** "Where were we?": the match in a few lines, and what both sides did yesterday. */
export function askSaySoFar(c: AskTable): AskSaid {
  const { s, scene, alone, foe, best } = c, side = s.sides[0], day = s.day - 1, tries = askTries(scene.past, 0), lead = Math.round(atlasLead(s, scene.rival)), left = Math.floor(Math.min(99, kernelActionsLeft(s, 0))), debt = kernelDebt(side);
  const did = (seat: KernelSeat, who: string): string[] => askLines(s, scene.past.moves.filter(m => m.day === day && m.out.seat === seat), who).slice(0, 5), lines = [...did(0, 'You'), ...(alone ? [] : did(1, foe))], button = best && scene.wait === '' ? [askButton(c, best)] : [];
  return {
    title: scene.aim ? `Day ${s.day} of ${s.rules.totalDays - 1}. ${askAimStands(scene)}` : `Day ${s.day} of ${s.rules.totalDays - 1}: ${alone ? `you have ${atlasValue(s, Math.floor(kernelGoalValue(s, 0, s.rules.goal)))}` : lead === 0 ? `you and ${foe} are level` : `you are ${atlasValue(s, Math.abs(lead))} ${lead > 0 ? 'ahead' : 'behind'}`}.`,
    blocks: [
      askFacts([
        askRow('You', `in ${atlasRegionName(s, side.region)}, with ${atlasCash(Math.floor(side.cash))}${atlasSales(s).length > 0 ? ` and goods for ${atlasCash(atlasBagWorth(s))}` : ''}${debt > 0 ? `; you owe ${atlasCash(debt)}` : ''}`),
        alone ? null : askRow(foe, `in ${atlasRegionName(s, s.sides[1].region)}, with ${atlasCash(Math.floor(s.sides[1].cash))}`), alone || scene.ahead.chance === null ? null : askRow('Win chance', atlasChance(scene.ahead.chance)),
        tries.length > 0 ? askRow('Your attempts', `${tries.filter(x => x.won).length} of ${tries.length} won`) : null, s.rules.limited ? askRow('Today', left >= 1 ? `${atlasMany(left, 'action')} left` : 'no actions left') : null
      ]),
      ...(lines.length > 0 ? [askHead(`Yesterday, day ${day}`), { kind: 'log' as const, rows: lines }] : []), ...(button.length > 0 ? [askText('This is what I would do now:'), askDo(button)] : [])
    ],
    offers: button, next: ['What is the plan for the next five days?', alone ? 'Where did my money go?' : `What will ${foe} do next?`, day < 1 ? 'How do I win?' : 'What changed overnight?']
  };
}

/** On which day the one who is behind is likely to overtake. */
export function askSayWhen(c: AskTable): AskSaid {
  const { s, scene, alone, foe } = c, { ahead } = scene.ahead, end = ahead.length - 1, lead = Math.round(atlasLead(s, scene.rival));
  if (alone || end < 0) return { title: 'Nobody plays against you, so nobody can overtake you.', blocks: [askText(askStanding(c))], next: ['What is the plan for the next five days?', 'How do I win?', 'What should I do now?'] };
  const final = Math.round(ahead[end][1]), up = lead > 0 || (lead === 0 && final >= 0), turns = (n: number): boolean => (up ? Math.round(n) < 0 : Math.round(n) > 0), likely = ahead.findIndex(day => turns(day[1])), early = ahead.findIndex(day => turns(day[up ? 0 : 2])), on = (i: number): string => (i === 0 ? 'today' : `on day ${s.day + i}`);
  const shown = [...new Set([Math.min(2, end), Math.floor(end / 2), end])].sort((a, b) => a - b).map(i => askRow(i === 0 ? 'This evening' : `Evening of day ${s.day + i}`, `likely ${atlasFinish(s, ahead[i][1], true)}, 8 in 10 ${atlasBetween(s, ahead[i], true)}`));
  return {
    title: lead === 0 ? `You are level now. ${final === 0 ? 'Nobody is' : final > 0 ? 'You are' : `${foe} is`} likely to be ahead at the end.` : likely < 0 ? `Probably not before the end: ${up ? `you are likely to stay ahead of ${foe}` : `${foe} is likely to stay ahead of you`}.` : `${up ? `${foe} is likely to overtake you` : `You are likely to overtake ${foe}`} ${on(likely)}.`,
    blocks: [
      askFacts([askRow('Your lead now', atlasValue(s, lead, true)), ...shown]),
      askText(early < 0 ? `Even with ${up ? 'bad' : 'good'} luck, as in one match out of ten, ${up ? `${foe} stays` : 'you stay'} behind until the end.` : likely < 0 || early < likely ? `With ${up ? 'bad' : 'good'} luck, as in one match out of ten, ${up ? `${foe} is` : 'you are'} ahead ${on(early)} already.` : 'That is with average luck.')
    ],
    next: up ? [`What will ${foe} do next?`, 'Which plan is best?', 'What should I do now?'] : ['How can I recover?', 'How much must I earn a day to catch up?', 'What should I do now?']
  };
}

/** Ahead and still not the favourite, or behind and still one: what the chance sees and the lead does not. */
/** What stands behind the numbers: money for stakes where regions count, what the map pays, and cash apart from goods where net worth counts. */
function askBehindIt(c: AskTable, r: AskRequest): AtlasRow[] {
  const { s, foe } = c, cash = (seat: KernelSeat): string => atlasCash(Math.floor(s.sides[seat].cash)), land = s.rules.contest ? kernelLandPay(s) : null, rest = (seat: KernelSeat): string => atlasCash(Math.floor(kernelGoalValue(s, seat, 'netWorth') - s.sides[seat].cash));
  return [
    ...(s.rules.goal === 'regions' ? [askRow(s.rules.contest ? 'Cash' : 'Cash for more stakes', `you ${cash(0)}, ${foe} ${cash(1)}`)] : s.rules.goal === 'netWorth' && / (cash|money|dollars?|goods|bag|business\w*) /.test(` ${r.words} `) ? [askRow('In cash', `you ${cash(0)}, ${foe} ${cash(1)}`), askRow('In goods and businesses', `you ${rest(0)}, ${foe} ${rest(1)}`)] : []),
    ...(land && (land[0] > 0 || land[1] > 0) ? [askRow('Tonight the map pays', `you ${atlasCash(Math.round(land[0]))}, ${foe} ${atlasCash(Math.round(land[1]))}`)] : [])
  ];
}

export function askSayGap(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { ahead } = scene, { chance } = ahead, days = s.rules.totalDays - s.day, last = ahead.ahead[ahead.ahead.length - 1];
  if (alone || chance === null || !last) return askExplain(c, 'chance');
  const lead = Math.round(ahead.now[0] - ahead.now[1]), mine = ahead.end[0] - ahead.now[0], its = ahead.end[1] - ahead.now[1], left = days === 1 ? 'today is' : `${days} days are`, other = !askCountsMoney(s) && (r.amounts.length > 0 || / (money|cash|dollar|dollars|rich|richer) /.test(` ${r.words} `)); // somebody looks at the money, and it does not count
  return {
    title: other ? `Because money does not decide here: this match counts ${atlasGoalWords(s)}, and there you are ${lead === 0 ? 'level' : `${atlasValue(s, Math.abs(lead))} ${lead > 0 ? 'ahead' : 'behind'}`}.` : lead === 0 ? 'You are level now: what both of you still make decides.' : lead > 0 ? chance < 0.5 ? `You are ahead now, but ${foe} is likely to make more from here.` : chance < 0.75 ? `You are ahead, but ${left} still long enough to lose a lead.` : 'They fit: you are ahead, and likely to stay ahead.'
      : chance > 0.5 ? `You are behind now, but likely to make more than ${foe} from here.` : chance > 0.25 ? `You are behind, but ${left} still long enough to catch up.` : `They fit: you are behind, and ${foe} is likely to stay ahead.`,
    blocks: [
      askFacts([
        askRow('Your lead now', atlasValue(s, lead, true)), askRow('You from here', `likely ${atlasAbout(s, mine, true)}`), askRow(`${foe} from here`, `likely ${atlasAbout(s, its, true)}`), ...askBehindIt(c, r), askRow('Final lead', `likely ${atlasFinish(s, last[1], true)}, 8 in 10 ${atlasBetween(s, last, true)}`), askRow('Win chance', atlasChance(chance))
      ]), askText('The lead is what you have now. The win chance looks at the last evening: with many days left a small lead says little, near the end the same lead decides.')
    ],
    next: ['Am I winning?', chance < 0.5 ? 'How can I recover?' : 'Which plan is best?', 'What does the win chance mean?']
  };
}

/** The best and the worst moment so far, and the day that changed most. */
export function askSayPeak(c: AskTable): AskSaid {
  const { s, scene, own: alone, foe } = c, { values, moves } = scene.past, money = askCountsMoney(s), next = [alone ? 'Where did my money go?' : 'Am I winning?', 'Why did the line go down?', 'What were my mistakes?'];
  const past = values.map((v, i) => ({ day: i, n: Math.round(v[0] - (alone ? 0 : v[1])) })), now = { day: -1, n: Math.round(atlasLead(s, alone ? '' : scene.rival)) }, all = s.over ? past : [...past, now]; // `day` 0 = the start, i = after day i, -1 = as it stands
  if (past.length < 2) return { title: 'This is the first day, so there is nothing to compare yet.', blocks: [askText(askStanding(c))], next: ['What is the plan for the next five days?', 'How do I win?', 'What should I do now?'] };
  const top = all.reduce((a, b) => (b.n > a.n ? b : a)), low = all.reduce((a, b) => (b.n < a.n ? b : a)), steps = past.slice(1).map((x, i) => ({ day: x.day, n: x.n - past[i].n })), big = steps.reduce((a, b) => (Math.abs(b.n) > Math.abs(a.n) ? b : a));
  const when = (x: { day: number }): string => (x.day < 0 ? 'now' : x.day === 0 ? 'at the start' : `after day ${x.day}`), size = (n: number): string => (n === 0 ? 'level' : `${atlasValue(s, Math.abs(n))} ${n > 0 ? 'ahead' : 'behind'}`), were = (x: { day: number }): string => (x.day < 0 ? 'are' : 'were');
  const told = money ? [askMoneyOf(moves.filter(m => m.day === big.day), 0), alone ? '' : askMoneyOf(moves.filter(m => m.day === big.day), 1)] : ['', ''], tell = [told[0] ? `${alone ? '' : 'you: '}${told[0]}` : '', told[1] ? `${foe}: ${told[1]}` : ''].filter(x => x !== '').join('; '), look: AtlasMove = { key: `day:${big.day}`, title: `Look at day ${big.day}` };
  return {
    title: alone ? `You had most ${when(top)}: ${atlasValue(s, top.n)}.` : top.n > 0 ? `${askUpper(when(top))}: you ${were(top)} ${size(top.n)}.` : `You have not been ahead${s.over ? '' : ' so far'}. You came closest ${when(top)}: ${size(top.n)}.`,
    blocks: [
      askFacts([
        askRow(alone ? 'Most' : 'Best moment', `${alone ? atlasValue(s, top.n) : size(top.n)}, ${when(top)}`), askRow(alone ? 'Least' : 'Worst moment', `${alone ? atlasValue(s, low.n) : size(low.n)}, ${when(low)}`),
        askRow(`Day ${big.day} changed most`, `${alone ? '' : 'your lead '}${atlasValue(s, big.n, true)}${tell === '' ? '' : ` (${tell})`}`), askRow(s.over ? 'At the end' : 'Now', alone ? atlasValue(s, now.n) : size(now.n)), ...(s.over && endingReason(scene) !== '' ? [askRow('Your chance to win', endingReason(scene))] : [])
      ]), askDo([look])
    ],
    offers: [look], next
  };
}

// ---- What the night changed ------------------------------------------------------------------------------------------

/** "Gold 50% more, active sites +10 points, trips there 40% more". */
export function askEventDoes(s: KernelState, e: KernelEvent): string {
  const t = s.rules.tables, odds = askOddsOf(t, e.chance, t.sitesIn[e.region]), goods = e.price.flatMap((factor, g) => (factor && factor !== 1 ? [`${t.goods[g]} ${askFareOf(factor)}`] : []));
  return [...goods, ...(odds === 'no change' ? [] : [odds]), ...(e.fare === 1 ? [] : [`trips there ${askFareOf(e.fare)}`])].join(', ');
}

/** What is new this morning. */
export function askSayOvernight(c: AskTable): AskSaid {
  const { s, scene, alone, foe } = c, t = s.rules.tables, { evening, nights, moves } = scene.past, night = nights[nights.length - 1], next = ['What should I do now?', alone ? 'Where should I go?' : `What did ${foe} do last?`, 'Why do I have less money than last evening?'];
  if (!evening || !night) return { title: 'No night has passed yet: this is the first day.', blocks: [askText('Every night the weather and the prices change, loans charge interest, and a new event may begin. Every seven days the season turns.')], next: ['What should I do now?', 'How do I win?', 'What does today\'s weather change?'] };
  const sky = (x: KernelState): string => t.weathers[x.weather] ?? 'Average weather', turned = evening.season !== s.season, bag = s.sides[0].goods.flatMap((units, g) => (units >= 1 && g < t.priced ? [g] : []));
  const moved = Array.from({ length: t.priced }, (_, g) => g).filter(g => Math.round(s.prices[g]) !== Math.round(evening.prices[g])).sort((a, b) => Number(bag.includes(b)) - Number(bag.includes(a)) || Math.abs(s.prices[b] / evening.prices[b] - 1) - Math.abs(s.prices[a] / evening.prices[a] - 1)).slice(0, 3), { event } = night, its = askMoneyOf(moves.filter(m => m.day === night.day - 1), 1), { cash } = night.sides[0];
  const name = event ? `${askEventName(event)} in ${atlasRegionName(s, event.region)}` : '';
  return {
    title: turned ? `${t.seasons[s.season]} begins: every site is open again.` : event ? `New: ${name}.` : evening.weather !== s.weather ? `The weather: ${sky(s).toLowerCase()}, after ${sky(evening).toLowerCase()}.` : `Not much: it is still ${sky(s).toLowerCase()}.`,
    blocks: [askFacts([
      askRow('Weather', `${sky(s)}${evening.weather === s.weather ? ', as yesterday' : `, yesterday ${sky(evening).toLowerCase()}`}: ${askOddsOf(t, t.weatherChance[s.weather])}; trips ${askFareOf(t.weatherFare[s.weather])}`),
      turned ? askRow(t.seasons[s.season], `${askOddsOf(t, t.seasonChance[s.season])}; trips ${askFareOf(t.seasonFare[s.season])}`) : null, event ? askRow(askEventName(event), `${askEventDoes(s, event)}, for ${atlasMany(Math.max(1, Math.ceil(event.left)), 'day')}`) : null,
      moved.length > 0 ? askRow('Prices', `${askTrend(s).word}. ${moved.map(g => `${t.goods[g]} ${atlasCash(s.prices[g])} instead of ${atlasCash(evening.prices[g])}`).join(', ')}`) : null,
      Math.abs(cash) >= 1 ? askRow('Your cash', atlasPlus(cash)) : null, alone ? null : askRow(`${foe} on day ${night.day - 1}`, its === '' ? 'neither earned nor spent anything' : its)
    ])], next
  };
}

/** Whether a sale was right: what it brought against what the same goods would bring now. */
export function askSaySold(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, t = s.rules.tables, name = r.good === null ? null : t.goods[r.good], next = ['Will prices go up?', 'Where did my money go?', 'What should I do now?'];
  const sales = scene.past.moves.flatMap(({ day, out }) => (out.seat === 0 && out.move.t === 'sell' && (r.good === null || out.move.good === r.good) ? [{ day, good: out.move.good, units: out.move.units, got: out.cash }] : [])), nothing = name ? `You have not sold any ${name} in this match.` : 'You have not sold anything in this match.';
  if (sales.length === 0) return s.over || scene.wait !== '' ? { title: nothing, blocks: [askText('Selling uses no action, and the money can be staked the same day.')], next } : { ...askSayGoods(c, { ...r, kind: 'goods', about: 'sell' }), title: nothing };
  const { day } = sales[sales.length - 1], last = sales.filter(x => x.day === day), got = atlasSum(last.map(x => x.got)), goods = atlasGoods(s, last.map(x => [x.good, x.units] as const)), fresh = day === s.day || s.over !== null;
  const now = atlasSum(last.map(x => { const again = kernelCopy(s); again.sides[0].goods[x.good] = x.units; return atlasSum(kernelSale(again, 0, x.good, x.units)); })), more = now - got;
  return {
    title: fresh ? `It was right: ${goods} brought you ${atlasCash(got)}.` : more > 0.05 * got ? `Here they would bring ${atlasCash(more)} more today, but nobody could know that.` : `It was right: they would not bring more today.`,
    blocks: [askFacts([askRow(`Sold on day ${day}`, `${goods} for ${atlasCash(got)}`), fresh ? null : askRow('Here and now', `${atlasCash(now)} for the same`)]), askText(`Selling uses no action, and the money can be staked the same day. That is mostly worth more than waiting for a better price${s.rules.goal === 'money' && !scene.aim ? ', and goods do not count at the end' : ''}.`)], next
  };
}

/** Why the odds at a site are not those of yesterday: the parts that are different. */
export function askSayChanged(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, t = s.rules.tables, site = askSite(c, r), { evening } = scene.past, next = ['Should I wait for better weather?', 'What do my odds depend on?', 'Which site is best?'];
  if (site === null || s.sides[0].closed[site]) return askSaySite(c, { ...r, about: site === null ? 'best' : 'closed' });
  const { name } = t.sites[site], is = kernelChance(s, 0, site), parts = askOddsList(s, site);
  if (!evening) return { title: `${name}: ${atlasPercent(is)}. This is the first day, so there is no yesterday to compare with.`, blocks: [askFacts(askOddsParts(s, site).map(([label, n], i) => askRow(label, i === 0 ? atlasPercent(n) : askPoints(n))))], next };
  const was = kernelChance(evening, 0, site), before = askOddsList(evening, site), changed = parts.flatMap(([label, n], i) => { const [old, m] = before[i]; return Math.abs(n - m) < 0.0005 ? [] : [askRow(label === 'Tired from today' ? (n > m ? 'Less tired' : 'More tired') : old !== label && i < parts.length - 1 && !/\d/.test(label) ? `${label}, not ${old.toLowerCase()}` : label, askPoints(n - m))]; });
  return {
    title: atlasPercent(is) === atlasPercent(was) ? `${name}: still ${atlasPercent(is)}, as last evening.` : `${name}: ${atlasPercent(is)} today, ${atlasPercent(was)} last evening.`,
    blocks: [...(changed.length > 0 ? [askFacts(changed)] : []), askText(`${changed.length > 0 ? '' : 'Nothing that counts there has changed. '}The weather changes every morning, and the season every seven days. Every attempt tires you by one point, five at most, and half of that is gone by the next morning.`)], next
  };
}

/** How a fare is made up, and what it was yesterday. */
export function askSayFares(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, t = s.rules.tables, side = s.sides[0], here = side.region, { evening } = scene.past, to = r.regions.find(i => i !== here) ?? (r.region === null && best?.t === 'travel' ? best.to : null);
  const yesterday = evening ? kernelCopy(evening) : null, own = side.who.talents.fare, perks = side.who.masteries.filter(([, perk]) => (perk & (PERK_GLOBE | PERK_NEGOTIATOR)) !== 0 && kernelHas(side, perk)).map(([, , name]) => name), weather = t.weathers[s.weather] ?? 'The weather';
  if (yesterday) yesterday.sides[0].region = here;
  const was = (region: number): number | null => (yesterday ? kernelFare(yesterday, 0, region) : null), near = askMapped(s).find(i => i !== here && t.near[here][i] && !t.island[i]), far = askMapped(s).find(i => i !== here && !t.near[here][i] && !t.island[i]), isle = askMapped(s).find(i => i !== here && t.island[i]);
  const discounts = [own < 1 ? askRow(side.who.name, `${askFareOf(own)}, always`) : null, ...perks.map(name => askRow(name, name === 'Globe Trotter' ? askFareOf(0.85) : askFareOf(0.8)))], conditions = [askRow(weather, askFareOf(t.weatherFare[s.weather])), askRow(t.seasons[s.season], askFareOf(t.seasonFare[s.season]))];
  const next = ['Which trip is the cheapest?', to === null ? 'Where should I go?' : `Should I go to ${atlasRegionName(s, to)}?`, 'What should I do now?'], tail = 'Weather changes every morning, the season every seven days. A trip also takes an action, and it finds something to sell.';
  if (to === null) {
    const factor = t.weatherFare[s.weather] * t.seasonFare[s.season], shown = ([['Next door', RULE_FARE_NEAR, near], ['Farther away', RULE_FARE_FAR, far], ['Tasmania', RULE_FARE_TASMANIA, isle]] as const).flatMap(([label, base, region]) => (region === undefined ? [] : [askRow(label, `usually ${atlasCash(base)}, ${kernelFare(s, 0, region) > 0 ? `${atlasCash(kernelFare(s, 0, region))} for you today` : 'free for you today'}`)]));
    return { title: Math.abs(factor - 1) < 0.005 ? 'Trips cost their usual price today.' : `Trips cost ${askFareOf(factor)} than usual today.`, blocks: [askFacts([...conditions, ...discounts, ...([['Pathfinder', PERK_PATHFINDER, 'free next door'], ['Fast Travel', PERK_FAST, `${atlasCash(RULE_FARE_FAST)} for every far trip`]] as const).flatMap(([name, perk, text]) => (kernelHas(side, perk) ? [askRow(name, text)] : [])), ...shown]), askText(tail)], next };
  }
  const fare = kernelFare(s, 0, to), old = was(to), isNear = t.near[here][to], base = t.island[to] ? RULE_FARE_TASMANIA : isNear ? RULE_FARE_NEAR : RULE_FARE_FAR, name = atlasRegionName(s, to), events = s.events.filter(e => e.region === to && e.fare !== 1);
  const flat = isNear && kernelHas(side, PERK_PATHFINDER) ? 'Pathfinder' : !isNear && !t.island[to] && kernelHas(side, PERK_FAST) ? 'Fast Travel' : null, step = side.who.masteries.find(([, , title]) => title === flat);
  const button = askButton(c, { t: 'travel', to });
  return {
    title: `${name}: ${fare > 0 ? atlasCash(fare) : 'free'} today${old === null ? '' : old === fare ? ', the same as yesterday' : `, ${old > 0 ? atlasCash(old) : 'free'} yesterday`}.`,
    blocks: [
      askFacts([
        askRow('Distance', `${t.island[to] ? 'to Tasmania from everywhere' : isNear ? 'next door' : 'farther away'}: ${atlasCash(base)}`), ...(flat ? [askRow(flat, `${flat === 'Pathfinder' ? 'free next door' : `${atlasCash(RULE_FARE_FAST)} for every far trip`}${step ? `, from level ${step[0]} on` : ''}`)] : [...discounts, ...conditions]),
        ...(flat ? [] : events.map(e => askRow(askEventName(e), askFareOf(e.fare)))), old !== null && old !== fare && !flat && yesterday && (yesterday.weather !== s.weather || yesterday.season !== s.season) ? askRow('Yesterday', `${t.weathers[yesterday.weather]?.toLowerCase() ?? 'other weather'}, trips ${askFareOf(t.weatherFare[yesterday.weather] * t.seasonFare[yesterday.season])}`) : null
      ]), askText(flat ? 'Weather and season do not change this fare. A trip also takes an action, and it finds something to sell.' : tail), ...(s.over || scene.wait !== '' ? [] : [askDo([button])])
    ],
    offers: s.over || scene.wait !== '' ? [] : [button], next
  };
}

/** "I am in Darwin and want to Sydney: is it cheaper over Brisbane?": straight, and with one stop. Null when it is a plain trip from here. */
export function askSayWay(c: AskTable, r: AskRequest): AskSaid | null {
  const { s, scene } = c, words = ` ${r.words} `, here = s.sides[0].region, names = askNamesIn(s, scene.rival), after = (start: RegExp): number | undefined => { const rest = words.match(start); return rest ? askRead(rest[1].split(/ (?:to|from|via|over|through|and|or|then|but|is) /)[0], names).regions[0] : undefined; }; // the place named next, not the first one on the map
  const from = after(/ (?:from|in|at) (.+)/) ?? here, over = after(/ (?:via|over|through) (.+)/), to = [after(/ to (.+)/), ...r.regions].find(i => i !== undefined && i !== from && i !== over);
  if (to === undefined || (from === here && over === undefined) || over === from) return null;
  const start = kernelCopy(s), fare = (a: number, b: number): number => { start.sides[0].region = a; return kernelFare(start, 0, b); }, straight = fare(from, to), way = (stop: number): number => fare(from, stop) + fare(stop, to);
  const stop = over ?? askMapped(s).filter(i => i !== from && i !== to).sort((a, b) => way(a) - way(b))[0], long = way(stop), name = (i: number): string => atlasRegionName(s, i), price = (n: number): string => (n > 0 ? atlasCash(n) : 'free');
  return {
    title: over === undefined && (r.about !== 'cheap' || long >= straight) ? `From ${name(from)} to ${name(to)}: ${price(straight)} today.` : long < straight ? `Over ${name(stop)} it is cheaper: ${price(long)} instead of ${price(straight)}.` : long > straight ? `Straight is cheaper: ${price(straight)}, and ${price(long)} over ${name(stop)}.` : `Both ways cost ${price(straight)}.`,
    blocks: [askFacts([askRow('Straight', `${price(straight)}, 1 action`), over !== undefined || long < straight ? askRow(`Over ${name(stop)}`, `${price(fare(from, stop))} + ${price(fare(stop, to))} = ${price(long)}, 2 actions`) : null]), askText(`${over !== undefined || long < straight ? 'A stop takes one more action, but you find something to sell there, too, and its sites come within reach.' : 'Every trip costs a fare, also between neighbours, and takes an action.'} Weather and season change the fares.`)],
    next: ['Which trip is the cheapest?', `What is there in ${name(to)}?`, 'What should I do now?']
  };
}

// ---- Tomorrow --------------------------------------------------------------------------------------------------------

/** Whether to try a site today, or tomorrow in what may be better weather. */
export function askSayWait(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, t = s.rules.tables, site = askSite(c, r), next = ['What will the weather be tomorrow?', 'Which site is best?', 'What should I do now?'], button = best && scene.wait === '' ? [askButton(c, best)] : [], now = button.length > 0 ? [askText('This is what I would do now:'), askDo(button)] : [];
  if (s.day >= s.rules.totalDays - 1) return { title: 'There is no tomorrow to wait for: this is the last day.', blocks: [askText('What you do not use today is lost.'), ...now], offers: button, next: [next[1], 'What should I do on the last day?', next[2]] };
  if (site === null || s.sides[0].closed[site]) { const day = askNextSeason(s); return { title: site === null ? 'No site is open for you here, so there is nothing to wait for.' : `${askUpper(atlasSiteAs(t.sites[site].name))} is closed: you have won it.`, blocks: [askText(day === null ? 'It stays that way until the end of the match.' : `Waiting would take until day ${day}, when the season turns.`), ...now], offers: button, next }; }
  const sky = s.skies[0], morning = kernelCopy(s), name = atlasSiteAs(t.sites[site].name), is = kernelChance(s, 0, site), turn = askNextSeason(s); kernelExpectNight(morning);
  const odds = (sky ? [sky.weather] : [0, 1, 2, 3]).map(weather => ({ weather, chance: kernelChance({ ...morning, weather }, 0, site) })), mean = atlasSum(odds.map(x => x.chance)) / odds.length, gain = mean - is, offer = atlasOffer(s, site, c.bet), good = gain > 0.05;
  const later = turn !== null && turn > s.day + 1 ? { ...morning, season: (s.season + 1) % t.seasons.length, weather: KERNEL_ANY_WEATHER } : null;
  return {
    title: `${good ? `Tomorrow is likely better at ${name}` : gain < -0.05 ? 'Waiting does not help' : 'Waiting changes little'}: ${atlasPercent(is)} today, ${atlasPercent(mean)} ${sky ? 'tomorrow' : 'on average tomorrow'}.`,
    blocks: [
      askFacts([askRow(`Today, ${(t.weathers[s.weather] ?? 'average weather').toLowerCase()}`, `${atlasPercent(is)}, worth ${atlasPlus(offer.worth)} on average`), askRow('Tomorrow', odds.map(x => `${(t.weathers[x.weather] ?? 'average weather').toLowerCase()} ${atlasPercent(x.chance)}`).join(', ')), later ? askRow(`${t.seasons[later.season]}, from day ${turn}`, `${atlasPercent(kernelChance(later, 0, site))} on average`) : null]),
      askText(`${sky ? '' : 'Each weather is equally likely tomorrow, whatever it is today. '}An action you do not use is lost overnight, so ${good ? 'do something else today rather than nothing' : 'wait only when you have something better to do today'}.`), ...now
    ],
    offers: button, next
  };
}
