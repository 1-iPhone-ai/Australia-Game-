// <imports> written by `npm run imports`: do not edit this block
import { kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelExtraPrice, kernelFare, kernelHolder, kernelIncome } from '../../kernel/play';
import { atlasOffer, atlasStakes } from '../play/atlas-quotes';
import { atlasLead, atlasOpen, type AtlasScene, atlasTake } from '../play/atlas-view';
import { atlasAssets } from '../play/atlas-assets';
import { type AskNames, type AskText } from './ask-words';
import { ASK_CARDS } from './ask-cards';
import { type AskRanked } from './ask-reader';
import { askMapped } from './ask-parts';
// </imports>
// ============================================================================
// ASK: WHAT THE SCREEN SHOWS WHILE SOMEBODY ASKS
// ============================================================================
// "1100 for one action?", "why 65%?", "6:4 here, is that safe?": people quote the screen. A number that stands there and
// the holder of a named region tell which of the likely meanings is meant, and which place. Only what everybody can see
// is looked at, and nothing is chosen that the words themselves do not allow.
// ============================================================================

/** What a number on the screen stands for. */
export type AskSeenAs = 'win' | 'arrow' | 'odds' | 'fare' | 'pay' | 'back' | 'take' | 'extra' | 'business' | 'income' | 'prize' | 'worth' | 'lead' | 'mine' | 'its';
export interface AskSeenNumber { readonly n: number; readonly as: AskSeenAs; readonly region: number | null; readonly site: number | null }
export interface AskSeen {
  readonly percents: readonly AskSeenNumber[];
  readonly sums: readonly AskSeenNumber[];
  /** Who holds each region: 0 = the player, 1 = the rival, null = nobody. */
  readonly holders: readonly (number | null)[];
}

/** Every number on the screen that somebody may quote. */
export function askSeenIn({ s, rival, stake, ahead, heading }: Pick<AtlasScene, 's' | 'rival' | 'stake' | 'ahead' | 'heading'>): AskSeen {
  const t = s.rules.tables, side = s.sides[0], here = side.region, { contest } = s.rules, { bet } = atlasStakes(s, stake), percents: AskSeenNumber[] = [], sums: AskSeenNumber[] = [];
  const percent = (share: number, as: AskSeenAs, region: number | null = null, site: number | null = null): void => { percents.push({ n: Math.round(share * 100), as, region, site }); };
  const sum = (x: number, as: AskSeenAs, region: number | null = null, site: number | null = null): void => { if (x > 0) sums.push({ n: Math.round(x), as, region, site }); };
  if (ahead.chance !== null) percent(Math.max(0.01, Math.min(0.99, ahead.chance)), 'win');
  for (const x of heading) percent(x.chance, 'arrow', x.region);
  sum(side.cash, 'mine'); if (rival !== '') { sum(s.sides[1].cash, 'its'); sum(Math.abs(atlasLead(s, rival)), 'lead'); }
  if (s.rules.limited && s.rules.extraAllowed) sum(kernelExtraPrice(s, 0), 'extra');
  if (contest && contest.lead > 0) sum(kernelBackingPrice(s, 0), 'back');
  for (const region of askMapped(s)) {
    if (region !== here) sum(kernelFare(s, 0, region), 'fare', region);
    if (contest && contest.lead > 0) sum(kernelIncome(s, region), 'pay', region); else if (kernelHolder(s, region) !== 0) sum(atlasTake(s, region), 'take', region);
    if (contest && contest.owners > 0) { sum(kernelBusinessPrice(s, region, 0), 'business', region); sum(kernelBusinessPay(s, region, 0), 'income', region); }
    for (const site of atlasOpen(s, region)) { const offer = atlasOffer(s, site, bet); percent(offer.chance, 'odds', region, site); sum(offer.prize, 'prize', region, site); sum(offer.worth, 'worth', region, site); }
  }
  for (const x of atlasAssets(s)) { sum(x.price, 'business', x.region); sum(x.nightly, 'income', x.region); }
  return { percents, sums, holders: t.regions.map((_, region) => kernelHolder(s, region)) };
}

/** What the numbers of a question stand for on the screen now. */
export function askSeenNumbers(q: Pick<AskText, 'percent' | 'amounts'>, names: AskNames): readonly AskSeenNumber[] {
  if (!names.seen || (q.percent === null && q.amounts.length === 0)) return [];
  const { percents, sums } = names.seen();
  return [...(q.percent === null ? [] : percents.filter(x => x.n === Math.round(q.percent!))), ...q.amounts.flatMap(n => sums.filter(x => Math.abs(x.n - n) < 1))];
}
/** The one place a quoted number belongs to, when no place is named: "the 62% one". What is open here comes before the rest of the map. */
export function askSeenPlace(q: Pick<AskText, 'percent' | 'amounts' | 'regions' | 'sites'>, names: AskNames): { readonly region: number | null; readonly site: number | null } {
  const all = q.regions.length + q.sites.length > 0 ? [] : askSeenNumbers(q, names).filter(x => x.region !== null), near = all.filter(x => x.region === names.here), found = near.length > 0 ? near : all;
  const only = (list: readonly (number | null)[]): number | null => { const kinds = new Set(list.filter(x => x !== null)); return kinds.size === 1 ? [...kinds][0]! : null; };
  const site = only(found.map(x => x.site));
  return { site, region: site !== null ? found.find(x => x.site === site)!.region : only(found.map(x => x.region)) };
}

/** How much likelier a topic is when a number of the question stands on the screen for this. A name that ends in "/" stands for a whole kind. */
const ASK_LEANS: Readonly<Record<AskSeenAs, string>> = {
  win: 'why/chance 6, standing 2, standing/catch 2, explain/chance 2, why/line 2',
  arrow: 'region/stop 4, rival/coming 3, rival/next 3, explain/number 3, rival/why 2',
  odds: 'site/risk 2, site/good 2, site/odds 1.5, because/not 1.5, site/pays 1.5',
  fare: 'region/fare 5, region/go 2', pay: 'region/pay 5, region/stay 2, region/worth 1.5, region/star 1.5', back: 'region/back 6, region/take 2', take: 'region/take 4, region/which 2',
  extra: 'whatif/extra 10', business: 'region/business 5, region/payoff 4, loan/invest 2', income: 'region/payoff 3, region/business 2',
  prize: 'explain/worth 3, site/pays 2, site/risk 2', worth: 'explain/worth 3, because/not 2', lead: 'why 2, standing 3, standing/catch 2, why/chance 2, standing/need 2', mine: 'facts/cash 1.5', its: 'rival/cash 2, rival/how 2, why/chance 1.5, recover 1.5'
};
/** Words that hardly ever stand in a question about something else. */
const ASK_CUES: readonly (readonly [RegExp, string])[] = [
  [/ (storms?|stormy|rain|rains|raining|rainy|sunny|sunshine|weather|cloudy|clouds|forecast) /, 'facts/weather 4, facts/tomorrow 4, site/wait 2, rival/coming 0.1, region/safe 0.2'],
  [/ (copilot|autopilot) /, 'handover/ 8, explain/copilot 8, region/ 0.3, rival/ 0.3, money 0.3'],
  [/ (can|could|will|would|let|may) (the |a )?(computer|you|it|game|ai|somebody|someone) (please |just )?(play|take over|manage|handle|finish|guard|keep|hold|protect|look after) /, 'handover/ 4'],
  [/ how (many|much|often) .*(back|backing|backings|wins|influence) .*(until|till|before|to (get|hold|own|have|take)|mine|flip|flips) /, 'region/take 6, region/kick 0.3'],
  // "Go for Victoria but not Tasmania" asks for no reason.
  [/^ (please |ok |okay |so |now |just |lets |let us )*(go|take|hold|keep|sell|buy|travel|fly|head|try|play|protect|defend|focus|aim|build|win|grab|back|stake) (?!.* (why|how come|reason|instead|rather|better|what|wrong) )/, 'because/ 0.2']
];
const askRow2 = (row: string): readonly (readonly [string, number])[] => row.split(', ').map(x => { const at = x.lastIndexOf(' '); return [x.slice(0, at), Number(x.slice(at + 1))] as const; });

/** The likely topics once more, now in the light of the screen. */
export function askLean(ranked: readonly AskRanked[], q: AskText, names: AskNames): readonly AskRanked[] {
  const up = new Map<string, number>(), down = new Map<string, number>();
  const add = (row: string, how = 1): void => { for (const [topic, n] of askRow2(row)) { const f = n ** how; if (f >= 1) up.set(topic, Math.max(up.get(topic) ?? 1, f)); else down.set(topic, Math.min(down.get(topic) ?? 1, f)); } };
  for (const [words, row] of ASK_CUES) if (words.test(q.text)) add(row);
  const numbers = askSeenNumbers(q, names);
  for (const x of numbers) add(ASK_LEANS[x.as], x.n >= 100 && x.n % 100 === 0 ? 0.5 : 1); // a round sum may stand for many things
  if (q.percent !== null && q.sites.length === 0 && numbers.some(x => x.as === 'win') && !numbers.some(x => x.as === 'odds' && x.region === names.here)) add('site/both 0.1, site/good 0.2, site/pays 0.3, explain/ceiling 0.3, plan/odds 0.2');
  if (q.ratio) add('region/safe 3, region/take 3, region/influence 2, explain/number 2, region/kick 1.5');
  if (up.size + down.size === 0) return ranked;
  const of = (topic: number): number => { const [name] = ASK_CARDS[topic]!, kind = `${name.split('/')[0]}/`; return (up.get(name) ?? up.get(kind) ?? 1) * (down.get(name) ?? down.get(kind) ?? 1); };
  const all = ranked.map(x => ({ topic: x.topic, share: x.share * of(x.topic) })), sum = all.reduce((a, x) => a + x.share, 0);
  return all.map(x => ({ ...x, share: x.share / sum })).sort((a, b) => b.share - a.share);
}

/** The topic as the match has it: nobody can be pushed out of a region that nobody holds, and what is made is not bought. */
export function askOnMap(topic: string, q: Pick<AskText, 'regions' | 'goods' | 'sites' | 'text'>, names: AskNames): string {
  const region = q.regions[0], good = q.goods[0];
  if (topic === 'facts/tomorrow' && !/ (tomorrow|morrow|next|coming|come|comes|soon|later|will|going to|gonna|forecast|ahead|days|day|expect|after|week|tonight) /.test(q.text)) return 'facts/weather';
  if (good !== undefined && names.crafted?.[good] && q.sites.length === 0 && (topic === 'goods/buy' || topic === 'goods/trade' || /^(site|explain|region|move|plan)(\/|$)/.test(topic))) return 'goods/craft';
  if (good !== undefined && region === undefined && topic === 'region/sellit') return 'goods/sell';
  if (region === undefined) return topic;
  if (topic === 'region/against') return 'region/take';
  const holder = names.seen ? names.seen().holders[region] : undefined;
  return topic === 'region/kick' && holder === 0 ? 'region/safe' : (topic === 'region/kick' && holder === null) || (topic === 'region/stop' && holder === 1) ? 'region/take' : topic;
}
