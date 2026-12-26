// <imports> written by `npm run imports`: do not edit this block
import { kernelDecision } from '../../kernel/decisions';
import { kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelExtraPrice, kernelFare, kernelHolder, kernelIncome } from '../../kernel/play';
import { atlasOffer, atlasStakes } from '../play/atlas-quotes';
import { atlasLead, atlasOpen, atlasRecipes, type AtlasScene, atlasTake } from '../play/atlas-view';
import { atlasAsked, atlasOptionDoes, atlasOptionPrice } from '../play/atlas-contest';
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
export type AskSeenAs = 'made' | 'decide' | 'win' | 'arrow' | 'odds' | 'fare' | 'pay' | 'back' | 'take' | 'extra' | 'business' | 'income' | 'prize' | 'worth' | 'lead' | 'mine' | 'its';
export interface AskSeenNumber { readonly n: number; readonly as: AskSeenAs; readonly region: number | null; readonly site: number | null; /** What the workshop would make for it. */ readonly good?: number }
export interface AskSeen {
  readonly percents: readonly AskSeenNumber[];
  readonly sums: readonly AskSeenNumber[];
  /** Who holds each region: 0 = the player, 1 = the rival, null = nobody. */
  readonly holders: readonly (number | null)[];
  /** A decision is open today, and its options stand on the Adviser tab. */
  readonly asks: boolean;
}
/** The sums a line of text names. */
const askSumsIn = (text: string): number[] => [...text.matchAll(/\$([\d,]+)/g)].map(x => Number(x[1].replace(/,/g, '')));

/** Every number on the screen that somebody may quote. */
export function askSeenIn({ s, rival, stake, ahead, heading }: Pick<AtlasScene, 's' | 'rival' | 'stake' | 'ahead' | 'heading' | 'extras'>): AskSeen {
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
  for (const { row } of atlasRecipes(s, '')) for (const n of askSumsIn(`${row.text} ${row.move?.title ?? ''}`)) sums.push({ n, as: 'made', region: null, site: null, good: t.recipes[Number(row.key.split(':')[1])].output });
  const asked = atlasAsked(s); if (asked) kernelDecision(asked).options.forEach((_, option) => { for (const n of askSumsIn(`${atlasOptionDoes(s, rival, option)} ${atlasOptionPrice(s, option)}`)) sum(n, 'decide'); });
  return { percents, sums, holders: t.regions.map((_, region) => kernelHolder(s, region)), asks: asked !== null };
}

/** What the numbers of a question stand for on the screen now. */
export function askSeenNumbers(q: Pick<AskText, 'percent' | 'amounts'>, names: AskNames): readonly AskSeenNumber[] {
  if (!names.seen || (q.percent === null && q.amounts.length === 0)) return [];
  const { percents, sums } = names.seen();
  return [...(q.percent === null ? [] : percents.filter(x => x.n === Math.round(q.percent!))), ...q.amounts.flatMap(n => sums.filter(x => Math.abs(x.n - n) < 1))];
}
/** The one thing the workshop makes for a quoted sum: "how do I earn the 1,684?" */
export function askSeenGood(q: Pick<AskText, 'percent' | 'amounts' | 'goods'>, names: AskNames): number | null {
  const all = q.goods.length > 0 ? [] : askSeenNumbers(q, names), kinds = new Set(all.flatMap(x => (x.good === undefined ? [] : [x.good])));
  return kinds.size === 1 && all.every(x => x.good !== undefined) ? [...kinds][0]! : null;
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
  made: 'goods/craft 8, explain/craft 2', decide: 'facts/decision 8, explain/decisions 2',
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
  [/ how (many|much|often) .*(back|backing|backings|wins|influence) .*(until|till|before|to (get|hold|own|have|take)|mine|flip|flips) /, 'region/take 15, region/kick 0.3, region/back 0.3'],
  [/ (parts?|ingredients?|materials?) .*(fails?|failed|lost|lose|gone|back) | (lose|lost) .*(parts?|ingredients?|materials?) /, 'explain/craft 8, goods/craft 3, site/lose 0.2'],
  // The signs of the map, the star, an event, a decision: whoever names them means them.
  [/ (cross|crosses|ticks?|rings?|stripes?|striped|dotted|diamonds?|magenta|pink|purple) /, 'explain/map 6, facts/event 0.2, goods/ 0.3'],
  [/ arrows? /, 'explain/map 3, rival/next 1.5, rival/why 1.5'],
  [/ stars? (?!sign)/, 'region/star 6'],
  [/ events? /, 'facts/event 3'],
  [/ (decision|decisions) /, 'facts/decision 3, explain/decisions 3, facts/days 0.3, handover/ 0.5'],
  [/ (what|which) (day|date) (is it|is this|is today|are we) /, 'facts/day 12, facts/days 12'],
  [/ (last|final) day /, 'plan/last 2, facts/days 1.5, rival/did 0.2'],
  // "What did I do on day 4?": a day that is over is history, whoever is meant.
  [/ (did|was|were|happened|moves?|made|won|lost|earned|gained|played|had) (?!.* (wrong|mistakes?|chances?|odds|weather) )(.* )?(on|of|at) (the )?(day (\d+|one|two|three|four|five|six|seven|eight|nine|ten)|first day|\d+(st|nd|rd|th)) /, 'facts/history 9, rival/did 9, rival/how 0.3, recover/ 0.1, plan/ 0.1, explain/turns 0.1, why/ 0.3, region/ 0.3, facts/days 0.2'],
  [/ (what|which) (have i|did i|i have|i) (\w+ )?(done|do|did|made) (so far )?(today|this morning) /, 'facts/history 12, facts/actions 0.5, plan/ 0.2'],
  [/ what (has |have )?happened (so far )?(today|yesterday|this morning) /, 'facts/history 9, rival/did 0.3'],
  [/ (was|were) (still )?(ahead|in front|leading|winning)[ ,.].*(what happened|how come|why|now) /, 'why/line 8, why/ 2, rival/did 0.2, facts/history 0.2'],
  [/ (skip|skipping|speed up|faster|quicker) .*(turn|moves?) | (taking|takes) (so|too|this|for ?ever|ages) ?(long|slow)? /, 'explain/turns 5, facts/settings 2'],
  [/ (classic|contested)( australia| match| mode| game)? (match |mode |game )?(mean|means|work|works|and|or|better|different) | (what|whats) (is|are) (the )?(classic|contested) /, 'facts/new 6, explain/game 2'],
  [/ (bag|inventory|backpack) .*(full|space|room|limit) | (full|space|room|limit) .*(bag|inventory|backpack) /, 'facts/bag 8'],
  [/ save up | saving up /, 'plan/stop 6, move/spend 2'],
  [/ (good|right|bad) (day|time|moment) to (risk|gamble) | (risk|gamble) something /, 'recover/risk 6, goods/ 0.3'],
  // What a question assumes: "if it is regions that count, why the wine tour?", "I get no money for backing", "how is it on 63k?"
  [/ (it is|only|just) (\w+ )?(regions?|points?|money|cash|net worth) (that |which )?(counts?|counting|decides?|matters?) (.* )?(why|how come) | (why|how come) .* (it is|only|just) (\w+ )?(regions?|points?|money|cash|net worth) (that |which )?(counts?|decides?|matters?) /, 'because/aim 60, because/not 0.4'],
  [/ (what|why|how) (\w+ ){0,4}backing (\w+ ){0,3}(do|does|for|mean|means|work|works|good|help|helps) | (point|use|good|benefit) (of|in) backing | explain backing | (what|anything) (\w+ ){0,3}(get|gain|win|earn|have) (\w+ ){0,3}(from|out of|by|for|of) backing /, 'region/back 8, region/pay 0.3, region/worth 0.3'],
  [/ (something|anything|nothing) (\w+ )?(better|else|useful|good|smart|clever) (to do |i can do )?(with|for) (my |all |the |this |that |these |those )*(\$?\d[\d.,]*k?|money|cash|dollars) /, 'move/spend 12, move/left 0.4, standing/ 0.3'],
  [/ (what|anything) (else )?(can|could|does|should|to) (i |my |the |all this |this |that )*(money|cash) (buy|do|get) | (what|where|nothing|anything) .*(spend|use) (my |all my |all this |this |that |the |it |so much )*(money|cash|it)? ?(on|for) /, 'move/spend 8, goods/buy 0.1'],
  [/ (says|saying|said|claims?|announced|talks about|keeps saying) .* (which|what|really) | (which|what) .*(really|actually) (\w+ )?(going|after|heading|want|wants|mean|means|aiming) /, 'rival/next 6, rival/coming 4, rival/said 4, compare/moves 0.4'],
  [/ (enough|suffice|sufficient) .*(regions?|states?) | (regions?|states?) .*(enough|suffice|sufficient) /, 'standing/need 5, facts/goal 3, region/safe 0.4, region/take 0.4, region/which 0.4'],
  [/ (how|why) (\w+ ){0,3}(is|has|are|have|did|does) (\w+ ){1,3}(on|at|got|get|have|having|make|made|up to|sitting on) (\w+ )?\$?\d[\d.,]*k? /, 'rival/how 8'],
  [/ (first (time|match|game)|new (to|here)|never played|just (started|installed|downloaded)|beginner|newbie|noob) (.* )?(what|how|where) (\w+ ){0,4}(do|start|begin|press|click|play|go|first|now) /, 'move/button 12, move 6, facts/help 2, facts/new 0.1, explain/character 0.1, explain/ability 0.1, explain/game 0.5'],
  [/ (loan|loans|borrow|borrowing|borrowed|lend|credit) /, 'loan/ 4, explain/loan 4, do/borrow 4, do/repay 4, recover 0.4, recover/risk 0.4, standing/ 0.4, standing 0.4'],
  [/ (will|does|did|do|can|is) not (\w+ )?(let|letting|allow|allowing) me (to )?(do|press|click|play|move|make|use) (anything|any|a thing|nothing) | nothing (works|happens|is working|responds|reacts) | (frozen|froze|unresponsive|not responding) /, 'facts/stuck 40, site/closed 0.1'],
  [/ (sit on (it|this|that|my)|sit tight|coast|relax|lean back|do nothing more|just end (my |the )?(days|turns)) /, 'standing/catch 6, recover/risk 0.5'],
  [/ (how|can|could|what) (\w+ ){0,3}(stop|beat|slow|break|counter|bring down|hold back) (\w+ )?(him|her|it|them|rival|opponent|computer|businessman|tourist|explorer|scientist) (?!from |taking |getting |holding |coming |going )/, 'region/against 5, standing/catch 1.5, region/since 0.3, loan/ 0.3'],
  // "How do I get him out of there?", "3 of these are 100%: grab them all?"
  [/ (get|kick|push|throw|drive|force|chase) (him|her|it|them|(the )?(rival|opponent|businessman|tourist|explorer|scientist)) (out|off|away) /, 'region/take 12, region/kick 6, region/against 6, region/pay 0.1, region/stay 0.3'],
  [/ (sites?|challenges?|\d+%) .*(grab|take|do|win|get|finish|try|clear) (them|these|those) (all|both) /, 'site/both 12, site/wait 0.2, region/which 0.2, compare/moves 0.3, facts/before 0.2'],
  // "Go for Victoria but not Tasmania" asks for no reason.
  [/^ (please |ok |okay |so |now |just |lets |let us )*(go|take|hold|keep|sell|buy|travel|fly|head|try|play|protect|defend|focus|aim|build|win|grab|back|stake) (?!.* (why|how come|reason|instead|rather|better|what|wrong) )/, 'because/ 0.2']
];
/** Words of the decisions' options. They count while such a decision is open. */
const ASK_OPTIONS = / (repairs?|repair|crew|material|speak up|guide|film|filming|street party|party|first flight|advertis\w+|cheap seats|airline|bid|national games|sell tickets|tickets|favou?r|helping hand|good word|athletes|lectures?|talk yourself|give a talk|storm damage|old friend|options?) /;
const askRow2 = (row: string): readonly (readonly [string, number])[] => row.split(', ').map(x => { const at = x.lastIndexOf(' '); return [x.slice(0, at), Number(x.slice(at + 1))] as const; });

/** The likely topics once more, now in the light of the screen. */
export function askLean(ranked: readonly AskRanked[], q: AskText, names: AskNames): readonly AskRanked[] {
  const up = new Map<string, number>(), down = new Map<string, number>();
  const add = (row: string, how = 1): void => { for (const [topic, n] of askRow2(row)) { const f = n ** how; if (f >= 1) up.set(topic, Math.max(up.get(topic) ?? 1, f)); else down.set(topic, Math.min(down.get(topic) ?? 1, f)); } };
  for (const [words, row] of ASK_CUES) if (words.test(q.text)) add(row);
  const numbers = askSeenNumbers(q, names), marks = new Set(q.frames.flatMap(({ words }) => words));
  if (marks.has('@event')) add('facts/event 4');
  if (marks.has('@business')) add('region/business 4, region/payoff 4, region/sellit 2, loan/invest 2');
  if (marks.has('@business') && / (borrow|borrowing|loan|loans|credit) /.test(q.text)) add('loan/invest 40, loan/borrow 0.1'); // "borrow 500 and get the Research Lab?"
  if (ASK_OPTIONS.test(q.text) && names.seen?.().asks) add('facts/decision 6, explain/decisions 2');
  for (const x of numbers) add(ASK_LEANS[x.as], x.n >= 100 && x.n % 100 === 0 ? 0.5 : 1); // a round sum may stand for many things
  if (q.percent !== null && q.sites.length === 0 && numbers.some(x => x.as === 'win') && !numbers.some(x => x.as === 'odds' && x.region === names.here)) add('site/both 0.1, site/good 0.2, site/pays 0.3, explain/ceiling 0.3, plan/odds 0.2');
  if (q.percent !== null && q.sites.length === 0 && (q.rival || q.who.length > 0) && numbers.some(x => x.as === 'arrow')) add('explain/number 60, rival/next 10, region/stop 0.2, rival/coming 0.5, explain/ceiling 0.05, why/chance 0.2'); // "Businessman 90%?"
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
  if (good !== undefined && names.crafted?.[good] && topic === 'goods/keep' && / (need|needs|make|making|parts?|ingredients?|recipe|build) /.test(q.text)) return 'goods/craft';
  if (good !== undefined && region !== undefined && topic === 'goods/keep' && / (worth|price|sell|sells|cost|costs|pay|pays) /.test(q.text) && !/ (keep|hold|wait) /.test(q.text)) return 'goods/worth';
  if (region === undefined) return topic;
  if (topic === 'region/against') return 'region/take';
  const holder = names.seen ? names.seen().holders[region] : undefined;
  return topic === 'region/kick' && holder === 0 ? 'region/safe' : (topic === 'region/kick' && holder === null) || (topic === 'region/stop' && holder === 1) ? 'region/take' : topic;
}
