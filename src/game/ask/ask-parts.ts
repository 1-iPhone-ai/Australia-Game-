// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { type AtlasBlock, type AtlasMove, type AtlasRow } from '../../atlas/types';
import { atlasRegionKnown } from '../../atlas/panels';
import { type KernelEvent } from '../../kernel/tables';
import { kernelCopy, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelFare, kernelGoalValue, kernelHolder, type KernelMove, kernelMoveCost, type KernelOutcome, kernelRefusal, kernelSale,
  kernelUnitSale,
} from '../../kernel/play';
import { type KernelChronicle, type KernelPast } from '../../kernel/chronicle';
import { MIND_STEADY } from '../../mind/forage';
import { mindIf, mindOnAverage } from '../../mind/news';
import { type MindForecast } from '../../mind/forecast';
import { ATLAS_MINUS, atlasCash, atlasList, atlasMany, atlasMoves, atlasOffer, type AtlasOffer, atlasPlus, atlasSales, atlasShopping, atlasStakes, atlasValue } from '../play/atlas-quotes';
import {
  ATLAS_NOTABLE, atlasAbout, atlasBetween, atlasChance, atlasChange, atlasEnding, atlasFinish, atlasGoalWords, atlasImagine, atlasLead, atlasMoveOf,
  atlasNamed, atlasOdds, atlasOpen, atlasRecipes, atlasRegionName, type AtlasScene, atlasSum, atlasTake, atlasTied, atlasWorth,
} from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import { atlasTourChange } from '../play/atlas-aim';
import { type AskRequest } from './ask-request';
import { askBacked } from './ask-contest';
import { askAimStands } from './ask-aim';
// </imports>
// ============================================================================
// ASK: WHAT THE ANSWERS ARE MADE OF
// ============================================================================
// What an answer looks like, the small pieces all of them share, and what somebody only imagines, worked out: a copy of
// the match, the moves played on average, and the one forecast. Nothing here changes the match or rolls one of its dice.
// ============================================================================

export interface AskReply {
  readonly title: string;
  readonly blocks: readonly AtlasBlock[];
  /** The moves in the answer, in the order in which they are shown: "do that" and "the second one" mean these. */
  readonly offers: readonly AtlasMove[];
  readonly next: readonly string[];
}
export type AskSaid = Pick<AskReply, 'title' | 'blocks'> & Partial<AskReply>;

/** What every answer can look at. */
export interface AskTable {
  readonly scene: AtlasScene;
  readonly s: KernelState;
  readonly bet: number;
  readonly best: KernelMove | null;
  readonly alone: boolean;
  /** Only the player's own score is forecast: nobody else plays, or the match has goals of its own, and then there is no win chance. */
  readonly own: boolean;
  /** The other side's name, to put into a sentence. */
  readonly foe: string;
  readonly offered: readonly AtlasMove[];
  /** Asked on the old play page, which looks different from what the texts for the Atlas say. */
  readonly old: boolean;
}

// ---- Small parts -----------------------------------------------------------------------------------------------------

export const askText = (text: string): AtlasBlock => ({ kind: 'text', text });
export const askHead = (text: string): AtlasBlock => ({ kind: 'title', text });
export const askRow = (label: string, text: string, move?: AtlasMove): AtlasRow => ({ key: label, label, text, ...(move ? { move } : {}) });
export const askFacts = (rows: readonly (AtlasRow | null)[]): AtlasBlock => ({ kind: 'facts', rows: rows.filter((row): row is AtlasRow => row !== null).map((row, i) => ({ ...row, key: `${i} ${row.key}` })) });
export const askDo = (rows: readonly AtlasMove[]): AtlasBlock => ({ kind: 'moves', rows });
export const askButton = (c: AskTable, move: KernelMove): AtlasMove => atlasMoveOf(c.s, move, c.scene.wait);
/** The same button with a short word on it, for the end of a row that names the move already. */
export const askShort = (c: AskTable, move: KernelMove, title: string): AtlasMove => ({ ...askButton(c, move), title });
/** The moves behind rows of text, named like the rows. */
export const askOffers = (rows: readonly AtlasRow[]): AtlasMove[] => rows.flatMap(row => (row.move ? [{ ...row.move, title: row.label }] : []));
const askSumsTold = (text: string, sums: readonly string[]): boolean => sums.every(sum => new RegExp(`\\${sum}(?!\\d|,\\d)`).test(text));
/** What belongs behind the name of a button that makes a move: its price, what it brings, or for an attempt the odds, the prize and the stake. */
export function askDetail(s: KernelState, { key, detail }: AtlasMove): string | undefined {
  const [move, ...rest] = atlasMoves(s, key) ?? []; if (move === undefined || rest.length > 0 || move.t === 'sell' || move.t === 'buy') return detail; // goods have their price in the name already
  const own = atlasMoveOf(s, move, '').detail; return move.t === 'challenge' && atlasOdds(s, move)[0] < 1 ? `${own}, ${atlasCash(move.stake)} at stake` : own;
}
/** Every button that makes a move says what the press takes: on itself, in the row that it ends, or in the sentence beside it. A button without a price takes no money. */
export const askPriced = (s: KernelState, title: string, blocks: readonly AtlasBlock[]): AtlasBlock[] => blocks.map((block, i): AtlasBlock => {
  if (block.kind === 'moves') {
    const beside = [title, ...[blocks[i - 1], blocks[i + 1]].map(one => (one?.kind === 'text' ? one.text : ''))].join(' ');
    return { ...block, rows: block.rows.map(move => { const { detail, ...bare } = { ...move, detail: askDetail(s, move) }, sums = detail?.match(/\$[\d,]*\d/g) ?? []; return detail === undefined || (sums.length > 0 ? askSumsTold(`${bare.title} ${beside}`, sums) : !detail.startsWith('free')) ? bare : { ...bare, detail }; }) };
  }
  if (block.kind !== 'facts') return block;
  return { ...block, rows: block.rows.map(row => {
    const [move, ...rest] = row.move ? atlasMoves(s, row.move.key) ?? [] : [], cost = move && rest.length === 0 && !(move.t === 'challenge' && atlasOdds(s, move)[0] >= 1) ? kernelMoveCost(s, 0, move) : 0;
    if (!row.move || cost <= 0 || askSumsTold(`${row.label} ${row.text ?? ''} ${row.move.title}`, [atlasCash(cost)])) return row;
    return move.t === 'challenge' ? { ...row, text: `${row.text ? `${row.text}, ` : ''}${atlasCash(cost)} at stake` } : { ...row, move: { ...row.move, title: `${row.move.title}, ${atlasCash(cost)}` } };
  }) };
});
/** ": that is $40 a day more than Scientist makes", rounded up because less is not enough. '' where it is less than one point or region a day. */
export function askPace(s: KernelState, behind: number, days: number, foe: string): string {
  const each = behind / Math.max(1, days), counts = s.rules.goal === 'regions' || s.rules.goal === 'challenges', step = counts ? 1 : 10;
  return counts && each < 1 ? '' : `: that is ${atlasValue(s, Math.ceil(each / step) * step)} a day more than ${foe} makes`;
}
export const askLate = (s: KernelState): string => (kernelActionsLeft(s, 0) < 1 ? 'No actions are left today: this is for tomorrow. ' : '');
/** A change of a chance: "+5 points", "−10 points". */
export const askPoints = (share: number): string => { const n = Math.round(share * 100); return `${n < 0 ? ATLAS_MINUS : '+'}${atlasMany(Math.abs(n), 'point')}`; };
/** How often it fails, so that both numbers make a hundred on the screen. */
export const askVerb = (name: string, verb: string): string => `${name} ${/(?<!ga|s)s$/i.test(name) ? verb.replace(/s$/, '') : verb}`; // "Coal sells", "Opals sell"
export const askFails = (chance: number): string => `${100 - Math.round(chance * 100)}%`;
/** "a 52%", "an 85%" */
export const askA = (chance: number): string => { const n = Math.round(chance * 100); return `${n === 8 || n === 11 || n === 18 || (n >= 80 && n < 90) ? 'an' : 'a'} ${n}%`; };
/** A fare in a sentence: "the trip costs $220", "the trip is free". */
export const askFare = (fare: number): string => (fare > 0 ? `the trip costs ${atlasCash(fare)}` : 'the trip is free');
/** "be 65% instead of 70%", "stay at 70%" */
export const askInstead = (chance: number, was: number): string => (atlasChance(chance) === atlasChance(was) ? `stay at ${atlasChance(was)}` : `be ${atlasChance(chance)} instead of ${atlasChance(was)}`);
export const askLower = (name: string): string => name.replace(/^[A-Z](?=[a-z])/, letter => letter.toLowerCase());
export const askUpper = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
export const askEventName = (event: KernelEvent): string => (typeof event.source.name === 'string' ? event.source.name : 'An event');
/** Money that counts nothing by itself while the match is decided by something else. */
export const askCountsMoney = (s: KernelState): boolean => s.rules.goal === 'money' || s.rules.goal === 'netWorth';

/** The lead and the chance in one sentence. */
export function askStanding({ s, scene, alone, foe }: AskTable): string {
  if (s.over) return atlasEnding(scene);
  if (scene.aim) return askAimStands(scene);
  const lead = Math.round(atlasLead(s, scene.rival)), chance = scene.ahead.chance;
  if (alone || chance === null) return `You have ${atlasValue(s, Math.floor(kernelGoalValue(s, 0, s.rules.goal)))}, and are likely to finish with ${atlasAbout(s, scene.ahead.end[0])}.`;
  const tied = atlasTied(s, scene.rival), gap = tied !== '' ? `You are level, but ${tied}` : lead === 0 ? `You and ${foe} are level` : `You are ${atlasValue(s, Math.abs(lead))} ${lead > 0 ? 'ahead' : 'behind'}`;
  return `${gap}${tied !== '' ? '. Your' : ', and your'} win chance is ${atlasChance(chance)}${chance >= 0.45 && chance <= 0.55 ? ': too close to call' : ''}.`;
}
/** The finished match: both scores, and what settled it when they were level. */
export function askEnded({ s, scene, alone, foe }: AskTable): AskSaid {
  const [own, theirs] = ([0, 1] as const).map(seat => atlasValue(s, Math.floor(kernelGoalValue(s, seat, s.rules.goal)))), tied = atlasTied(s, scene.rival);
  return { title: atlasEnding(scene), blocks: [askFacts([askRow('You', own), alone ? null : askRow(foe, theirs)]), ...(tied === '' ? [] : [askText(`You finished level, and ${tied}.`)])], next: alone ? ['Where did my money go?'] : [`Why did I ${s.over?.winner === 0 ? 'win' : 'lose'}?`, 'Where did my money go?'] };
}
/** The region a question is about, or the one where the player stands. */
export const askWhere = (c: AskTable, r: AskRequest): number => r.region ?? c.s.sides[0].region;
/** The match has no day after this one. */
export const askLastDay = (s: KernelState): boolean => s.day + 1 >= s.rules.totalDays;
export const askNextSeason = (s: KernelState): number | null => { const day = Math.floor((s.day - 1) / 7) * 7 + 8; return day < s.rules.totalDays ? day : null; };
/** What the whole bag, or one good, sells for in a region today. */
export function askSaleIn(s: KernelState, region: number, good: number | null): number {
  const there = kernelCopy(s); there.sides[0].region = region;
  return atlasSum(s.sides[0].goods.map((units, g) => ((good === null || g === good) && units >= 1 ? atlasSum(kernelSale(there, 0, g, Math.floor(units))) : 0)));
}
export const askPriceIn = (s: KernelState, region: number, good: number): number => { const there = kernelCopy(s); there.sides[0].region = region; return kernelUnitSale(there, 0, good, s.sold[good]); };
/** Regions that are on the map. */
export const askMapped = (s: KernelState): number[] => s.rules.tables.regions.flatMap((id, i) => (atlasRegionKnown(id) ? [i] : []));

/** Every attempt of one side, in order. */
export interface AskTry { readonly day: number; readonly site: number; readonly stake: number; readonly chance: number; readonly won: boolean; /** What it was worth on average when it was made, and what it brought. */ readonly worth: number; readonly cash: number }
export const askTries = (past: KernelChronicle, seat: KernelSeat): AskTry[] => past.moves.flatMap(({ day, out }) => (out.seat === seat && out.move.t === 'challenge' ? [{ day, site: out.move.site, stake: out.move.stake, chance: out.chance ?? 0, won: out.won === true, worth: out.expected, cash: out.cash }] : []));

/** Cash on the first morning. Before the first move nothing has been written down yet, and it is the cash of now. */
export const askFirstCash = (past: KernelChronicle, s: KernelState, seat: KernelSeat): number => (past.values.length > 0 ? past.cash[seat] : s.sides[seat].cash);
const askMoneyKind = ({ move, won }: KernelOutcome): string => (move.t === 'challenge' ? (won ? 'won' : 'lost') : move.t === 'sell' || move.t === 'buy' || move.t === 'craft' ? 'goods' : move.t === 'travel' ? 'trips' : move.t === 'work' ? 'work' : move.t === 'extra' ? 'extra' : move.t === 'borrow' || move.t === 'repay' ? 'loans' : move.t === 'decide' ? 'decisions' : 'regions');
export const askMoneyRows = (moves: readonly KernelPast[], seat: KernelSeat): Array<readonly [string, number]> => {
  const sums: Record<string, number> = { won: 0, lost: 0, goods: 0, trips: 0, work: 0, regions: 0, decisions: 0, extra: 0, loans: 0 };
  for (const { out } of moves) if (out.seat === seat) sums[askMoneyKind(out)] += out.cash;
  const backed = moves.some(({ out }) => out.move.t === 'back'), bought = moves.some(({ out }) => out.move.t === 'invest'), staked = moves.some(({ out }) => out.move.t === 'stake' || out.move.t === 'cashout');
  return [['Sites won', sums.won], ['Sites lost', sums.lost], ['Goods', sums.goods], ['Trips', sums.trips], ['Wages', sums.work], [backed ? 'Backing and businesses' : bought ? (staked ? 'Regions and businesses' : 'Businesses') : 'Regions', sums.regions], ['Decisions', sums.decisions], ['Extra actions', sums.extra], ['Loans', sums.loans]];
};
/** Where a side's money came from and where it went, from the journal. The rows add up to the change of its cash, and both sides have the same rows. */
export function askMoney(past: KernelChronicle, s: KernelState, seat: KernelSeat): readonly (readonly [string, number])[] {
  const land = atlasSum(past.nights.map(night => night.land?.[seat] ?? 0)), businesses = past.nights.some(night => (night.land?.[0] ?? 0) > 0 || (night.land?.[1] ?? 0) > 0), rows = [...askMoneyRows(past.moves, seat), ...(s.rules.contest ? [['Paid by the map', land] as const] : businesses ? [['Paid by businesses', land] as const] : [])];
  return [...rows, ['Overnight', s.sides[seat].cash - askFirstCash(past, s, seat) - rows.reduce((sum, [, n]) => sum + n, 0)]];
}
/** The same from the morning of one day on, without what a night costs. */
export const askMoneyFrom = (past: KernelChronicle, seat: KernelSeat, day: number): readonly (readonly [string, number])[] => [...askMoneyRows(past.moves.filter(x => x.day >= day), seat), ['Paid overnight', atlasSum(past.nights.filter(night => night.day > day).map(night => night.land?.[seat] ?? 0))]];
/** The same for the moves of one day: "won $420, fares $200". Empty = nothing happened. */
export const askMoneyOf = (moves: readonly KernelPast[], seat: KernelSeat): string => atlasList(askMoneyRows(moves, seat).filter(([, n]) => Math.round(n) !== 0).map(([label, n]) => `${label.toLowerCase()} ${atlasPlus(n)}`));

/** What a region pays more for than the others: "20% more for Dairy, Seafood and Tropical Fruit". Empty = nothing. Only goods with a price of their own every day. */
export function askExtraPay(s: KernelState, region: number): string {
  const t = s.rules.tables, by = new Map<number, string[]>();
  for (let g = 0; g < t.priced; g++) { const more = Math.round((t.demand[region][g] - 1) * 100); if (more > 0) by.set(more, [...(by.get(more) ?? []), t.goods[g]]); }
  return [...by].sort((a, b) => b[0] - a[0]).map(([more, goods]) => `${more}% more for ${atlasList(goods)}`).join('; ');
}

/** How the market moves, from the rule that moves it. */
export function askTrend(s: KernelState): { readonly word: string; readonly until: number; readonly share: number } {
  let day = s.day + 1; while ((day - 1) % 3 !== 0) day++;
  return { word: s.trend === 'rising' ? 'rising' : s.trend === 'falling' ? 'falling' : s.trend === 'volatile' ? 'jumping up and down' : 'steady', until: day, share: s.trend === 'rising' ? 0.075 : s.trend === 'falling' ? -0.075 : 0 };
}

export const ASK_NO_REQUEST: AskRequest = { kind: 'unknown', about: '', region: null, good: null, site: null, amount: null, days: null, options: [], of: null, words: '', regions: [], goods: [], sites: [], amounts: [], day: null, percent: null, count: null, who: null };

// ---- What somebody imagines, worked out ------------------------------------------------------------------------------

export interface AskOutcome { readonly chance: number | null; readonly end: readonly [number, number]; readonly last: readonly [number, number, number] }
export interface AskTrial {
  readonly label: string;
  readonly moves: readonly KernelMove[];
  /** Why it cannot be done now, or ''. */
  readonly why: string;
  readonly said: AskOutcome | null;
  /** The match after it, on average. An attempt has two of them instead. */
  readonly after: KernelState | null;
  readonly won?: AskOutcome;
  readonly lost?: AskOutcome;
}
export const askOutcome = (f: MindForecast): AskOutcome => ({ chance: f.chance, end: f.end, last: f.ahead[f.ahead.length - 1] ?? [f.now[0] - f.now[1], f.now[0] - f.now[1], f.now[0] - f.now[1]] });

/** Ending the day is one of the ways to go on, so it is never told as better than going on. */
const askNoBetter = (c: AskTable, said: AskOutcome): AskOutcome => (c.scene.ahead.chance !== null && said.chance !== null && said.chance > c.scene.ahead.chance ? { ...said, chance: c.scene.ahead.chance } : said);

/** Plays the moves on average in a copy and asks the forecast; an action that may turn out to be free is counted. `anew` = money is put away or borrowed. */
export function askPlayed(c: AskTable, label: string, moves: readonly KernelMove[], anew = false): AskTrial {
  let after = c.s;
  for (const move of moves) {
    const why = kernelRefusal(after, 0, move);
    if (why !== null) return { label, moves, why: atlasNamed(c.s, why), said: null, after: null };
    after = mindOnAverage(after, move);
  }
  return { label, moves, why: '', said: askOutcome(atlasImagine(c.scene, after, anew)), after };
}
export const askTrip = (s: KernelState, region: number): KernelMove[] => (region === s.sides[0].region ? [] : [{ t: 'travel', to: region }]);
/** An attempt with the stake somebody named, or with the usual one. */
export const askOffer = (c: AskTable, site: number, amount: AskRequest['amount'] = null, s: KernelState = c.s): AtlasOffer => {
  const cash = Math.floor(s.sides[0].cash), named = amount === 'all' ? cash : amount === 'half' ? Math.floor(cash / 2) : amount;
  return atlasOffer(s, site, named === null ? atlasStakes(s, c.scene.stake).bet : Math.max(MINIMUM_WAGER, Math.min(cash, named)));
};
/** An attempt has two ends; what is likely is their average by the odds. A site in another region takes the trip first. */
export function askAttempted(c: AskTable, site: number, amount: AskRequest['amount'] = null): AskTrial {
  const { scene } = c, place = c.s.rules.tables.sites[site], trip = askTrip(c.s, place.region);
  let s = c.s;
  if (trip.length > 0) {
    const there = askPlayed(c, `Travel to ${atlasRegionName(s, place.region)}`, trip);
    if (!there.after || kernelActionsLeft(there.after, 0) < 1) return there;
    s = there.after;
  }
  const offer = askOffer(c, site, amount, s), moves = [...trip, offer.move], why = kernelRefusal(s, 0, offer.move);
  if (why !== null) return { label: place.name, moves, why: atlasNamed(s, why), said: null, after: null };
  const won = askOutcome(scene.foresee(mindIf(s, offer.move, true)!)), lost = askOutcome(scene.foresee(mindIf(s, offer.move, false)!)), mix = (a: number, b: number): number => offer.chance * a + (1 - offer.chance) * b;
  return {
    label: place.name, moves, why: '', after: null, won, lost,
    said: { chance: won.chance === null ? null : mix(won.chance, lost.chance!), end: [mix(won.end[0], lost.end[0]), mix(won.end[1], lost.end[1])], last: [Math.min(won.last[0], lost.last[0]), mix(won.last[1], lost.last[1]), Math.max(won.last[2], lost.last[2])] }
  };
}
/** The site a question is about: the one named, the adviser's own, or the best one within reach. */
export function askSite(c: AskTable, r: AskRequest): number | null {
  if (r.site !== null) return r.site;
  if (r.region === null && c.best?.t === 'challenge') return c.best.site;
  const open = atlasOpen(c.s, askWhere(c, r)).map(site => atlasOffer(c.s, site, c.bet)).sort((a, b) => atlasWorth(c.s, b) - atlasWorth(c.s, a));
  return open[0]?.site ?? null;
}

/** The moves of a "what if", or null when nothing can be meant. */
export function askTrial(c: AskTable, r: AskRequest): AskTrial | null {
  const { s, best } = c, side = s.sides[0], t = s.rules.tables;
  switch (r.about) {
    case 'work': return askPlayed(c, 'Work for wages', [{ t: 'work' }]);
    case 'borrow': return askPlayed(c, `Borrow ${atlasCash(LOAN_AMOUNT)}`, [{ t: 'borrow' }], true);
    case 'extra': return askPlayed(c, 'Buy one more action', [{ t: 'extra' }]);
    case 'repay': return side.loans.length === 0 ? null : askPlayed(c, side.loans.length > 1 ? 'Repay every loan' : 'Repay the loan', side.loans.map((): KernelMove => ({ t: 'repay', loan: 0 })), true);
    case 'sell': {
      const sales = atlasSales(s).filter(move => r.good === null || (move.t === 'sell' && move.good === r.good)), region = askWhere(c, r);
      return sales.length === 0 ? null : askPlayed(c, `Sell ${r.good === null ? 'everything' : `your ${t.goods[r.good]}`}${region === side.region ? '' : ` in ${atlasRegionName(s, region)}`}`, [...askTrip(s, region), ...sales]);
    }
    case 'travel': {
      const to = r.region ?? (r.site !== null ? t.sites[r.site].region : best?.t === 'travel' ? best.to : null);
      return to === null || to === side.region ? null : askPlayed(c, `Travel to ${atlasRegionName(s, to)}`, askTrip(s, to));
    }
    case 'stake': {
      if (atlasByInfluence(s)) return askBacked(c, r);
      const region = askWhere(c, r), trip = askTrip(s, region), fare = trip.length > 0 ? kernelFare(s, 0, region) : 0, have = Math.max(0, Math.floor(side.cash - fare));
      const amount = r.amount === 'all' ? have : r.amount === 'half' ? Math.floor(have / 2) : r.amount ?? (kernelHolder(s, region) === 0 ? 100 : atlasTake(s, region));
      return askPlayed(c, `Put ${atlasCash(amount)} into ${atlasRegionName(s, region)}`, [...trip, { t: 'stake', region, amount: Math.max(1, Math.round(amount)) }], true);
    }
    case 'try': { const site = askSite(c, r); return site === null ? null : askAttempted(c, site, r.amount); }
    case 'craft': { // what pays best, or the thing that is named, with the parts that are missing
      const recipes = t.recipes.map((_, i) => i), made = r.good !== null ? recipes.find(i => t.recipes[i].output === r.good) : atlasRecipes(s, c.scene.wait).map(x => Number(/:(\d+)$/.exec(x.row.key)?.[1])).find(i => Number.isInteger(i)), parts = made === undefined ? null : atlasShopping(s, made);
      return made === undefined || parts === null ? null : askPlayed(c, `Make ${t.goods[t.recipes[made].output]}`, [...parts, { t: 'craft', recipe: made }], true);
    }
    case 'invest': { // the business of a region, with the trip there
      const region = askWhere(c, r), { name } = t.business[region];
      return !atlasByInfluence(s) || name === '' ? null : askPlayed(c, `Buy ${name}`, [...askTrip(s, region), { t: 'invest', region }], true);
    }
    case 'stay': return { label: `Stay in ${atlasRegionName(s, side.region)}`, moves: [], why: '', said: askOutcome(c.scene.foresee(s, { ...MIND_STEADY, home: side.region })), after: s };
    case 'nothing': { const after = kernelCopy(s); after.sides[0].used += Math.max(0, Math.min(99, kernelActionsLeft(s, 0))); return { label: 'End the day now', moves: [], why: '', said: askNoBetter(c, askOutcome(c.scene.foresee(after))), after }; }
    default: return null;
  }
}

/** What decides, as half a sentence: "this match counts money", "only stamps count here", "only your goals count here". */
export const askCounts = ({ s, scene }: Pick<AskTable, 's' | 'scene'>): string => (scene.aim ? `only ${scene.aim.tour ? 'stamps' : 'your goals'} count here` : `this match counts ${atlasGoalWords(s)}`);
/** What it is good for to hold a region, as the last sentence of an answer; '' where regions decide the match or pay by themselves. */
export function askLandCounts({ s, scene }: Pick<AskTable, 's' | 'scene'>, region = -1): string {
  if (s.rules.goal === 'regions' || s.rules.contest) return '';
  const back = s.rules.cashOut ? 'only half of the stake comes back' : 'the stake does not come back', asks = scene.aim && !scene.aim.tour ? scene.aim.goals.filter(goal => (goal.region >= 0 ? region < 0 || goal.region === region : /^regions/.test(goal.type))) : [];
  return asks.length > 0 ? ` ${asks.map(goal => `“${goal.name}” asks for ${goal.region >= 0 ? atlasRegionName(s, goal.region) : atlasMany(goal.needs, 'region')}`).join(', ')}, and ${back}.` : ` ${askUpper(askCounts({ s, scene }))}: a region you hold pays nothing by itself, and ${back}.`;
}
/** What a move changes, in one sentence: the win chance or the likely finish; in a race for the final its day. */
export const askChange = (c: AskTable, trial: AskTrial): string => (c.scene.aim?.tour ? atlasTourChange(c.scene, trial.moves).text : atlasChange(c.scene, c.scene.ahead, trial.said!));
/** The answer to "Should I?": I would, you could, or I would not, and what it does to the chance to win. */
export function askVerdict(c: AskTable, trial: AskTrial): string {
  if (c.scene.aim?.tour) return atlasTourChange(c.scene, trial.moves).text;
  const said = trial.said!, { ahead } = c.scene, was = c.own ? ahead.end[0] : ahead.chance!, is = c.own ? said.end[0] : said.chance!, gain = c.own ? (is - was) / Math.max(1, was) : is - was, much = 0.015; // what shows as two points or more
  return `${gain < -much ? 'I would not' : gain > much ? 'I would' : 'You could'}: ${askMoved(c, said)}.`;
}
/** "your win chance goes from 60% to 63%" */
export function askMoved(c: AskTable, said: Pick<AskOutcome, 'chance' | 'end'>, was: Pick<AskOutcome, 'chance' | 'end'> = c.scene.ahead): string {
  const show = (x: Pick<AskOutcome, 'chance' | 'end'>): string => (c.own ? atlasAbout(c.s, x.end[0]) : atlasChance(x.chance!)), from = show(was), to = show(said);
  return `your ${c.own ? 'likely finish' : 'win chance'} ${from === to ? `stays at ${from}` : `goes from ${from} to ${to}`}`;
}

/** Plans or moves side by side, the best first. Closer than two points is too close to call. */
/** What comes of something, without what it is now: "you win 34% of the time", "you finish with about $41,000". */
export const askWould = (c: AskTable, said: Pick<AskOutcome, 'chance' | 'end'>): string => (c.own ? `you finish with about ${atlasAbout(c.s, said.end[0])}` : `you win ${atlasChance(said.chance!)} of the time`);
export function askRanked(c: AskTable, rows: readonly { readonly name: string; readonly said: AskOutcome; readonly moves?: readonly KernelMove[]; readonly about?: string }[], verb: (name: string) => string, foot: string): AskSaid {
  const { s, own } = c, ranked = rows.map(row => ({ ...row, rank: own ? row.said.end[0] : row.said.chance! })).sort((a, b) => b.rank - a.rank), [first, second] = ranked;
  const close = second !== undefined && first.rank - second.rank < (own ? 0.02 * Math.max(1, first.rank) : ATLAS_NOTABLE);
  const offers = ranked.flatMap(row => (row.moves?.length ? [askButton(c, row.moves[0])] : [])), plain = (name: string): string => (s.rules.tables.sites.some(site => site.name === name) ? name : askLower(name)); // a site keeps its capital letter
  return {
    title: close ? `Too close to call: ${plain(first.name)} or ${plain(second.name)}.` : `${verb(first.name)}: ${own ? `about ${atlasAbout(s, first.rank)}` : `${atlasChance(first.rank)} to win`}${second ? `, against ${own ? atlasAbout(s, second.rank) : atlasChance(second.rank)}` : ''}.`,
    blocks: [
      { kind: 'plans', rows: ranked.map(({ name, said, about }) => ({ label: name, text: own ? `about ${atlasAbout(s, said.end[0])}` : `${atlasChance(said.chance!)} to win`, low: said.last[0], mid: said.last[1], high: said.last[2], note: `${about ? `${about}. ` : ''}Likely finish ${atlasFinish(s, said.last[1], !own)}. 8 in 10 land ${atlasBetween(s, said.last, !own)}.` })) },
      askText(foot), ...(offers.length > 0 ? [askDo(offers.slice(0, 3))] : [])
    ],
    offers
  };
}
export const askRanking = ({ own }: AskTable): string => `Each one is worked out to the last day, with average luck.${own ? '' : ' The thin line marks level.'}`;
