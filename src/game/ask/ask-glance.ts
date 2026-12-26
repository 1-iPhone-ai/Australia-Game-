// <imports> written by `npm run imports`: do not edit this block
import { type AtlasBlock, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { type KernelState } from '../../kernel/state';
import { kernelBackingPrice, kernelFare, kernelHolder, kernelPurchase } from '../../kernel/play';
import { atlasCash, atlasMany, atlasOffer } from '../play/atlas-quotes';
import { atlasGoods, atlasRegionName, atlasSum, atlasTake } from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import { atlasWantsLand } from '../play/atlas-aim';
import { type AskRequest } from './ask-request';
import { askFacts, askHead, askMapped, askNextSeason, askPriceIn, askRow, askSaleIn, type AskTable } from './ask-parts';
import { askClosedBy, askGripOf, askHeld } from './ask-contest';
import { askMeanSays, askOpenOffers } from './ask-versus';
import { askMentions } from './ask-mentions';
// </imports>
// ============================================================================
// ASK: WHAT IS GOOD TO KNOW ABOUT THE THING SOMEBODY NAMES
// ============================================================================
// Where a question can mean several things, its answer ends with the facts of the place or the good it names: who holds
// it, what it pays, what is open there, what it sells for. So a question that was read a little wrong still finds its
// number. Only what the answer has not said already is added.
// ============================================================================

const askTripTo = (s: KernelState, region: number): string => { const fare = kernelFare(s, 0, region); return region === s.sides[0].region ? 'you are there' : fare > 0 ? `the trip costs ${atlasCash(fare)}` : 'the trip is free'; };

function askOfRegion(c: AskTable, region: number): Array<AtlasRow | null> {
  const { s, alone, foe } = c, { contest } = s.rules, influence = atlasByInfluence(s), counts = s.rules.goal === 'regions' || atlasWantsLand(c.scene.aim), holder = kernelHolder(s, region), open = askOpenOffers(c, region), [best] = open, more = influence ? contest!.lead - (s.sides[0].influence[region] - s.sides[1].influence[region]) : 0, times = influence ? Math.ceil(more / contest!.push) : 0, price = kernelBackingPrice(s, 0);
  return [
    influence ? askRow('Held by', askHeld(c, region)) : counts ? askRow('Held by', `${holder === 0 ? 'you' : holder === 1 ? foe : 'nobody'}: you staked ${atlasCash(s.stakes[region])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[s.rules.tables.regions.length + region])}`}`) : null,
    influence ? askRow('Influence', `${askGripOf(c, region)}; a lead of ${contest!.lead} holds it`) : null,
    holder === 0 ? null : influence ? askRow('To take it', `${more} more influence: ${atlasMany(times, 'backing')}${price > 0 ? ` for ${atlasCash(times * price)}` : ''}${contest!.once && times > 1 ? ', one a day' : ''}, or sites won there, 1 each`) : counts ? askRow('To take it', `${atlasCash(atlasTake(s, region))} at least, staked there`) : null,
    askRow('Open sites', best ? `${open.length}; ${atlasSiteAs(s.rules.tables.sites[best.site].name)} is worth most: ${atlasPercent(best.chance)}, ${askMeanSays(s, best)} on average` : 'none'),
    askRow('To get there', askTripTo(s, region)), alone || s.sides[1].region !== region ? null : askRow(foe, 'is there now')
  ];
}

function askOfSite(c: AskTable, site: number): Array<AtlasRow | null> {
  const { s, bet } = c, place = s.rules.tables.sites[site], day = askNextSeason(s);
  if (s.sides[0].closed[site]) return [askRow('Closed', askClosedBy(c, site)), askRow('Opens again', day === null ? 'not in this match' : `on day ${day}`), askRow('Where', atlasRegionName(s, place.region))];
  const offer = atlasOffer(s, site, bet);
  return [
    askRow('Your odds', atlasPercent(offer.chance)), askRow(`With a stake of ${atlasCash(offer.move.stake)}`, `a win pays ${atlasCash(offer.prize)}, a loss costs the stake`), askRow('On average', askMeanSays(s, offer)), askRow('Where', `${atlasRegionName(s, place.region)}: ${askTripTo(s, place.region)}`)
  ];
}

function askOfGood(c: AskTable, good: number): Array<AtlasRow | null> {
  const { s } = c, t = s.rules.tables, side = s.sides[0], units = Math.floor(side.goods[good]), own = askPriceIn(s, side.region, good), top = askMapped(s).map(i => ({ i, price: askPriceIn(s, i, good) })).reduce((a, b) => (b.price > a.price ? b : a)), recipe = t.recipes.find(x => x.output === good);
  return [
    askRow('You carry', units > 0 ? `${units}, for ${atlasCash(askSaleIn(s, side.region, good))} here` : 'none'), askRow('One sells for', `${atlasCash(own)} here${top.price > own + 0.5 ? `, ${atlasCash(top.price)} in ${atlasRegionName(s, top.i)}` : ', and nobody pays more'}; usually ${atlasCash(t.basePrice[good])}`),
    recipe ? askRow('Made from', atlasGoods(s, recipe.inputs)) : askRow('One costs', `${atlasCash(atlasSum(kernelPurchase(s, 0, good, 1)))} to buy here`)
  ];
}

/** A region in one line: who holds it and what it pays, the best site that is open there, and the way. */
export function askRegionLine(c: AskTable, region: number): string {
  const { s } = c, open = askOpenOffers(c, region), [best] = open, sites = open.length, held = atlasByInfluence(s) ? askHeld(c, region) : s.rules.goal === 'regions' || atlasWantsLand(c.scene.aim) ? `${['you hold it', `${c.foe} holds it`][kernelHolder(s, region) ?? 2] ?? 'nobody holds it'}, ${atlasCash(atlasTake(s, region))} takes it`.replace(/^(you hold it), .*/, '$1') : '';
  return [held, best ? `${atlasMany(sites, 'open site')}, the best worth ${askMeanSays(s, best)} on average` : 'no open site', askTripTo(s, region)].filter(text => text !== '').join('; ');
}
const askSiteLine = (c: AskTable, site: number): string => { const { s, bet } = c; if (s.sides[0].closed[site]) return askClosedBy(c, site); const offer = atlasOffer(s, site, bet); return `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, ${askMeanSays(s, offer)} on average; ${askTripTo(s, s.rules.tables.sites[site].region)}`; };
const askGoodLine = (c: AskTable, good: number): string => askOfGood(c, good).slice(0, 2).flatMap(row => (row ? [`${row.label === 'You carry' ? 'you carry' : 'one sells for'} ${row.text}`] : [])).join('; ');
/** What a question names and the answer says nothing about: every region, site and good of it gets its line, and so do things of the rules it mentions. */
export function askNamedToo(c: AskTable, r: AskRequest, told: readonly AtlasBlock[], unsure = false): AtlasBlock[] {
  const { s } = c, t = s.rules.tables; if (s.over || r.kind === 'chat' || r.kind === 'do') return [];
  const said = JSON.stringify(told), missing = (name: string, short = ''): boolean => !said.includes(name) && (short === '' || !new RegExp(`\\b${short}\\b`).test(said));
  const rows = [
    ...r.regions.filter(i => missing(atlasRegionName(s, i), t.regions[i])).map(i => askRow(atlasRegionName(s, i), askRegionLine(c, i))), ...r.sites.filter(i => missing(t.sites[i].name)).map(i => askRow(t.sites[i].name, askSiteLine(c, i))), ...r.goods.filter(i => missing(t.goods[i])).map(i => askRow(t.goods[i], askGoodLine(c, i)))
  ].slice(0, 4), more = askMentions(c, r, [...told, askFacts(rows)], unsure).slice(0, 5 - rows.length);
  return rows.length + more.length === 0 ? [] : [askHead(rows.length + more.length === 1 ? 'What you named' : 'What else you named'), askFacts([...rows, ...more])];
}

/** The facts of what a question names, less what `told` says already. Nothing where less than two are left. */
export function askGlance(c: AskTable, r: AskRequest, told: readonly AtlasBlock[]): AtlasBlock[] {
  const { s } = c, t = s.rules.tables; if (s.over) return [];
  const [name, rows] = r.site !== null ? [t.sites[r.site].name, askOfSite(c, r.site)] as const : r.good !== null ? [t.goods[r.good], askOfGood(c, r.good)] as const : r.region !== null ? [atlasRegionName(s, r.region), askOfRegion(c, r.region)] as const : ['', []] as const;
  const said = JSON.stringify(told), known = (text: string): boolean => { const numbers = text.match(/\d[\d,.]*%?/g); return numbers ? numbers.every(n => said.includes(n)) : said.includes(text); }, left = rows.filter((row): row is AtlasRow => row !== null && !known(row.text ?? ''));
  return left.length >= 2 ? [askHead(`${name} at a glance`), askFacts(left)] : [];
}
