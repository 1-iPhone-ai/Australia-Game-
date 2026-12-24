// <imports> written by `npm run imports`: do not edit this block
import {
  ADJACENT_REGIONS, BASE_MARKET_RESOURCES, CRAFTING_RECIPES, EXTERNAL_TERRITORIES, REGIONAL_EVENTS, REGIONAL_INVESTMENTS, REGIONAL_RESOURCES, REGIONS,
  RESOURCE_CATEGORIES, SEASON_EFFECTS, WEATHER_EFFECTS,
} from '../game/data/regions-challenges-goods';
import { getRareResourceForRegion } from '../game/data/types';
import { v99RegionalDemandBonus } from '../game/advice/trustworthy-advice';
import { v99ResourceBasePrice } from '../game/screens/play-screen-v99';
import { challengePointsFor, v101RegionDataFor } from '../game/rules/content-and-daily';
import { RULE_FARE_FAR, RULE_FARE_TASMANIA } from './arithmetic';
// </imports>
// The game's own tables as short numbered lists, so that a whole match can be played out in a fraction of a millisecond.
// Nothing is invented here: every value is read from the tables the rest of the game uses.

export interface KernelSite {
  readonly name: string;
  /** Number of the region it stands in. */
  readonly region: number;
  readonly difficulty: number;
  readonly reward: number;
  readonly type: string;
  /** Which ability counts: 0 strength, 1 charisma, 2 luck, 3 intelligence, 4 the average of all four. */
  readonly stat: number;
  /** What a win counts for when the match is decided on challenges. */
  readonly points: number;
}

export interface KernelRecipe {
  readonly id: string;
  readonly output: number;
  /** Goods used up: [good, how many]. */
  readonly inputs: readonly (readonly [number, number])[];
  readonly consumed: number;
  readonly time: number;
  readonly tourism: boolean;
}

export interface KernelTables {
  readonly regions: readonly string[];
  readonly regionOf: Readonly<Record<string, number>>;
  /** near[a][b]: b can be reached from a for the short fare. */
  readonly near: readonly (readonly boolean[])[];
  /** Price of a trip to a region that is not next door, before discounts. */
  readonly farFare: readonly number[];
  readonly island: readonly boolean[];
  readonly sites: readonly KernelSite[];
  readonly sitesIn: readonly (readonly number[])[];
  readonly siteOf: Readonly<Record<string, number>>;
  /** The 21 goods the market prices every day come first, then everything else a player can carry. */
  readonly goods: readonly string[];
  readonly goodOf: Readonly<Record<string, number>>;
  readonly priced: number;
  readonly basePrice: readonly number[];
  readonly crafted: readonly boolean[];
  /** What a trip to a region can find, and which of it counts as rare. */
  readonly found: readonly (readonly number[])[];
  readonly rare: readonly number[];
  /** demand[region][good]: what the region pays on top for goods it does not produce. */
  readonly demand: readonly (readonly number[])[];
  readonly recipes: readonly KernelRecipe[];
  readonly recipeOf: Readonly<Record<string, number>>;
  readonly weathers: readonly string[];
  readonly seasons: readonly string[];
  /** Change of a site's chance by weather and by season, and the factor on fares. The row after the last weather is the average of all: a day nobody can know yet. */
  readonly weatherChance: readonly (readonly number[])[];
  readonly weatherFare: readonly number[];
  readonly seasonChance: readonly (readonly number[])[];
  readonly seasonFare: readonly number[];
  /** Factor on what a business earns, by weather (the last row again the average) and by season. */
  readonly weatherPay: readonly number[];
  readonly seasonPay: readonly number[];
  /** seasonPrice[season][good]. */
  readonly seasonPrice: readonly (readonly number[])[];
  readonly events: readonly KernelEvent[];
  /** The business of each region: its name, its price and what it earns a day. */
  readonly business: readonly { readonly name: string; readonly cost: number; readonly pay: number }[];
}

/** A regional event, ready to use. `left` counts its remaining days. */
export interface KernelEvent {
  readonly id: string;
  readonly region: number;
  readonly left: number;
  /** Factor on trips to its region. */
  readonly fare: number;
  /** Added to the chance of each site (0 outside its region). */
  readonly chance: readonly number[];
  /** Factor on each good's sale price (0 = the event says nothing about it). */
  readonly price: readonly number[];
  /** The event as the live match stores it. */
  readonly source: Readonly<Record<string, unknown>>;
}

const KERNEL_STATS: Readonly<Record<string, number>> = { physical: 0, social: 1, wildlife: 2, finale: 4 };
export const KERNEL_WEATHERS: readonly string[] = ['Sunny', 'Cloudy', 'Rainy', 'Stormy'];
export const KERNEL_SEASONS: readonly string[] = ['Summer', 'Autumn', 'Winter', 'Spring'];

const kernelIndex = (names: readonly string[]): Record<string, number> => {
  const at: Record<string, number> = Object.create(null) as Record<string, number>;
  names.forEach((name, i) => { at[name] = i; });
  return at;
};
export const kernelRecord = (value: unknown): Record<string, unknown> => (typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {});
export const kernelNumber = (value: unknown, otherwise = 0): number => (typeof value === 'number' && Number.isFinite(value) ? value : otherwise);

/** An event of the live match in the rulebook's form. */
export function kernelEvent(raw: unknown, tables: Pick<KernelTables, 'regionOf' | 'sites' | 'goods'>, left?: number): KernelEvent {
  // The days that are left are the rulebook's own number, so they are not kept a second time with the event.
  const { remainingDays, ...event } = kernelRecord(raw);
  const effect = kernelRecord(event.effect);
  const region = tables.regionOf[String(event.region ?? '')] ?? -1;
  const chance = kernelRecord(effect.challengeBonus);
  const price = kernelRecord(effect.resourcePrice);
  return {
    id: String(event.id ?? ''), region, left: left ?? kernelNumber(remainingDays, kernelNumber(event.duration, 1)),
    fare: kernelNumber(effect.travelCost, 1) || 1,
    chance: tables.sites.map(site => (site.region === region ? kernelNumber(chance[site.type]) : 0)),
    price: tables.goods.map(good => kernelNumber(price[good])),
    source: event
  };
}

/** The rows, and one more: their average. */
const kernelWithAverage = (rows: number[][]): number[][] => [...rows, rows[0].map((_, i) => rows.reduce((sum, row) => sum + row[i], 0) / rows.length)];
/** The weather of a day nobody can know yet. */
export const KERNEL_ANY_WEATHER = KERNEL_WEATHERS.length;

function buildKernelTables(territories: boolean): KernelTables {
  const mainland = Object.keys(REGIONS).sort();
  const regions = territories ? [...mainland, ...Object.keys(EXTERNAL_TERRITORIES).sort()] : mainland;
  const regionOf = kernelIndex(regions);
  const near = regions.map(from => regions.map(to => Boolean((ADJACENT_REGIONS as Record<string, string[]>)[from]?.includes(to))));
  const sites: KernelSite[] = [];
  const sitesIn = regions.map((code, region) => (v101RegionDataFor(code).challenges as Array<{ name: string; difficulty: number; reward: number; type: string }>).map(c => {
    sites.push({ name: c.name, region, difficulty: c.difficulty, reward: c.reward, type: c.type, stat: KERNEL_STATS[c.type] ?? 3, points: challengePointsFor(c.name, c.difficulty) });
    return sites.length - 1;
  }));
  const others = [...Object.keys(RESOURCE_CATEGORIES), ...Object.values(REGIONAL_RESOURCES).flat(), ...CRAFTING_RECIPES.flatMap(r => [r.output, ...Object.keys(r.inputs)])];
  const goods = [...BASE_MARKET_RESOURCES, ...[...new Set(others)].filter(g => !BASE_MARKET_RESOURCES.includes(g)).sort()];
  const goodOf = kernelIndex(goods);
  const output = new Set<string>(CRAFTING_RECIPES.map(r => r.output));
  const recipes = CRAFTING_RECIPES.map(r => {
    const inputs = Object.entries(r.inputs).map(([good, count]) => [goodOf[good], Number(count) || 0] as const);
    return { id: r.id, output: goodOf[r.output], inputs, consumed: inputs.reduce((sum, [, count]) => sum + count, 0), time: Math.max(1, Math.floor(Number(r.craftTime) || 1)), tourism: r.category === 'tourism' };
  });
  const base = { regionOf, sites, goods };
  return {
    regions, regionOf, near, sites, sitesIn, siteOf: kernelIndex(sites.map(s => s.name)), goods, goodOf, priced: BASE_MARKET_RESOURCES.length,
    farFare: regions.map(code => (EXTERNAL_TERRITORIES[code] ? EXTERNAL_TERRITORIES[code].travelCost || 1200 : code === 'TAS' ? RULE_FARE_TASMANIA : RULE_FARE_FAR)),
    island: regions.map(code => Boolean(EXTERNAL_TERRITORIES[code])),
    basePrice: goods.map(g => v99ResourceBasePrice(g)), crafted: goods.map(g => output.has(g)),
    found: regions.map(code => (REGIONAL_RESOURCES[code] || []).map(g => goodOf[g])),
    rare: regions.map(code => { const rare = getRareResourceForRegion(code); return rare === null ? -1 : goodOf[rare]; }),
    demand: regions.map(code => goods.map(g => v99RegionalDemandBonus(g, code))),
    recipes, recipeOf: kernelIndex(recipes.map(r => r.id)),
    weathers: KERNEL_WEATHERS, seasons: KERNEL_SEASONS,
    weatherChance: kernelWithAverage(KERNEL_WEATHERS.map(w => sites.map(s => kernelNumber(WEATHER_EFFECTS[w].challengeModifier[s.type])))),
    weatherFare: kernelWithAverage(KERNEL_WEATHERS.map(w => [kernelNumber(WEATHER_EFFECTS[w].travelCostModifier, 1)])).map(row => row[0]),
    seasonChance: KERNEL_SEASONS.map(n => sites.map(s => kernelNumber(SEASON_EFFECTS[n].challengeModifier[s.type]))),
    seasonFare: KERNEL_SEASONS.map(n => kernelNumber(SEASON_EFFECTS[n].travelCostModifier, 1)),
    weatherPay: kernelWithAverage(KERNEL_WEATHERS.map(w => [1 + kernelNumber(WEATHER_EFFECTS[w].resourceBonus)])).map(row => row[0]),
    seasonPay: KERNEL_SEASONS.map(n => 1 + kernelNumber(SEASON_EFFECTS[n].bonusResourceChance)),
    seasonPrice: KERNEL_SEASONS.map(n => goods.map(g => kernelNumber(kernelRecord(SEASON_EFFECTS[n].resourcePriceModifier)[RESOURCE_CATEGORIES[g]], 1) || 1)),
    events: REGIONAL_EVENTS.map(e => kernelEvent(e, base, e.duration)),
    business: regions.map(code => { const b = REGIONAL_INVESTMENTS[code]; return b ? { name: b.name, cost: b.cost, pay: b.dailyIncome } : { name: '', cost: 0, pay: 0 }; })
  };
}

const kernelTablesMade: { mainland?: KernelTables; all?: KernelTables } = {};
/** The tables of a match: the mainland, or the mainland and the island territories. */
export function kernelTables(territories = false): KernelTables {
  const key = territories ? 'all' : 'mainland';
  return kernelTablesMade[key] ?? (kernelTablesMade[key] = buildKernelTables(territories));
}

/** The season a day falls in: seven days each, Summer first. */
export const kernelSeasonOn = (day: number): number => Math.floor((day - 1) / 7) % 4;
