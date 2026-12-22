// <imports> written by `npm run imports`: do not edit this block
import { V101_WORK_WAGE } from '../game/advice/advice-you-can-trust';
import { kernelCopy, kernelNightsLeft, kernelRise, type KernelSeat, type KernelState } from '../kernel/state';
import {
  kernelActionsLeft, kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelExtraPrice, kernelFare, kernelIncome, type KernelMove,
  kernelMoveActions, kernelStakeLimit,
} from '../kernel/play';
import { kernelExpect, kernelMeanFind, type KernelSpread } from '../kernel/expect';
import { MIND_STEADY, mindBet, mindChallenge, mindForage, mindGain, mindOffer, mindOfferKind, type MindStyle, mindSurvey, mindTries, mindWins, mindWorth } from './forage';
// </imports>
// What the map is worth under contested rules: influence and the income of a region, sites the other side is about to
// take, and the businesses that only one side can own. The fast player (forage.ts) adds it to what a move pays.

/** How much a contested player cares about the map. Found by playing the settings against each other (tools/lab). */
export interface MindReach {
  /** Weight of the income a region would bring, for both sides together. */
  readonly land: number;
  /** How unsure a lead is: at once, and per night to come. */
  readonly haze: number;
  readonly drift: number;
  /** Share of the value that stays when a chapter turns. */
  readonly carry: number;
  /** What it is worth to take a site before the other side does: a share of what it would bring them, and of what it brings you. */
  readonly deny: number;
  readonly rush: number;
  /** How far it trusts its guess about the other side's next moves (0 = does not look). */
  readonly trust: number;
}
export const MIND_REACH: MindReach = { land: 1, haze: 0.35, drift: 0.12, carry: 0.3, deny: 0.2, rush: 0.15, trust: 0.6 };
/** Looks only at its own purse. */
export const MIND_SOLITARY: MindReach = { land: 1, haze: 0.35, drift: 0.12, carry: 0.3, deny: 0, rush: 0, trust: 0 };

/** In how many of your actions the other side will probably have taken each site (0 = not expected), what the site would bring them, and what a win, one backing and two backings are worth in each region. */
const mindEta = new Float64Array(64), mindLoss = new Float64Array(64), mindOne = new Float64Array(16), mindBacked = new Float64Array(16), mindTwice = new Float64Array(16);
const MIND_SIGHT = 6;

/** Is a site still open after `actions` more of your actions? */
export const mindStillThere = (site: number, actions: number, reach: MindReach): number => (mindEta[site] > 0 && mindEta[site] < actions ? 1 - reach.trust * 0.7 : 1);

/** Guesses the other side's next moves from what everybody can see: where it stands, its cash, its record. */
function mindForesee(s: KernelState, seat: KernelSeat, style: MindStyle): void {
  const other = seat === 0 ? 1 : 0, now = Math.max(0, kernelActionsLeft(s, seat)), pace = s.rules.actions[seat];
  const c = kernelCopy(s), spread: KernelSpread = { v: [0, 0] }, them = c.sides[other], eta = new Float64Array(64), loss = new Float64Array(64);
  them.used = 0; them.granted = 0; them.bought = 0; them.trips = 0; them.abilityLeft = them.who.abilityUses;
  mindEta.fill(0);
  for (let n = 0, done = 0; done < MIND_SIGHT && n < 24; n++) {
    if (kernelActionsLeft(c, other) < 1) { them.used = 0; them.trips = 0; }
    const move = mindForage(c, other, style, undefined, MIND_SOLITARY);
    if (!move) break;
    if (move.t === 'challenge' && eta[move.site] === 0) { eta[move.site] = now + Math.floor(done / s.rules.actions[other]) * pace + 0.5; loss[move.site] = mindGain[move.site]; }
    if (kernelMoveActions(c, other, move) > 0) done++;
    kernelExpect(c, other, move, spread);
  }
  mindEta.set(eta); mindLoss.set(loss);
}

/** The income a region brings over the rest of the chapter for a lead: what it pays you, minus what it pays the other side. */
const mindHold = (lead: number, need: number, width: number): number => 1 / (1 + Math.exp((need - 0.5 - lead) / width)) - 1 / (1 + Math.exp((need - 0.5 + lead) / width));

/** What more influence is worth in every region: a win, one backing, two backings. */
function mindLandValues(s: KernelState, seat: KernelSeat, reach: MindReach): void {
  const c = s.rules.contest!, n = s.rules.tables.regions.length;
  if (c.lead <= 0) { mindOne.fill(0); mindBacked.fill(0); mindTwice.fill(0); return; }
  const nights = kernelNightsLeft(s.rules, s.day), width = reach.haze + reach.drift * Math.sqrt(nights), other = seat === 0 ? 1 : 0;
  const later = s.day + nights < s.rules.totalDays ? reach.land * kernelRise(s.rules, c.income, s.chapter + 1) * 7 * reach.carry : 0;
  for (let r = 0; r < n; r++) {
    const lead = s.sides[seat].influence[r] - s.sides[other].influence[r], pay = reach.land * (kernelIncome(s, r) * nights), base = mindHold(lead, c.lead, width);
    const after = later > 0 ? mindHold(lead * c.keep, c.lead, 0.8) : 0;
    const gain = (more: number): number => pay * (mindHold(lead + more, c.lead, width) - base) + (later > 0 ? later * (mindHold((lead + more) * c.keep, c.lead, 0.8) - after) : 0);
    mindOne[r] = gain(1); mindBacked[r] = c.push === 1 ? mindOne[r] : gain(c.push); mindTwice[r] = gain(2 * c.push);
  }
}

/** Adds the map to the survey: what an attempt is worth with everything it changes, and what else each region offers. */
export function mindSurveyMap(s: KernelState, seat: KernelSeat, style: MindStyle, reach: MindReach): void {
  const t = s.rules.tables, c = s.rules.contest!, side = s.sides[seat];
  if (reach.trust > 0) { // the guess about the other side uses the same lists, so this side's survey is put back afterwards
    const gain = mindGain.slice(), bet = mindBet.slice(), tries = mindTries.slice(), wins = mindWins.slice(), worth = mindWorth.slice();
    mindForesee(s, seat, style);
    mindGain.set(gain); mindBet.set(bet); mindTries.set(tries); mindWins.set(wins); mindWorth.set(worth);
  } else mindEta.fill(0);
  mindLandValues(s, seat, reach);
  for (let k = 0; k < t.sites.length; k++) {
    if (mindWins[k] === 0) { mindWorth[k] = 0; continue; }
    const first = mindEta[k] > 0 && c.shared ? reach.trust * mindWins[k] * (reach.deny * mindLoss[k] + reach.rush * mindGain[k]) : 0;
    mindWorth[k] = Math.max(0, mindWorth[k] + mindWins[k] * mindOne[t.sites[k].region] + first);
  }
  const nights = s.rules.totalDays - s.day, spare = side.cash - 1.5 * kernelStakeLimit(s, seat, 0), backing = kernelBackingPrice(s);
  for (let r = 0; r < t.regions.length; r++) {
    const price = s.levels[r] < c.owners && (s.owners[r] === -1 || s.owners[r] === seat) ? kernelBusinessPrice(s, r, seat) : Infinity;
    const invest = price <= spare ? kernelBusinessPay(s, r, seat) * nights - price : 0;
    const back = c.lead > 0 && backing <= spare ? Math.max(mindBacked[r] - backing, (mindTwice[r] - 2 * backing) / 2) : 0;
    mindOffer[r] = Math.max(0, invest, back);
    mindOfferKind[r] = mindOffer[r] <= 0 ? null : invest >= back ? 'invest' : 'back';
  }
}

/** A player who sees one step: what this move brings at once, and for a trip a share of the best thing waiting there. The yardstick for every planner. */
export function mindOneStep(s: KernelState, seat: KernelSeat, style: MindStyle = MIND_STEADY): KernelMove | null {
  const t = s.rules.tables, c = s.rules.contest, side = s.sides[seat], here = side.region, last = s.day >= s.rules.totalDays - 1 && kernelActionsLeft(s, seat) <= 1;
  for (let g = 0; g < side.goods.length; g++) if (side.goods[g] >= 1) return { t: 'sell', good: g, units: Math.floor(side.goods[g]) };
  const left = kernelActionsLeft(s, seat);
  if (left < 1 && (!s.rules.extraAllowed || side.bought >= s.rules.extraMax)) return null;
  const sure = side.abilityLeft >= 1 ? side.who.talents.sure : 0;
  mindSurvey(s, seat, style, sure);
  const nights = c ? kernelNightsLeft(s.rules, s.day) : 0, all = s.rules.totalDays - s.day, spare = side.cash - 1.5 * kernelStakeLimit(s, seat, 0), backing = kernelBackingPrice(s);
  const tip = (r: number, more = 1): number => { // what more influence changes tonight and every night of this chapter
    if (!c || c.lead <= 0) return 0;
    const lead = side.influence[r] - s.sides[seat === 0 ? 1 : 0].influence[r];
    return kernelIncome(s, r) * nights * ((lead + more >= c.lead && lead < c.lead ? 1 : 0) + (lead <= -c.lead && lead + more > -c.lead ? 1 : 0));
  };
  const site = (k: number): number => (mindWins[k] > 0 ? mindGain[k] + mindWins[k] * tip(t.sites[k].region) : 0);
  let move: KernelMove = { t: 'work' }, value: number = V101_WORK_WAGE;
  for (const k of t.sitesIn[here]) if (site(k) > value) { value = site(k); move = mindChallenge(s, side, k, sure); }
  if (left < 1) { const price = kernelExtraPrice(s, seat); return value > price * style.extra && side.cash > price * 4 ? { t: 'extra' } : null; }
  if (c && s.levels[here] < c.owners && (s.owners[here] === -1 || s.owners[here] === seat) && kernelBusinessPrice(s, here, seat) <= spare) { const v = kernelBusinessPay(s, here, seat) * all - kernelBusinessPrice(s, here, seat); if (v > value) { value = v; move = { t: 'invest', region: here }; } }
  if (c && c.lead > 0 && backing <= spare) { const v = tip(here, c.push) - backing; if (v > value) { value = v; move = { t: 'back', region: here }; } }
  for (let r = 0; r < t.regions.length; r++) {
    if (r === here) continue;
    const fare = kernelFare(s, seat, r);
    if (fare > side.cash) continue;
    let top = 0;
    if (!last) for (const k of t.sitesIn[r]) top = Math.max(top, site(k));
    const v = kernelMeanFind(s, seat, r) - fare + 0.8 * top;
    if (v > value) { value = v; move = { t: 'travel', to: r }; }
  }
  return move;
}
