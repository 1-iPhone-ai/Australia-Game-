// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import {
  type AtlasAdviser, type AtlasAnswer, type AtlasBadge, type AtlasBlock, type AtlasBriefing, type AtlasDock, type AtlasMapRegion, type AtlasMapView,
  type AtlasMove, type AtlasPlan, type AtlasRegionId, type AtlasRegionPanel, type AtlasReveal, type AtlasRow, type AtlasScore, type AtlasSite,
  type AtlasStep, type AtlasSummary, type AtlasUi,
} from '../../atlas/types';
import { ATLAS_PLACES, ATLAS_REGION_NAMES } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { atlasRegionKnown } from '../../atlas/panels';
import { kernelSeasonOn } from '../../kernel/tables';
import { kernelCopy, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelAttempt, kernelBackingPrice, kernelBusinessPrice, kernelChance, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder,
  kernelLoanDue, type KernelMove, kernelMoveActions, kernelMoveCost, type KernelOutcome, kernelPrize, kernelRefusal, kernelRegionName, kernelSale,
  kernelStakeToTake, kernelUnitSale,
} from '../../kernel/play';
import { kernelMix } from '../../kernel/dice';
import { type KernelJournal, KernelReplayer } from '../../kernel/journal';
import { type KernelNote } from '../../kernel/story';
import { KernelChronicle, kernelReasons } from '../../kernel/chronicle';
import { kernelExpect, kernelExpectNight, kernelMeanFind, type KernelSpread } from '../../kernel/expect';
import { mindPointWorth } from '../../mind/goal';
import { MIND_STEADY, mindOffer, mindSurvey, mindTrip } from '../../mind/forage';
import { mindTour } from '../../mind/tour';
import { mindHeading, type MindHeading } from '../../mind/heading';
import { KERNEL_ACTION_TYPES } from './kernel-match';
import { atlasBlocked, atlasCash, atlasKey, atlasList, atlasMany, atlasOffer, type AtlasOffer, atlasPlus, atlasSales, atlasShopping, atlasStakes, atlasValue } from './atlas-quotes';
// </imports>
// ============================================================================
// THE ATLAS: A LIVE MATCH AS PLAIN DATA
// ============================================================================
// Turns the match, as the rulebook sees it, into what the Atlas draws. Prices, odds and prizes are the rulebook's own
// quotes, the advice is the planner's, and everything about the past is read from the match journal. Nothing here changes
// the match or rolls one of its dice: a screen can be built as often as somebody looks at it.
// ============================================================================

/** What a screen is built from. */
export interface AtlasScene {
  /** The match as the rulebook sees it now. */
  readonly s: KernelState;
  readonly past: KernelChronicle;
  readonly ui: AtlasUi;
  /** The stake the player chose, or null until there is a choice. */
  readonly stake: number | null;
  /** The other side's name. Empty = the player is alone. */
  readonly rival: string;
  /** Why the player's buttons have to wait. Empty = they need not. */
  readonly wait: string;
  /** What the rival did last, while it plays. */
  readonly status: string;
  /** Where the rival is likely to go (atlasHeading), best first. */
  readonly heading: readonly MindHeading[];
  /** The earlier day on the screen (`s` and `past` are of that morning), or null for the match as it stands. */
  readonly that: AtlasDay | null;
}
/** A day already played: the match on that morning, what led to it, and what both sides then did. */
export interface AtlasDay { readonly day: number; /** The last day that can be looked at. */ readonly last: number; readonly s: KernelState; readonly past: KernelChronicle; readonly lines: readonly string[] }
/** Nothing can be played on this screen: the match is over, or it shows an earlier day. */
const atlasStill = (scene: AtlasScene): boolean => scene.s.over !== null || scene.that !== null;

/** The dot between two short facts. In Overpass it has no width of its own, so it takes one more space after it. */
const ATLAS_DOT = ' ·\u00a0 ';
const atlasGoalWords = (s: KernelState): string => ({ money: 'money', netWorth: 'net worth', regions: 'regions held', challenges: 'challenge points' })[s.rules.goal];
const atlasRegionName = (s: KernelState, region: number): string => { const id = s.rules.tables.regions[region]; return atlasRegionKnown(id) ? ATLAS_REGION_NAMES[id] : kernelRegionName(s.rules.tables, region); };
const atlasRegionId = (s: KernelState, region: number): AtlasRegionId => s.rules.tables.regions[region] as AtlasRegionId;
const atlasGoods = (s: KernelState, goods: readonly (readonly [number, number])[]): string => atlasList(goods.map(([good, n]) => (n > 1 ? `${n} × ${s.rules.tables.goods[good]}` : s.rules.tables.goods[good])));
const atlasSum = (list: readonly number[]): number => list.reduce((sum, n) => sum + n, 0);
const atlasLead = (s: KernelState, rival: string): number => kernelGoalValue(s, 0, s.rules.goal) - (rival === '' ? 0 : kernelGoalValue(s, 1, s.rules.goal));
/** What selling everything in the bag brings here. */
const atlasBagWorth = (s: KernelState): number => atlasSum(s.sides[0].goods.map((units, good) => (units >= 1 ? atlasSum(kernelSale(s, 0, good, Math.floor(units))) : 0)));

/** Where the rival is likely to go next. It is the same answer all day unless the rival itself moves: the caller keeps it. */
export const atlasHeading = (s: KernelState): readonly MindHeading[] => mindHeading(s, 1, kernelMix(s.day, s.sides[1].region, Math.round(s.sides[1].cash), 113));
/** What that answer depends on, in one line. */
export const atlasHeadingKey = (s: KernelState): string => `${s.day} ${s.turn} ${s.sides[1].region} ${Math.round(s.sides[1].cash)} ${s.sides[1].used} ${s.sides[1].closed.join('')}`;

// ---- What to do next -------------------------------------------------------------------------------------------------

/** The adviser's move. The Tourist's second try comes first, because it takes no action. */
export function atlasBest(s: KernelState, bet: number, extra = MIND_STEADY.extra): KernelMove | null {
  if (s.over) return null;
  const side = s.sides[0], again = side.retry && side.abilityLeft >= 1 && side.retry.site >= 0 ? atlasOffer(s, side.retry.site, bet) : null;
  if (again?.move.retry && again.worth > 0 && kernelRefusal(s, 0, again.move) === null) return again.move;
  const move = mindTour(s, 0, { ...MIND_STEADY, cap: bet, extra });
  return move && kernelRefusal(s, 0, move) === null ? move : null;
}

/** A move as a button: what it is, and the price or the odds beside it. */
function atlasMoveOf(s: KernelState, move: KernelMove, wait: string): AtlasMove {
  const t = s.rules.tables, sale = move.t === 'sell', key = sale ? 'sell:all' : atlasKey(move), blocked = atlasBlocked(s, sale ? atlasSales(s) : [move], wait);
  const say = (title: string, detail: string): AtlasMove => ({ key, title, detail, ...(blocked === undefined ? {} : { blocked }) });
  switch (move.t) {
    case 'challenge': { const [chance, prize] = atlasOdds(s, move), points = atlasPoints(s, move.site); return say(t.sites[move.site].name, `${atlasPercent(chance)} to win ${atlasCash(prize)}${points > 0 ? ` and ${atlasMany(points, 'point')}` : ''}`); }
    case 'travel': { const fare = kernelFare(s, 0, move.to); return say(`Travel to ${atlasRegionName(s, move.to)}`, fare > 0 ? `${atlasCash(fare)} fare` : 'free trip'); }
    case 'sell': return say('Sell everything', atlasCash(atlasBagWorth(s)));
    case 'work': return say('Work for wages', atlasCash(V101_WORK_WAGE));
    case 'extra': return say('Buy one more action', atlasCash(kernelExtraPrice(s, 0)));
    case 'stake': return say(`Hold ${atlasRegionName(s, move.region)}`, atlasCash(move.amount));
    case 'back': return say(`Back ${atlasRegionName(s, move.region)}`, atlasCash(kernelBackingPrice(s)));
    case 'invest': return say(t.business[move.region].name, atlasCash(kernelBusinessPrice(s, move.region, 0)));
    default: return say(KERNEL_ACTION_TYPES[move.t], atlasCash(kernelMoveCost(s, 0, move)));
  }
}
const atlasOdds = (s: KernelState, move: Extract<KernelMove, { t: 'challenge' }>): readonly [number, number] => {
  const shown = kernelChance(s, 0, move.site);
  return [kernelAttempt(s.sides[0].who.talents, shown, s.rules.tables.sites[move.site].difficulty, move.ability === true, move.retry === true), kernelPrize(s, 0, move.site, move.stake, shown)];
};

/** What a win counts in a match for points; 0 in every other match. */
const atlasPoints = (s: KernelState, site: number): number => (s.rules.goal === 'challenges' ? s.rules.tables.sites[site].points : 0);
/** The smallest stake that takes a region, in round tens. */
const atlasTake = (s: KernelState, region: number): number => Math.ceil(kernelStakeToTake(s, 0, region) / 10) * 10;
/** What an attempt is worth in this match: money, and points where they count. */
const atlasWorth = (s: KernelState, offer: AtlasOffer): number => offer.worth + offer.chance * mindPointWorth(s, offer.site);
const atlasTenths = (n: number): string => (Math.round(n * 10) / 10).toFixed(1);

/** Open sites of a region for the player. */
const atlasOpen = (s: KernelState, region: number): readonly number[] => s.rules.tables.sitesIn[region].filter(site => !s.sides[0].closed[site]);

function atlasReason(s: KernelState, move: KernelMove | null, rival: string): string {
  if (!move) return `${kernelActionsLeft(s, 0) < 1 ? 'No actions left today. ' : ''}End the day${rival ? ` to see what ${rival} does` : ''}.`;
  switch (move.t) {
    case 'challenge': {
      const [chance, prize] = atlasOdds(s, move), worth = chance * prize - (1 - chance) * move.stake;
      const free = move.retry ? `${s.sides[0].who.ability} gives you one more try with better odds, and it takes no action. ` : '';
      const points = atlasPoints(s, move.site), pays = `${atlasCash(prize)}${points > 0 ? ` and ${atlasMany(points, 'point')}` : ''}`;
      if (chance >= 1) return `${s.sides[0].who.ability} makes this one certain: it pays ${pays}.`;
      return `${free}${atlasPercent(chance)} chance to win ${pays}; you lose ${atlasCash(move.stake)} if it fails. Worth ${points > 0 ? `${atlasTenths(chance * points)} points and ` : ''}${atlasPlus(worth)} on average.`;
    }
    case 'travel': {
      const there = atlasOpen(s, move.to).length, here = atlasOpen(s, s.sides[0].region).length, fare = kernelFare(s, 0, move.to), back = kernelMeanFind(s, 0, move.to);
      const land = s.rules.goal === 'regions' && !s.rules.contest ? kernelHolder(s, move.to) : 0, takes = atlasCash(atlasTake(s, move.to));
      const why = land === 0 ? '' : land === 1 ? `${rival || 'The rival'} holds it: ${takes} takes it over. ` : `Nobody holds it yet: ${takes} takes it. `;
      return `${why}${atlasMany(there, 'open site')} there and ${here} left here. The trip ${fare > 0 ? `costs ${atlasCash(fare)}` : 'is free'}${back >= 1 ? ` and selling what you find returns about ${atlasCash(Math.round(back / 10) * 10)}` : ''}.`;
    }
    case 'sell': return `Selling uses no action and brings ${atlasCash(atlasBagWorth(s))} here.`;
    case 'work': return `A steady ${atlasCash(V101_WORK_WAGE)}. Nothing better is open within reach today.`;
    case 'extra': return s.rules.goal === 'challenges' ? `This match counts points: ${atlasCash(kernelExtraPrice(s, 0))} buys one more attempt today.` : `Another ${s.rules.goal === 'regions' ? 'move' : 'attempt'} here brings more on average than the ${atlasCash(kernelExtraPrice(s, 0))} it costs to go on today.`;
    case 'stake': {
      const holder = kernelHolder(s, move.region), name = atlasRegionName(s, move.region), need = atlasTake(s, move.region), counts = s.rules.goal === 'regions' ? 'This match counts regions. ' : '';
      const more = move.amount >= need + 10 ? ` The other ${atlasCash(move.amount - need)} make it harder to take back.` : '';
      return holder === 1 ? `${counts}${rival || 'The rival'} holds ${name}: ${atlasCash(need)} takes it over, one more for you and one less for ${rival || 'the rival'}.${more}` : `${counts}Nobody holds ${name} yet: ${atlasCash(need)} takes it.${more}`;
    }
    default: return '';
  }
}

const atlasTitle = (s: KernelState, move: KernelMove | null): string => {
  if (!move) return 'End the day.';
  const button = atlasMoveOf(s, move, '');
  return move.t === 'challenge' && move.retry ? `Try again: ${button.title}.` : `${button.title}.`;
};

// ---- The summary at the top ------------------------------------------------------------------------------------------

export function atlasSummary({ s, past, rival }: AtlasScene): AtlasSummary {
  const value = (seat: KernelSeat): number => kernelGoalValue(s, seat, s.rules.goal), lead = atlasLead(s, rival), first = past.values[0]?.[0] ?? value(0);
  // Cash decides what can be done, so it is named whenever the score is something else.
  const score = (seat: KernelSeat, name: string, tone: AtlasScore['tone']): AtlasScore => ({ name: value(seat) === s.sides[seat].cash ? name : `${name}, ${atlasCash(Math.floor(s.sides[seat].cash))}`, tone, text: atlasValue(s, Math.floor(value(seat))) });
  return {
    day: Math.min(s.day, s.rules.totalDays - 1), days: s.rules.totalDays - 1, season: s.rules.tables.seasons[s.over ? kernelSeasonOn(s.rules.totalDays - 1) : s.season],
    scores: rival === '' ? [score(0, 'You', 'you')] : [score(0, 'You', 'you'), score(1, rival, 'foe')],
    outlook: s.over ? { label: 'Result', text: rival === '' ? 'Done' : s.over.winner === 0 ? 'Won' : 'Lost', share: null }
      : rival === '' ? { label: 'So far', text: atlasValue(s, value(0) - first, true), share: null } : { label: 'Lead', text: atlasValue(s, lead, true), share: null }
  };
}

// ---- The map ---------------------------------------------------------------------------------------------------------

const ATLAS_BADGES: Readonly<Record<string, AtlasBadge>> = { Scientist: 'flask', Businessman: 'briefcase', Explorer: 'compass', Tourist: 'camera' };

function atlasSites(scene: AtlasScene): readonly AtlasSite[] {
  const { s, past, rival, wait } = scene, { bet } = atlasStakes(s, scene.stake), here = s.sides[0].region, out: AtlasSite[] = [];
  s.rules.tables.sites.forEach((site, k) => {
    const at = ATLAS_PLACES[site.name], id = s.rules.tables.regions[site.region];
    if (!at || !atlasRegionKnown(id)) return;
    const base = { key: String(k), name: site.name, region: id, at };
    if (s.sides[0].closed[k]) { const won = past.winner(k, 0); out.push({ ...base, state: 'you', chance: null, closed: `You won it${won ? `, day ${won.day}` : ''}` }); return; }
    const offer = atlasOffer(s, k, bet), theirs = rival !== '' && s.sides[1].closed[k] ? past.winner(k, 1) : null, blocked = atlasBlocked(s, [offer.move], wait);
    const note = [offer.note, theirs ? `${rival} won it on day ${theirs.day}.` : ''].filter(x => x !== '').join(' ');
    out.push({
      ...base, state: 'open', chance: offer.chance, win: `${atlasCash(offer.prize)}${atlasPoints(s, k) > 0 ? ` and ${atlasMany(atlasPoints(s, k), 'point')}` : ''}`, lose: atlasCash(offer.move.stake), ...(note === '' ? {} : { note }),
      ...(site.region === here && !atlasStill(scene) ? { move: { key: atlasKey(offer.move), title: offer.move.retry ? 'Try again' : 'Try it', spoken: `${offer.move.retry ? 'Try again' : 'Try'}: ${site.name}, ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}`, ...(blocked === undefined ? {} : { blocked }) } } : {})
    });
  });
  return out;
}

export function atlasMapView(scene: AtlasScene): AtlasMapView {
  const { s, rival, heading } = scene, t = s.rules.tables, { bet } = atlasStakes(s, scene.stake), sites = atlasSites(scene);
  // The best site of every region, on average: money, or points in a match that counts them.
  const count = s.rules.goal === 'challenges', best = (r: number): number => Math.max(0, ...atlasOpen(s, r).map(site => { const offer = atlasOffer(s, site, bet); return count ? offer.chance * atlasPoints(s, site) : offer.worth; }));
  const worth = t.regions.map((_, r) => best(r)), top = Math.max(count ? 0.1 : 1, ...worth), worthText = (r: number): string => (count ? `+${atlasTenths(worth[r])}` : atlasPlus(worth[r]));
  const regions = t.regions.flatMap((id, r): AtlasMapRegion[] => {
    if (!atlasRegionKnown(id)) return [];
    const holder = kernelHolder(s, r), chance = rival === '' || s.over ? 0 : heading.find(h => h.region === r)?.chance ?? 0, open = atlasOpen(s, r).length;
    const spoken = [
      ATLAS_REGION_NAMES[id], s.sides[0].region === r ? 'you are here' : '', rival !== '' && s.sides[1].region === r ? `${rival} is here` : '',
      holder === 0 ? 'you hold it' : holder === 1 ? `${rival || 'the rival'} holds it` : '', open > 0 ? `${atlasMany(open, 'open site')}, the best worth ${worthText(r)}${count ? ' points' : ''}` : 'no open site',
      chance > 0 ? `${rival} next: ${atlasPercent(chance)}` : ''
    ].filter(x => x !== '').join(', ');
    return [{ id, holder: holder === 0 ? 'you' : holder === 1 ? 'foe' : null, worth: Math.min(4, Math.floor(worth[r] / top * 4.99)), worthText: worthText(r), rival: chance, spoken }];
  });
  const from = atlasRegionId(s, s.sides[1].region);
  return {
    regions, sites,
    visitors: [
      { key: 'you', name: 'You', tone: 'you', badge: 'van', region: atlasRegionId(s, s.sides[0].region), me: true },
      ...(rival === '' ? [] : [{ key: 'foe', name: rival, tone: 'foe' as const, badge: ATLAS_BADGES[s.sides[1].who.name] ?? 'flask', region: from }])
    ],
    arrows: rival === '' || s.over || !atlasRegionKnown(from) ? [] : heading.filter(h => h.region !== s.sides[1].region && atlasRegionKnown(t.regions[h.region])).map(h => ({ from, to: atlasRegionId(s, h.region), chance: h.chance }))
  };
}

// ---- The panel of a region -------------------------------------------------------------------------------------------

type AtlasGroup = AtlasRegionPanel['more'][number];

/** The stake that takes the region where the player stands, or $100 more on one that is held already. */
const atlasStakeMove = (s: KernelState): Extract<KernelMove, { t: 'stake' }> => {
  const region = s.sides[0].region;
  return { t: 'stake', region, amount: kernelHolder(s, region) === 0 ? 100 : atlasTake(s, region) };
};

/** The less common moves where the player stands, in groups. */
function atlasMore(s: KernelState, wait: string): readonly AtlasGroup[] {
  const t = s.rules.tables, side = s.sides[0], here = side.region, out: AtlasGroup[] = [];
  const row = (key: string, label: string, text: string, moves: readonly KernelMove[], title: string): AtlasRow => { const blocked = atlasBlocked(s, moves, wait); return { key, label, text, move: { key, title, spoken: `${label}: ${title}`, ...(blocked === undefined ? {} : { blocked }) } }; };
  const actions = (move: KernelMove): string => { const n = kernelMoveActions(s, 0, move); return n > 0 ? atlasMany(n, 'action') : 'no action'; };

  const work: KernelMove = { t: 'work' }, today = [row('work', 'Work for wages', `A steady ${atlasCash(V101_WORK_WAGE)}, ${actions(work)}`, [work], atlasPlus(V101_WORK_WAGE))];
  if (s.rules.limited && s.rules.extraAllowed) today.push(row('extra', 'One more action today', side.bought > 0 ? `Bought ${atlasMany(side.bought, 'time')} of ${s.rules.extraMax} today. The price goes up each time.` : 'The price goes up each time.', [{ t: 'extra' }], atlasCash(kernelExtraPrice(s, 0))));
  out.push({ key: 'today', title: 'Today', rows: today });

  const bag = side.goods.flatMap((units, good) => (units >= 1 ? [[good, Math.floor(units)] as const] : []));
  if (bag.length > 1) out.push({ key: 'bag', title: 'In your bag', rows: bag.map(([good, units]) => { const move: KernelMove = { t: 'sell', good, units }; return row(atlasKey(move), atlasGoods(s, [[good, units]]), `Sell here, ${actions(move)}`, [move], atlasPlus(atlasSum(kernelSale(s, 0, good, units)))); }) });

  // What a recipe brings on average: its price times its chance, less the shopping, less what the ingredients in the bag would sell for. Shopping takes actions too, one for every good.
  const recipes = t.recipes.map((recipe, i): { readonly row: AtlasRow; readonly ready: boolean; readonly rate: number } => {
    const craft: KernelMove = { t: 'craft', recipe: i }, chance = Math.min(1, side.who.craftChance), price = kernelUnitSale(s, 0, recipe.output, s.sold[recipe.output]), missing = atlasShopping(s, i), label = t.goods[recipe.output];
    const cost = missing ? atlasSum(missing.map(m => kernelMoveCost(s, 0, m))) : 0, own = atlasSum(recipe.inputs.map(([good, count]) => { const units = Math.min(count, Math.floor(side.goods[good])); return units > 0 ? atlasSum(kernelSale(s, 0, good, units)) : 0; }));
    const takes = kernelMoveActions(s, 0, craft) + (missing ? atlasSum(missing.map(m => kernelMoveActions(s, 0, m))) : 0), gain = missing ? chance * price - cost - own : -Infinity;
    const text = `${atlasGoods(s, recipe.inputs)}. Sells for ${atlasCash(price)} here, ${atlasPercent(chance)} to succeed.`, brings = `Worth ${atlasPlus(gain)} on average`, rate = gain / Math.max(1, takes);
    if (!missing) return { row: { key: `craft:${i}`, label, text }, ready: false, rate };
    if (missing.length === 0) return { row: row(atlasKey(craft), label, `${text} ${brings}, ${actions(craft)}.`, [craft], 'Make it'), ready: true, rate };
    return { row: row(`shop:${i}`, label, `${text} ${brings}, ${atlasMany(takes, 'action')} with the shopping. You need ${atlasGoods(s, missing.map(m => (m.t === 'buy' ? [m.good, m.units] as const : [0, 0] as const)))}.`, missing, `Buy, ${atlasCash(cost)}`), ready: false, rate };
  }).sort((a, b) => Number(b.ready) - Number(a.ready) || b.rate - a.rate);
  if (recipes.length > 0) {
    const paying = recipes.filter(r => r.ready || r.rate > V101_WORK_WAGE).slice(0, 4), rest = recipes.filter(r => !paying.includes(r)); // below the day's wages it is not worth an action
    out.push({ key: 'workshop', title: 'Workshop', ...(paying.length > 0 ? {} : { note: 'No recipe pays better here today than plain work.' }), rows: paying.map(r => r.row), ...(rest.length > 0 ? { rest: { title: paying.length > 0 ? atlasMany(rest.length, 'more recipe') : atlasMany(rest.length, 'recipe'), rows: rest.map(r => r.row) } } : {}) });
  }

  if (!s.rules.contest) {
    const mine = s.stakes[here], theirs = s.stakes[t.regions.length + here], holder = kernelHolder(s, here), move = atlasStakeMove(s), name = atlasRegionName(s, here);
    const rows = [row(atlasKey(move), holder === 0 ? `Raise your stake on ${name}` : `Hold ${name}`, `${mine > 0 || theirs > 0 ? `Staked here: you ${atlasCash(mine)}, the other side ${atlasCash(theirs)}. ` : ''}The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least; ${actions(move)}.`, [move], `Stake ${atlasCash(move.amount)}`)];
    if (s.rules.cashOut && holder === 0) rows.push(row(`cashout:${here}`, `Give up ${name}`, 'Half of your stake comes back.', [{ t: 'cashout', region: here }], atlasPlus(Math.floor(mine * 0.5))));
    out.push({ key: 'hold', title: 'Holding a region', note: s.rules.goal === 'regions' ? 'The side that holds more regions at the end wins this match.' : `This match is decided on ${atlasGoalWords(s)}: a region you hold pays nothing by itself.`, rows });
  }

  const loans = side.loans.map((loan, i): AtlasRow => row(`repay:${i}`, `Loan of ${atlasCash(loan.principal ?? loan.amount)}`, `You owe ${atlasCash(kernelLoanDue(loan))}. It costs ${Math.round(LOAN_INTEREST_RATE * 100)}% a night.`, [{ t: 'repay', loan: i }], 'Repay'));
  if (side.loans.length < MAX_ACTIVE_LOANS) loans.push(row('borrow', `Borrow ${atlasCash(LOAN_AMOUNT)}`, `${Math.round(LOAN_INTEREST_RATE * 100)}% interest a night, taken from your cash.`, [{ t: 'borrow' }], 'Borrow'));
  out.push({ key: 'money', title: 'Loans', rows: loans });
  return out;
}

export function atlasRegionView(scene: AtlasScene, sites: readonly AtlasSite[] = atlasSites(scene)): AtlasRegionPanel {
  const { s, ui, rival, wait } = scene, t = s.rules.tables, r = t.regionOf[ui.region], side = s.sides[0], here = side.region === r, stakes = atlasStakes(s, scene.stake), still = atlasStill(scene);
  const trip: KernelMove = { t: 'travel', to: r }, foe = rival !== '' && s.sides[1].region === r ? `${ATLAS_DOT}${rival} is here` : '', moves: AtlasMove[] = [];
  let sign = 'You are here';
  if (!here) {
    const fare = kernelFare(s, 0, r), actions = kernelMoveActions(s, 0, trip), drive = t.near[side.region][r] && !t.island[r] && !t.island[side.region];
    sign = `${drive ? 'Drive' : 'Fly'} ${fare > 0 ? atlasCash(fare) : 'for free'}${s.rules.limited ? `, ${atlasMany(actions, 'action')}` : ''}`;
    if (!still) moves.push({ ...atlasMoveOf(s, trip, wait), title: 'Travel here', detail: atlasCash(fare) });
  } else if (!still) {
    if (atlasSales(s).length > 0) moves.push(atlasMoveOf(s, { t: 'sell', good: 0, units: 1 }, wait));
    if (s.rules.goal === 'regions' && !s.rules.contest) moves.push({ ...atlasMoveOf(s, atlasStakeMove(s), wait), title: kernelHolder(s, r) === 0 ? 'Raise your stake here' : 'Hold this region' });
  }
  const n = t.regions.length, mine = s.stakes[r] ?? 0, theirs = s.stakes[n + r] ?? 0, holder = kernelHolder(s, r);
  const standing = s.rules.goal === 'regions' || mine > 0 || theirs > 0 ? {
    title: holder === 0 ? 'You hold it' : holder === 1 ? `${rival || 'The rival'} holds it` : 'Nobody holds it yet', you: mine, foe: theirs,
    note: `Staked here: you ${atlasCash(mine)}${rival ? `, ${rival} ${atlasCash(theirs)}` : ''}. The larger stake holds the region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least.`
  } : undefined;
  return {
    id: ui.region, name: ATLAS_REGION_NAMES[ui.region], sign: sign + foe, ...(standing ? { standing } : {}), sitesTitle: 'Sites',
    ...(still ? {} : { stake: { key: 'stake', label: 'Most you will stake on one site', value: String(stakes.value), options: stakes.options.map(v => ({ value: String(v), label: atlasCash(v) })) } }),
    sites: sites.filter(site => site.region === ui.region), moves, more: here && !still ? atlasMore(s, wait) : []
  };
}

// ---- The adviser -----------------------------------------------------------------------------------------------------

/** Why the player leads or trails. The three rows are rounded so that they still add up to the lead that is shown. */
function atlasWhy(scene: AtlasScene): AtlasAnswer {
  const { s, past, rival, that } = scene, over = s.over !== null, all = kernelReasons(past, s), gone = over || that !== null;
  if (s.rules.goal === 'regions') {
    const held = atlasMany(kernelGoalValue(s, 0, 'regions'), 'region'), theirs = atlasMany(kernelGoalValue(s, 1, 'regions'), 'region');
    return { title: `You ${gone ? 'held' : 'hold'} ${held}, ${rival} ${gone ? 'held' : 'holds'} ${theirs}.`, blocks: [{ kind: 'text', text: 'The larger stake holds a region. This match counts the regions, not the money.' }] };
  }
  const lead = Math.round(all.lead), luck = Math.round(all.luck), tried = Math.round(all.tried), rest = lead - luck - tried, ahead = lead >= 0;
  const rows = [['Luck on sites', 'luck', luck], ['Sites tried', `the sites ${ahead ? 'you' : rival} tried`, tried], [s.rules.goal === 'challenges' ? 'Everything else' : 'Regions, fares, wages', s.rules.goal === 'challenges' ? 'something else' : 'regions, fares and wages', rest]] as const;
  const reason = [...rows].sort((a, b) => (ahead ? b[2] - a[2] : a[2] - b[2]))[0][1], gap = atlasValue(s, Math.abs(lead));
  const stood = over ? 'finished' : gone ? 'were' : 'are', title = lead === 0 ? `You ${stood} level.` : `You ${stood} ${gap} ${ahead ? 'ahead' : 'behind'}. The biggest reason ${gone ? 'was' : 'is'} ${reason}.`;
  return {
    title,
    blocks: [
      { kind: 'bars', rows: rows.map(([label, , value]) => ({ label, value, text: atlasValue(s, value, true) })) },
      { kind: 'text', text: `Luck is what each attempt paid compared with its odds. Sites tried is what the attempts were worth on average, yours minus ${rival}’s.` }
    ]
  };
}

function atlasNext({ s, rival, heading }: AtlasScene): AtlasAnswer {
  const first = heading[0], title = !first || first.chance < 0.35 ? 'No clear pattern yet.' : first.region === s.sides[1].region ? `${rival} will most likely stay in ${atlasRegionName(s, first.region)}.` : `${rival} is heading for ${atlasRegionName(s, first.region)}.`;
  return {
    title,
    blocks: [
      { kind: 'odds', rows: heading.map(h => ({ label: atlasRegionName(s, h.region), share: h.chance, text: atlasPercent(h.chance) })) },
      { kind: 'text', text: `Read from public facts only: position, cash and wins. The adviser cannot see ${rival}'s plans.` }
    ]
  };
}

export function atlasAdviserView(scene: AtlasScene, best: KernelMove | null = atlasBest(scene.s, atlasStakes(scene.s, scene.stake).bet)): AtlasAdviser {
  const { s, rival, wait, ui, that } = scene, over = s.over !== null, ahead = atlasLead(s, rival) >= 0;
  if (that) {
    const why = rival !== '' && ui.question === 'why', worth = (seat: KernelSeat): string => atlasValue(s, Math.floor(kernelGoalValue(s, seat, s.rules.goal)));
    return {
      title: `Day ${that.day}, as it was.`, reason: rival === '' ? `You had ${worth(0)} that morning.` : `That morning: you ${worth(0)}, ${rival} ${worth(1)}.`,
      questions: rival === '' ? [] : [{ key: 'why', label: `Why was I ${ahead ? 'ahead' : 'behind'}?` }],
      answer: why ? atlasWhy(scene) : { title: 'What happened that day', blocks: [that.lines.length > 0 ? { kind: 'log', rows: that.lines } : { kind: 'text', text: 'Nobody made a move.' }] }
    };
  }
  const questions = rival === '' ? [] : [{ key: 'why', label: over ? `Why did you ${s.over!.winner === 0 ? 'win' : 'lose'}?` : `Why am I ${ahead ? 'ahead' : 'behind'}?` }, ...(over ? [] : [{ key: 'foe', label: `What will ${rival} do next?` }])];
  const asked = questions.some(q => q.key === ui.question) ? ui.question : null, answer = asked === 'why' ? atlasWhy(scene) : asked === 'foe' ? atlasNext(scene) : null;
  if (over) return { title: atlasEnding(scene), reason: 'Start a new match to try another line.', move: { key: 'new-match', title: 'New match' }, others: [{ key: 'day:1', title: 'Look back' }, { key: 'results', title: 'Full results' }], questions, answer };
  if (wait !== '') return { title: `${wait}.`, reason: 'Look around while you wait. Nothing you open here changes the match.', questions, answer };
  const button = best ? atlasMoveOf(s, best, wait) : null;
  return { title: atlasTitle(s, best), reason: atlasReason(s, best, rival), ...(button ? { move: { ...button, title: 'Do it', spoken: `Do it: ${button.title}` } } : {}), questions, answer };
}

/** How the match ended, in one sentence. */
export function atlasEnding({ s, rival }: AtlasScene): string {
  const end = s.over;
  if (!end) return '';
  if (rival === '') return end.reason === 'broke' ? 'You ran out of money.' : `You finished with ${atlasValue(s, Math.floor(kernelGoalValue(s, 0, s.rules.goal)))}.`;
  const you = end.winner === 0;
  if (end.reason === 'broke') return you ? `${rival} ran out of money. You won the match.` : `You ran out of money. ${rival} won the match.`;
  if (end.reason === 'mercy') return you ? 'You won the match early: you were too far ahead.' : `${rival} won the match early: the gap was too large.`;
  return you ? 'You won the match.' : `${rival} won the match.`;
}

// ---- The plan --------------------------------------------------------------------------------------------------------

/** The next few days as the planner sees them, played on average: which moves, on which day, and what they bring by then. */
function atlasSteps(s: KernelState, stake: number | null): { readonly steps: readonly AtlasStep[]; readonly brings: number; readonly until: number } {
  const c = kernelCopy(s), spread: KernelSpread = { v: [0, 0] }, start = kernelGoalValue(s, 0, s.rules.goal === 'netWorth' ? 'money' : s.rules.goal), last = Math.min(s.day + 2, s.rules.totalDays - 1), out: Array<{ key: string; when: string; title: string; detail: string }> = [];
  if (s.turn !== 0) { kernelExpectNight(c); c.turn = 0; }
  for (let n = 0; n < 30 && out.length < 7; n++) {
    const move = atlasBest(c, atlasStakes(c, stake).bet, c.day === s.day ? undefined : 0);
    if (!move) { if (c.day >= last) break; kernelExpectNight(c); continue; }
    const key = `${c.day} ${move.t === 'challenge' ? `site ${move.site}` : atlasKey(move)}`, known = out.find(step => step.key === key);
    if (move.t === 'sell') { for (const sale of atlasSales(c)) kernelExpect(c, 0, sale, spread); if (c.day === s.day) out.push({ key, when: `Day ${c.day}`, title: 'Sell everything', detail: atlasCash(atlasBagWorth(s)) }); continue; }
    if (known) { if (move.t === 'challenge' && !known.detail.includes('retry')) known.detail += ', retry if it fails'; }
    else {
      const button = atlasMoveOf(c, move, ''), later = move.t === 'travel' && c.day !== s.day ? kernelFare(c, 0, move.to) : 0; // nobody knows that day's weather: the fare is an average
      const again = move.t === 'challenge' && out.some(step => step.key.endsWith(` site ${move.site}`)); // tried on an earlier day of this plan
      out.push({ key, when: `Day ${c.day}`, title: button.title, detail: move.t === 'challenge' ? `${atlasPercent(atlasOdds(c, move)[0])}${again ? ', if it failed before' : ''}` : later > 0 ? `about ${atlasCash(Math.round(later / 10) * 10)}` : button.detail ?? '' });
    }
    kernelExpect(c, 0, move, spread);
  }
  return { steps: out, brings: kernelGoalValue(c, 0, s.rules.goal === 'netWorth' ? 'money' : s.rules.goal) - start, until: c.day };
}

/** The best moves beside the recommended one, each with its own numbers. */
function atlasOthers(s: KernelState, bet: number, best: KernelMove | null, wait: string, rival: string): readonly AtlasRow[] {
  const here = s.sides[0].region, style = { ...MIND_STEADY, cap: bet }, taken = best ? atlasKey(best) : '', list: Array<{ rate: number; row: AtlasRow }> = [];
  const add = (rate: number, move: KernelMove, text: string): void => { const button = atlasMoveOf(s, move, wait); if (rate > 0 && button.key !== taken) list.push({ rate, row: { key: button.key, label: button.title, text, move: { ...button, title: 'Do it', spoken: `Do it: ${button.title}` } } }); };
  for (const site of atlasOpen(s, here)) {
    const offer = atlasOffer(s, site, bet), points = atlasPoints(s, site);
    if (best?.t !== 'challenge' || best.site !== site) add(atlasWorth(s, offer), offer.move, points > 0 ? `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)} and ${atlasMany(points, 'point')}` : `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, worth ${atlasPlus(offer.worth)} on average`);
  }
  mindSurvey(s, 0, style, s.sides[0].abilityLeft >= 1 ? s.sides[0].who.talents.sure : 0);
  const land = s.rules.goal === 'regions' && !s.rules.contest, takes = (r: number): string => { const holder = kernelHolder(s, r); return holder === 0 ? 'You hold it' : `${holder === 1 ? `${rival || 'The rival'} holds it` : 'Nobody holds it'}: ${atlasCash(atlasTake(s, r))} takes it`; };
  if (land && best?.t !== 'stake' && kernelHolder(s, here) !== 0 && kernelRefusal(s, 0, atlasStakeMove(s)) === null) add(Math.max(1, mindOffer[here]), atlasStakeMove(s), takes(here));
  s.rules.tables.regions.forEach((id, r) => {
    if (r === here || !atlasRegionKnown(id)) return;
    const fare = kernelFare(s, 0, r), move: KernelMove = { t: 'travel', to: r }, open = atlasOpen(s, r).map(site => atlasOffer(s, site, bet)), points = Math.max(0, ...open.map(offer => offer.chance * atlasPoints(s, offer.site)));
    const sites = open.length === 0 ? 'No open site there' : `${atlasMany(open.length, 'open site')}, the best worth ${points > 0 ? `${atlasTenths(points)} points` : atlasPlus(Math.max(...open.map(offer => offer.worth)))}`;
    add(mindTrip(s, 0, r, kernelMeanFind(s, 0, r) - fare, kernelMoveActions(s, 0, move), 9, null), move, `${atlasCash(fare)} fare. ${land ? takes(r) : sites}`);
  });
  return list.sort((a, b) => b.rate - a.rate).slice(0, 3).map(x => x.row);
}

export function atlasPlanView(scene: AtlasScene, best: KernelMove | null = atlasBest(scene.s, atlasStakes(scene.s, scene.stake).bet)): AtlasPlan {
  const { s, past, rival, wait, that } = scene, over = atlasStill(scene), { bet } = atlasStakes(s, scene.stake), alone = rival === '', played = past.values.length - 1;
  const { steps, brings, until } = over ? { steps: [], brings: 0, until: s.day } : atlasSteps(s, scene.stake), others = over || wait !== '' ? [] : atlasOthers(s, bet, best, wait, rival);
  // The lead after every day, and as it stands now while a day is being played.
  const now = [kernelGoalValue(s, 0, s.rules.goal), kernelGoalValue(s, 1, s.rules.goal)] as const, all = over || past.values.length === 0 ? (past.values.length > 0 ? past.values : [now]) : [...past.values, now];
  const lead = ([mine, theirs]: readonly [number, number]): number => (alone ? mine : mine - theirs), money = s.rules.goal === 'money' || s.rules.goal === 'netWorth', final = all[all.length - 1];
  const notes = all.map((pair, d) => {
    const running = !over && d === all.length - 1 && d > 0, when = running ? 'Now' : d === 0 ? 'At the start' : `End of day ${d}`;
    return alone ? `${when}: ${atlasValue(s, pair[0])}.` : `${when}: you ${atlasValue(s, pair[0])}, ${rival} ${atlasValue(s, pair[1])}, so your lead ${running ? 'is' : 'was'} ${atlasValue(s, lead(pair), true)}.`;
  });
  const blocks: AtlasBlock[] = [], gains = atlasValue(s, money ? Math.round(brings / 10) * 10 : brings, true);
  const about = steps.length === 0 || Math.round(brings) === 0 ? '' : s.rules.goal === 'regions' && !alone ? `These steps bring ${gains} by the end of day ${until}, unless ${rival} stakes more. The plan is worked out again after every move.`
    : `On average these steps bring ${gains} by the end of day ${until}. Sites that fail and finds that surprise change it: the plan is worked out again after every move.`;
  if (others.length > 0) blocks.push({ kind: 'title', text: 'Other good moves now' }, { kind: 'facts', rows: others });
  if (!that && played > 0) blocks.push({ kind: 'moves', rows: [{ key: `day:${s.over ? 1 : played}`, title: 'Look back, day by day', style: 'plain' }] });
  return {
    title: that ? `The match until day ${that.day}` : over ? 'How the match went' : 'The next few days', steps, empty: that ? 'Go from day to day with the buttons below.' : over ? atlasEnding(scene) : 'End the day to plan the next one.', ...(about ? { about } : {}), blocks,
    chartTitle: alone ? `Your ${atlasGoalWords(s)}, day by day` : 'Your lead, day by day',
    // A line needs a day behind it: on the first day there is nothing to draw yet.
    chart: all.length < 3 ? null : {
      days: s.rules.totalDays - 1, past: all.map(lead), ahead: [], notes, ...(money ? {} : { unit: 'count' as const }), ...(alone ? { zero: '0' } : {}),
      label: alone ? `Your ${atlasGoalWords(s)} by day. Now ${atlasValue(s, final[0])}.` : `Your lead over ${rival} by day. ${over ? 'At the end' : 'Now'} ${atlasValue(s, lead(final), true)}.`
    }
  };
}

// ---- The action bar --------------------------------------------------------------------------------------------------

export function atlasDockView(scene: AtlasScene, best: KernelMove | null = atlasBest(scene.s, atlasStakes(scene.s, scene.stake).bet)): AtlasDock {
  const { s, wait, rival, status, that } = scene, side = s.sides[0], total = s.rules.limited ? s.rules.actions[0] + side.granted : 0;
  const dots = { left: s.over || wait !== '' ? 0 : Math.min(total, s.rules.limited ? kernelActionsLeft(s, 0) : 0), total };
  if (that) return {
    left: 0, total: 0, move: null, status: `Day ${that.day}`, end: { key: 'now', title: 'Now', spoken: 'Back to the match as it stands' },
    others: [
      { key: `day:${that.day - 1}`, title: 'Day before', ...(that.day > 1 ? {} : { blocked: 'The match started here' }) },
      { key: `day:${that.day + 1}`, title: 'Day after', ...(that.day < that.last ? {} : { blocked: 'This is the last day that was played' }) }
    ]
  };
  if (s.over) return { ...dots, move: null, status: atlasEnding(scene), end: { key: 'end-day', title: 'End day', blocked: 'The match is over' } };
  if (wait !== '') return { ...dots, move: null, status: status || wait, end: { key: 'skip', title: 'Skip', spoken: `Skip the rest of ${rival}'s turn` } };
  return { ...dots, move: best ? atlasMoveOf(s, best, wait) : null, status: s.rules.limited && kernelActionsLeft(s, 0) < 1 ? 'No actions left today.' : 'Nothing left to do today.', end: { key: 'end-day', title: 'End day' } };
}

// ---- What happened ---------------------------------------------------------------------------------------------------

/** One move, in one line that starts with who made it ("You", or the rival's name). Null = not worth a line of its own. */
export function atlasRivalLine(after: KernelState, out: KernelOutcome, rival: string): string | null {
  const t = after.rules.tables, move = out.move, money = atlasCash(Math.abs(out.cash)), holds = out.holder === out.seat ? ` and ${rival === 'You' ? 'hold' : 'holds'} it` : '';
  switch (move.t) {
    case 'challenge': return out.won ? `${rival} won ${t.sites[move.site].name}: ${atlasPlus(out.cash)}` : `${rival} lost at ${t.sites[move.site].name}: ${atlasPlus(out.cash)}`;
    case 'travel': return `${rival} moved to ${atlasRegionName(after, move.to)}`;
    case 'sell': return `${rival} sold ${atlasGoods(after, [[move.good, move.units]])} for ${money}`;
    case 'work': return `${rival} worked for ${money}`;
    case 'stake': return `${rival} staked ${money} on ${atlasRegionName(after, move.region)}${holds}`;
    case 'back': return `${rival} backed ${atlasRegionName(after, move.region)}${holds}`;
    case 'invest': return `${rival} bought ${t.business[move.region].name}`;
    case 'extra': return `${rival} paid ${money} for one more action`;
    case 'craft': return out.won ? `${rival} made ${t.goods[t.recipes[move.recipe].output]}` : null;
    case 'borrow': return `${rival} took a loan of ${money}`;
    default: return null;
  }
}

/** One side's moves of a day. Several sales are told in one line. */
function atlasDayLines(moves: readonly { readonly out: KernelOutcome; readonly after: KernelState }[], who: string): string[] {
  const lines: string[] = [];
  let sales = 0;
  for (const { out, after } of moves) { if (out.move.t === 'sell') { sales += out.cash; continue; } const line = atlasRivalLine(after, out, who); if (line) lines.push(line); }
  if (sales > 0) lines.push(`${who} sold goods for ${atlasCash(sales)}`);
  return lines;
}

/** The match as it was on the morning of a day already played, or null when that day is not over yet. It is the match's own journal, cut off there: map, scores and reasons all belong to that day. */
export function atlasDayOf(journal: KernelJournal, day: number, rival: string): AtlasDay | null {
  const walk = new KernelReplayer(journal), moves: Array<{ readonly out: KernelOutcome; readonly after: KernelState }> = [];
  let cut = walk.state.day === day ? 0 : -1, s = cut === 0 ? kernelCopy(walk.state) : null, at = 0, nights = 0, whole = false;
  walk.play(journal, ({ state, outcome, night }) => {
    at++;
    if (night) { nights++; if (s) whole = true; else if (state.day === day) { cut = at; s = kernelCopy(state); } } else if (s && !whole && outcome?.ok) moves.push({ out: outcome, after: kernelCopy(state) });
  });
  if (!s || !whole) return null;
  const of = (seat: KernelSeat): typeof moves => moves.filter(m => m.out.seat === seat);
  return { day, last: nights, s, past: new KernelChronicle().follow({ ...journal, entries: journal.entries.slice(0, cut) }), lines: [...atlasDayLines(of(0), 'You'), ...(rival === '' ? [] : atlasDayLines(of(1), rival))] };
}

/** The morning card: what the rival did, then what the night changed (`story` = kernelNightStory). */
export function atlasMorningCard(before: KernelState, after: KernelState, story: readonly KernelNote[], moves: readonly { readonly out: KernelOutcome; readonly after: KernelState }[], rival: string): AtlasBriefing {
  const lines = atlasDayLines(moves, rival);
  if (before.weather !== after.weather) lines.push(`${after.rules.tables.weathers[after.weather]} today: odds and fares have changed`);
  for (const note of story.slice(1)) if (note.kind !== 'rival' || rival !== '') lines.push(note.text.replace(/^🤖 /, '').replace(/[.!]$/, ''));
  return { title: `Morning, day ${after.day}`, lines: lines.length > 0 ? lines : ['A quiet night'], close: 'Start the day' };
}

/** The result of an attempt, to watch. */
export function atlasRevealOf(after: KernelState, out: KernelOutcome, key: string): AtlasReveal | null {
  if (out.move.t !== 'challenge') return null;
  const chance = out.chance ?? 0;
  return { key, title: after.rules.tables.sites[out.move.site].name, chance, roll: out.roll ?? (out.won ? chance / 2 : (1 + chance) / 2), won: out.won === true, text: out.won ? `Won ${atlasPlus(out.cash)}` : `Lost ${atlasCash(-out.cash)}` };
}
