// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { type AtlasBlock, type AtlasRegionPanel, type AtlasRow } from '../../atlas/types';
import { type KernelEvent, kernelSeasonOn } from '../../kernel/tables';
import { type KernelAsked, kernelCopy, kernelNightsLeft, type KernelSeat, type KernelState } from '../../kernel/state';
import { kernelAsked, kernelDecision, kernelDecisionText, type KernelDeed, kernelDeedCash, kernelDeedWords } from '../../kernel/decisions';
import { kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelHolder, kernelIncome, type KernelMove, kernelPlay } from '../../kernel/play';
import { kernelFadingShare } from '../../kernel/night';
import { kernelCapital } from '../../kernel/story';
import { mindOptions } from '../../mind/contend';
import { type MindForecast } from '../../mind/forecast';
import { atlasCash, atlasList, atlasPlus, atlasStakes, atlasTens } from './atlas-quotes';
import { atlasAbout, atlasBest, atlasChance, atlasMoveOf, atlasMoveRow, atlasRegionName, type AtlasScene } from './atlas-view';
import { askEventName } from '../ask/ask-parts';
import { askFareOf, askOddsOf } from '../ask/ask-rules';
import { askEventDoes } from '../ask/ask-days';
// </imports>
// ============================================================================
// THE ATLAS ON A CONTESTED MAP, AND THE DAYS IN SIGHT
// ============================================================================
// Under contested rules both sides play on one map: influence holds regions, regions and businesses pay every night, and
// one region pays double until the season turns. Here all that is put into words; the numbers are the rulebook's own. The
// second half is about the weather and the events of the next days, which both sides see in a match started since V11.5.
// ============================================================================

/** True where influence, not the larger stake, decides who holds a region. */
export const atlasByInfluence = (s: KernelState): boolean => s.rules.contest !== null && s.rules.contest.lead > 0;
const atlasOther = (rival: string): string => rival || 'The rival';
/** How far the player leads in a region; negative = the other side does. */
const atlasGripLead = (s: KernelState, region: number): number => s.sides[0].influence[region] - s.sides[1].influence[region];
const atlasNightly = (s: KernelState, region: number): string => `${atlasCash(kernelIncome(s, region))} a night`;
/** Until when things on the map stay as they are: then part of all influence fades and another region pays double. */
export function atlasUntil(s: KernelState): string {
  const last = s.day + kernelNightsLeft(s.rules, s.day) - 1;
  return last >= s.rules.totalDays - 1 ? 'until the end' : last === s.day ? 'tonight' : `until day ${last}`;
}

/** Who holds a region, by how much, and what that pays: the block above its sites. Undefined where the rules know no such thing. */
export function atlasStanding(s: KernelState, rival: string, r: number): AtlasRegionPanel['standing'] {
  const c = s.rules.contest, n = s.rules.tables.regions.length, holder = kernelHolder(s, r), other = atlasOther(rival), pays = c ? kernelIncome(s, r) : 0;
  const who = (empty: string): string => `${holder === 0 ? 'You hold it' : holder === 1 ? `${other} holds it` : empty}${pays <= 0 ? '' : holder === 0 ? `: +${atlasNightly(s, r)}` : holder === 1 ? ` and gets ${atlasNightly(s, r)}` : `: ${atlasNightly(s, r)}`}`;
  const extras = [c && r === s.star && c.star > 1 ? `The star region: it pays double ${atlasUntil(s)}.` : '', atlasBusiness(s, rival, r)].filter(text => text !== '').join(' ');
  if (c && c.lead > 0) {
    const [you, foe] = [s.sides[0].influence[r], s.sides[1].influence[r]], fresh = you === 0 && foe === 0;
    return {
      title: who(fresh ? 'Nobody holds it yet' : 'Nobody holds it'), you, foe,
      note: `Influence: you ${you}, ${other} ${foe}. A lead of ${c.lead} holds the region.${fresh ? ` A site won adds 1, backing ${c.push}.` : ''}${extras ? ` ${extras}` : ''}`
    };
  }
  const mine = s.stakes[r] ?? 0, theirs = s.stakes[n + r] ?? 0;
  return s.rules.goal !== 'regions' && !c && mine <= 0 && theirs <= 0 ? undefined : {
    title: who('Nobody holds it yet'), you: mine, foe: theirs,
    note: `Staked here: you ${atlasCash(mine)}${rival ? `, ${rival} ${atlasCash(theirs)}` : ''}. The larger stake holds the region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least.${extras ? ` ${extras}` : ''}`
  };
}

/** A region's business in one sentence: whose it is, and what it pays. */
export function atlasBusiness(s: KernelState, rival: string, r: number): string {
  const c = s.rules.contest;
  if (!c || c.owners < 1) return '';
  const { name } = s.rules.tables.business[r], owner = s.owners[r];
  if (owner === -1) return `${name}: for sale at ${atlasCash(kernelBusinessPrice(s, r, 0))}, pays ${atlasCash(kernelBusinessPay(s, r, 0))} a night.`;
  return `${name}: ${owner === 0 ? 'yours' : `${atlasOther(rival)}’s`}, pays ${atlasCash(s.levels[r] * kernelBusinessPay(s, r, owner as KernelSeat))} a night.`;
}

/** The business where the player stands, as a line with its button. Null under rules without businesses. */
export function atlasBusinessRow(s: KernelState, rival: string, wait: string): AtlasRow | null {
  const c = s.rules.contest, r = s.sides[0].region;
  if (!c || c.owners < 1) return null;
  const { name } = s.rules.tables.business[r], key = `invest:${r}`, owner = s.owners[r], steps = s.levels[r], pay = kernelBusinessPay(s, r, 0), price = atlasCash(kernelBusinessPrice(s, r, 0));
  const button = (text: string, title: string): AtlasRow => atlasMoveRow(s, wait, key, name, text, [{ t: 'invest', region: r }], title);
  if (owner === 1) return { key, label: name, text: `It belongs to ${atlasOther(rival)} and pays ${atlasCash(steps * kernelBusinessPay(s, r, 1))} a night.` };
  if (owner === -1) return button(`Pays ${atlasCash(pay)} a night, from tonight. Only one of you can own it${c.owners > 1 ? `, and it can grow to ${c.owners} steps` : ''}.`, `Buy, ${price}`);
  return steps >= c.owners ? { key, label: name, text: `Fully built. Pays ${atlasCash(steps * pay)} a night.` } : button(`Step ${steps} of ${c.owners}: pays ${atlasCash(steps * pay)} a night. One more step adds ${atlasCash(pay)}.`, `Expand, ${price}`);
}

/** How regions are held in this match, in two sentences. */
export function atlasHoldingRule(s: KernelState): string {
  const c = s.rules.contest!, fades = atlasUntil(s) === 'until the end' ? '' : ` ${kernelCapital(kernelFadingShare(c.keep))} of all influence fades after day ${s.day + kernelNightsLeft(s.rules, s.day) - 1}, when the season turns.`;
  return `A lead of ${c.lead} influence holds a region, and the region pays its holder every night. A site won adds 1; backing${c.once ? ', once a day in each region,' : ''} adds ${c.push}.${fades}`;
}

// ---- Reasons -----------------------------------------------------------------------------------------------------------

/** What `more` influence of the player's changes in a region: "takes Queensland: $200 a night until day 7". Empty when nobody's hold changes. */
export function atlasTakesHold(s: KernelState, rival: string, r: number, more: number): string {
  if (!atlasByInfluence(s)) return '';
  const need = s.rules.contest!.lead, lead = atlasGripLead(s, r), name = atlasRegionName(s, r);
  if (lead < need && lead + more >= need) return `takes ${name}: ${atlasNightly(s, r).replace(' a night', atlasUntil(s) === 'tonight' ? ' tonight' : ' a night')}${atlasUntil(s) === 'tonight' ? '' : ` ${atlasUntil(s)}`}`;
  return lead <= -need && lead + more > -need ? `ends ${atlasOther(rival)}’s hold on ${name}` : '';
}

/** Why it can be worth backing a region. */
export function atlasBackReason(s: KernelState, rival: string, r: number): string {
  const c = s.rules.contest!, lead = atlasGripLead(s, r), then = lead + c.push, other = atlasOther(rival), nights = kernelNightsLeft(s.rules, s.day), pay = kernelIncome(s, r);
  const price = kernelBackingPrice(s, 0), start = `${price > 0 ? atlasCash(price) : 'It costs you no money and'} adds ${c.push} to your influence there`;
  if (lead >= c.lead) return `${start}. You hold ${atlasRegionName(s, r)} already; a larger lead is harder to take from you.`;
  if (then >= c.lead) return `${start}, and that holds the region: it pays ${nights > 1 ? `${atlasNightly(s, r)}, ${atlasCash(pay * nights)} ${atlasUntil(s)}` : `${atlasCash(pay)} tonight`}.${lead <= -c.lead ? ` ${other} loses that income.` : ''}`;
  if (lead <= -c.lead && then > -c.lead) return `${start} and ends ${other}’s hold: that costs ${other} ${atlasNightly(s, r)}.`;
  return `${start}. Then you ${then > 0 ? `lead by ${then}` : then < 0 ? `trail by ${-then}` : 'are level'}; a lead of ${c.lead} holds the region.`;
}

/** Why it can be worth buying or expanding a business. */
export function atlasInvestReason(s: KernelState, r: number): string {
  const nights = s.rules.totalDays - s.day, pay = kernelBusinessPay(s, r, 0);
  return `${s.levels[r] > 0 ? 'One more step pays' : 'It pays'} ${atlasCash(pay)} a night from tonight: ${atlasCash(pay * nights)} until the end, for ${atlasCash(kernelBusinessPrice(s, r, 0))}.${s.owners[r] === -1 ? ' Only one of you can own it.' : ''}`;
}

/** What the map offers here and what it costs, in a few words beside its button. */
export function atlasOfferWords(s: KernelState, rival: string, move: KernelMove): string {
  if (move.t === 'invest') return `${atlasCash(kernelBusinessPrice(s, move.region, 0))}. Pays ${atlasCash(kernelBusinessPay(s, move.region, 0))} a night from tonight, ${atlasCash(kernelBusinessPay(s, move.region, 0) * (s.rules.totalDays - s.day))} until the end`;
  if (move.t !== 'back') return '';
  const push = s.rules.contest!.push, price = kernelBackingPrice(s, 0), holds = atlasTakesHold(s, rival, move.region, push);
  return `${price > 0 ? `${atlasCash(price)} for ` : 'Free: '}${push} more influence${holds === '' ? '' : `, which ${holds}`}`;
}

/** What the map adds to a trip there. */
export function atlasThere(s: KernelState, rival: string, to: number): string {
  const c = s.rules.contest;
  if (!c) return '';
  const holder = kernelHolder(s, to), holds = holder === 0 ? 'You hold it' : holder === 1 ? `${atlasOther(rival)} holds it` : '';
  if (to === s.star && c.star > 1) return `The star region: ${atlasNightly(s, to)} for whoever holds it.${holds ? ` ${holds}.` : ''} `;
  return holds ? `${holds}. ` : '';
}

/** What both sides' regions and businesses paid last night, in one line; '' when nothing did. */
export function atlasPaidLastNight(night: { readonly land?: readonly [number, number] } | undefined, rival: string, map = true): string {
  const [mine, theirs] = night?.land ?? [0, 0], what = map ? 'regions and businesses' : 'businesses';
  if (mine <= 0 && theirs <= 0) return '';
  if (mine <= 0) return `${atlasOther(rival)}’s ${what} paid ${atlasCash(theirs)}`;
  return `Your ${what} paid ${atlasCash(mine)}${theirs > 0 ? `, ${atlasOther(rival)}’s ${atlasCash(theirs)}` : ''}`;
}

// ---- Decisions ---------------------------------------------------------------------------------------------------------

/** Today's decision while the player has not answered it, or null. */
export const atlasAsked = (s: KernelState): KernelAsked | null => (s.over || s.sides[0].answer !== undefined ? null : kernelAsked(s));
const atlasDeed = (s: KernelState, option: number): KernelDeed => kernelDecision(s.asked!).options[option].deed;
/** "Storm damage at the harbour, Queensland" */
export const atlasDecisionName = (s: KernelState, asked: KernelAsked): string => `${kernelDecision(asked).title}, ${atlasList([asked.region, asked.other].filter(r => r >= 0).map(r => atlasRegionName(s, r)))}`;
/** What an option of the decision is called on the map. */
export const atlasOptionName = (s: KernelState, option: number): string => kernelDecisionText(kernelDecision(s.asked!).options[option].label, s.asked!, r => atlasRegionName(s, r));
/** What it takes or brings, in one word beside its button. */
export function atlasOptionPrice(s: KernelState, option: number): string {
  const deed = atlasDeed(s, option), cash = kernelDeedCash(s, deed);
  return cash < 0 ? atlasCash(-cash) : deed.actions === -1 ? '1 action' : cash > 0 ? atlasPlus(cash) : 'free';
}
/** What `more` influence of the player's (below 0: of the other side's) does to the hold on a region, as a sentence. Empty when nobody's hold changes. */
function atlasHoldThen(s: KernelState, rival: string, region: number, more: number): string {
  if (region < 0 || more === 0 || !atlasByInfluence(s)) return '';
  const need = s.rules.contest!.lead, lead = atlasGripLead(s, region), then = lead + more, name = atlasRegionName(s, region);
  if (more > 0) { const takes = atlasTakesHold(s, rival, region, more); return takes === '' ? '' : `That ${takes}.`; }
  if (then <= -need && lead > -need) return `Then ${atlasOther(rival)} holds ${name}${kernelIncome(s, region) > 0 ? ` and gets ${atlasNightly(s, region)}` : ''}.`;
  return lead >= need && then < need ? `Then you no longer hold ${name}.` : '';
}
/** What an option does, in full: "Pay $400; +2 influence in Queensland. That takes Queensland: $350 a night until day 7." */
export function atlasOptionDoes(s: KernelState, rival: string, option: number): string {
  const asked = s.asked!, deed = atlasDeed(s, option), words = kernelDeedWords(s, 0, deed, asked, r => atlasRegionName(s, r)).join('; ');
  const holds = [atlasHoldThen(s, rival, asked.region, (deed.here ?? 0) - (deed.theirsHere ?? 0)), atlasHoldThen(s, rival, asked.other, (deed.there ?? 0) - (deed.theirsThere ?? 0))].filter(text => text !== '');
  return [`${words.replace(/^./, letter => letter.toUpperCase())}.`, ...holds].join(' ');
}
/** Why an option is the one to take, where its story stands elsewhere or not at all. */
export const atlasDecideReason = (s: KernelState, rival: string, option: number): string => `Today’s decision: ${atlasDecisionName(s, s.asked!)}. ${atlasOptionDoes(s, rival, option)}`;

/** The same match when the player leaves today's decision unanswered. The rival still answers its own. */
function atlasPassed(s: KernelState): KernelState { const passed = kernelCopy(s); passed.sides[0].answer = -1; return passed; }
/** What a decision is weighed with: the match, its forecast, and a way to ask for others. */
type AtlasOutlook = Pick<AtlasScene, 's' | 'ahead' | 'foresee'>;
/** Where every option of today's decision leads (null = it cannot be taken), where no answer leads, and the option with the best forecast. */
export interface AtlasAnswers { readonly options: readonly (MindForecast | null)[]; readonly none: MindForecast; readonly best: KernelMove | null }
/** Kept with the forecast they belong to: every part of the screen asks for them. */
const atlasWeighed = new WeakMap<MindForecast, AtlasAnswers>();
export function atlasAnswers({ s, ahead, foresee }: AtlasOutlook): AtlasAnswers | null {
  const asked = atlasAsked(s), known = atlasWeighed.get(ahead);
  if (!asked || known) return asked ? known ?? null : null;
  const options = kernelDecision(asked).options.map((_, option): MindForecast | null => { const after = kernelCopy(s); return kernelPlay(after, 0, { t: 'decide', option }, () => 0).ok ? foresee(after) : null; });
  const none = foresee(atlasPassed(s)), worth = mindOptions(s, 0), rank = (said: MindForecast, i: number): number => (said.chance === null ? said.end[0] : Math.round(1000 * said.chance)) + Math.atan((i < 0 ? 0 : worth[i] ?? -Infinity) / 1000) / 4; // where the forecasts are the same the planner decides
  const top = options.reduce((at, said, i) => (said && rank(said, i) > (at < 0 ? rank(none, -1) : rank(options[at]!, at)) ? i : at), -1);
  const answers: AtlasAnswers = { options, none, best: top < 0 ? null : { t: 'decide', option: top } };
  atlasWeighed.set(ahead, answers);
  return answers;
}
/** What the adviser recommends now. Today's decision goes to the option with the best forecast, which is what its tab shows beside it. `most` = no attempt may take more. */
export function atlasAdvice(scene: AtlasOutlook & Pick<AtlasScene, 'stake' | 'aim'> & { readonly most?: number }): KernelMove | null {
  const { s, aim, most = Infinity } = scene, { bet } = atlasStakes(s, scene.stake, most), within = (move: KernelMove | null): KernelMove | null => (move?.t === 'challenge' && move.stake > most ? { ...move, stake: Math.max(MINIMUM_WAGER, atlasTens(most)) } : move), move = within(atlasBest(s, bet, undefined, undefined, undefined, aim ?? null)); // a certain win would take more
  if (!atlasAsked(s) || (move && atlasBeforeAll.has(move.t))) return move;
  const answer = atlasAnswers(scene)!.best;
  if (answer) return answer;
  return within(atlasBest(atlasPassed(s), bet));
}
/** Moves that take no action and come before a decision: with the money in hand its options are easier to weigh. */
export const atlasBeforeAll: ReadonlySet<KernelMove['t']> = new Set<KernelMove['t']>(['sell', 'repay', 'borrow']);

/** Today's decision in the adviser's tab: what happened, and every option with what it does and the win chance it leads to. Empty when there is nothing to answer. */
export function atlasDecision(scene: AtlasScene): readonly AtlasBlock[] {
  const { s, rival, wait, ahead } = scene, asked = atlasAsked(s), answers = asked && wait === '' ? atlasAnswers(scene) : null;
  if (!asked || !answers) return [];
  const kind = kernelDecision(asked), alone = ahead.chance === null, leads = (said: MindForecast): string => (alone ? `Likely finish ${atlasAbout(s, said.end[0])}.` : `Win chance ${atlasChance(said.chance!)}.`);
  const rows = kind.options.map((_, option): AtlasRow => {
    const button = atlasMoveOf(s, { t: 'decide', option }, wait), said = answers.options[option];
    return { key: button.key, label: button.title, text: `${atlasOptionDoes(s, rival, option)}${said ? ` ${leads(said)}` : ''}`, move: { ...button, title: 'Choose', spoken: `Choose: ${button.title}` } };
  });
  return [
    { kind: 'title', text: `Decision today: ${atlasDecisionName(s, asked)}` },
    { kind: 'text', text: `${kernelDecisionText(kind.story, asked, r => atlasRegionName(s, r))} ${rival === '' ? '' : `You and ${rival} each choose for yourselves. `}Without an answer nothing changes: ${leads(answers.none).replace(/^./, letter => letter.toLowerCase())}` },
    { kind: 'facts', rows }
  ];
}
/** The decision that comes on a day in sight, or ''. */
const atlasDecisionOn = (s: KernelState, day: number): string => (s.asked && s.asked.day === day ? atlasDecisionName(s, s.asked) : '');

// ---- The days in sight ------------------------------------------------------------------------------------------------

export interface AtlasSky { readonly day: number; readonly weather: number; readonly event: KernelEvent | null }
/** The days both sides can see coming and that will still be played, tomorrow first. Empty in a match without an outlook. */
export const atlasInSight = (s: KernelState): readonly AtlasSky[] => (s.over ? [] : s.skies.slice(0, Math.max(0, s.rules.totalDays - 1 - s.day)).map((sky, i) => ({ day: s.day + 1 + i, weather: sky.weather, event: sky.event })));

const atlasSkyWord = (s: KernelState, weather: number): string => (s.rules.tables.weathers[weather] ?? 'Average').toLowerCase();
/** "Tomorrow rainy, then sunny and cloudy", or "Sunny for the next 3 days" */
export function atlasSkies(s: KernelState): string {
  const [first, ...rest] = atlasInSight(s).map(sky => atlasSkyWord(s, sky.weather));
  if (first === undefined) return '';
  const later = [...new Set(rest)];
  if (rest.length > 0 && later.length === 1 && later[0] === first) return `${first.replace(/^./, letter => letter.toUpperCase())} for the next ${rest.length + 1} days`;
  return `Tomorrow ${first}${rest.length > 0 ? `, then ${atlasList(later)}` : ''}`;
}
/** "Mining Boom in Western Australia" */
const atlasEventPlace = (s: KernelState, event: KernelEvent): string => `${askEventName(event)}${event.region >= 0 ? ` in ${atlasRegionName(s, event.region)}` : ''}`;
/** What came into sight this morning, an event or a decision, as a line of the morning card. */
export function atlasEventAhead(s: KernelState): string {
  const seen = atlasInSight(s), last = seen[seen.length - 1];
  if (!last || seen.length !== s.rules.forecast) return '';
  const coming = [last.event ? atlasEventPlace(s, last.event) : '', atlasDecisionOn(s, last.day) === '' ? '' : `a decision, ${atlasDecisionOn(s, last.day)}`].filter(text => text !== '');
  return coming.length === 0 ? '' : `Coming on day ${last.day}: ${coming.join('; ')}`;
}

/** One line for every day in sight: its weather and what that does, a new season, an event that begins, a decision. */
export const atlasSkyRows = (s: KernelState): readonly AtlasRow[] => atlasInSight(s).map(({ day, weather, event }): AtlasRow => {
  const t = s.rules.tables, season = kernelSeasonOn(day), turned = season !== kernelSeasonOn(day - 1);
  const parts = [`${askOddsOf(t, t.weatherChance[weather])}; trips ${askFareOf(t.weatherFare[weather])}`, turned ? `${t.seasons[season]} begins, and every site opens again` : '', event ? `${atlasEventPlace(s, event)}: ${askEventDoes(s, event)}` : '', atlasDecisionOn(s, day) === '' ? '' : `Decision: ${atlasDecisionOn(s, day)}`];
  return { key: `sky ${day}`, label: `Day ${day}: ${atlasSkyWord(s, weather)}`, text: `${parts.filter(part => part !== '').map(part => part.replace(/^[a-z]/, letter => letter.toUpperCase())).join('. ')}.` };
});
