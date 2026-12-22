// <imports> written by `npm run imports`: do not edit this block
import { AI_SAFETY_BUFFER, LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { MECHANICS_DIRECTORY_ENTRIES } from '../screens/guided-learning';
import { MERCY_STREAK_DAYS } from '../rival/match-flow';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasAdviser, type AtlasBlock, type AtlasMove, type AtlasRow } from '../../atlas/types';
import { atlasPercent } from '../../atlas/layout';
import { atlasRegionKnown } from '../../atlas/panels';
import { RULE_FARE_FAR, RULE_FARE_NEAR, RULE_FARE_TASMANIA, RULE_MASTERY_PAY, RULE_STREAK_PAY } from '../../kernel/arithmetic';
import { kernelCopy, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelDebt, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder, kernelLoanDue, type KernelMove, kernelRefusal, kernelSale,
  kernelStakeToTake, kernelUnitSale,
} from '../../kernel/play';
import { type KernelChronicle, type KernelPast } from '../../kernel/chronicle';
import { kernelExpect, kernelMeanFind, type KernelSpread } from '../../kernel/expect';
import { MIND_STEADY, mindRepay } from '../../mind/forage';
import { type MindForecast, mindIf } from '../../mind/forecast';
import { kernelCheapestLoan } from '../play/kernel-match';
import { atlasBlocked, atlasCash, atlasKey, atlasList, atlasMany, atlasMoves, atlasOffer, type AtlasOffer, atlasPlus, atlasSales, atlasStakes, atlasValue } from '../play/atlas-quotes';
import {
  atlasAbout, atlasActions, atlasBagWorth, atlasBetween, atlasChance, atlasChange, atlasCompare, atlasDayLines, atlasEnding, atlasFinish, atlasGoalWords,
  atlasGoods, atlasImagine, atlasLead, atlasMoveOf, atlasMoveRow, atlasNext, atlasOpen, atlasOptions, atlasPoints, atlasReason, atlasRecipes,
  atlasRegionName, atlasRivalLine, type AtlasScene, atlasSteps, atlasSum, atlasTake, atlasTenths, atlasTitle, atlasWhy, atlasWorth,
} from '../play/atlas-view';
import { type AskKind, type AskRequest } from './ask-request';
// </imports>
// ============================================================================
// ASK: THE ANSWERS
// ============================================================================
// One function for every kind of request. What is said comes from three places and nowhere else: the rulebook's own
// quotes (prices, odds, fares), the journal (what has happened) and the one forecast (what is likely). Nothing here
// changes the match, rolls one of its dice or knows more than the screen shows. An answer ends with questions that can be
// asked next, so there is always a way on.
// ============================================================================

export interface AskReply {
  readonly title: string;
  readonly blocks: readonly AtlasBlock[];
  /** The moves in the answer, in the order in which they are shown: "do that" and "the second one" mean these. */
  readonly offers: readonly AtlasMove[];
  readonly next: readonly string[];
}
type AskSaid = Pick<AskReply, 'title' | 'blocks'> & Partial<AskReply>;

interface AskTable {
  readonly scene: AtlasScene;
  readonly s: KernelState;
  readonly bet: number;
  readonly best: KernelMove | null;
  readonly alone: boolean;
  /** The other side's name, to put into a sentence. */
  readonly foe: string;
  readonly offered: readonly AtlasMove[];
}

// ---- Small parts -----------------------------------------------------------------------------------------------------

const askText = (text: string): AtlasBlock => ({ kind: 'text', text });
const askRow = (label: string, text: string, move?: AtlasMove): AtlasRow => ({ key: label, label, text, ...(move ? { move } : {}) });
const askFacts = (rows: readonly (AtlasRow | null)[]): AtlasBlock => ({ kind: 'facts', rows: rows.filter((row): row is AtlasRow => row !== null) });
const askDo = (rows: readonly AtlasMove[]): AtlasBlock => ({ kind: 'moves', rows });
const askButton = (c: AskTable, move: KernelMove): AtlasMove => atlasMoveOf(c.s, move, c.scene.wait);
/** The moves behind rows of text, named like the rows. */
const askOffers = (rows: readonly AtlasRow[]): AtlasMove[] => rows.flatMap(row => (row.move ? [{ ...row.move, title: row.label }] : []));
const askSame = (a: number, b: number): boolean => Math.round(a) === Math.round(b);
const askLate = (s: KernelState): string => (kernelActionsLeft(s, 0) < 1 ? 'No actions are left today: this is for tomorrow. ' : '');
/** The lead and the chance in one sentence. */
function askStanding({ s, scene, alone, foe }: AskTable): string {
  const lead = Math.round(atlasLead(s, scene.rival)), chance = scene.ahead.chance;
  if (alone || chance === null) return `You have ${atlasValue(s, Math.floor(kernelGoalValue(s, 0, s.rules.goal)))}, and are likely to finish with ${atlasAbout(s, scene.ahead.end[0])}.`;
  const gap = lead === 0 ? `You and ${foe} are level` : `You are ${atlasValue(s, Math.abs(lead))} ${lead > 0 ? 'ahead' : 'behind'}`;
  return `${gap}, and your win chance is ${atlasChance(chance)}${chance >= 0.45 && chance <= 0.55 ? ': too close to call' : ''}.`;
}
/** The region a question is about, or the one where the player stands. */
const askWhere = (c: AskTable, r: AskRequest): number => r.region ?? c.s.sides[0].region;
const askNextSeason = (s: KernelState): number | null => { const day = Math.floor((s.day - 1) / 7) * 7 + 8; return day < s.rules.totalDays ? day : null; };
/** What the whole bag, or one good, sells for in a region today. */
function askSaleIn(s: KernelState, region: number, good: number | null): number {
  const there = kernelCopy(s); there.sides[0].region = region;
  return atlasSum(s.sides[0].goods.map((units, g) => ((good === null || g === good) && units >= 1 ? atlasSum(kernelSale(there, 0, g, Math.floor(units))) : 0)));
}
const askPriceIn = (s: KernelState, region: number, good: number): number => { const there = kernelCopy(s); there.sides[0].region = region; return kernelUnitSale(there, 0, good, s.sold[good]); };

// ---- What somebody imagines, worked out ------------------------------------------------------------------------------

interface AskOutcome { readonly chance: number | null; readonly end: readonly [number, number]; readonly last: readonly [number, number, number] }
interface AskTrial {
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
const askOutcome = (f: MindForecast): AskOutcome => ({ chance: f.chance, end: f.end, last: f.ahead[f.ahead.length - 1] ?? [f.now[0] - f.now[1], f.now[0] - f.now[1], f.now[0] - f.now[1]] });

/** Plays the moves on average in a copy and asks the forecast. `anew` = money is put away or borrowed. */
function askPlayed(c: AskTable, label: string, moves: readonly KernelMove[], anew = false): AskTrial {
  const after = kernelCopy(c.s), spread: KernelSpread = { v: [0, 0] };
  for (const move of moves) {
    const why = kernelRefusal(after, 0, move);
    if (why !== null) return { label, moves, why, said: null, after: null };
    kernelExpect(after, 0, move, spread);
  }
  return { label, moves, why: '', said: askOutcome(atlasImagine(c.scene, after, anew)), after };
}
/** An attempt has two ends; what is likely is their average by the odds. */
function askAttempted(c: AskTable, site: number): AskTrial {
  const { s, scene } = c, offer = atlasOffer(s, site, c.bet), label = s.rules.tables.sites[site].name, why = kernelRefusal(s, 0, offer.move);
  if (why !== null) return { label, moves: [offer.move], why, said: null, after: null };
  const won = askOutcome(scene.foresee(mindIf(s, offer.move, true)!)), lost = askOutcome(scene.foresee(mindIf(s, offer.move, false)!)), mix = (a: number, b: number): number => offer.chance * a + (1 - offer.chance) * b;
  return {
    label, moves: [offer.move], why: '', after: null, won, lost,
    said: { chance: won.chance === null ? null : mix(won.chance, lost.chance!), end: [mix(won.end[0], lost.end[0]), mix(won.end[1], lost.end[1])], last: [Math.min(won.last[0], lost.last[0]), mix(won.last[1], lost.last[1]), Math.max(won.last[2], lost.last[2])] }
  };
}
const askTrip = (s: KernelState, region: number): KernelMove[] => (region === s.sides[0].region ? [] : [{ t: 'travel', to: region }]);
/** The site a question is about: the one named, the adviser's own, or the best one within reach. */
function askSite(c: AskTable, r: AskRequest): number | null {
  if (r.site !== null) return r.site;
  if (r.region === null && c.best?.t === 'challenge') return c.best.site;
  const open = atlasOpen(c.s, askWhere(c, r)).map(site => atlasOffer(c.s, site, c.bet)).sort((a, b) => atlasWorth(c.s, b) - atlasWorth(c.s, a));
  return open[0]?.site ?? null;
}

/** The moves of a "what if", or null when nothing can be meant. */
function askTrial(c: AskTable, r: AskRequest): AskTrial | null {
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
      const to = r.region ?? (best?.t === 'travel' ? best.to : null);
      return to === null || to === side.region ? null : askPlayed(c, `Travel to ${atlasRegionName(s, to)}`, askTrip(s, to));
    }
    case 'stake': {
      const region = askWhere(c, r), trip = askTrip(s, region), fare = trip.length > 0 ? kernelFare(s, 0, region) : 0, have = Math.max(0, Math.floor(side.cash - fare));
      const amount = r.amount === 'all' ? have : r.amount === 'half' ? Math.floor(have / 2) : r.amount ?? (kernelHolder(s, region) === 0 ? 100 : atlasTake(s, region));
      return askPlayed(c, `Put ${atlasCash(amount)} into ${atlasRegionName(s, region)}`, [...trip, { t: 'stake', region, amount: Math.max(1, Math.round(amount)) }], true);
    }
    case 'try': { const site = askSite(c, r); return site === null ? null : t.sites[site].region === side.region ? askAttempted(c, site) : askPlayed(c, `Travel to ${atlasRegionName(s, t.sites[site].region)}`, askTrip(s, t.sites[site].region)); }
    case 'stay': return { label: `Stay in ${atlasRegionName(s, side.region)}`, moves: [], why: '', said: askOutcome(c.scene.foresee(s, { ...MIND_STEADY, home: side.region })), after: s };
    case 'nothing': { const after = kernelCopy(s); after.sides[0].used += Math.max(0, Math.min(99, kernelActionsLeft(s, 0))); return { label: 'End the day now', moves: [], why: '', said: askOutcome(c.scene.foresee(after)), after }; }
    default: return null;
  }
}

/** The answer to "Should I?": yes, you could, or no, and what it does to the chance to win. */
function askVerdict(c: AskTable, said: AskOutcome): string {
  const { ahead } = c.scene, was = c.alone ? ahead.end[0] : ahead.chance!, is = c.alone ? said.end[0] : said.chance!, gain = c.alone ? (is - was) / Math.max(1, was) : is - was, show = (n: number): string => (c.alone ? atlasAbout(c.s, n) : atlasChance(n));
  return `${gain < -0.02 ? 'I would not' : gain > 0.02 ? 'Yes' : 'You could'}: your ${c.alone ? 'likely finish' : 'win chance'} ${show(is) === show(was) ? `stays at ${show(was)}` : `goes from ${show(was)} to ${show(is)}`}.`;
}

/** Plans or moves side by side, the best first. Closer than two points is too close to call. */
function askRanked(c: AskTable, rows: readonly { readonly name: string; readonly said: AskOutcome; readonly moves?: readonly KernelMove[] }[], verb: (name: string) => string, foot: string): AskSaid {
  const { s, alone } = c, ranked = rows.map(row => ({ ...row, rank: alone ? row.said.end[0] : row.said.chance! })).sort((a, b) => b.rank - a.rank), [first, second] = ranked;
  const close = second !== undefined && first.rank - second.rank < (alone ? 0.02 * Math.max(1, first.rank) : 0.02), lower = (name: string): string => name.replace(/^[A-Z](?=[a-z])/, letter => letter.toLowerCase());
  const offers = ranked.flatMap(row => (row.moves?.length ? [askButton(c, row.moves[0])] : []));
  return {
    title: close ? `Too close to call: ${lower(first.name)} or ${lower(second.name)}.` : `${verb(first.name)}: ${alone ? `about ${atlasAbout(s, first.rank)}` : atlasChance(first.rank)}.`,
    blocks: [
      { kind: 'plans', rows: ranked.map(({ name, said }) => ({ label: name, text: alone ? `about ${atlasAbout(s, said.end[0])}` : `${atlasChance(said.chance!)} to win`, low: said.last[0], mid: said.last[1], high: said.last[2], note: `Likely finish ${atlasFinish(s, said.last[1], !alone)}. 8 in 10 land ${atlasBetween(s, said.last, !alone)}.` })) },
      askText(foot), ...(offers.length > 0 ? [askDo(offers.slice(0, 3))] : [])
    ],
    offers
  };
}
const ASK_RANKING = 'Each one is worked out to the last day, with average luck. The thin line marks level.';

// ---- What to do ------------------------------------------------------------------------------------------------------

function askSayMove(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, bet, foe, alone } = c, here = s.sides[0].region, home = atlasRegionName(s, here);
  if (scene.wait !== '') return { title: `${scene.wait}.`, blocks: [askText('Nothing can be played before it is your turn again. Ask me then.')], next: [...(alone ? [] : [`What will ${foe} do next?`]), 'Am I winning?', 'What is the plan for the next five days?'] };
  const options = atlasOptions(s, bet, best, '', scene.rival), button = best ? [askButton(c, best)] : [];
  if (r.about === 'safe') {
    const small = Math.min(bet, atlasStakes(s, null).options[0]), sites = atlasOpen(s, here).map(site => atlasOffer(s, site, small)).sort((a, b) => b.chance - a.chance).slice(0, 2), work: KernelMove = { t: 'work' };
    const rows = [
      ...(atlasSales(s).length > 0 ? [askRow('Sell everything', `${atlasPlus(atlasBagWorth(s))}, nothing at risk`, { ...askButton(c, { t: 'sell', good: 0, units: 1 }), title: 'Sell' })] : []),
      ...sites.map(offer => askRow(s.rules.tables.sites[offer.site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, ${atlasCash(offer.move.stake)} at risk`, { ...askButton(c, offer.move), title: 'Try it' })),
      askRow('Work for wages', `${atlasPlus(V101_WORK_WAGE)}, nothing at risk`, { ...askButton(c, work), title: 'Work' })
    ], top = sites[0];
    return { title: top && top.chance >= 0.75 ? `${s.rules.tables.sites[top.site].name} is the safest attempt: ${atlasPercent(top.chance)}.` : `Only work is safe here: ${atlasCash(V101_WORK_WAGE)} for an action.`, blocks: [askFacts(rows), askText('A small stake keeps a loss small. Playing safe all match earns less than it saves.')], offers: askOffers(rows), next: ['Which plan is best?', 'What are my odds here?', 'What happens if I lose?'] };
  }
  if (r.about === 'travel') {
    const trips = options.filter(row => row.key.startsWith('travel:')).slice(0, best?.t === 'travel' ? 2 : 3), left = atlasOpen(s, here).length;
    return {
      title: best?.t === 'travel' ? `Go to ${atlasRegionName(s, best.to)}.` : left > 0 ? `Stay in ${home}: ${atlasMany(left, 'open site')} left here.` : `Stay in ${home} for now.`,
      blocks: [askText(best?.t === 'travel' ? atlasReason(scene, best) : trips.length > 0 ? 'When you do go, these trips pay best:' : `${askLate(s)}No trip pays more than it costs right now.`), ...(best?.t === 'travel' ? [askDo(button)] : []), ...(trips.length > 0 ? [askFacts(trips)] : [])],
      offers: [...(best?.t === 'travel' ? button : []), ...askOffers(trips)], next: ['Why?', `What will ${foe} do next?`, 'What should I do now?']
    };
  }
  const second = options.slice(0, r.about === '' ? 1 : 2), offers = [...button, ...askOffers(second)];
  const later = atlasSteps(s, scene.stake).steps.slice(best ? 1 : 0, best ? 3 : 2).map(step => `${step.title}${step.when === `Day ${s.day}` ? '' : ` (${step.when.toLowerCase()})`}`);
  const blocks: AtlasBlock[] = [askText(atlasReason(scene, best))];
  if (button.length > 0) blocks.push(askDo(button));
  if (r.about === 'spend') blocks.push(askText(`Stakes on open sites, trips to new sites and one more action a day are what pays money back here.${s.rules.goal === 'money' && !s.rules.contest ? ' A region you hold pays nothing by itself in this match.' : ''}`));
  if (r.about === '' && later.length > 0) blocks.push(askText(`After that I would go on with ${atlasList(later)}. ${askStanding(c)}`));
  if (second.length > 0) blocks.push({ kind: 'title', text: second.length > 1 ? 'What pays next best' : 'The runner-up' }, askFacts(second));
  return { title: r.about === 'earn' && best ? `${askButton(c, best).title} brings most now.` : atlasTitle(s, best), blocks, offers, next: ['Why?', second.length > 0 ? 'What else could I do?' : 'Which plan is best?', best?.t === 'challenge' ? 'What happens if I lose?' : 'What is the plan for the next five days?'] };
}

function askSayOthers(c: AskTable, r: AskRequest): AskSaid {
  if (r.about === 'best' && r.of?.kind === 'compare') return askSayCompare(c, r.of);
  const rows = c.scene.wait === '' ? atlasOptions(c.s, c.bet, c.best, '', c.scene.rival).slice(0, 3) : [];
  if (r.about === 'best' || rows.length === 0) return askSayMove(c, { ...r, about: '' });
  return { title: `Instead of ${c.best ? askButton(c, c.best).title : 'ending the day'}, you could do this.`, blocks: [askFacts(rows)], offers: askOffers(rows), next: ['Which plan is best?', 'What is the safest option?', 'What happens if I do nothing?'] };
}

/** "Do that", "the second one": the move is shown once more, with its button. Nothing is played by a word alone. */
function askSayPick(c: AskTable, r: AskRequest): AskSaid {
  const list = c.offered, at = r.about === 'last' ? list.length - 1 : Number(r.about), chosen = list[at];
  if (!chosen) return list.length > 0 ? { title: `There ${list.length === 1 ? 'was only one move' : `were only ${list.length} moves`} in that answer.`, blocks: [askDo(list)], offers: list } : askSayMove(c, { ...r, about: '' });
  const moves = atlasMoves(c.s, chosen.key), blocked = moves ? atlasBlocked(c.s, moves, c.scene.wait) : chosen.blocked, first = moves?.[0], { blocked: _, ...button } = chosen;
  const now: AtlasMove = { ...(first && moves.length === 1 ? askButton(c, first) : button), ...(blocked === undefined ? {} : { blocked }) };
  return { title: blocked === undefined ? `Ready: ${now.title}.` : `Not now: ${now.title}.`, blocks: [askText(blocked === undefined ? 'Press the button and it is done.' : `${blocked}.`), askDo([now])], offers: [now], next: ['What happens if it fails?', 'What else could I do?', 'Am I winning?'] };
}

/** "Why?" about the answer before. */
function askSayBecause(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, foe, alone } = c, of = r.of?.kind ?? 'move';
  if (of === 'rival' && !alone) {
    const top = scene.heading[0], open = top ? s.rules.tables.sitesIn[top.region].filter(site => !s.sides[1].closed[site]).length : 0;
    return top ? { title: `${atlasRegionName(s, top.region)} has ${atlasMany(open, 'site')} that ${foe} has not won yet.`, blocks: [askText(`I play ${foe}'s next days many times from what everybody can see: where it stands, its cash and the sites it has won. ${atlasPercent(top.chance)} of those days start there. I cannot see its plan.`)], next: [`How much money does ${foe} have?`, 'Am I winning?', 'What should I do now?'] } : atlasNext(scene);
  }
  if (['standing', 'why', 'money', 'plan', 'recover', 'compare'].includes(of)) return askSayWhy(c, { ...r, about: '' });
  if (scene.wait !== '' || !best) return { title: atlasTitle(s, best), blocks: [askText(atlasReason(scene, best))] };
  const other = atlasOptions(s, c.bet, best, '', scene.rival)[0];
  return { title: `Because ${askButton(c, best).title} is worth most now.`, blocks: [askText(atlasReason(scene, best)), ...(other ? [askText('The runner-up:'), askFacts([other])] : []), askText('I compare what every move brings on average for each action it takes, trips and the days that are left included.')], offers: [askButton(c, best), ...(other ? askOffers([other]) : [])], next: ['What else could I do?', 'Which plan is best?', 'Am I winning?'] };
}

// ---- How it stands, and why ------------------------------------------------------------------------------------------

function askSayStanding(c: AskTable, _: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { ahead } = scene, own = kernelGoalValue(s, 0, s.rules.goal), theirs = kernelGoalValue(s, 1, s.rules.goal), days = Math.max(0, s.rules.totalDays - s.day), last = ahead.ahead[ahead.ahead.length - 1];
  if (s.over) return { title: atlasEnding(scene), blocks: [askFacts([askRow('You', atlasValue(s, Math.floor(own))), alone ? null : askRow(foe, atlasValue(s, Math.floor(theirs)))])], next: alone ? ['Where did my money go?'] : [`Why did I ${s.over.winner === 0 ? 'win' : 'lose'}?`, 'Where did my money go?'] };
  const rows = [
    askRow('You', `${atlasValue(s, Math.floor(own))} now, likely ${atlasAbout(s, ahead.end[0])} at the end`), alone ? null : askRow(foe, `${atlasValue(s, Math.floor(theirs))} now, likely ${atlasAbout(s, ahead.end[1])} at the end`),
    alone || ahead.chance === null ? null : askRow('Win chance', atlasChance(ahead.chance)), last ? askRow(alone ? 'Your finish' : 'Final lead', `8 in 10 land ${atlasBetween(s, last, !alone)}`) : null, askRow('Days left', `${days}, today included`)
  ];
  const lead = atlasLead(s, scene.rival);
  return { title: askStanding(c), blocks: [askFacts(rows), askText(`The match counts ${atlasGoalWords(s)}. The forecast plays both sides on to the last day, as well as they have played so far.`)], next: alone ? ['What should I do now?', 'What is the plan for the next five days?', 'Where did my money go?'] : [lead === 0 ? 'What should I do now?' : `Why am I ${lead > 0 ? 'ahead' : 'behind'}?`, (ahead.chance ?? 1) >= 0.5 ? `What will ${foe} do next?` : 'How can I recover?', 'Which plan is best?'] };
}

/** Where a side's money came from and where it went, from the journal. The rows add up to the change of its cash. */
/** Cash on the first morning. Before the first move nothing has been written down yet, and it is the cash of now. */
const askFirstCash = (past: KernelChronicle, s: KernelState, seat: KernelSeat): number => (past.values.length > 0 ? past.cash[seat] : s.sides[seat].cash);
export function askMoney(past: KernelChronicle, s: KernelState, seat: KernelSeat): readonly (readonly [string, number])[] {
  const sums: Record<string, number> = { won: 0, lost: 0, goods: 0, trips: 0, work: 0, regions: 0, extra: 0, loans: 0 };
  for (const { out } of past.moves) if (out.seat === seat) {
    const kind = out.move.t === 'challenge' ? (out.won ? 'won' : 'lost') : out.move.t === 'sell' || out.move.t === 'buy' || out.move.t === 'craft' ? 'goods' : out.move.t === 'travel' ? 'trips' : out.move.t === 'work' ? 'work' : out.move.t === 'extra' ? 'extra' : out.move.t === 'borrow' || out.move.t === 'repay' ? 'loans' : 'regions';
    sums[kind] += out.cash;
  }
  const nights = s.sides[seat].cash - askFirstCash(past, s, seat) - Object.values(sums).reduce((sum, n) => sum + n, 0);
  return [['Sites won', sums.won], ['Sites lost', sums.lost], ['Goods', sums.goods], ['Trips', sums.trips], ['Wages', sums.work], ['Regions', sums.regions], ['Extra actions', sums.extra], ['Loans', sums.loans], ['Overnight', nights]];
}
function askSayMoney(c: AskTable, _: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, rows = askMoney(scene.past, s, 0).filter(([, n]) => Math.round(n) !== 0), start = askFirstCash(scene.past, s, 0), all = s.sides[0].cash - start, worst = [...rows].sort((a, b) => a[1] - b[1])[0];
  if (rows.length === 0) return { title: 'You have not earned or spent anything yet.', blocks: [askText(`You started with ${atlasCash(start)}.`)], next: ['What should I do now?', 'How do I win?', 'Which plan is best?'] };
  const where: Readonly<Record<string, string>> = { 'Sites lost': 'stakes on sites that did not work out', Goods: 'buying goods', Trips: 'fares', Regions: 'stakes on regions', 'Extra actions': 'extra actions', Loans: 'paying back loans', Overnight: 'interest and other costs overnight' };
  return {
    title: worst && worst[1] < 0 && where[worst[0]] ? `Most of what you spent went on ${where[worst[0]]}: ${atlasCash(-worst[1])}.` : `Nothing was lost so far: ${atlasPlus(all)} since the start.`,
    blocks: [{ kind: 'bars', rows: rows.map(([label, value]) => ({ label, value, text: atlasPlus(value) })) }, askText(`Together ${atlasPlus(all)} since the first morning: from ${atlasCash(start)} to ${atlasCash(Math.floor(s.sides[0].cash))} in cash. A won site counts what it paid, a lost one its stake.`)],
    next: [...(alone ? [] : [`How much money does ${foe} have?`]), 'What should I do now?', 'Was I unlucky?']
  };
}

function askSayWhy(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c;
  if (r.about === 'problem') { // what holds the player back when behind, what the other side can do when ahead
    if (!alone && scene.ahead.chance !== null && scene.ahead.chance >= 0.5) return askSayRival(c, { ...r, about: 'threat' });
    if (kernelDebt(s.sides[0]) > 0) return askSayLoan(c, { ...r, kind: 'loan', about: 'owe' });
  }
  if (r.about === 'luck' && s.rules.goal !== 'regions') {
    const own = scene.past.luck[0], theirs = scene.past.luck[1], size = Math.abs(own), little = s.rules.goal === 'challenges' ? size < 1 : size < 100;
    return {
      title: little ? 'Luck has hardly mattered for you so far.' : own < 0 ? `Bad luck has cost you ${atlasValue(s, size)}.` : `Good luck has brought you ${atlasValue(s, size)}.`,
      blocks: [askFacts([askRow('Your luck', atlasValue(s, own, true)), alone ? null : askRow(`${foe}'s luck`, atlasValue(s, theirs, true))]), askText('Luck is what every attempt paid compared with what its odds promised on average. The dice are the same for both sides and are fixed by the match before anybody plays.')],
      next: [alone ? 'Where did my money go?' : 'Am I winning?', 'Which plan is best?', 'What is the safest option?']
    };
  }
  if (alone) return askSayMoney(c, r);
  const answer = atlasWhy(scene), leads = atlasLead(s, scene.rival) >= 0;
  if (s.rules.goal === 'regions') return { ...answer, next: ['Which region should I take next?', 'Is my region safe?', `What will ${foe} do next?`] };
  const mine = askMoney(scene.past, s, 0), its = askMoney(scene.past, s, 1), rows = mine.map(([label, n], i) => [label, n, its[i][1]] as const).filter(([, a, b]) => Math.round(a) !== 0 || Math.round(b) !== 0);
  return {
    ...answer, blocks: [...answer.blocks, ...(rows.length > 0 ? [{ kind: 'title' as const, text: 'Where the money came from' }, askFacts(rows.map(([label, a, b]) => askRow(label, `you ${atlasPlus(a)}, ${foe} ${atlasPlus(b)}`)))] : [])],
    next: s.over ? ['Was I unlucky?', 'Where did my money go?'] : [leads ? `What will ${foe} do next?` : 'How can I recover?', 'Was I unlucky?', 'What should I do now?']
  };
}

/** What happened last: the player's own last move, and how likely it was. */
function askSayLast(c: AskTable, _: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, mine = scene.past.moves.filter(m => m.out.seat === 0), last = mine[mine.length - 1];
  if (!last) return { title: 'You have not made a move yet.', blocks: [askText(askStanding(c))], next: ['What should I do now?', 'How do I win?', 'Which plan is best?'] };
  const { out, day } = last, t = s.rules.tables, line = atlasRivalLine(s, out, 'You') ?? 'Your last craft failed', chance = out.chance ?? 0;
  const text = out.move.t === 'challenge' ? `It had a ${atlasPercent(chance)} chance: ${out.won ? (chance < 0.4 ? 'that was good luck' : 'the likely result') : chance > 0.6 ? 'that was bad luck' : 'a loss was always possible'}. ${out.won ? `The stake was ${atlasCash(out.move.stake)}; a win pays more the lower the odds are.` : `The stake of ${atlasCash(out.move.stake)} is gone. The site stays open for another try.`}`
    : out.move.t === 'travel' ? `The fare was ${atlasCash(-out.cash)}.${out.gained?.length ? ` You found ${atlasList(out.gained.map(good => t.goods[good]))} on the way.` : ''}` : out.move.t === 'sell' ? 'Selling uses no action.' : out.cash !== 0 ? `It changed your cash by ${atlasPlus(out.cash)}.` : '';
  const theirs = alone ? [] : scene.past.moves.filter(m => m.out.seat === 1 && m.day === Math.max(...scene.past.moves.filter(x => x.out.seat === 1).map(x => x.day)));
  return { title: `${line}${day === s.day ? '' : ` (day ${day})`}.`, blocks: [...(text ? [askText(text)] : []), ...(theirs.length > 0 ? [{ kind: 'title' as const, text: `${foe}, day ${theirs[0].day}` }, { kind: 'log' as const, rows: askLines(s, theirs, foe) }] : [])], next: ['Am I winning?', 'Was I unlucky?', 'What should I do now?'] };
}
const askLines = (s: KernelState, moves: readonly KernelPast[], who: string): string[] => atlasDayLines(moves.map(({ out }) => ({ out, after: s })), who);

// ---- The other side --------------------------------------------------------------------------------------------------

function askSayRival(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, side = s.sides[1], next = [`What will ${foe} do next?`, `How much money does ${foe} have?`, 'Am I winning?'];
  if (alone) return { title: 'You play this match alone.', blocks: [askText('Nobody plays against you: the match counts what you have on the last evening.')], next: ['How do I win?', 'What should I do now?', 'What is the plan for the next five days?'] };
  if (r.about === 'cash') {
    const rows = askMoney(scene.past, s, 1).filter(([, n]) => Math.round(n) !== 0), goods = Math.round(atlasSum(side.goods.map((units, g) => units * (g < s.rules.tables.priced ? s.prices[g] : s.rules.tables.basePrice[g])))), debt = kernelDebt(side);
    return { title: `${foe} has ${atlasCash(Math.floor(side.cash))} in cash. You have ${atlasCash(Math.floor(s.sides[0].cash))}.`, blocks: [askFacts([goods > 0 ? askRow('Goods', `worth about ${atlasCash(goods)}`) : null, debt > 0 ? askRow('Loans', `owes ${atlasCash(debt)}`) : null, ...rows.map(([label, n]) => askRow(label, `${atlasPlus(n)} since the start`))])], next: [next[0], next[2], 'What should I do now?'] };
  }
  if (r.about === 'did') {
    const all = scene.past.moves.filter(m => m.out.seat === 1), day = all[all.length - 1]?.day, moves = all.filter(m => m.day === day);
    if (moves.length === 0) return { title: `${foe} has not played yet.`, blocks: [askText(`It is in ${atlasRegionName(s, side.region)} and has ${atlasCash(Math.floor(side.cash))}.`)], next };
    return { title: `${foe} made ${atlasMany(moves.length, 'move')} on day ${day}.`, blocks: [{ kind: 'log', rows: askLines(s, moves, foe) }, askText(`It is in ${atlasRegionName(s, side.region)} now.`)], next };
  }
  if (r.about === 'where') return { title: `${foe} is in ${atlasRegionName(s, side.region)}.`, blocks: [...atlasNext(scene).blocks], next: [next[1], 'Am I winning?', 'Where should I go?'] };
  if (r.about === 'threat') {
    const chance = scene.ahead.chance ?? 0.5, holds = s.rules.tables.regions.map((_, i) => i).filter(i => kernelHolder(s, i) === 0);
    const text = s.rules.contest ? `${foe} can win sites before you do and take regions from you.` : `${foe} cannot take your money or your sites: each side can win every site once a season.${holds.length > 0 ? ` It can only take a region from you by staking more there than you did.` : ''} The match is decided by who ends with more ${atlasGoalWords(s)}.`;
    return { title: chance < 0.45 ? `Yes: ${foe} wins ${atlasChance(1 - chance)} of the time from here.` : chance <= 0.55 ? `Yes: it is too close to call, ${atlasChance(1 - chance)} for ${foe}.` : `Not much for now: ${foe} wins ${atlasChance(1 - chance)} of the time from here.`, blocks: [askText(text), askText(askStanding(c))], next: [next[0], chance < 0.5 ? 'How can I recover?' : 'What should I do now?', next[1]] };
  }
  return { ...atlasNext(scene), next: ['Why?', `What did ${foe} do last?`, `Is ${foe} a threat?`] };
}

// ---- Regions, sites, goods -------------------------------------------------------------------------------------------

/** What takes a region and what that is good for in this match. */
function askSayRegion(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe, best } = c, t = s.rules.tables, here = s.sides[0].region, region = askWhere(c, r), name = atlasRegionName(s, region), counts = s.rules.goal === 'regions', held = t.regions.map((_, i) => i).filter(i => kernelHolder(s, i) === 0);
  const holderOf = (i: number): string => { const h = kernelHolder(s, i); return h === 0 ? 'you hold it' : h === 1 ? `${foe} holds it` : 'nobody holds it'; };
  const pointless = counts || s.rules.contest ? '' : ` This match counts ${atlasGoalWords(s)}: a region you hold pays nothing by itself, and ${s.rules.cashOut ? 'only half of the stake comes back' : 'the stake does not come back'}.`;
  if (r.about === 'mine') {
    const rows = t.regions.map((_, i) => i).filter(i => kernelHolder(s, i) !== null).map(i => askRow(atlasRegionName(s, i), `${holderOf(i)}: you ${atlasCash(s.stakes[i])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + i])}`}`));
    return { title: held.length === 0 ? 'You hold no region yet.' : `You hold ${atlasList(held.map(i => atlasRegionName(s, i)))}.`, blocks: [...(rows.length > 0 ? [askFacts(rows)] : []), askText(`The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least.${pointless}`)], next: ['Which region should I take next?', ...(held.length > 0 ? ['Is my region safe?'] : []), 'What should I do now?'] };
  }
  if (r.about === 'which' || (r.about === 'take' && r.region === null)) {
    const rows = t.regions.map((_, i) => i).filter(i => i !== here || kernelHolder(s, i) !== 0).filter(i => kernelHolder(s, i) !== 0).map(i => ({ i, cost: atlasTake(s, i) + (i === here ? 0 : kernelFare(s, 0, i)) })).sort((a, b) => a.cost - b.cost).slice(0, 3);
    const top = rows[0], target = counts && best?.t === 'stake' ? best.region : counts && best?.t === 'travel' && kernelHolder(s, best.to) !== 0 ? best.to : top?.i;
    if (target === undefined) return { title: 'You hold every region already.', blocks: [askText(askStanding(c))], next: ['Is my region safe?', 'What should I do now?'] };
    const facts = rows.map(({ i, cost }) => askRow(atlasRegionName(s, i), `${atlasCash(cost)}${i === here ? ', you are here' : ' with the trip'}; ${holderOf(i)}`, { ...askButton(c, i === here ? { t: 'stake', region: i, amount: atlasTake(s, i) } : { t: 'travel', to: i }), title: i === here ? 'Hold it' : 'Travel' }));
    return { title: counts ? `${atlasRegionName(s, target)} next.` : `None is needed: this match counts ${atlasGoalWords(s)}.`, blocks: [askText(counts ? 'The side that holds more regions at the end wins this match. The cheapest ones to take now:' : `${pointless.trim()} The cheapest ones, if you want one on the map:`), askFacts(facts)], offers: askOffers(facts), next: ['Where should I go?', 'What should I do now?', 'Which regions do I own?'] };
  }
  if (r.about === 'safe') {
    const list = (r.region !== null ? [region] : held).filter(i => kernelHolder(s, i) === 0), { cash } = s.sides[1], at = s.sides[1].region;
    if (list.length === 0) return { title: r.region !== null ? `You do not hold ${name}: ${holderOf(region)}.` : 'You hold no region, so there is none to lose.', blocks: [askText(`${r.region !== null ? `${atlasCash(atlasTake(s, region))} would take it. ` : ''}${pointless.trim()}`)], next: [`How do I take ${name}?`, 'What should I do now?', 'Am I winning?'] };
    const rows = list.map(i => ({ i, need: kernelStakeToTake(s, 1, i), row: askRow(atlasRegionName(s, i), alone ? `you staked ${atlasCash(s.stakes[i])}` : `${foe} needs ${atlasCash(kernelStakeToTake(s, 1, i))} there and has ${atlasCash(Math.floor(cash))}`) })), sought = !alone && (counts || s.rules.contest !== null), there = rows.find(row => row.i === at);
    // The other side takes a region only where it stands, and keeps a reserve: the rule the old page's warnings follow, too.
    const next = sought && there && cash - there.need >= AI_SAFETY_BUFFER ? there : undefined;
    return { title: alone ? 'Yes: nobody plays against you.' : !sought ? `Yes: ${foe} does not go after regions in this match.` : next ? `No: ${foe} is there and can take ${atlasRegionName(s, next.i)} on its next turn.` : there ? `For now: ${foe} is there, but it has to earn more first.` : `For now: ${foe} is in ${atlasRegionName(s, at)} and has to travel first.`, blocks: [askFacts(rows.map(row => row.row)), askText(`A larger stake of your own makes it dearer to take. You have to be there to raise it.${pointless}`)], next: [`What will ${foe} do next?`, `What if I put $100 into ${atlasRegionName(s, list[0])}?`, 'What should I do now?'] };
  }
  const trip: KernelMove[] = askTrip(s, region), sites = atlasOpen(s, region).map(site => atlasOffer(s, site, c.bet)), points = s.rules.goal === 'challenges', best3 = Math.max(0, ...sites.map(offer => (points ? offer.chance * atlasPoints(s, offer.site) : offer.worth)));
  if (r.about === 'take') {
    if (kernelHolder(s, region) === 0) return { title: `You hold ${name} already.`, blocks: [askText(`${alone ? '' : `${foe} would need ${atlasCash(kernelStakeToTake(s, 1, region))} to take it. `}${pointless.trim()}`)], next: ['Is my region safe?', 'Which region should I take next?', 'What should I do now?'] };
    const need = atlasTake(s, region), trial = askPlayed(c, '', [...trip, { t: 'stake', region, amount: need }], true), offer = askButton(c, trip[0] ?? { t: 'stake', region, amount: need });
    return {
      title: `${trip.length > 0 ? `Travel to ${name} and stake` : 'Stake'} ${atlasCash(need)}${trip.length > 0 ? '' : ' here'}.`,
      blocks: [askFacts([trip.length > 0 ? askRow('The trip', `${atlasCash(kernelFare(s, 0, region))}, ${atlasActions(s, trip[0])}`) : null, askRow('The stake', `${atlasCash(need)}, 1 action; ${holderOf(region)}`), askRow('Your cash', atlasCash(Math.floor(s.sides[0].cash)))]), askText(trial.said ? `${atlasChange(scene, scene.ahead, trial.said)}${pointless}` : `Not today: ${trial.why}${pointless}`), askDo([offer])],
      offers: [offer], next: ['Which region should I take next?', `Should I go to ${name}?`, 'What should I do now?']
    };
  }
  if (r.about === 'who') return { title: `${name}: ${holderOf(region)}.`, blocks: [askText(`Staked there: you ${atlasCash(s.stakes[region])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + region])}`}.${pointless}`)], next: [`How do I take ${name}?`, 'Which regions do I own?', 'What should I do now?'] };
  const found = kernelMeanFind(s, 0, region), facts = askFacts([
    trip.length > 0 ? askRow('The trip', `${atlasCash(kernelFare(s, 0, region))}, ${atlasActions(s, trip[0])}`) : null, askRow('Open sites', sites.length === 0 ? 'none' : `${sites.length}, the best worth ${points ? `${atlasTenths(best3)} points` : atlasPlus(best3)} on average`),
    trip.length > 0 && found >= 1 ? askRow('What you find', `sells for about ${atlasCash(Math.round(found / 10) * 10)}`) : null, askRow('Held by', holderOf(region)), !alone && s.sides[1].region === region ? askRow(foe, 'is there now') : null
  ]);
  if (trip.length === 0) return { title: `You are in ${name} already.`, blocks: [facts, askText(best?.t === 'travel' ? `I would go on to ${atlasRegionName(s, best.to)}. ${atlasReason(scene, best)}` : `${askLate(s)}${atlasTitle(s, best)} ${atlasReason(scene, best)}`)], ...(best && scene.wait === '' ? { offers: [askButton(c, best)] } : {}), next: ['Where should I go?', 'What are my odds here?', 'What should I do now?'] };
  const wants = best?.t === 'travel' && best.to === region, trial = askPlayed(c, '', trip), offer = askButton(c, trip[0]);
  return {
    title: wants ? `Yes, ${name} is where I would go now.` : trial.said === null ? `Not today.` : sites.length === 0 && !counts ? `No: nothing is open for you in ${name}.` : askVerdict(c, trial.said),
    blocks: [facts, askText(wants ? atlasReason(scene, best) : trial.said === null ? trial.why : scene.wait === '' && best ? `I would rather do this first: ${askButton(c, best).title}. ${atlasReason(scene, best)}` : askStanding(c)), askDo([offer])],
    offers: [offer, ...(best && !wants && scene.wait === '' ? [askButton(c, best)] : [])], next: ['Where should I go?', `How do I take ${name}?`, 'What should I do now?']
  };
}

function askSaySite(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, here = s.sides[0].region, points = s.rules.goal === 'challenges', worth = (offer: AtlasOffer): number => (points ? offer.chance * atlasPoints(s, offer.site) : offer.worth);
  const tell = (offer: AtlasOffer): string => `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points ? ` and ${atlasMany(atlasPoints(s, offer.site), 'point')}` : ''}, worth ${points ? `${atlasTenths(worth(offer))} points` : atlasPlus(offer.worth)}`;
  if (r.about === 'stake') {
    const offer = askSite(c, r) === null ? null : atlasOffer(s, askSite(c, r)!, bet), stakes = atlasStakes(s, scene.stake);
    return { title: offer ? `${atlasCash(offer.move.stake)} on ${t.sites[offer.site].name}.` : `Never more than ${atlasCash(stakes.bet)} at once.`, blocks: [askText(`Stake more when the odds are good and less when they are poor, and never more than about half of your cash: the match is long enough for the average to work for you. The limit for one site is ${atlasCash(Math.max(...stakes.options))}.`), askText('You can choose the most you will stake in the tab of the region.')], next: ['Which plan is best?', 'What happens if I lose?', 'What should I do now?'] };
  }
  if (r.about === 'best' || r.about === 'easy') {
    const all = t.sites.flatMap((site, k) => (s.sides[0].closed[k] || (r.region !== null && site.region !== r.region) ? [] : [atlasOffer(s, k, bet)])).sort((a, b) => (r.about === 'easy' ? b.chance - a.chance : worth(b) - worth(a))).slice(0, 4);
    if (all.length === 0) return askSayFacts(c, { ...r, about: 'season' });
    const rows = all.map(offer => { const at = t.sites[offer.site].region; return askRow(t.sites[offer.site].name, `${atlasRegionName(s, at)}: ${tell(offer)}`, at === here ? { ...askButton(c, offer.move), title: 'Try it' } : { ...askButton(c, { t: 'travel', to: at }), title: 'Travel' }); });
    return { title: `${t.sites[all[0].site].name}, ${r.about === 'easy' ? atlasPercent(all[0].chance) : `worth ${points ? `${atlasTenths(worth(all[0]))} points` : atlasPlus(all[0].worth)}`}.`, blocks: [askFacts(rows), askText(`Fares are not counted here. A site you have won opens again when the season turns.`)], offers: askOffers(rows), next: ['What should I do now?', 'Where should I go?', 'What are my odds here?'] };
  }
  const site = askSite(c, r);
  if (site === null) return { title: `No site is open for you in ${atlasRegionName(s, askWhere(c, r))}.`, blocks: askSayFacts(c, { ...r, about: 'season' }).blocks, next: ['Where should I go?', 'What should I do now?', 'Which site is best?'] };
  const place = t.sites[site], offer = atlasOffer(s, site, bet), there = place.region === here;
  if (s.sides[0].closed[site]) { const won = scene.past.winner(site, 0), day = askNextSeason(s); return { title: `You have won ${place.name} already${won ? `, on day ${won.day}` : ''}.`, blocks: [askText(day === null ? 'It does not open again in this match.' : `It opens again on day ${day}, when the season turns.`)], next: ['Which site is best?', 'Where should I go?', 'What should I do now?'] }; }
  const trip = there ? '' : ` It is in ${atlasRegionName(s, place.region)}, so the trip comes first.`, sure = offer.chance >= 1;
  const certain = `${s.sides[0].who.ability} makes one easy site a day certain, so nothing is at risk.${trip}`;
  if (sure && r.about === 'lose') return { title: 'You cannot lose there today.', blocks: [askText(certain)], next: ['How much should I stake?', 'Which site is best?', 'What should I do now?'] };
  const trial = there && !sure && scene.wait === '' ? askAttempted(c, site) : null;
  if (r.about === 'lose') {
    const again = s.sides[0].who.talents.second > 0 && s.sides[0].abilityLeft >= 1 ? ` ${s.sides[0].who.ability} would give you a second try at once, with better odds.` : '';
    const lost = trial?.lost, chance = lost?.chance ?? null;
    return { title: `You lose ${atlasCash(offer.move.stake)}, and nothing else.`, blocks: [askText(`${place.name} stays open, so you can try again.${again}`), askText(chance !== null && scene.ahead.chance !== null ? `Your win chance would be ${atlasChance(chance)} instead of ${atlasChance(scene.ahead.chance)}. A loss comes up ${atlasPercent(1 - offer.chance)} of the time.` : lost ? `You would be likely to finish with ${atlasAbout(s, lost.end[0])} instead of ${atlasAbout(s, scene.ahead.end[0])}.` : `A loss comes up ${atlasPercent(1 - offer.chance)} of the time.`)], next: ['How much should I stake?', 'What is the safest option?', 'What should I do now?'] };
  }
  const button = askButton(c, there ? offer.move : { t: 'travel', to: place.region }), rows = r.site === null && there ? atlasOpen(s, here).filter(k => k !== site).map(k => atlasOffer(s, k, bet)).map(o => askRow(t.sites[o.site].name, tell(o), { ...askButton(c, o.move), title: 'Try it' })) : [];
  const change = trial?.won && trial.lost && trial.won.chance !== null && scene.ahead.chance !== null ? ` Your win chance: ${atlasChance(scene.ahead.chance)} now, ${atlasChance(trial.won.chance)} if it works, ${atlasChance(trial.lost.chance!)} if not.` : '';
  return {
    title: sure ? `${place.name}: certain to win ${atlasCash(offer.prize)}.` : `${place.name}: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}.`,
    blocks: [askText(sure ? certain : `You stake ${atlasCash(offer.move.stake)} and lose it if it fails, ${atlasPercent(1 - offer.chance)} of the time. Worth ${atlasPlus(offer.worth)} on average.${change}${trip}`), askDo([button]), ...(rows.length > 0 ? [{ kind: 'title' as const, text: 'The other open sites here' }, askFacts(rows)] : [])],
    offers: [button, ...askOffers(rows)], next: ['What happens if I lose?', 'How much should I stake?', 'What is the safest option?']
  };
}

/** How the market moves, from the rule that moves it. */
function askTrend(s: KernelState): { readonly word: string; readonly until: number; readonly share: number } {
  let day = s.day + 1; while ((day - 1) % 3 !== 0) day++;
  return { word: s.trend === 'rising' ? 'rising' : s.trend === 'falling' ? 'falling' : s.trend === 'volatile' ? 'jumping up and down' : 'steady', until: day, share: s.trend === 'rising' ? 0.075 : s.trend === 'falling' ? -0.075 : 0 };
}

function askSayGoods(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, t = s.rules.tables, side = s.sides[0], here = side.region, bag = side.goods.flatMap((units, good) => (units >= 1 ? [[good, Math.floor(units)] as const] : [])), good = r.good, name = good === null ? 'your goods' : t.goods[good];
  const next = ['Where do my goods sell best?', 'Will prices go up?', 'What should I do now?'];
  if (r.about === 'craft' || r.about === 'buy') {
    const all = atlasRecipes(s, scene.wait), paying = all.filter(x => x.ready || x.rate > V101_WORK_WAGE).slice(0, 3), rows = (paying.length > 0 ? paying : all.slice(0, 2)).map(x => x.row), site = Math.max(0, ...atlasOpen(s, here).map(k => atlasOffer(s, k, c.bet).worth));
    return {
      title: paying.length > 0 ? (r.about === 'buy' ? `Parts for ${paying[0].row.label}.` : `${paying[0].row.label} pays best.`) : r.about === 'buy' ? 'Nothing today.' : 'No recipe pays more than plain work today.',
      blocks: [askText(`${r.about === 'buy' ? 'Goods cost more than they sell for, so buying only pays when you make something from them.' : 'A recipe takes one action for every good you buy and one to make it.'}${paying.length > 0 ? ` That brings about ${atlasPlus(paying[0].rate)} for each action.${paying[0].rate < site ? ` The best site here brings ${atlasPlus(site)}.` : ''}` : ''}`), askFacts(rows)], offers: askOffers(rows), next: ['How does crafting work?', 'What should I do now?', 'What is the safest option?']
    };
  }
  if (r.about === 'trend') {
    const { word, until, share } = askTrend(s), shown = (good !== null ? [good] : bag.map(([g]) => g)).filter(g => g < t.priced).slice(0, 4), last = until > s.rules.totalDays - 1, tonight = until === s.day + 1;
    return {
      title: tonight && !last ? 'Nobody can know: a new trend is drawn tonight.' : share > 0 ? `Yes: prices are rising until day ${until - 1}.` : share < 0 ? `No: prices are falling until day ${until - 1}.` : `Not that anybody could tell: prices are ${word}.`,
      blocks: [...(shown.length === 0 ? [] : [askFacts(shown.map(g => { const usual = t.basePrice[g], tomorrow = s.prices[g] + 0.12 * (usual - s.prices[g]) + (until === s.day + 1 ? 0 : share * usual); return askRow(t.goods[g], `${atlasCash(s.prices[g])} today, usually ${atlasCash(usual)}, about ${atlasCash(tomorrow)} tomorrow`); }))]),
        askText(`${last ? 'This trend lasts to the end of the match. ' : tonight ? `Prices are ${word} now. ` : `A new trend is drawn on day ${until}, and nobody can know it. `}Prices always drift back towards their usual level. Money in your hand can be staked today, which is nearly always worth more than waiting for a better price.`)],
      next: ['Should I sell now?', ...next.slice(0, 1), next[2]]
    };
  }
  const carried = good === null ? bag : bag.filter(([g]) => g === good), regions = t.regions.map((_, i) => i).filter(i => atlasRegionKnown(t.regions[i]));
  if (r.about === 'worth' || carried.length === 0) {
    if (good === null) return { title: 'You have nothing to sell.', blocks: [askText('Every trip finds something, and it sells for more in a region that does not produce it.')], next: ['Where should I go?', 'What should I buy?', next[2]] };
    const ranked = regions.map(i => ({ i, price: askPriceIn(s, i, good) })).sort((a, b) => b.price - a.price), top = ranked[0], own = askPriceIn(s, here, good);
    return { title: r.about === 'where' && top.price > own ? `${atlasRegionName(s, top.i)} pays most for ${name}: ${atlasCash(top.price)}.` : r.about === 'sell' ? `You carry no ${name}. It sells for ${atlasCash(own)} here.` : `${name} sells for ${atlasCash(own)} here.`, blocks: [askFacts([askRow('Usually', atlasCash(t.basePrice[good])), top.price > own ? askRow('Best price', `${atlasCash(top.price)} in ${atlasRegionName(s, top.i)}`) : askRow('Best price', 'no region pays more'), askRow('You carry', carried.length > 0 ? atlasMany(carried[0][1], 'unit') : 'none')])], next };
  }
  const total = askSaleIn(s, here, good), ranked = regions.map(i => ({ i, sum: askSaleIn(s, i, good) })).sort((a, b) => b.sum - a.sum), top = ranked[0], rows = ranked.filter(x => x.i !== here).slice(0, 3).map(x => askRow(atlasRegionName(s, x.i), `${atlasCash(x.sum)}, and the trip costs ${atlasCash(kernelFare(s, 0, x.i))}`));
  const goes = best?.t === 'travel' ? best.to : null, wait = goes !== null && askSaleIn(s, goes, good) > total + 1, sales = atlasSales(s).filter(move => good === null || (move.t === 'sell' && move.good === good)), button = sales.length === 1 ? askButtonFor(c, sales[0]) : askButton(c, { t: 'sell', good: 0, units: 1 });
  if (r.about === 'where') return { title: top.sum > total ? `${atlasRegionName(s, top.i)} pays most for ${name}: ${atlasCash(top.sum)}.` : `Here: ${atlasCash(total)}, and nobody pays more.`, blocks: [askFacts([askRow('Here', atlasCash(total), { ...button, title: 'Sell' }), ...rows]), askText('A region pays more for goods it does not produce itself. A trip for the price alone seldom pays.')], offers: [button], next: ['Should I sell now?', 'Will prices go up?', next[2]] };
  return {
    title: wait ? `Take ${good === null ? 'them' : 'it'} along: ${atlasRegionName(s, goes!)} pays ${atlasCash(askSaleIn(s, goes!, good))}.` : `Yes, sell ${good === null ? 'everything' : 'it'}: ${atlasCash(total)} here.`,
    blocks: [askText(wait ? `That is where I would go next anyway. Here ${good === null ? 'they bring' : 'it brings'} ${atlasCash(total)}.` : `Selling uses no action, and the money can be staked today.${top.sum > total + 1 ? ` ${atlasRegionName(s, top.i)} would pay ${atlasCash(top.sum)}, but the trip costs ${atlasCash(kernelFare(s, 0, top.i))}.` : ''}`), askDo([button])], offers: [button], next
  };
}
const askButtonFor = (c: AskTable, sale: KernelMove): AtlasMove => { const blocked = atlasBlocked(c.s, [sale], c.scene.wait); return sale.t !== 'sell' ? askButton(c, sale) : { key: atlasKey(sale), title: `Sell ${atlasGoods(c.s, [[sale.good, sale.units]])}`, detail: atlasCash(atlasSum(kernelSale(c.s, 0, sale.good, sale.units))), ...(blocked === undefined ? {} : { blocked }) }; };

function askSayLoan(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, side = s.sides[0], night = Math.round(LOAN_AMOUNT * LOAN_INTEREST_RATE), due = atlasSum(side.loans.map(kernelLoanDue)), rate = `${Math.round(LOAN_INTEREST_RATE * 100)}%`;
  if (r.about === 'explain') return askExplain(c, 'loan');
  if (r.about === 'owe' || (r.about === 'repay' && side.loans.length === 0)) {
    if (side.loans.length === 0) return { title: side.otherDebt > 0 ? `You owe ${atlasCash(side.otherDebt)}.` : 'You owe nothing.', blocks: [askText(`You could borrow ${atlasCash(LOAN_AMOUNT)} at any time. It costs ${atlasCash(night)} every night.`)], next: ['Should I take a loan?', 'What should I do now?', 'Am I winning?'] };
    const rows = side.loans.map((loan, i) => atlasMoveRow(s, scene.wait, `repay:${i}`, `Loan ${i + 1}`, `${atlasCash(kernelLoanDue(loan))} to pay it back, ${rate} of ${atlasCash(loan.principal ?? loan.amount)} a night until then`, [{ t: 'repay', loan: i }], 'Repay'));
    return { title: `You owe ${atlasCash(due)}.`, blocks: [askFacts(rows)], offers: askOffers(rows), next: ['Should I pay off my loan?', 'What should I do now?', 'Am I winning?'] };
  }
  if (r.about === 'repay') { // the adviser's own rule (mindRepay): as soon as as much again is left
    const pay = mindRepay(s, 0), price = kernelLoanDue(side.loans[kernelCheapestLoan(side)]), one = side.loans.length > 1 ? 'one of them' : 'it', trial = askPlayed(c, 'Repay a loan', [pay ?? { t: 'repay', loan: kernelCheapestLoan(side) }], true), button = askButton(c, trial.moves[0]);
    const cost = side.loans.length > 1 ? `They cost ${atlasCash(night * side.loans.length)} every night.` : `It costs ${atlasCash(night)} every night.`, next = ['How much do I owe?', 'How do I get more money fast?', 'What should I do now?'];
    if (!trial.said) return { title: `You cannot pay ${one} back yet.`, blocks: [askText(`${trial.why} ${cost}`)], next };
    return {
      title: pay ? `Yes, pay ${one} back now.` : `Not yet: pay ${one} back as soon as you have ${atlasCash(2 * price)}.`,
      blocks: [askText(`${cost} ${pay ? `You would keep ${atlasCash(Math.floor(side.cash - price))} for the sites.` : `But only ${atlasCash(Math.floor(side.cash - price))} would be left for the sites, which bring more than the loan costs.`} ${atlasChange(scene, scene.ahead, trial.said)}`), askDo([button])],
      offers: [button], next
    };
  }
  const trial = askTrial(c, { ...r, about: 'borrow' })!, button = askButton(c, trial.moves[0]);
  if (!trial.said) return { title: 'You cannot borrow now.', blocks: [askText(trial.why), askText(`A loan costs ${atlasCash(night)} every night.`)], next: ['How do I get more money fast?', 'What should I do now?', 'Am I winning?'] };
  return {
    title: side.cash < 300 ? 'Only to get back into play.' : 'No, not while you can stake without it.',
    blocks: [askText(`${atlasChange(scene, scene.ahead, trial.said)} That is with the loan paid back as soon as you have twice its price. ${atlasCash(LOAN_AMOUNT)} costs ${atlasCash(night)} every night, so it only pays when it lets you try sites you could not afford.`), askDo([button])],
    offers: [button], next: ['What should I do now?', 'How do I get more money fast?', 'How can I recover?']
  };
}

// ---- What if, which one, and then? -----------------------------------------------------------------------------------

function askSayWhatIf(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, foe, alone } = c;
  if (scene.wait !== '') return askSayMove(c, { ...r, about: '' });
  const trial = askTrial(c, r), next = ['What should I do now?', 'Which plan is best?', alone ? 'Where should I go?' : `What will ${foe} do next?`];
  if (!trial) return r.about === 'sell' ? askSayGoods(c, { ...r, kind: 'goods' }) : r.about === 'repay' ? askSayLoan(c, { ...r, kind: 'loan', about: 'owe' }) : r.about === 'travel' ? askSayRegion(c, { ...r, about: 'go' }) : askSaySite(c, { ...r, about: 'odds' });
  if (r.about === 'try' && trial.moves[0]?.t === 'challenge') return askSaySite(c, { ...r, site: trial.moves[0].site, about: 'odds' });
  if (!trial.said) return { title: `Not today: ${trial.label}.`, blocks: [askText(trial.why)], next };
  const offers = trial.moves.length > 0 ? [trial.moves[0].t === 'sell' && trial.moves.length === 1 ? askButtonFor(c, trial.moves[0]) : askButton(c, trial.moves[0])] : [], blocks: AtlasBlock[] = [], after = trial.after!, cash = Math.floor(after.sides[0].cash);
  if (r.about === 'stake') {
    const stake = trial.moves[trial.moves.length - 1] as Extract<KernelMove, { t: 'stake' }>, name = atlasRegionName(s, stake.region), left = kernelActionsLeft(after, 0);
    const cannot = [cash < MINIMUM_WAGER ? 'any site' : cash < c.bet ? `a stake of ${atlasCash(c.bet)}` : '', cash < RULE_FARE_NEAR ? 'a trip' : '', cash < s.rules.extraPrice ? 'one more action' : ''].filter(x => x !== '');
    blocks.push(askFacts([askRow('Region', `${kernelHolder(after, stake.region) === 0 ? 'yours' : 'still not yours'} with ${atlasCash(after.stakes[stake.region])} staked`), askRow('Cash left', `${atlasCash(cash)}${cannot.length > 0 ? `: not enough for ${atlasList(cannot)}` : ''}`), Number.isFinite(left) ? askRow('Actions left', String(Math.round(left))) : null]));
    if (s.rules.goal !== 'regions' && !s.rules.contest) blocks.push(askText(`This match counts ${atlasGoalWords(s)}. Holding ${name} pays nothing by itself, and ${s.rules.cashOut ? 'half of the stake comes back when you give it up' : 'the stake does not come back'}.`));
  } else if (r.about === 'nothing') blocks.push(askText(`You would leave ${atlasMany(Math.round(Math.min(99, kernelActionsLeft(s, 0))), 'action')} unused. ${best ? `${askButton(c, best).title} is still worth doing.` : 'Nothing is left that pays today.'}`));
  else if (r.about === 'extra') blocks.push(askText(`It costs ${atlasCash(kernelExtraPrice(s, 0))} now, and the price rises each time. It pays when a good site is open and no action is left.`));
  else if (r.about === 'work') blocks.push(askText(`Work brings ${atlasCash(V101_WORK_WAGE)} for one action.${best && best.t !== 'work' ? ` ${askButton(c, best).title} is worth more on average.` : ''}`));
  else if (r.about === 'sell') blocks.push(askText(`You would have ${atlasCash(cash)}. Selling uses no action, so the money can be staked today.`));
  else if (r.about === 'borrow') return askSayLoan(c, { ...r, kind: 'loan' });
  else if (r.about === 'travel' && r.region !== null) return askSayRegion(c, { ...r, kind: 'region', about: 'go' });
  if (offers.length > 0) blocks.push(askDo(offers));
  return { title: `${trial.label}? ${atlasChange(scene, scene.ahead, trial.said)}`, blocks, offers, next };
}

function askSayCompare(c: AskTable, r: AskRequest): AskSaid {
  const next = ['Why?', 'What should I do now?', 'What is the safest option?'];
  if (c.scene.wait !== '' && r.about === 'moves') return askSayMove(c, { ...r, about: '' });
  if (r.about === 'moves') {
    const trials = r.options.map(option => askTrial(c, option)).filter((x): x is AskTrial => x !== null), ready = trials.filter(trial => trial.said !== null), off = trials.filter(trial => trial.said === null);
    if (ready.length < 2) return ready.length === 1 && off.length === 1 ? { title: `${ready[0].label}: the other one cannot be done now.`, blocks: [askText(off[0].why), askText(atlasChange(c.scene, c.scene.ahead, ready[0].said!)), askDo([askButton(c, ready[0].moves[0])])], offers: [askButton(c, ready[0].moves[0])], next } : askSayMove(c, { ...r, about: '' });
    return { ...askRanked(c, ready.map(trial => ({ name: trial.label, said: trial.said!, moves: trial.moves })), name => name, ASK_RANKING), next };
  }
  return { ...atlasCompare(c.scene), next };
}

function askSayPlan(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { ahead } = scene, count = ahead.ahead.length - 1, days = r.days ?? 5;
  // "In five days" is five nights away; "the next five days" begin today.
  const at = Math.max(0, Math.min(count, r.about === 'amount' ? days : days - 1)), day = s.day + at, lead = ahead.ahead[at], sides = ahead.sides[at], last = at >= count;
  const outlook = !lead || !sides ? [] : [askFacts([askRow('You', `likely ${atlasAbout(s, sides[0])}`), alone ? null : askRow(foe, `likely ${atlasAbout(s, sides[1])}`), askRow(alone ? 'Range' : 'Your lead', `${alone ? '' : `likely ${atlasAbout(s, lead[1], true)}, `}8 in 10 ${atlasBetween(s, lead, !alone)}`)])];
  if (r.about === 'amount' && sides) return { title: `About ${atlasAbout(s, sides[0])} at the end of day ${day}.`, blocks: [...outlook, askText(`${last ? 'That is the last day of the match. ' : ''}You have ${atlasValue(s, Math.floor(ahead.now[0]))} now. This is a forecast with average luck, played on as well as so far.`)], next: ['What is the plan for the next five days?', 'Which plan is best?', 'What should I do now?'] };
  const { steps, brings, until } = atlasSteps(s, scene.stake, Math.min(5, at + 1), 40), money = s.rules.goal === 'money' || s.rules.goal === 'netWorth';
  const byDay = [...new Set(steps.map(step => step.when))].map(when => `${when}: ${steps.filter(step => step.when === when).map(step => (step.detail ? `${step.title} (${step.detail})` : step.title)).join(', ')}`);
  const wins = r.about === 'win' ? [askText(askGoal(c))] : [];
  return {
    title: r.about === 'win' ? `Finish with more ${atlasGoalWords(s)} than ${alone ? 'you have now' : foe}.` : `The plan until day ${until}${Math.round(brings) !== 0 ? `: ${atlasValue(s, money ? Math.round(brings / 10) * 10 : brings, true)} on average` : ''}.`,
    blocks: [...wins, ...(byDay.length > 0 ? [{ kind: 'log' as const, rows: byDay }] : []), ...(outlook.length > 0 ? [{ kind: 'title' as const, text: last ? 'The likely finish' : `The outlook for the end of day ${day}` }, ...outlook] : []), askText('The plan is worked out again after every move: a site that fails or a lucky find changes it.')],
    next: ['Which plan is best?', 'What should I do now?', alone ? 'Where did my money go?' : 'How can I recover?']
  };
}

/** Ways to get back into the match, the risky ones included. */
function askSayRecover(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone } = c, here = s.sides[0].region, loan = s.sides[0].cash < 300 && s.sides[0].loans.length === 0 ? askTrial(c, { ...r, about: 'borrow' }) : null; // almost broke: a loan is the risky way back
  const ways: Array<{ name: string; said: AskOutcome; moves?: readonly KernelMove[] }> = [
    { name: 'Move when it pays', said: askOutcome(scene.ahead) },
    { name: 'Bigger stakes', said: askOutcome(scene.foresee(s, { ...MIND_STEADY, nerve: 1.8, low: 0.35, high: 0.75 })) },
    { name: 'More actions a day', said: askOutcome(scene.foresee(s, { ...MIND_STEADY, extra: 0.8 })) },
    ...(loan?.said ? [{ name: `Borrow ${atlasCash(LOAN_AMOUNT)} first`, said: loan.said, moves: loan.moves }] : []),
    ...(atlasOpen(s, here).length > 0 ? [{ name: `Finish ${atlasRegionName(s, here)} first`, said: askOutcome(scene.foresee(s, { ...MIND_STEADY, home: here })) }] : []),
    { name: 'Small stakes only', said: askOutcome(scene.foresee(s, { ...MIND_STEADY, low: 0.1, high: 0.1, cap: 200 })) }
  ];
  const rank = (x: AskOutcome): number => (alone ? x.end[0] : x.chance!), top = [...ways].sort((a, b) => rank(b.said) - rank(a.said)).slice(0, 3), said = askRanked(c, top, name => `Your best way back is "${name}"`, loan?.said ? `Bigger stakes and extra actions win more and lose more. A loan costs ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} every night: pay it back as soon as you have twice its price.` : 'Bigger stakes and extra actions win more and lose more: they help most when you are far behind. Small stakes help when you are ahead.');
  const now = scene.ahead.chance ?? 0, best = top[0].said.chance ?? 0, lead = atlasLead(s, scene.rival);
  const title = alone ? said.title : best - now >= 0.02 ? `"${top[0].name}" helps most: from ${atlasChance(now)} to ${atlasChance(best)}.` : now >= 0.5 ? `You are the favourite: ${atlasChance(now)} to win.` : `No plan changes much: your win chance is ${atlasChance(now)}.`;
  return { ...said, title, next: ['What should I do now?', lead === 0 ? 'Am I winning?' : `Why am I ${lead > 0 ? 'ahead' : 'behind'}?`, 'How much should I stake?'] };
}

function askSayHandover(c: AskTable, r: AskRequest): AskSaid {
  const playing = c.scene.wait === 'Co-Pilot is playing for you';
  if (r.about === 'status' && !playing) return { ...askSayHandover(c, { ...r, about: 'on' }), title: 'Nothing: you are playing yourself.' };
  if (r.about === 'off') return playing ? { title: 'Take back control?', blocks: [askText('The Co-Pilot stops at once, and the rest of the day is yours.'), askDo([{ key: 'take-over', title: 'Take over' }])], offers: [{ key: 'take-over', title: 'Take over' }], next: ['Am I winning?', 'What should I do now?'] } : { title: 'You are playing yourself.', blocks: [askText('Nobody plays for you at the moment.')], next: ['Play for me', 'What should I do now?', 'Am I winning?'] };
  if (playing) return { title: 'The Co-Pilot is playing for you now.', blocks: [askText('You can take back control at any time.'), askDo([{ key: 'take-over', title: 'Take over' }])], offers: [{ key: 'take-over', title: 'Take over' }], next: ['Am I winning?', 'What happened last?'] };
  const open: AtlasMove = { key: 'menu:copilot', title: 'Open the Co-Pilot' };
  return { title: 'The Co-Pilot can play for you.', blocks: [askText('You choose how much it may do, from one move that you confirm to whole days. It keeps to the limits you set, and you can take back control at any time.'), askDo([open])], offers: [open], next: ['What should I do now?', 'What is the plan for the next five days?', 'Am I winning?'] };
}

// ---- Plain facts and rules -------------------------------------------------------------------------------------------

/** What decides the match. */
function askGoal({ s, foe, alone }: AskTable): string {
  const last = s.rules.totalDays - 1, what = { money: 'Cash minus loans', netWorth: 'Cash, goods, investments and equipment minus loans', regions: 'The number of regions held by the larger stake', challenges: 'The points of the sites you win' }[s.rules.goal];
  return `${what} count${s.rules.goal === 'money' || s.rules.goal === 'regions' ? 's' : ''} on the evening of day ${last}.${alone ? '' : ` Whoever has more wins.${s.rules.mercy ? ` The match ends earlier when one side has five times as much as the other for ${MERCY_STREAK_DAYS} nights in a row, or runs out of money.` : ` ${foe} or you can also lose by running out of money.`}`}`;
}

function askSayFacts(c: AskTable, r: AskRequest): AskSaid {
  const { s, alone, foe } = c, side = s.sides[0], t = s.rules.tables, last = s.rules.totalDays - 1, turn = askNextSeason(s), next = ['Am I winning?', 'What should I do now?', 'What is the plan for the next five days?'], open = t.sites.filter((_, k) => !side.closed[k]).length;
  switch (r.about) {
    case 'days': return { title: s.over ? 'The match is over.' : `${atlasMany(last - s.day + 1, 'day')} left, today included.`, blocks: [askText(`It is day ${Math.min(s.day, last)} of ${last}.${turn === null ? '' : ` The season turns on day ${turn}.`}`)], next };
    case 'day': return { title: `Day ${Math.min(s.day, last)} of ${last}, ${t.seasons[s.season]}.`, blocks: [askText(`${t.weathers[s.weather] ?? ''} today.${turn === null ? '' : ` The season turns on day ${turn}, and every site opens again.`}`.trim())], next };
    case 'actions': return { title: !s.rules.limited ? 'This match has no limit on actions.' : `${kernelActionsLeft(s, 0)} of ${s.rules.actions[0] + side.granted} actions left today.`, blocks: [askText(`${s.rules.extraAllowed && s.rules.limited ? `One more costs ${atlasCash(kernelExtraPrice(s, 0))} now. ` : ''}Selling, borrowing and paying back take none.`)], next: ['Do I need more actions?', next[1], next[0]] };
    case 'goal': return { title: `This match counts ${atlasGoalWords(s)}.`, blocks: [askText(askGoal(c)), askText(askStanding(c))], next: ['Which plan is best?', next[1], next[0]] };
    case 'cash': return { title: `You have ${atlasCash(Math.floor(side.cash))} in cash.`, blocks: [askFacts([atlasSales(s).length > 0 ? askRow('Goods', `sell for ${atlasCash(atlasBagWorth(s))} here`) : null, kernelDebt(side) > 0 ? askRow('Loans', `you owe ${atlasCash(kernelDebt(side))}`) : null, askRow('Net worth', atlasCash(Math.floor(kernelGoalValue(s, 0, 'netWorth')))), alone ? null : askRow(foe, `${atlasCash(Math.floor(s.sides[1].cash))} in cash`)])], next: ['Where did my money go?', 'How do I get more money fast?', next[0]] };
    case 'bag': { const rows = side.goods.flatMap((units, good) => (units >= 1 ? [askRow(atlasGoods(s, [[good, Math.floor(units)]]), `sells for ${atlasCash(atlasSum(kernelSale(s, 0, good, Math.floor(units))))} here`)] : [])); return { title: rows.length > 0 ? `You carry ${atlasMany(Math.floor(side.held), 'item')}.` : 'Your bag is empty.', blocks: rows.length > 0 ? [askFacts(rows)] : [askText('Every trip finds something to sell.')], next: ['Should I sell now?', 'Where do my goods sell best?', next[1]] }; }
    case 'weather': return { title: `${t.weathers[s.weather] ?? 'Average weather'} today.`, blocks: [askText(`Weather changes the odds of some sites and the price of trips for one day.${t.weatherFare[s.weather] && t.weatherFare[s.weather] !== 1 ? ` Trips cost ${Math.round(Math.abs(t.weatherFare[s.weather] - 1) * 100)}% ${t.weatherFare[s.weather] > 1 ? 'more' : 'less'} today.` : ' Trips cost the usual price today.'} Nobody knows tomorrow's weather.`)], next: ['Which site is best?', next[1], next[0]] };
    case 'level': return { title: `You are level ${side.level}, with ${Math.floor(side.xp)} of ${side.level * 100} points to the next.`, blocks: [askFacts([askRow('Abilities', `strength ${side.stats[0]}, charisma ${side.stats[1]}, luck ${side.stats[2]}, intelligence ${side.stats[3]}`), askRow('Wins in a row', String(side.streak)), askRow(side.who.ability, side.abilityLeft >= 1 ? `${side.abilityLeft} left today` : 'used up today')]), askText('Every level adds 1 to every ability and 2 points to every chance; some levels bring a mastery.')], next: ['How do masteries work?', 'Which site is best?', next[1]] };
    default: return { title: `${t.seasons[s.season]} until day ${turn === null ? last : turn - 1}.`, blocks: [askText(turn === null ? 'This is the last season: sites you have won stay closed.' : `The season turns on day ${turn}, and every site you have won opens again.`), askText(`${atlasMany(open, 'site')} of ${t.sites.length} are open for you now.`)], next: ['Which site is best?', 'Where should I go?', next[1]] };
  }
}

/** How a part of the game works, with this match's own numbers. */
function askExplain(c: AskTable, topic: string): AskSaid {
  const { s, foe, alone } = c, side = s.sides[0], who = side.who, percent = (n: number): string => `${Math.round(n * 100)}%`, next = ['What should I do now?', 'How do I win?', 'Am I winning?'];
  const say = (title: string, ...texts: string[]): AskSaid => ({ title, blocks: texts.map(askText), next }), manual = (id: string): AskSaid => { const entry = MECHANICS_DIRECTORY_ENTRIES.find(e => e.id === id)!; return { ...say(`${entry.title}.`, entry.body), blocks: [askText(entry.body), askDo([{ key: 'menu:help', title: 'Open Help' }])] }; };
  switch (topic) {
    case 'streak': return say('Wins in a row pay more.', `Three wins in a row add ${percent(RULE_STREAK_PAY[3])}, five add ${percent(RULE_STREAK_PAY[5])}, ten add ${percent(RULE_STREAK_PAY[10])}. One loss ends the row. You have ${side.streak} now.`);
    case 'mastery': return say('Winning the same site again pays more, and levels bring perks.', `The second win at a site adds ${percent(RULE_MASTERY_PAY[2])}, the third ${percent(RULE_MASTERY_PAY[3])}, the fourth ${percent(RULE_MASTERY_PAY[4])}.`, `${who.name}: ${atlasList(who.masteries.map(([level, , name]) => `${name} at level ${level}`))}. You are level ${side.level}.`);
    case 'level': return askSayFacts(c, { ...ASK_NO_REQUEST, about: 'level' });
    case 'season': return askSayFacts(c, { ...ASK_NO_REQUEST, about: 'season' });
    case 'weather': return askSayFacts(c, { ...ASK_NO_REQUEST, about: 'weather' });
    case 'win': return askSayFacts(c, { ...ASK_NO_REQUEST, about: 'goal' });
    case 'actions': return askSayFacts(c, { ...ASK_NO_REQUEST, about: 'actions' });
    case 'loan': return say(`${atlasCash(LOAN_AMOUNT)} now, ${percent(LOAN_INTEREST_RATE)} every night.`, `Each loan costs ${atlasCash(Math.round(LOAN_AMOUNT * LOAN_INTEREST_RATE))} a night from your cash until you pay it back. You can have ${MAX_ACTIVE_LOANS} at a time, and what you owe is taken off your score.`);
    case 'luck': return say('The dice are the same for both sides.', `Every attempt is rolled at the odds you see. The dice of a match are fixed when it starts, so nobody can bend them later, and the same match played the same way ends the same way.`, 'A win pays more the lower the odds are, so a hard site is not a bad site.');
    case 'ability': return say(`${who.name}: ${who.ability}.`, `${[who.talents.sure > 0 ? `Once a day a site of difficulty ${who.talents.sure} or less is a sure win.` : '', who.talents.second > 0 ? `After a loss you may try the same site again at once, with ${Math.round(who.talents.second * 100)} points better odds.` : '', who.talents.chance > 0 ? `Every chance is ${Math.round(who.talents.chance * 100)} points better.` : '', who.talents.prize > 1 ? `Wins pay ${percent(who.talents.prize - 1)} more.` : '', who.talents.sale > 1 ? `Goods sell for ${percent(who.talents.sale - 1)} more.` : '', who.talents.fare < 1 ? `Trips cost ${percent(1 - who.talents.fare)} less.` : '', who.talents.find > 0 ? `Trips find ${percent(who.talents.find)} more.` : '', who.talents.xp > 1 ? `You learn ${percent(who.talents.xp - 1)} faster.` : ''].filter(x => x !== '').join(' ')}`, `${side.abilityLeft >= 1 ? `${atlasMany(side.abilityLeft, 'use')} left today.` : 'Used up for today.'}`);
    case 'regions': return say(s.rules.goal === 'regions' ? 'This match counts regions.' : `Regions do not decide this match: it counts ${atlasGoalWords(s)}.`, `The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least. You stake where you stand, for one action.${alone ? '' : ` ${foe} takes it back by staking more.`}`, ...(s.rules.goal === 'regions' ? [] : ['Before a match starts you can choose what it counts: Settings, "How to win".']));
    case 'stake': return askSaySite(c, { ...ASK_NO_REQUEST, about: 'stake' });
    case 'travel': return say('A trip costs money and an action, and finds something to sell.', `A region next door costs ${atlasCash(RULE_FARE_NEAR)}, one farther away ${atlasCash(RULE_FARE_FAR)}, Tasmania ${atlasCash(RULE_FARE_TASMANIA)}, before weather, season and your own discounts. The map shows today's price of every trip.`);
    case 'prices': return say('Prices change every night.', `Every third day a new trend is drawn: steady, rising, falling or jumping. Selling several of one good at once lowers its price for a while, and a region pays more for goods it does not produce. Selling uses no action.`);
    case 'craft': return say('Buy the parts, then make it.', `Every part takes one action to buy, and making it takes one more. It succeeds ${percent(Math.min(1, who.craftChance))} of the time, and what you make can be sold like other goods.`, `The Workshop is in the tab of the region where you stand, under "More you can do here".`);
    case 'chance': return say('The win chance plays the match on to the last day.', `The game works out how both sides are likely to go on from here, from what everybody can see, and how far luck can push the result. ${askStanding(c)}`, 'It is an estimate. Of ten matches with a chance of 70%, about seven are won.');
    case 'sites': return say('A site is a wager on yourself.', `You stake money. A win pays it back with a prize, which is larger the lower the odds are; a loss costs the stake. A site you have won opens again when the season turns.`, 'Odds grow with your level and the ability that fits, and change with weather and season.');
    case 'fog': return say('With fog of war on, assistants only use what you could have seen.', 'It hides nothing on the play screen. It is a setting, and off unless you switch it on.');
    case 'guardian': return say('Guardian warns before a serious mistake.', 'It checks moves that the Co-Pilot or an automation wants to make, and your own when you ask for that. It never plays by itself. You choose in the settings how strict it is.');
    case 'copilot': return askSayHandover(c, { ...ASK_NO_REQUEST, about: 'on' });
    case 'equipment': return say('Equipment helps your moves for the rest of the match.', 'It is an optional rule. When it is on, the shop is in the menu. Each piece has its price and says what it changes.');
    case 'sabotage': return say('Sabotage hurts the other side for a few days.', 'It is an optional rule. When it is on, it is in the menu, and the rival may use it too.');
    case 'team': return { ...say(alone ? 'You play this match alone.' : `It is you against ${foe}: there is no team in this match.`, 'The Co-Pilot can play some of your moves for you, within limits you set.'), next: ['Play for me', ...next.slice(0, 2)] };
    case 'investments': return manual('infrastructure');
    case 'contracts': return manual('contracts');
    case 'diplomacy': return manual('rivals');
    case 'projects': return { ...manual('infrastructure'), title: `Projects need capital: you have ${atlasCash(Math.floor(side.cash))}.` };
    default: return { ...askSayUnknown(c, ASK_NO_REQUEST) };
  }
}

export const ASK_NO_REQUEST: AskRequest = { kind: 'unknown', about: '', region: null, good: null, site: null, amount: null, days: null, options: [], of: null, words: '' };

function askSayUnknown(c: AskTable, r: AskRequest): AskSaid {
  const hint = r.region !== null ? [`Should I go to ${atlasRegionName(c.s, r.region)}?`] : r.good !== null ? [`Where can I sell ${c.s.rules.tables.goods[r.good]}?`] : r.site !== null ? [`What are my odds at ${c.s.rules.tables.sites[r.site].name}?`] : [];
  const search: AtlasBlock[] = r.words === '' ? [] : [{ kind: 'moves', rows: [{ key: `find:${r.words}`, title: 'Search settings and screens', style: 'plain' }] }];
  return { title: 'I am not sure what you mean.', blocks: [askText('I know the rules, everything that has happened in this match, and what is likely to come. Try one of the questions below.'), ...search], next: [...hint, 'What should I do now?', 'Am I winning?', ...(c.alone ? ['How do I win?'] : [`What will ${c.foe} do next?`])].slice(0, 3) };
}

const ASK_SPEAKERS: Readonly<Record<AskKind, (c: AskTable, r: AskRequest) => AskSaid>> = {
  move: askSayMove, standing: askSayStanding, why: askSayWhy, money: askSayMoney, rival: askSayRival, region: askSayRegion, site: askSaySite, goods: askSayGoods, loan: askSayLoan, whatif: askSayWhatIf, compare: askSayCompare, plan: askSayPlan,
  recover: askSayRecover, handover: askSayHandover, facts: askSayFacts, explain: (c, r) => askExplain(c, r.about), last: askSayLast, others: askSayOthers, pick: askSayPick, because: askSayBecause, unknown: askSayUnknown
};
/** What can still be answered when the match is over. */
const ASK_AFTER: ReadonlySet<AskKind> = new Set<AskKind>(['standing', 'why', 'money', 'rival', 'last', 'facts', 'explain', 'because', 'unknown']);

/** The moves on the screen when no typed question is open: those in the open answer, or the adviser's own. */
export function askOffered(adviser: AtlasAdviser, best: AtlasMove | null): readonly AtlasMove[] {
  const inside = (adviser.answer?.blocks ?? []).flatMap(block => (block.kind === 'moves' ? [...block.rows] : block.kind === 'facts' ? askOffers(block.rows) : []));
  return inside.length > 0 ? inside : best ? [best] : [];
}

/** Answers a request about this match. `offered` = the moves of the answer before. */
export function askAnswer(scene: AtlasScene, request: AskRequest, best: KernelMove | null, offered: readonly AtlasMove[] = []): AskReply {
  const { s, rival } = scene, c: AskTable = { scene, s, bet: atlasStakes(s, scene.stake).bet, best, alone: rival === '', foe: rival || 'the other side', offered };
  const said = s.over && (!ASK_AFTER.has(request.kind) || (request.kind === 'rival' && request.about === 'next')) ? { ...askSayStanding(c, request) } : ASK_SPEAKERS[request.kind](c, request);
  return { title: said.title, blocks: said.blocks, offers: said.offers ?? [], next: (said.next ?? []).slice(0, 3) };
}
