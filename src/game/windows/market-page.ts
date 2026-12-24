// <imports> written by `npm run imports`: do not edit this block
import { type AtlasPage, type AtlasRow } from '../../atlas/types';
import { kernelCopy, type KernelState } from '../../kernel/state';
import { KERNEL_SPACE, kernelFare, type KernelMove, kernelPurchase, kernelSale } from '../../kernel/play';
import { atlasBlocked, atlasCash, atlasKey, atlasList, atlasMany, atlasPlus } from '../play/atlas-quotes';
import { atlasActions, atlasRegionName, atlasSum } from '../play/atlas-view';
import { askMapped } from '../ask/ask-parts';
// </imports>
// ============================================================================
// THE MARKET ON THE MAP: BUYING GOODS (V12.0)
// ============================================================================
// One good at a time: what it costs here, what is in the bag, what it would bring again, and what it is good for. The
// market sells every good that nobody makes, in every region. The button is the move of the shared rulebook, amount
// included, so what is charged is what stands here. Selling has its place in the region's own tab.
// ============================================================================

export interface MarketDraft { readonly good: number | null; readonly units: number | null }
/** `wanted` = what a contract that runs still needs: the good, how many, and the contract. */
export interface MarketScene { readonly s: KernelState; readonly wait: string; readonly wanted: readonly { readonly good: number; readonly units: number; readonly title: string }[] }

/** Every good the market sells, by name. */
export function marketGoods(s: KernelState): readonly number[] {
  const { goods, crafted } = s.rules.tables;
  return goods.flatMap((_, good) => (crafted[good] ? [] : [good])).sort((a, b) => goods[a].localeCompare(goods[b]));
}
/** How many more goods fit into the bag. */
export const marketRoom = (s: KernelState): number => Math.max(0, KERNEL_SPACE - Math.ceil(s.sides[0].held));

/** The good that stands there first: one a contract waits for, then a part of a recipe that lacks nothing else, then the first of the list. */
function marketFirst({ s, wanted }: MarketScene): number {
  const sold = marketGoods(s), { recipes } = s.rules.tables, bag = s.sides[0].goods, lacks = recipes.map(recipe => recipe.inputs.filter(([good, count]) => bag[good] < count)), nearly = lacks.find(rest => rest.length === 1 && sold.includes(rest[0][0]));
  return wanted.find(one => sold.includes(one.good))?.good ?? nearly?.[0][0] ?? sold[0] ?? 0;
}
/** The good and the number that stand in the window now. */
export function marketChoice(scene: MarketScene, draft: MarketDraft): { readonly good: number; readonly units: number; readonly most: number } {
  const good = draft.good ?? marketFirst(scene), most = Math.max(1, marketRoom(scene.s)), asked = scene.wanted.find(one => one.good === good)?.units ?? 1;
  return { good, units: Math.max(1, Math.min(most, draft.units ?? asked)), most };
}

export function pageOfMarket(scene: MarketScene, draft: MarketDraft): AtlasPage {
  const { s, wait, wanted } = scene, t = s.rules.tables, side = s.sides[0], here = side.region, { good, units, most } = marketChoice(scene, draft), name = t.goods[good], move: KernelMove = { t: 'buy', good, units };
  const prices = kernelPurchase(s, 0, good, units), cost = atlasSum(prices), blocked = atlasBlocked(s, [move], wait), held = Math.floor(side.goods[good]), row = (key: string, label: string, text: string): AtlasRow => ({ key, label, text });
  // What the same goods would bring again, here and in the best other region.
  const sale = (region: number): number => { const there = kernelCopy(s); there.sides[0].region = region; there.sides[0].goods[good] += units; there.sides[0].held += units; return atlasSum(kernelSale(there, 0, good, units)); };
  const others = askMapped(s).filter(r => r !== here).map(r => ({ r, brings: sale(r), fare: kernelFare(s, 0, r) })).sort((a, b) => b.brings - b.fare - a.brings + a.fare), best = others[0], again = sale(here), gain = best ? best.brings - best.fare - cost : 0;
  const uses = t.recipes.filter(recipe => recipe.inputs.some(([part]) => part === good)).map(recipe => t.goods[recipe.output]), asks = wanted.filter(one => one.good === good);
  const facts: AtlasRow[] = [
    row('price', 'Price', prices.length > 1 && Math.round(prices[prices.length - 1]) > Math.round(prices[0]) ? `From ${atlasCash(prices[0])} for the first to ${atlasCash(prices[prices.length - 1])} for the last one.` : `${atlasCash(prices[0])}${units > 1 ? ' each' : ''}.`),
    row('held', 'In your bag', `${held === 0 ? 'None' : held} of this, and room for ${atlasMany(marketRoom(s), 'more good')}.`),
    ...(asks.length > 0 ? [row('asks', 'A contract needs it', `${atlasList(asks.map(one => `${one.units} for “${one.title}”`))}.`)] : []),
    ...(uses.length > 0 ? [row('uses', 'The workshop makes of it', `${atlasList(uses.length > 4 ? [...uses.slice(0, 3), `${uses.length - 3} more`] : uses)}.`)] : []),
    ...(best ? [row('again', 'Sold again', `${atlasCash(again)} here, ${atlasCash(best.brings)} in ${atlasRegionName(s, best.r)}${best.fare > 0 ? `, less ${atlasCash(best.fare)} for the trip` : ''}. ${gain > 0 ? `That would leave you ${atlasPlus(gain)}.` : 'Buying it only to sell it again loses money today.'}`)] : [])
  ];
  return {
    name: 'market', title: 'Buy goods',
    parts: [
      { key: 'choose', fields: [
        { kind: 'list', key: 'good', label: 'Good', text: `Prices in ${atlasRegionName(s, here)} today, the market's share included.`, value: String(good), options: marketGoods(s).map(g => ({ value: String(g), label: `${t.goods[g]}, ${atlasCash(kernelPurchase(s, 0, g, 1)[0])}` })) },
        { kind: 'range', key: 'units', label: 'How many', text: `One purchase takes ${atlasActions(s, move)}, however many you buy.`, value: units, min: 1, max: most, step: 1, shown: String(units) }
      ] },
      { key: 'facts', blocks: [{ kind: 'facts', rows: facts }] }
    ],
    actions: [{ key: atlasKey(move), title: `Buy ${units} ${name} for ${atlasCash(cost)}`, style: 'main', ...(blocked === undefined ? {} : { blocked }) }, { key: 'close', title: 'Close' }]
  };
}
