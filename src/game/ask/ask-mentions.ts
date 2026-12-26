// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, LOAN_AMOUNT, LOAN_INTEREST_RATE } from '../data/regions-challenges-goods';
import { type AtlasBlock, type AtlasRow } from '../../atlas/types';
import { atlasPercent } from '../../atlas/layout';
import { type KernelSeat } from '../../kernel/state';
import { kernelAsked } from '../../kernel/decisions';
import { kernelActionsLeft, kernelBackingPrice, kernelDebt, kernelExtraPrice, kernelFare, kernelHolder, kernelIncome } from '../../kernel/play';
import { kernelLandPay } from '../../kernel/night';
import { atlasCash, atlasMany, atlasStakes, atlasValue } from '../play/atlas-quotes';
import { atlasBagWorth, atlasChance, atlasRegionName } from '../play/atlas-view';
import { atlasDecisionName, atlasInSight, atlasUntil } from '../play/atlas-contest';
import { type AskRequest } from './ask-request';
import { askEventName, askMapped, askNextSeason, askRow, type AskTable } from './ask-parts';
import { askOddsOf, askTalentsOf } from './ask-rules';
import { askEasy, askNextDecision, askTurns } from './ask-contest';
import { askEventDoes } from './ask-days';
import { askHolds, askPays } from './ask-land';
import { ASK_ITS } from './ask-past';
// </imports>
// ============================================================================
// ASK: WHAT A QUESTION MENTIONS ON THE WAY
// ============================================================================
// "Should I take a loan before the star moves?" is a question about loans, and the star gets a line of its own at the end of the
// answer, with its numbers of today. One line for each thing of the rules that a question mentions and its answer is silent about:
// three at most, the rarer ones first. What nearly every question mentions (a chance, the other side, the stake) only gets a line
// where it is not certain what was asked.
// ============================================================================

interface AskMention { readonly words: RegExp; readonly told: RegExp; readonly row: (c: AskTable) => AtlasRow | null; readonly common?: true }

const askNightsLasting = (left: number): string => (left <= 1 ? 'today is its last day' : `for ${atlasMany(Math.ceil(left), 'more day')}`);
/** What the value of the goal did between the morning of yesterday and this morning, for one side. */
const askOverYesterday = (c: AskTable, seat: KernelSeat): string => { const { values } = c.scene.past, now = values[c.s.day - 1], then = values[c.s.day - 2]; return now && then ? atlasValue(c.s, now[seat] - then[seat], true) : ''; };

const ASK_MENTIONS: readonly AskMention[] = [
  { words: / (decisions?|decide on|vote) /, told: /decision/i, row: c => (c.s.rules.contest?.decide ? askRow('The next decision', kernelAsked(c.s) ? `is today: ${atlasDecisionName(c.s, c.s.asked!)}${c.s.sides[0].answer === undefined ? '' : ', and you have answered it'}` : askNextDecision(c.s).replace(/^The next one /, '')) : null) },
  { words: / star /, told: /star/i, row: ({ s, foe }) => (s.rules.contest && s.rules.contest.star > 1 ? askRow('Star region', `${atlasRegionName(s, s.star)} ${atlasUntil(s)}: ${atlasCash(kernelIncome(s, s.star))} a night, for ${['you', foe][kernelHolder(s, s.star) ?? 2] ?? 'nobody yet'}`) : null) },
  { words: / (events?|drought|boom|festival|bleaching|surge|energy crisis|conference) /, told: /event|drought|boom|festival|bleaching|surge|crisis|conference/i, row: ({ s }) => { const e = s.events[0]; return askRow(e ? askEventName(e) : 'Events', e ? `in ${atlasRegionName(s, e.region)}: ${askEventDoes(s, e)}, ${askNightsLasting(e.left)}` : 'none is running now'); } },
  { words: / (loans?|borrow\w*|debts?|owe|owes|owed|owing|interest) /, told: /loan|borrow|interest|\bowe/i, row: ({ s }) => { const side = s.sides[0], night = Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE); return askRow('Loans', side.loans.length > 0 ? `you owe ${atlasCash(kernelDebt(side))}, and that takes ${atlasCash(night * side.loans.length)} every night until it is paid back` : `you have none; one brings ${atlasCash(LOAN_AMOUNT)} at once and takes ${atlasCash(night)} every night until it is paid back`); } },
  { words: / (broke|bankrupt\w*|out of (money|cash)|run(ning)? out|no money left|down to (zero|0|nothing)) /, told: /nights in a row/i, row: () => askRow('Out of money', `a side below ${atlasCash(BANKRUPTCY_THRESHOLD)} for ${BANKRUPTCY_STREAK_DAYS} nights in a row loses the match`) },
  { words: / (extra|more|another|additional|fourth|4th) (action|actions|move|moves|turn) /, told: /extra action|fourth action|each further one/i, row: ({ s }) => (s.rules.limited && s.rules.extraMax > 0 ? askRow('Extra actions', s.sides[0].bought >= s.rules.extraMax ? `all ${s.rules.extraMax} of today are bought` : `the next one costs ${atlasCash(kernelExtraPrice(s, 0))}, and ${s.rules.extraMax - s.sides[0].bought} can still be bought today`) : null) },
  { words: / (ability|abilities|talent|talents|special|power|powers|superpower|calculate odds|tourist luck) /, told: /ability|once a day|Calculate Odds|Tourist Luck/i, row: ({ s }) => { const { who, abilityLeft } = s.sides[0], ready = abilityLeft >= 1 ? 'ready today' : 'used up today'; return who.talents.sure > 0 ? askRow(who.ability, `once a day a certain win at a site of ${askEasy(who.talents.sure)}; ${ready}`) : who.talents.second >= 0 ? askRow(who.ability, `once a day a second try at once after a loss; ${ready}`) : askRow(`As the ${who.name}`, askTalentsOf(who, true).split(/(?<=\.) /)[0].replace(/\.$/, '').replace(/^You /, 'you ')); } },
  { words: / (business|businesses|investments?) /, told: /business/i, row: ({ s, foe }) => { const { contest } = s.rules; if (!contest || contest.owners < 1) return null; const own = (seat: number): number => s.owners.filter(owner => owner === seat).length; return askRow('Businesses', `you own ${own(0)}, ${foe} ${own(1)}; each pays its owner every night, whoever holds the region`); } },
  { words: / (weather|rain|rains|raining|rainy|storms?|stormy|sun|sunny|sunshine|clouds?|cloudy|forecast) /, told: /weather|sunny|cloudy|rainy|stormy/i, row: ({ s }) => { const t = s.rules.tables, [next] = atlasInSight(s); return askRow('Weather', `${t.weathers[s.weather].toLowerCase()} today (${askOddsOf(t, t.weatherChance[s.weather])})${next ? `, ${(t.weathers[next.weather] ?? 'average').toLowerCase()} tomorrow` : s.day + 1 >= s.rules.totalDays ? '' : '; nobody knows tomorrow’s'}`); } },
  { words: / (levels?|level up|xp|experience) /, told: /level/i, row: ({ s }) => { const side = s.sides[0]; return askRow('Your level', `${side.level}; ${atlasMany(Math.max(1, Math.ceil(side.level * 100 - side.xp)), 'more point')} of experience to the next one`); } },
  { words: / (seasons?|summer|autumn|winter|spring) /, told: /season|summer|autumn|winter|spring/i, row: ({ s }) => { const day = askNextSeason(s); return askRow('Season', `${s.rules.tables.seasons[s.season].toLowerCase()} ${day === null ? 'until the end: no closed site opens again' : `until day ${day - 1}; on day ${day} ${askTurns(s, day)}`}`); } },
  { words: / (influence|backing|backings|back (a|the|this|that|it)) /, told: /influence/i, row: ({ s }) => { const { contest } = s.rules, price = kernelBackingPrice(s, 0); return contest && contest.lead > 0 ? askRow('Influence', `a lead of ${contest.lead} holds a region; backing adds ${contest.push}${price > 0 ? ` for ${atlasCash(price)}` : ''} and takes an action, ${contest.once ? 'once a day in each region' : 'as often as you like'}; a won site adds 1`) : null; } },
  { words: / (yesterday|last night|the day before) /, told: /yesterday|last evening|last night|this morning/i, row: c => { const [mine, its] = [askOverYesterday(c, 0), askOverYesterday(c, 1)]; return mine === '' ? null : askRow('Since yesterday morning', `you ${mine}${c.alone ? '' : `, ${c.foe} ${its}`}`); } },
  { words: / (tomorrow|next day|next morning) /, told: /tomorrow|\bday \d+/i, row: ({ s }) => { const day = s.day + 1, [next] = atlasInSight(s); return day > s.rules.totalDays - 1 ? askRow('Tomorrow', 'there is none: this is the last day') : askRow('Tomorrow', `day ${day}${next ? `, ${(s.rules.tables.weathers[next.weather] ?? 'average').toLowerCase()} weather` : ''}${askNextSeason(s) === day ? `; ${askTurns(s, day)}` : ''}; your actions are back`); } },
  { words: / (tonight|overnight|nightly|(every|each|per|a) night) /, told: /night/i, row: ({ s, foe }) => { const side = s.sides[0], due = Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE) * side.loans.length, [mine, its] = s.rules.contest ? kernelLandPay(s) : [0, 0]; return askRow('Tonight', s.rules.contest ? `the map pays you ${atlasCash(mine)} and ${foe} ${atlasCash(its)}, as it stands${due > 0 ? `; your loans take ${atlasCash(due)}` : ''}` : due > 0 ? `your loans take ${atlasCash(due)}` : 'nothing changes your cash'); } },
  { words: / (trips?|travel\w*|fly|flying|flights?|fares?|tickets?) /, told: /trip|fare|flight/i, row: ({ s }) => { const fares = askMapped(s).filter(i => i !== s.sides[0].region).map(i => kernelFare(s, 0, i)).sort((a, b) => a - b), [least] = fares, most = fares.at(-1)!; return fares.length === 0 ? null : askRow('Trips', `${least === most ? `${atlasCash(least)} to every region` : `${atlasCash(least)} to ${atlasCash(most)}`} today, for one action each`); } },
  { words: / (goods|bag|inventory|resources?|sell|selling|sale) /, told: /\bbag\b|\bsell|goods/i, row: ({ s }) => { const units = Math.floor(s.sides[0].held); return units === 0 ? null : askRow('In your bag', `${atlasMany(units, 'good')}, ${atlasCash(atlasBagWorth(s))} here; selling takes no action`); } },
  { words: / (regions?|territor(y|ies)|states?|land) /, told: /region|\bhold/i, row: ({ s, foe }) => { const { contest, goal } = s.rules, hold = (seat: KernelSeat): number => askHolds(s, seat).length, pays = (seat: KernelSeat): string => (hold(seat) === 0 ? 'none' : `${hold(seat)}, for ${atlasCash(askPays(s, seat))} a night`); return contest && contest.lead > 0 ? askRow('Regions', `you hold ${pays(0)}; ${foe} ${pays(1)}`) : goal === 'regions' ? askRow('Regions', `you hold ${hold(0)}, ${foe} ${hold(1)}; whoever holds more at the end wins`) : contest ? null : askRow('Regions', 'holding one brings nothing in this match'); } },
  // What nearly every question mentions
  { common: true, words: / (stakes?|bets?|wager\w*|betting|staking) /, told: /stake/i, row: ({ s, bet }) => askRow('Stake', `at most ${atlasCash(Math.max(...atlasStakes(s, null).options))} on one attempt; the marked one is ${atlasCash(bet)}`) },
  { common: true, words: / (actions?|moves?|turns?) /, told: /action/i, row: ({ s }) => (s.rules.limited ? askRow('Actions', `${kernelActionsLeft(s, 0)} left today`) : null) },
  { common: true, words: ASK_ITS, told: /$^/, row: ({ s, foe, alone, scene }) => { if (alone) return null; const side = s.sides[1], [next] = scene.heading; return askRow(foe, `in ${atlasRegionName(s, side.region)} with ${atlasCash(Math.floor(side.cash))}${next && next.chance >= 0.05 && next.region !== side.region ? `; likeliest next: ${atlasRegionName(s, next.region)}, ${atlasPercent(next.chance)}` : ''}`); } },
  { common: true, words: / (win|winning|lose|losing|chances?|beat|ahead|behind) /, told: /win chance|% to win|% of the time/i, row: ({ scene }) => (scene.ahead.chance === null ? null : askRow('Win chance', `${atlasChance(scene.ahead.chance)}, as things stand`)) },
  { common: true, words: / (end|ends|ending|finish|last day|final day|days? (left|to go)) /, told: /day \d+/i, row: ({ s }) => { const last = s.rules.totalDays - 1, left = last - s.day; return askRow('The end', `day ${last} is the last one${left > 0 ? `, so ${atlasMany(left, 'day')} ${left === 1 ? 'is' : 'are'} left after today` : ', and that is today'}`); } }
];

/** Every text of an answer, without the names of its parts. */
export const askTextOf = (blocks: readonly AtlasBlock[]): string => { const out: string[] = [], walk = (x: unknown, key = ''): void => { if (typeof x === 'string') { if (key !== 'kind' && key !== 'key') out.push(x); } else if (Array.isArray(x)) for (const one of x) walk(one, key); else if (x !== null && typeof x === 'object') for (const [name, one] of Object.entries(x)) walk(one, name); }; walk(blocks); return out.join('\n'); };

/** The lines for what a question mentions and `told` says nothing about. `unsure` = it is not certain what was asked. */
export function askMentions(c: AskTable, r: AskRequest, told: readonly AtlasBlock[], unsure: boolean): AtlasRow[] {
  const said = askTextOf(told), words = ` ${r.words} `, rows: AtlasRow[] = [];
  for (const one of ASK_MENTIONS) {
    if (rows.length >= 3 || (one.common && !unsure) || !one.words.test(words) || (one.words === ASK_ITS ? c.alone || said.includes(c.foe) : one.told.test(said))) continue;
    const row = one.row(c); if (row) rows.push(row);
  }
  return rows;
}
