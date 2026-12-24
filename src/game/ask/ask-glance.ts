// <imports> written by `npm run imports`: do not edit this block
import { type AtlasBlock, type AtlasRow } from '../../atlas/types';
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
    askRow('Open sites', best ? `${open.length}; ${s.rules.tables.sites[best.site].name} is worth most: ${atlasPercent(best.chance)}, ${askMeanSays(s, best)} on average` : 'none'),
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

/** The facts of what a question names, less what `told` says already. Nothing where less than two are left. */
export function askGlance(c: AskTable, r: AskRequest, told: readonly AtlasBlock[]): AtlasBlock[] {
  const { s } = c, t = s.rules.tables; if (s.over) return [];
  const [name, rows] = r.site !== null ? [t.sites[r.site].name, askOfSite(c, r.site)] as const : r.good !== null ? [t.goods[r.good], askOfGood(c, r.good)] as const : r.region !== null ? [atlasRegionName(s, r.region), askOfRegion(c, r.region)] as const : ['', []] as const;
  const said = JSON.stringify(told), known = (text: string): boolean => { const numbers = text.match(/\d[\d,.]*%?/g); return numbers ? numbers.every(n => said.includes(n)) : said.includes(text); }, left = rows.filter((row): row is AtlasRow => row !== null && !known(row.text ?? ''));
  return left.length >= 2 ? [askHead(`${name} at a glance`), askFacts(left)] : [];
}
