// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { type AtlasBlock, type AtlasRow } from '../../atlas/types';
import { atlasPercent } from '../../atlas/layout';
import { KERNEL_TALENTS, kernelNewMatch } from '../../kernel/state';
import { kernelActionsLeft, kernelChance, kernelDebt, kernelFare, kernelHolder, type KernelMove } from '../../kernel/play';
import { mindFinalChance, mindStampWay } from '../../mind/stamps';
import { mindBits, mindRoundNow } from '../../mind/quest';
import { atlasCash, atlasList, atlasMany, atlasPlus } from '../play/atlas-quotes';
import { atlasBagWorth, atlasBest, atlasOdds, atlasOpen, atlasReason, atlasRegionName, type AtlasScene, atlasStepsOf, atlasTake, atlasTitle } from '../play/atlas-view';
import {
  type AtlasAim, atlasAimAnswer, atlasAimLine, atlasFinalAdvised, atlasFinalMove, atlasGoalOf, atlasMissing, atlasMoneyDays, atlasQuest, atlasStampDays,
  type AtlasTour, atlasTourChange, atlasTourWay, atlasWantsLand,
} from '../play/atlas-aim';
import { type AskRequest } from './ask-request';
import {
  askButton, askCounts, askDo, askFacts, askFails, askHead, askOffers, askPlayed, askRow, type AskSaid, askShort, askSite, type AskTable, askText,
  askTrial, askTrip,
} from './ask-parts';
import { askByDay, askSayCompare, askSayMove, askSayWhatIf } from './ask-moves';
import { askSayRegion } from './ask-map';
import { askExplain, askGoal, askSayFacts, askTalentsNow } from './ask-rules';
// </imports>
// ============================================================================
// ASK: A MATCH WITH GOALS OF ITS OWN
// ============================================================================
// In a Grand Tour and in a scenario the scores do not decide, so everything that asks for the win chance, for the lead or for the
// way to win has another answer there: the stamps and the final, or the goals and how far each of them is. What is said here
// comes before the usual answers; null = the usual one holds here, too.
// ============================================================================

const ASK_ON_THE_WAY = ['What is the plan for the next five days?', 'What should I do now?'];
/** What is worth asking next: when it is over, how it came to that. */
const askAimNext = (c: AskTable, ...first: string[]): string[] => (c.s.over ? ['Was I unlucky?', 'What were my mistakes?', 'How do I start a new match?'] : [...new Set([...first, ...ASK_ON_THE_WAY])].slice(0, 3));
/** The adviser's own answer to one of the questions of its tab, with other questions after it. */
function askAimSaid(c: AskTable, key: 'why' | 'foe' | 'best', next: string[]): AskSaid | null {
  const said = atlasAimAnswer(c.scene, key);
  return said ? { title: said.title, blocks: said.blocks, next } : null;
}
/** How far the match with goals of its own has come, in one sentence. */
export const askAimStands = (scene: AtlasScene): string => atlasAimAnswer(scene, 'why')?.title ?? '';

/** What a Grand Tour or a scenario answers in its own way, or null. */
export function askAimed(c: AskTable, r: AskRequest): AskSaid | null {
  const { aim } = c.scene, topic = `${r.kind}/${r.about}`;
  if (aim) return aim.tour ? askOnTour(c, aim, aim.tour, topic, r) : askForGoals(c, aim, topic, r);
  if (topic === 'facts/goals') return askSayFacts(c, { ...r, about: 'goal' });
  return ['facts/final', 'facts/stamps', 'rival/needs'].includes(topic) ? { title: 'There are no stamps and no final in this match.', blocks: [askText(`They belong to the Grand Tour, which you can choose at the start. ${askGoal(c)}`)], next: ['How do I win?', 'What counts in this match?', 'How do I start a new match?'] } : null;
}

// ---- The Grand Tour --------------------------------------------------------------------------------------------------

/** What decides a tour, as lines. */
function askTourRules({ s }: AskTable, tour: AtlasTour): AtlasBlock {
  const has = mindBits(tour.stamps[0]), all = mindBits(tour.all), name = atlasRegionName(s, tour.final);
  return askFacts([
    askRow('Stamps', `the first win at any site of a region brings its stamp; you have ${has} of ${all}`), askRow('The final', `waits in ${name} and opens with the last stamp${s.over ? '' : `; ${atlasPercent(mindFinalChance(s, 0))} at every try for you now`}. Whoever wins it first wins the tour`),
    askRow('Money', 'only pays for trips and stakes: what is left over does not count'), askRow('Without a final', `after day ${s.rules.totalDays - 1} more stamps win, then standing in ${name}, net worth and cash`)
  ]);
}
/** The regions whose stamp is missing, the one here first, then by the fare, each with its open site at the best odds. */
function askStampList({ s }: AskTable, tour: AtlasTour): { readonly region: number; readonly fare: number; readonly best: number; readonly site: number }[] {
  const here = s.sides[0].region, list = s.rules.tables.regions.flatMap((_, region) => {
    if (((atlasMissing(tour) >> region) & 1) === 0) return [];
    const sites = atlasOpen(s, region).map(site => ({ site, best: kernelChance(s, 0, site) })).sort((a, b) => b.best - a.best);
    return [{ region, fare: region === here ? 0 : kernelFare(s, 0, region), best: sites[0]?.best ?? 0, site: sites[0]?.site ?? -1 }];
  });
  return list.sort((a, b) => Number(b.region === here) - Number(a.region === here) || a.fare - b.fare || b.best - a.best);
}
function askStampRows(c: AskTable, tour: AtlasTour, most = 8): AtlasRow[] {
  const { s, scene } = c, here = s.sides[0].region;
  return askStampList(c, tour).slice(0, most).map(({ region, fare, best, site }) =>
    askRow(atlasRegionName(s, region), `${region === here ? 'you are here' : fare > 0 ? `${atlasCash(fare)} fare` : 'free trip'}; ${site >= 0 ? `best odds: ${s.rules.tables.sites[site].name}, ${atlasPercent(best)}` : 'no site is open for you now'}`, region === here || scene.wait !== '' || s.over ? undefined : askShort(c, { t: 'travel', to: region }, 'Travel')));
}
/** The way to the final as lines, day by day, and what it comes to. */
function askTourWay({ s, scene }: AskTable, tour: AtlasTour): { readonly rows: string[]; readonly won: number | null; readonly about: string } {
  const way = atlasTourWay(scene), fares = way.fares > 0 ? ` The fares come to about ${atlasCash(Math.round(way.fares / 50) * 50)}.` : '';
  return {
    rows: way.steps.map(step => `${step.when}: ${step.title}${step.detail ? ` (${step.detail})` : ''}`), won: way.won,
    about: way.won === null ? `With average luck the days are not enough for the final: then the most stamps win.${fares}` : `With average luck ${way.last === null || atlasMissing(tour) === 0 && way.last === s.day ? '' : `the last stamp comes on day ${way.last}, and `}the final is won on day ${way.won}.${fares}`
  };
}

/** The next move of a tour, and the other stamps to go for. */
function askTourMove(c: AskTable, tour: AtlasTour, r: AskRequest): AskSaid | null {
  const { s, scene, best } = c, final = atlasFinalAdvised(scene, best), button = final ?? (best ? askButton(c, best) : null);
  if (scene.wait !== '' || !button) return null;
  const next = best?.t === 'travel' ? best.to : -1, others = askStampRows(c, tour).filter(row => row.move && !row.label.startsWith(next < 0 ? ' ' : atlasRegionName(s, next))).slice(0, r.kind === 'others' ? 3 : 2);
  if (r.kind === 'others') return others.length === 0 ? null : { title: `Instead of ${button.title} you could go for another stamp.`, blocks: [askFacts(others)], offers: askOffers(others), next: ['What is the plan for the next five days?', 'What happens if I do nothing?', 'What should I do now?'] };
  const { rows } = askTourWay(c, tour), later = rows.slice(final ? 1 : best?.t === 'challenge' || best?.t === 'travel' ? 1 : 0, 4);
  return {
    title: final ? 'Try the final.' : atlasTitle(s, best), blocks: [askText(atlasReason(scene, best)), askDo([button]), ...(later.length > 0 ? [askHead('After that'), { kind: 'log' as const, rows: later }] : []), ...(others.length > 0 ? [askHead('Other stamps to go for'), askFacts(others)] : [])],
    offers: [button, ...askOffers(others)], next: ['Why?', 'What else could I do?', 'What is the plan for the next five days?']
  };
}

/** What else to go for, beside the move that is recommended. */
function askTourOthers(c: AskTable, tour: AtlasTour, most = 2): AtlasBlock[] {
  const { s, best } = c, next = best?.t === 'travel' ? atlasRegionName(s, best.to) : '', rows = askStampRows(c, tour).filter(row => row.move && row.label !== next).slice(0, most);
  return rows.length > 0 ? [askHead('Other stamps to go for'), askFacts(rows)] : [];
}
/** Whether the money is enough for the way: what the fares still take. */
function askTourMoney(c: AskTable, tour: AtlasTour): AskSaid {
  const { s } = c, cash = Math.floor(s.sides[0].cash), missing = atlasMissing(tour), fares = Math.round(mindStampWay(s, 0, { missing, final: tour.final }).fares / 50) * 50, enough = cash >= fares + MINIMUM_WAGER;
  return {
    title: fares === 0 ? `${enough ? 'Enough' : 'Not yet'}: only the final is left, and ${atlasCash(MINIMUM_WAGER)} is enough for a try.` : enough ? `Enough for the way: the fares still to come take about ${atlasCash(fares)}.` : `Not for every trip yet: the fares still to come take about ${atlasCash(fares)}.`,
    blocks: [askFacts([askRow('You have', atlasCash(cash)), askRow('The fares still to come', fares === 0 ? 'none' : `about ${atlasCash(fares)}`), askRow('The final', `${atlasCash(MINIMUM_WAGER)} for every try is enough`)]), askText('The stakes on the way bring the rest: won sites pay more than the trips cost. Money that is left over does not decide this race.')],
    next: askAimNext(c, 'How much should I stake?')
  };
}

/** The race day by day: who won which stamp, and the lead in stamps. */
function askTourDays(c: AskTable): { readonly rows: string[]; readonly lead: number[] } {
  const { s, scene, alone, foe } = c, days = ([0, 1] as const).map(seat => [...atlasStampDays(scene.past, seat)]), last = Math.max(0, scene.past.values.length - (s.over ? 1 : 0)), names = (seat: 0 | 1, day: number): string => atlasList(days[seat].filter(([, d]) => d === day).map(([region]) => atlasRegionName(s, region)));
  const lead = Array.from({ length: last + 1 }, (_, day) => days[0].filter(([, d]) => d <= day).length - (alone ? 0 : days[1].filter(([, d]) => d <= day).length));
  return { lead, rows: lead.flatMap((_, day) => { const mine = names(0, day), theirs = alone ? '' : names(1, day); return mine === '' && theirs === '' ? [] : [`Day ${day}: ${[mine === '' ? '' : `you ${mine}`, theirs === '' ? '' : `${foe} ${theirs}`].filter(text => text !== '').join('; ')}`]; }) };
}

const ASK_THE_FINAL = / (final|finale|champion|championship) (?!score|day|result|amount|evening|money|lead)/;
function askOnTour(c: AskTable, aim: AtlasAim, tour: AtlasTour, topic: string, r: AskRequest): AskSaid | null {
  const { s, scene, foe, alone, best } = c, { sides } = s, over = s.over !== null, missing = atlasMissing(tour), all = mindBits(tour.all), has = mindBits(tour.stamps[0]), last = s.rules.totalDays - 1, final = atlasRegionName(s, tour.final), needs = alone ? 'Which stamps do I still need?' : `What does ${foe} still need?`;
  const shared = askAimEnds(c, aim, topic);
  if (shared) return shared;
  if (ASK_THE_FINAL.test(` ${r.words} `) && (r.kind === 'site' || r.kind === 'do') && r.site === null) return askOnTour(c, aim, tour, 'facts/final', { ...r, words: '' }); // "try the final": no site of the rulebook
  const stands = askAimStands(scene), rules = askTourRules(c, tour), region = r.region ?? sides[0].region, name = atlasRegionName(s, region), chance = atlasPercent(mindFinalChance(s, 0));
  switch (topic) {
    case 'standing/': case 'standing/when': case 'standing/need': case 'why/': case 'why/problem': case 'why/chance': case 'region/who': {
      const said = askAimSaid(c, 'why', askAimNext(c, needs));
      return said && !over ? { ...said, blocks: [...said.blocks, askText(askTourWay(c, tour).about)] } : said;
    }
    case 'facts/stamps': {
      const rows = askStampRows(c, tour);
      return { title: missing === 0 ? `None: you have all ${all}${over ? '' : ', and only the final is left'}.` : `${over ? 'Missing at the end' : 'Still missing'}: ${atlasList(s.rules.tables.regions.flatMap((_, i) => ((missing >> i) & 1 ? [atlasRegionName(s, i)] : [])))}.`, blocks: [...(rows.length > 0 && !over ? [askFacts(rows)] : []), askText(`The first win at any site of a region brings its stamp. ${stands}`)], offers: over ? [] : askOffers(rows).slice(0, 3), next: askAimNext(c, 'Which plan is best?') };
    }
    case 'plan/win': case 'facts/goal': case 'facts/goals': case 'explain/game': {
      const way = over || topic !== 'plan/win' ? null : askTourWay(c, tour);
      return { title: over ? stands : missing === 0 ? `Win the final in ${final}: every stamp is in.` : `Collect all ${all} stamps, then win the final in ${final}.`, blocks: [rules, ...(way && way.rows.length > 0 ? [askHead('How I would go on'), { kind: 'log' as const, rows: way.rows }, askText(way.about)] : [])], next: askAimNext(c, 'How does the final work?') };
    }
    case 'facts/final': {
      const button = over ? null : atlasFinalMove(scene), left = mindBits(missing), day = [...atlasStampDays(scene.past, 0).values()].reduce((a, b) => Math.max(a, b), 0);
      return {
        title: over ? stands : left > 0 ? `It opens with your last stamp: ${left} to go.` : `It is open for you: ${chance} at every try.`,
        blocks: [askFacts([
          askRow('Where', `“National Champion” in ${final}${over || sides[0].region === tour.final ? '' : '; you have to be there'}`), over ? null : askRow('Your odds', `${chance} now, from the average of your four abilities and your level`), askRow('A try', `takes an action and a stake; ${atlasCash(MINIMUM_WAGER)} is enough, because a win ends the race whatever you stake`),
          askRow('A loss', 'costs the stake, and you can try again as long as you have actions'), askRow('Who wins', `whoever wins it first${alone ? '' : `, you or ${foe}`}`), left === 0 && day > 0 ? askRow('Open since', `day ${day}`) : null
        ]), ...(button ? [askDo([button])] : [])],
        offers: button ? [button] : [], next: askAimNext(c, 'Which stamps do I still need?', needs)
      };
    }
    case 'facts/tie': case 'plan/last': return { title: topic === 'plan/last' ? `If nobody has won the final by day ${last}, the stamps count.` : 'With equal stamps the place decides, then net worth and cash.', blocks: [askText(`${topic === 'plan/last' ? '' : `That is only asked when nobody has won the final by day ${last}. `}More stamps win. If they are equal, it is whoever stands in ${final}, then the higher net worth, then more cash. If all of it is equal, you win.`)], next: askAimNext(c, needs) };
    case 'because/aim': return { title: 'For the final, as early as possible.', blocks: [askText('Days decide this race. Money only matters as far as it pays for the way: trips, stakes and, when it brings a stamp a day closer, one more action.')], next: askAimNext(c, 'Which plan is best?') };
    case 'explain/chance': return { title: 'There is no win chance in a Grand Tour.', blocks: [askText('A final can end the race on any day once the last stamp is in, so a forecast of money would say nothing about it. What can be worked out is the way.'), ...(over ? [] : [askText(`${stands} ${askTourWay(c, tour).about}`)])], next: askAimNext(c, needs) };
    case 'plan/': {
      const way = askTourWay(c, tour);
      return over || way.rows.length === 0 ? null : { title: way.won === null ? 'Stamp by stamp, as far as the days go.' : missing === 0 ? `The final, until it is won: day ${way.won} with average luck.` : `The final on day ${way.won}, with average luck.`, blocks: [{ kind: 'log', rows: way.rows }, askText(`${way.about} The way is worked out again after every move.`)], next: ['Which plan is best?', needs, 'What should I do now?'] };
    }
    case 'plan/without': return { title: 'Then there is no final for you: it takes a stamp from every region.', blocks: [askText(`You could still win by having more stamps when the days are over. ${stands}`)], next: askAimNext(c, 'Which plan is best?', needs) };
    case 'compare/plans': return over ? null : askAimSaid(c, 'best', [needs, ...ASK_ON_THE_WAY]);
    case 'recover/': { const said = askAimSaid(c, 'best', [needs, ...ASK_ON_THE_WAY]); return said && { ...said, title: missing === 0 ? 'Win the final first.' : 'Take the shortest way round, and lose no day.', blocks: [askText(stands), ...said.blocks] }; }
    case 'recover/risk': case 'site/stake': {
      const { fares } = mindStampWay(s, 0, { missing, final: tour.final });
      return over ? null : { title: missing === 0 ? `${atlasCash(MINIMUM_WAGER)} is enough for the final.` : 'Stake what pays for the way, and no more.', blocks: [askText(`${missing === 0 ? '' : `A stamp takes a win, not a large prize. The stakes only have to bring the money for the fares still to come, about ${atlasCash(Math.round(fares / 50) * 50)}. `}In the final a win ends the race whatever you stake, so the smallest stake does it.`)], next: askAimNext(c, 'What should I do now?', 'Which site is best?') };
    }
    case 'rival/needs': case 'rival/next': case 'rival/threat': case 'rival/how': {
      if (alone) return null;
      const said = askAimSaid(c, 'foe', askAimNext(c, 'Which plan is best?'))!, left = mindBits(atlasMissing(tour, 1));
      return { ...said, title: over || topic === 'rival/needs' ? said.title : left === 0 ? `${foe} has every stamp and goes for the final.` : topic === 'rival/next' ? `Go for one of the ${left === 1 ? 'last stamp' : `${left} stamps`} it still needs.`.replace('one of the last stamp', 'its last stamp') : `${foe} has ${atlasMany(all - left, 'stamp')} of ${all}.`, blocks: [...said.blocks, ...(topic === 'rival/threat' ? [askText('It cannot take a stamp from you: each side collects its own, and a site it wins stays open for you.')] : [])] };
    }
    case 'rival/follow': return { title: 'Go your own way round.', blocks: [askText(`${foe} takes nothing away from you: each side can win every site and collects its own stamps. ${askTourWay(c, tour).about}`)], next: askAimNext(c, 'Which plan is best?', needs) };
    case 'region/which': case 'region/worth': case 'region/safe': case 'region/stop': case 'region/take': {
      const rows = over ? [] : askStampRows(c, tour, 3);
      return { title: topic === 'region/safe' ? 'A stamp stays yours: nobody can take it away.' : topic === 'region/stop' ? 'You cannot, and it takes nothing from you.' : topic === 'region/worth' ? 'It is good for nothing here: only stamps count.' : 'No region has to be held: win at one of its sites.', blocks: [askText(`The first win at any site of a region brings its stamp, whoever holds it. Money staked on a region itself brings none.${topic === 'region/stop' ? ' Each side collects its own stamps.' : ''}`), ...(rows.length > 0 ? [askHead('Stamps to go for'), askFacts(rows)] : [])], offers: askOffers(rows), next: askAimNext(c, 'Which plan is best?') };
    }
    case 'region/go': case 'region/about': {
      if (over || topic === 'region/go' && r.region === null) return topic === 'region/go' && !over ? askTourMove(c, tour, r) : null;
      const said = askSayRegion(c, r), line = atlasAimLine(scene, region), wants = best?.t === 'travel' && best.to === region, here = region === sides[0].region, need = ((missing >> region) & 1) === 1, goes = topic === 'region/go' && !here && !wants;
      if (goes) { const trial = askPlayed(c, '', askTrip(s, region)); if (trial.said) return { ...said, title: need ? `You need its stamp, too, but ${best?.t === 'travel' ? `${atlasRegionName(s, best.to)} comes first` : 'something else comes first'}.` : region === tour.final && missing === 0 ? 'Go there for the final.' : `Not for a stamp: you have the one of ${name} already.`, blocks: [...(line === '' ? [] : [askText(line)]), ...said.blocks.slice(0, 1), askText(`Going there now? ${atlasTourChange(scene, trial.moves).text}`), ...said.blocks.slice(1)] }; }
      return { ...said, title: !goes ? said.title : need ? `You need its stamp, too, but ${best?.t === 'travel' ? `${atlasRegionName(s, best.to)} comes first` : 'something else comes first'}.` : region === tour.final && missing === 0 ? 'Go there for the final.' : `Not for a stamp: you have the one of ${name} already.`, blocks: [...(line === '' ? [] : [askText(line)]), ...said.blocks] };
    }
    case 'move/': case 'move/travel': case 'move/left': case 'others/': return over ? null : askTourMove(c, tour, r);
    case 'move/earn': case 'compare/ways': return over ? null : askWithout(c, r);
    case 'move/spend': return over || scene.wait !== '' ? null : { title: 'On the way: fares and stakes, and nothing else.', blocks: [...askTourMoney(c, tour).blocks, askText('One more action is worth its price when it brings a stamp a day closer. A stake on a region brings none.')], next: askAimNext(c, 'How much should I stake?') };
    case 'standing/good': case 'plan/amount': return over ? null : askTourMoney(c, tour);
    case 'plan/stop': return over ? null : { ...askTourMoney(c, tour), title: 'Not at all: money only has to take you round.' };
    case 'facts/score': return { title: 'It does not matter by how much: whoever wins the final first wins the tour.', blocks: [askText(`${stands} If nobody has won the final by day ${last}, the stamps count, and one stamp more is enough.`)], next: askAimNext(c, 'How does the final work?') };
    case 'site/best': {
      const list = askStampList(c, tour).filter(x => x.site >= 0 && (r.region === null || x.region === r.region)), t = s.rules.tables;
      if (over || list.length === 0 || scene.wait !== '') return null;
      const rows = list.slice(0, 4).map(x => askRow(t.sites[x.site].name, `${atlasRegionName(s, x.region)}, ${atlasPercent(x.best)} for the stamp${x.fare > 0 ? `; ${atlasCash(x.fare)} fare` : ''}`, x.region === sides[0].region ? askShort(c, { t: 'challenge', site: x.site, stake: c.bet }, 'Try it') : askShort(c, { t: 'travel', to: x.region }, 'Travel')));
      return { title: list[0].region === sides[0].region ? `${rows[0].label}: ${atlasPercent(list[0].best)} for the next stamp.` : `For the next stamp: ${rows[0].label} in ${atlasRegionName(s, list[0].region)}.`, blocks: [askFacts(rows), askText('Any site of a region brings its stamp, so the best odds count, not the largest prize. A site whose stamp you have only brings money.')], offers: askOffers(rows), next: askAimNext(c, 'Which plan is best?') };
    }
    case 'because/sure': {
      const button = atlasFinalAdvised(scene, best);
      if (over || scene.wait !== '' || !button && best?.t !== 'challenge') return null;
      const [odds, prize] = button ? [mindFinalChance(s, 0), 0] : atlasOdds(s, best as Extract<KernelMove, { t: 'challenge' }>), at = button || best?.t !== 'challenge' ? -1 : s.rules.tables.sites[best.site].region, stake = button || best?.t !== 'challenge' ? MINIMUM_WAGER : best.stake, need = at >= 0 && ((missing >> at) & 1) === 1;
      if (odds >= 1) return null;
      return {
        title: `It works ${atlasPercent(odds)} of the time, and you can try again.`,
        blocks: [askFacts([askRow(`If it works, ${atlasPercent(odds)}`, button ? 'you win the Grand Tour' : `${atlasPlus(prize)}${need ? `, and the stamp of ${atlasRegionName(s, at)}` : ''}`), askRow(`If it fails, ${askFails(odds)}`, `${atlasPlus(-stake)}; another try takes one more action`)]), askText('The odds are exact: the dice use the same ones. What nobody knows is how this one attempt ends.'), ...askTourOthers(c, tour)],
        offers: [button ?? askButton(c, best!)], next: ['What else could I do?', 'What is the plan for the next five days?', 'How do you work this out?']
      };
    }
    case 'because/not': {
      const site = r.site, at = site !== null ? s.rules.tables.sites[site].region : r.region, here = sides[0].region;
      if (over || scene.wait !== '') return null;
      if (at !== null && at !== here) return askOnTour(c, aim, tour, 'region/go', { ...r, kind: 'region', about: 'go', region: at, site: null });
      if (site !== null) {
        const need = ((missing >> here) & 1) === 1, odds = kernelChance(s, 0, site), own = best?.t === 'challenge' ? kernelChance(s, 0, best.site) : 0;
        return sides[0].closed[site] || best?.t === 'challenge' && best.site === site || !best ? null : { title: !need ? `You have the stamp of ${atlasRegionName(s, here)} already: it would only bring money.` : own > odds ? `It brings the same stamp, but only at ${atlasPercent(odds)}.` : `It brings the same stamp, at ${atlasPercent(odds)}.`, blocks: [askText(atlasReason(scene, best)), askDo([askButton(c, best)])], offers: [askButton(c, best)], next: askAimNext(c, 'Which site is best?') };
      }
      const said = askAimBecause(c, { ...r, about: '', of: null }, missing === 0 ? 'Because every stamp is in.' : 'Because it is the shortest way to the final.');
      return said && { ...said, blocks: [...said.blocks, ...askTourOthers(c, tour)] };
    }
    case 'because/how': return { title: 'I look for the shortest way to the final.', blocks: [askText(`It leads through every region whose stamp is missing, by the cheapest fares, with ${final} last because the final is there. In each region I take the site with the best odds. Days count; money only has to pay for the way.`), askText(`It is worked out again after every move, so only the newest advice counts. I use only what you can see, too: never the dice${alone ? '' : `, never ${foe}'s plan`}.`), askText('So it is right on average, not every time: of ten attempts at 70%, three fail.')], next: ['How sure are you?', 'Was I unlucky?', 'What should I do now?'] };
    case 'compare/style': return over ? null : { title: 'Travel: every region has a stamp of its own.', blocks: [askText(`One win in a region is enough. After it the next region is worth more than a second win here. ${askTourWay(c, tour).about}`)], next: askAimNext(c, 'Which plan is best?') };
    case 'compare/moves': {
      if (over || scene.wait !== '') return null;
      const ways = r.options.map(option => askTrial(c, option)).flatMap(trial => (trial && trial.said && trial.moves.length > 0 ? [{ trial, ...atlasTourChange(scene, trial.moves) }] : [])).sort((a, b) => b.gain - a.gain), [first, second] = ways;
      if (!second) return askTourMove(c, tour, { ...r, kind: 'move', about: '', options: [] });
      const rows = ways.map(({ trial, won }) => askRow(trial.label, won === null ? 'no final within the days' : `the final on day ${won}`, askShort(c, trial.moves[0], 'Do it')));
      return { title: first.gain - second.gain < 0.5 ? `Both come to the same${first.won === null ? '' : `: the final on day ${first.won}`}.` : `${first.trial.label}.`, blocks: [askFacts(rows), askText('Each one is played first, and then the shortest way to the final, with average luck.')], offers: askOffers(rows), next: askAimNext(c, 'Which plan is best?') };
    }
    case 'whatif/stake': { const trial = over || scene.wait !== '' ? null : askTrial(c, r); return !trial || !trial.said ? null : { title: `${trial.label}? It brings no stamp.`, blocks: [askText(`Only a win at a site brings one. ${atlasTourChange(scene, trial.moves).text}`)], next: askAimNext(c, 'Which plan is best?') }; }
    case 'whatif/try': {
      const site = askSite(c, r), said = over || scene.wait !== '' || site === null ? null : askSayWhatIf(c, r), at = site === null ? -1 : s.rules.tables.sites[site].region;
      return said && { ...said, blocks: [askText(((missing >> at) & 1) === 1 ? `A win brings the stamp of ${atlasRegionName(s, at)}.` : `It brings no new stamp: you have the one of ${atlasRegionName(s, at)} already.`), ...said.blocks] };
    }
    case 'because/': return askAimBecause(c, r, missing === 0 && best === null ? 'Because every stamp is in.' : best && (best.t === 'challenge' ? !((missing >> s.rules.tables.sites[best.site].region) & 1) : ['sell', 'work', 'borrow', 'repay', 'craft', 'buy'].includes(best.t)) ? 'Because the way costs money.' : `Because it brings the ${missing === 0 ? 'final' : 'next stamp'} closer.`);
    case 'whatif/lose': case 'site/lose': return over ? null : { title: 'A loss costs the stake and an action, not the race.', blocks: [askText(`The site stays open, so the stamp only comes later. What hurts is time. ${askTourWay(c, tour).about}`)], next: askAimNext(c, 'How much should I stake?') };
    case 'whatif/nothing': { const left = Math.floor(Math.min(99, kernelActionsLeft(s, 0))); return over ? null : { title: left < 1 ? 'Nothing is lost: you have no actions left today.' : `You would lose ${atlasMany(left, 'action')}, and in this race days decide.`, blocks: [askText(`What you do not use today is gone. ${stands}`)], next: askAimNext(c, 'What should I do now?') }; }
    case 'explain/character': {
      const own = sides[0].who.name, talents = askTalentsNow(s), names = s.rules.tables.regions, first = scene.past.first, start: [string, string] = [names[first?.sides[0].region ?? 3] ?? 'QLD', names[first?.sides[1].region ?? 3] ?? 'QLD'];
      const rows = Object.keys(KERNEL_TALENTS).map(who => ({ who, day: atlasTourWay({ s: kernelNewMatch(who, sides[1].who.name, s.rules, start, talents), stake: null, aim: { ...aim, tour: { ...tour, stamps: [0, 0], again: false } } }).won })).sort((a, b) => (a.day ?? 99) - (b.day ?? 99)), at = rows.findIndex(row => row.day === rows.find(x => x.who === own)!.day);
      return { title: at === 0 ? `The ${own} is as quick as any for a tour.` : `The ${rows[0].who} gets round quickest. You play the ${own}.`, blocks: [askFacts(rows.map(({ who, day }) => askRow(who === own ? `${who} (you)` : who, day === null ? 'no final within the days' : `the final on day ${day}`))), askText('Worked out for a new tour with average luck, played as the adviser would. A character stays the same for the whole match.')], next: askAimNext(c, 'How does my ability work?') };
    }
    case 'why/line': case 'explain/chart': case 'last/': {
      if (topic === 'last/') return null;
      const { rows, lead } = askTourDays(c);
      return { title: topic === 'explain/chart' ? `${alone ? 'Your stamps' : 'Your lead in stamps'}, day by day.` : alone ? 'It never does: a stamp stays.' : `It goes down when ${foe} wins a stamp and you do not.`, blocks: [...(rows.length > 0 ? [{ kind: 'log' as const, rows: rows.slice(-8) }] : []), askText(alone ? stands : `${lead[lead.length - 1] === 0 ? 'Now you are level.' : `Now you are ${atlasMany(Math.abs(lead[lead.length - 1]), 'stamp')} ${lead[lead.length - 1] > 0 ? 'ahead' : 'behind'}.`} The chart is in the Plan tab.`)], next: askAimNext(c, needs) };
    }
    case 'why/best': {
      const { lead, rows } = askTourDays(c), top = Math.max(...lead), day = lead.indexOf(top);
      return alone || rows.length === 0 ? null : { title: top <= 0 ? `You have not been ahead${over ? '' : ' so far'}.` : `On day ${day}: ${atlasMany(top, 'stamp')} ahead.`, blocks: [{ kind: 'log', rows: rows.slice(-8) }], next: askAimNext(c, needs) };
    }
    case 'explain/map': { const said = askExplain(c, 'map', r), swap: Readonly<Record<string, AtlasRow>> = { 'Who holds it': askRow('Stamps', `gold: you have its stamp${alone ? '' : `, striped magenta: ${foe} has it, both patterns: you both have it`}; sand: nobody has it`), [foe]: askRow(foe, 'striped regions are those whose stamp it still needs'), 'White star': askRow('White star', 'the final is here') }; return { ...said, blocks: said.blocks.map(block => (block.kind === 'facts' ? askFacts([...block.rows.map(row => swap[row.label] ?? row), ...(block.rows.some(row => row.label === 'White star') ? [] : [swap['White star']])]) : block)) }; }
    case 'explain/plan': return { title: 'The way to the final, and how both sides stand.', blocks: [askFacts([askRow('Stamps', alone ? 'yours, with the day of each' : 'yours and the rival\'s, with the day of each'), over ? null : askRow('The way', 'stamp by stamp and then the final, played with average luck'), over ? null : askRow('Other stamps to go for', 'what the trip costs and the best odds there'), askRow('The chart', `${alone ? 'your stamps' : 'your lead in stamps'} after every day`), askRow('Look back', 'every earlier day as it was that morning')])], next: askAimNext(c, 'Which plan is best?') };
    default: return null;
  }
}

// ---- A scenario ------------------------------------------------------------------------------------------------------

/** The usual answer, as if the match had no goals of its own: for questions about money as such. */
function askWithout(c: AskTable, r: AskRequest): AskSaid {
  const plain: AskTable = { ...c, scene: { ...c.scene, aim: null }, best: c.scene.wait === '' && !c.s.over ? atlasBest(c.s, c.bet) : null };
  return r.kind === 'compare' ? askSayCompare(plain, r) : askSayMove(plain, r);
}
/** Goods, debts and net worth at the end, where a race or goals decide: null = nothing to say about it here. */
function askAimEnds(c: AskTable, aim: AtlasAim, topic: string): AskSaid | null {
  const { s, scene } = c, asks = (types: RegExp): string => atlasList(aim.goals.filter(goal => types.test(goal.type)).map(goal => `“${goal.name}”`)), worth = asks(/^netWorth$/), cash = asks(/^money/), debt = asks(/^debt/), bag = atlasBagWorth(s), sell = bag > 0 && !s.over && scene.wait === '' ? [askButton(c, { t: 'sell', good: 0, units: 1 })] : [];
  if (topic === 'goods/end') return {
    title: worth !== '' ? `They count for ${worth}, at their market price.` : cash !== '' ? `Sell them: only cash counts for ${cash}.` : aim.tour ? 'What is left at the end hardly ever counts.' : 'No: none of your goals asks for them.',
    blocks: [askText(`${aim.tour ? 'Goods are there to pay for the way. Only when nobody wins the final, and stamps and place are equal, they count as a part of your net worth. ' : ''}Selling uses no action, and money in your hand can win more money.`), ...(sell.length > 0 ? [askDo(sell)] : [])], offers: sell, next: askAimNext(c, 'Should I sell now?')
  };
  if (topic === 'loan/end') return {
    title: debt !== '' ? `Then ${debt} stays open: no loan may be left.` : worth !== '' ? `What you owe is taken off your net worth, and ${worth} counts that.` : cash !== '' ? `Nothing is taken off: ${cash} counts the cash in your hand.` : `Nothing: ${askCounts(c)}.`,
    blocks: [askText(`${kernelDebt(s.sides[0]) > 0 ? `You owe ${atlasCash(kernelDebt(s.sides[0]))} now. ` : ''}A loan costs ${atlasCash(Math.round(LOAN_AMOUNT * LOAN_INTEREST_RATE))} every night until you pay it back, and that money is missing on the way.`)], next: ['Should I pay off my loan?', 'How much do I owe?', 'What should I do now?']
  };
  return null;
}
/** What net worth is good for in a match with goals of its own. */
export function askWorthCounts({ scene }: AskTable): string {
  const aim = scene.aim!, list = aim.goals.filter(goal => goal.type === 'netWorth');
  return aim.tour ? 'In a Grand Tour it only matters when nobody wins the final and stamps and place are equal.' : list.length > 0 ? list.map(goal => `“${goal.name}” counts it: ${goal.text}.`).join(' ') : 'None of your goals asks for it.';
}
/** The goals that are still open, as facts. */
function askGoalFacts(c: AskTable): AtlasBlock | null { return atlasAimAnswer(c.scene, 'why')?.blocks.find(block => block.kind === 'facts') ?? null; }

/** "Why?" about the move that is recommended. */
function askAimBecause(c: AskTable, r: AskRequest, title: string): AskSaid | null {
  const { scene, best } = c, final = atlasFinalAdvised(scene, best), button = final ?? (best ? askButton(c, best) : null), of = r.of?.kind ?? 'move';
  if (scene.wait !== '' || c.s.over || !button) return null;
  if (['standing', 'why', 'plan', 'recover', 'compare'].includes(of)) return askAimed(c, { ...r, kind: 'why', about: '' });
  return ['move', 'others', 'do', 'pick', 'because', 'whatif'].includes(of) ? { title, blocks: [askText(atlasReason(scene, best)), askDo([button])], offers: [button], next: ['What else could I do?', 'What is the plan for the next five days?', 'How do you work this out?'] } : null;
}

function askForGoals(c: AskTable, aim: AtlasAim, topic: string, r: AskRequest): AskSaid | null {
  const shared = askAimEnds(c, aim, topic);
  if (shared) return shared;
  const { s, scene, foe, alone, best } = c, over = s.over !== null, needed = aim.goals.filter(goal => !goal.extra), open = needed.filter(goal => !goal.done), one = needed.length === 1, lands = atlasWantsLand(aim), next = askAimNext(c, 'How do I win?');
  switch (topic) {
    case 'standing/': case 'standing/need': case 'standing/when': case 'why/': case 'why/problem': case 'why/chance': case 'facts/goals': return askAimSaid(c, 'why', next);
    case 'recover/': { const said = askAimSaid(c, 'why', next); return said && { ...said, title: over ? said.title : open.length === 0 ? 'Nothing is lost: every goal is met.' : `By the goals still open: ${atlasList(open.map(goal => `“${goal.name}”`))}.` }; }
    case 'plan/win': case 'facts/goal': case 'explain/game': {
      const { steps, until } = over || topic !== 'plan/win' ? { steps: [], until: s.day } : atlasStepsOf(scene, 5, 12), said = askAimSaid(c, 'why', next);
      return said && (over ? said : { ...said, title: `Meet ${one ? `the goal “${needed[0].name}”` : `${needed.length === 2 ? 'both' : `all ${needed.length}`} goals on the same evening`}, day ${s.rules.totalDays - 1} at the latest.`, blocks: [...said.blocks, ...(steps.length > 0 ? [askHead(`How I would go on until day ${until}`), { kind: 'log' as const, rows: askByDay(steps) }] : [])] });
    }
    case 'facts/score': return { title: 'It does not matter by how much: a goal is met, or it is not.', blocks: [...(over || !askGoalFacts(c) ? [] : [askGoalFacts(c)!]), askText(`${alone ? '' : `What ${foe} has does not count against you. `}The scenario ends on the evening on which ${one ? 'the goal is' : 'all goals are'} met.`)], next };
    case 'plan/stop': {
      const cash = open.filter(goal => /^money/.test(goal.type));
      return over ? null : { title: cash.length === 0 ? 'Not at all: no goal that is still open asks for cash.' : `Only when ${atlasCash(Math.max(...cash.map(goal => goal.needs)))} is in reach: ${atlasList(cash.map(goal => `“${goal.name}”`))} counts the cash in your hand in the evening.`, blocks: [...(askGoalFacts(c) ? [askGoalFacts(c)!] : []), askText(`Until then money should work: stakes at good odds bring it faster than saving does. ${atlasMoneyDays(scene)}`.trim())], next };
    }
    case 'facts/tie': return { title: 'There is no draw here: the goals are met, or they are not.', blocks: [askText(`${alone ? '' : `What ${foe} has does not count against you. `}${askAimStands(scene)}`)], next };
    case 'because/aim': return { title: `For ${one ? 'the goal' : 'the goals'} of the scenario${open.length === 0 ? '' : `: ${atlasList(open.map(goal => `“${goal.name}”`))}`}.`, blocks: [askText('Money comes first where a goal needs it, and everything that costs money without bringing a goal closer waits.')], next };
    case 'explain/chance': return { title: 'There is no win chance in a scenario.', blocks: [askText(`What counts is whether ${one ? 'the goal is met when a day ends' : 'all goals are met on the same evening'}, however much ${alone ? 'you have' : `${foe} has`}. ${atlasMoneyDays(scene)}`.trim())], next };
    case 'rival/threat': return alone ? null : { title: `${foe} cannot win it from you: only your goals decide.`, blocks: [askText(`${lands ? `But it can take a region from you, by staking more there than you did. ` : ''}You lose when you are out of money for three nights in a row, or when day ${s.rules.totalDays - 1} is over and a goal is still open.`), askText(askAimStands(scene))], next: askAimNext(c, `What will ${foe} do next?`) };
    case 'region/worth': return !lands ? null : { title: `Here it is a goal: ${atlasList(aim.goals.filter(goal => !goal.extra && (goal.region >= 0 || /^regions/.test(goal.type))).map(goal => `“${goal.name}”`))}.`, blocks: [askText(`A region belongs to whoever staked more there, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least. It pays nothing by itself, but ${one ? 'the goal needs it' : 'the goals need it'} on the evening that counts.`), askText(askAimStands(scene))], next: askAimNext(c, 'Which region should I take next?') };
    case 'region/take': {
      const said = r.region === null ? askForGoals(c, aim, 'region/which', r) : null;
      return said && { ...said, title: `Go there and stake at least ${atlasCash(REGION_MIN_CONTROL_STAKE)}: the larger stake holds it.` };
    }
    case 'plan/last': return {
      title: `Day ${s.rules.totalDays - 1} is the last one: ${one ? 'the goal has' : 'all goals have'} to be met that evening.`,
      blocks: [...(over || !askGoalFacts(c) ? [] : [askGoalFacts(c)!]), askText(`${one ? 'It is' : 'They are'} looked at every evening, so the scenario can end earlier. What you do not use of the last day is lost.`)], next
    };
    case 'region/which': {
      if (!lands || over) return null;
      const here = s.sides[0].region, round = mindRoundNow(s, 0, atlasQuest(aim)), rows = s.rules.tables.regions.flatMap((_, i) => (kernelHolder(s, i) !== 0 && atlasWantsLand(aim, i) ? [{ i, cost: atlasTake(s, i) + (i === here ? 0 : kernelFare(s, 0, i)) }] : [])).sort((a, b) => a.cost - b.cost).slice(0, 3);
      if (rows.length === 0) return null;
      const facts = rows.map(({ i, cost }) => askRow(atlasRegionName(s, i), `${atlasCash(cost)}${i === here ? ', you are here' : ' with the trip'}`, scene.wait !== '' ? undefined : askShort(c, i === here ? { t: 'stake', region: i, amount: atlasTake(s, i) } : { t: 'travel', to: i }, i === here ? 'Hold it' : 'Travel')));
      return { title: round ? `${atlasRegionName(s, round.stops[0])} next.` : 'None yet: the money comes first.', blocks: [askText(round ? `The round that is still missing costs about ${atlasCash(Math.round(round.price / 50) * 50)} in all, and you can pay it now.` : 'A stake on a region is gone from your cash, so I take them in one round when everything it takes is in hand. The cheapest ones now:'), askFacts(facts)], offers: askOffers(facts), next: askAimNext(c, 'How do I win?') };
    }
    case 'because/': { const goal = best ? atlasGoalOf(s, aim, best) : null; return askAimBecause(c, r, goal ? `Because of “${goal.name}”.` : 'Because it is worth most now.'); }
    case 'facts/final': case 'facts/stamps': case 'rival/needs': return { title: 'There are no stamps and no final in this scenario.', blocks: [askText(askAimStands(scene))], next };
    default: return null;
  }
}
