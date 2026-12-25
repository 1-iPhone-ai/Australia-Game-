// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { V101_WORK_WAGE } from '../game/advice/advice-you-can-trust';
import { kernelCopy, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelAsked, kernelDecision } from '../kernel/decisions';
import { kernelActionsLeft, kernelDebt, kernelGoalValue, type KernelMove, kernelPlay, kernelRefusal, kernelSale, kernelStakeLimit, kernelWorth } from '../kernel/play';
import { kernelExpect, kernelExpectNight, type KernelSpread } from '../kernel/expect';
import { MIND_GOAL, mindHoldWorth } from './goal';
import { mindFights, mindGroundScore, mindGroundStakes } from './ground';
import { MIND_STEADY, mindAgain, mindBet, mindBorrow, mindChallenge, mindForage, mindRepay, type MindStyle, mindSurvey } from './forage';
import { MIND_SOLITARY, mindMapPays, mindOneStep, type MindReach } from './contend';
import { mindLastNight, mindValue } from './outlook';
import { mindPlans } from './rival';
// </imports>
// Looking ahead. Every first move that makes sense is carried out on averages; then both sides play on for some evenings like
// steady players, and every evening is valued. The average over the evenings decides, because a single one hangs on the road
// the steady players happen to take. Nothing is rolled, and it knows only what is on the table.

/** How far a player looks ahead, and whom it expects to meet. */
export interface MindSight {
  /** Weight of every evening that is looked at, tonight first. Empty: it does not look ahead. */
  readonly evenings: readonly number[];
  /** Another move than the steady player's has to be better by this share of the largest stake. */
  readonly sure: number;
  /** How the player itself goes on after the move, today and later, and what it reads of the other side while it does. */
  readonly today: MindReach;
  readonly later: MindReach;
  /** It thinks of the days to come one step at a time instead of counting what waits elsewhere. */
  readonly short?: boolean;
  /** In the last days its lead counts: behind it welcomes moves that leave more to the dice, ahead it avoids them. 1 = as much as its chance to win says. */
  readonly risk: number;
}
export const MIND_FAR: MindSight = { evenings: [0.5, 0.3, 0.2], sure: 0, today: MIND_SOLITARY, later: MIND_SOLITARY, risk: 1 };

/** The next move without looking ahead: of a player who counts what waits elsewhere, or of one who sees a single step. */
export const mindUsual = (s: KernelState, seat: KernelSeat, style: MindStyle, reach: MindReach, short: boolean): KernelMove | null =>
  short ? mindRepay(s, seat) ?? mindBorrow(s, seat) ?? mindOneStep(s, seat, style) : mindForage(s, seat, style, undefined, reach);

/** One side's day on averages, as a steady player of this style plays it. */
export function mindPlayDay(s: KernelState, seat: KernelSeat, style: MindStyle, reach: MindReach, spread: KernelSpread, short = false): void {
  for (let n = 0; n < 60; n++) { const move = mindUsual(s, seat, style, reach, short); if (move === null) return; kernelExpect(s, seat, move, spread); }
}

/** What a dollar in hand brings by the end of the match, in each season: early money still grows. */
export const MIND_GROWS = [2, 1.35, 1.02, 1];

/** In a match for points a dollar counts this little beside them, and another move than the usual one has to be better by at least `sure` largest stakes. */
export const MIND_LAST = { coin: 0.3, sure: 0.5 };
/** Risks follow the position in the last days only. Before them the dice of a single day say next to nothing about the end, and somebody who gambles because of a lead throws good moves away (measured: it wins 27 instead of 46 matches in a hundred). */
const MIND_DARING_DAYS = 2;

/**
 * On a contested map the first dollars are worth more than the others: without them there is nothing to stake, to back or to travel with. So many
 * times its usual worth more counts a dollar up to the price of one backing and one full stake. Averages do not show it, because they never lose everything.
 */
export const MIND_POOR = { worth: 2 };

/** What an evening is worth to a side, in dollars: the lead in cash, what the map as it stands will still pay both, and what the match counts besides money. Where the sides fight over regions with money there is a scale of its own: only which evening is better counts. */
export function mindEvening(s: KernelState, seat: KernelSeat): number {
  if (mindFights(s)) return 1e4 * mindGroundScore(s, seat);
  const other: KernelSeat = seat === 0 ? 1 : 0, mine = s.sides[seat], theirs = s.sides[other], left = s.rules.totalDays - s.day, over = left <= 1, { goal } = s.rules;
  let worth = (mine.cash - kernelDebt(mine) - theirs.cash + kernelDebt(theirs)) * (over ? 1 : MIND_GROWS[s.chapter] ?? 1);
  if (!over && s.rules.contest) { const pays = mindMapPays(s, left), last = pays[pays.length - 1]; worth += last[seat] - last[other]; }
  if (!over && s.rules.contest && mindPlans(s)) { const enough = s.rules.contest.cap[s.chapter] + s.rules.contest.backing[s.chapter]; worth += MIND_POOR.worth * (MIND_GROWS[s.chapter] ?? 1) * (Math.min(enough, mine.cash - kernelDebt(mine)) - Math.min(enough, theirs.cash - kernelDebt(theirs))); }
  if (goal === 'netWorth') worth += kernelWorth(s, seat) - mine.cash - kernelWorth(s, other) + theirs.cash;
  if (goal === 'challenges') worth = worth * MIND_LAST.coin + (kernelGoalValue(s, seat, goal) - kernelGoalValue(s, other, goal)) * MIND_GOAL.point;
  if (goal === 'regions') worth += (mindValue(s, seat, left) - mindValue(s, other, left)) * Math.max(mindHoldWorth(s, seat), mindHoldWorth(s, other));
  return worth;
}

const mindSame = (a: KernelMove | null, b: KernelMove | null): boolean => (a === null || b === null ? a === b : a.t === b.t && ('site' in a ? a.site === (b as typeof a).site : 'to' in a ? a.to === (b as typeof a).to : 'region' in a ? a.region === (b as typeof a).region && ('amount' in a ? a.amount === (b as typeof a).amount : true) : 'option' in a ? a.option === (b as typeof a).option : true));

/** Every first move worth a look, with the stake a steady player puts on it. Null = the day ends here; only when no action is left. */
function mindMoves(s: KernelState, seat: KernelSeat, style: MindStyle): Array<KernelMove | null> {
  const side = s.sides[seat], t = s.rules.tables, here = side.region, c = s.rules.contest, asked = kernelAsked(s), sure = side.abilityLeft >= 1 ? side.who.talents.sure : 0;
  const list: Array<KernelMove | null> = [];
  if (asked && side.answer === undefined) { for (let option = 0; option < kernelDecision(asked).options.length; option++) list.push({ t: 'decide', option }); return list.filter(move => kernelRefusal(s, seat, move!) === null); }
  mindSurvey(s, seat, style, sure);
  for (const site of t.sitesIn[here]) if (side.closed[site] < 0.5 && mindBet[site] >= MINIMUM_WAGER) list.push(mindChallenge(s, side, site, sure));
  if (!side.mods.grounded) for (let to = 0; to < t.regions.length; to++) if (to !== here && to !== style.avoid) list.push({ t: 'travel', to });
  if (c && c.lead > 0) list.push({ t: 'back', region: here });
  if (c && c.owners > 0) list.push({ t: 'invest', region: here });
  list.push(...mindGroundStakes(s, seat));
  if (kernelActionsLeft(s, seat) < 1) list.push({ t: 'extra' }); else list.push({ t: 'work' });
  const open = list.filter(move => kernelRefusal(s, seat, move!) === null);
  if (kernelActionsLeft(s, seat) < 1) open.push(null);
  return open;
}

/** Whether a side still has $50 tonight when this move goes wrong, with wages for every action that is left then and the bag sold. Null = the day ends now. */
function mindLasts(s: KernelState, seat: KernelSeat, move: KernelMove | null): boolean {
  const c = kernelCopy(s), side = c.sides[seat]; if (move && !kernelPlay(c, seat, move, () => 0.999999).ok) return false;
  if (move) side.cash += V101_WORK_WAGE * Math.floor(Math.max(0, kernelActionsLeft(c, seat)));
  for (let good = 0; good < side.goods.length; good++) { const units = Math.floor(side.goods[good]); if (units >= 1) for (const price of kernelSale(c, seat, good, units)) side.cash += price; }
  side.goods.fill(0); side.held = 0; kernelExpectNight(c); return side.cash >= BANKRUPTCY_THRESHOLD;
}
/**
 * This move, or the one that keeps the side in the match. A third night in a row below $50 loses it at once, and no average shows that: before
 * such a night nothing is risked while wages, or else a loan, can prevent it.
 */
export function mindStaysIn(s: KernelState, seat: KernelSeat, move: KernelMove | null): KernelMove | null {
  if (s.sides[seat].brokeNights < BANKRUPTCY_STREAK_DAYS - 1 || !mindPlans(s) || mindLasts(s, seat, move)) return move;
  return ([{ t: 'work' }, { t: 'borrow' }] as const).find(one => kernelRefusal(s, seat, one) === null && mindLasts(s, seat, one)) ?? move;
}

/**
 * The next move of a player who looks ahead, or null to end the turn. `foe` = how the other side is expected to play. What is
 * no real choice (selling, a loan, the second try) is left to the steady player, whose move also stays when nothing is better.
 * `never` = moves it must not choose while there is another one.
 */
export function mindLook(s: KernelState, seat: KernelSeat, sight: MindSight = MIND_FAR, style: MindStyle = MIND_STEADY, foe: MindStyle = MIND_STEADY, never: ((move: KernelMove) => boolean) | null = null): KernelMove | null {
  const short = sight.short === true, usual = mindAgain(s, seat) ?? mindUsual(s, seat, style, sight.today, short);
  if (sight.evenings.length === 0 || (usual && (usual.t === 'sell' || usual.t === 'repay' || usual.t === 'borrow' || (usual.t === 'challenge' && usual.retry)))) return usual;
  const moves = mindMoves(s, seat, style);
  if (!moves.some(move => mindSame(move, usual))) moves.push(usual);
  if (moves.length < 2) return moves[0];
  const other: KernelSeat = seat === 0 ? 1 : 0, strict: KernelSpread = { v: [0, 0], strict: true }, soft: KernelSpread = { v: [0, 0] };
  const found = moves.map((move): { readonly move: KernelMove | null; readonly worth: number; readonly dice: number } => {
    const c = kernelCopy(s), today: KernelSpread = { v: [0, 0], strict: true };
    if (move) { kernelExpect(c, seat, move, today); mindPlayDay(c, seat, style, sight.today, today, short); }
    if (seat === 0 && s.rules.duel) mindPlayDay(c, 1, foe, sight.later, strict, short);
    mindLastNight(c);
    let worth = 0;
    for (let n = 0; n < sight.evenings.length; n++) {
      if (n > 0 && c.day + 1 < c.rules.totalDays) {
        kernelExpectNight(c);
        for (const who of [0, 1] as const) if (who === seat || s.rules.duel) mindPlayDay(c, who, who === other ? foe : style, sight.later, soft, short);
        mindLastNight(c);
      }
      worth += sight.evenings[n] * mindEvening(c, seat);
    }
    return { move, worth, dice: today.v[seat] };
  });
  const points = s.rules.goal === 'challenges', own = found.find(x => mindSame(x.move, usual))!, unit = points ? MIND_GOAL.point : MIND_GROWS[s.chapter] ?? 1;
  // What the dice leave open until the end: about as much every day as today, for both sides. A move that leaves more open is worth more to a side that is behind.
  const left = Math.max(1, s.rules.totalDays - s.day), open = 2 * left * Math.max(1, own.dice), tilt = left > MIND_DARING_DAYS || mindFights(s) ? 0 : -sight.risk * Math.max(-2, Math.min(2, own.worth / unit / Math.sqrt(open))) / (2 * Math.sqrt(open)) * unit;
  const value = (x: (typeof found)[number]): number => x.worth + tilt * (x.dice - own.dice);
  const may = never ? [...found].sort((a, b) => value(b) - value(a)).find(x => x.move === null || !never(x.move)) : undefined, best = may ?? found.reduce((a, b) => (value(b) > value(a) ? b : a)), margin = points ? Math.max(sight.sure, MIND_LAST.sure) : sight.sure;
  return value(best) > value(own) + margin * kernelStakeLimit(s, seat, 0) || (may && usual && never!(usual)) ? best.move : usual;
}
