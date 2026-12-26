// <imports> written by `npm run imports`: do not edit this block
import { V101_WORK_WAGE } from '../game/advice/advice-you-can-trust';
import { v120PlanningRival } from '../game/data/foundations-v120';
import { kernelCopy, type KernelState } from '../kernel/state';
import { kernelActionsLeft, kernelFare, type KernelMove, type KernelOutcome, kernelWorth } from '../kernel/play';
import { kernelPrint } from '../kernel/journal';
import { kernelMeanFind } from '../kernel/expect';
import { mindLooksAhead } from './ground';
import { MIND_STEADY, mindBet, mindGain, mindOffer, mindSurvey, mindTries, mindTrip, mindWorth } from './forage';
import { mindAssetWorth } from './assets';
import { MIND_SOLITARY, mindBack, mindInvest, mindSurveyMap } from './contend';
import { mindTour } from './tour';
import { mindLook } from './plan';
// </imports>
// How good somebody's moves are. Every move is weighed as a steady player weighs it, against the best one at hand, so a
// bold try that fails is as good a move as the same try that works. The forecast learns from it how a player will probably
// go on, after two or three days instead of ten: there are no dice, no lucky finds and no bad weather in it.

/** What a move is about, without its amount. */
const mindTarget = (move: KernelMove): string => `${move.t} ${'site' in move ? move.site : 'to' in move ? move.to : 'region' in move ? move.region : ''}`;

/** What the adviser that looks ahead would do in a position the player went another way from. It takes some milliseconds, and a match is read more than once in a visit: taken back up, looked back at, played on. */
const MIND_FAR_KNOWN = new Map<string, string>();
function mindFarTarget(s: KernelState): string {
  const name = kernelPrint(s), known = MIND_FAR_KNOWN.get(name); if (known !== undefined) return known;
  const far = mindLook(s, 0), target = far ? mindTarget(far) : ''; if (MIND_FAR_KNOWN.size >= 2000) MIND_FAR_KNOWN.clear();
  MIND_FAR_KNOWN.set(name, target); return target;
}

export class MindJudge {
  /** What the moves so far were worth to a steady player, and what the best ones at hand would have been. */
  made = 0;
  best = 0;
  /** The position the next move is made from: the best move at hand, and what everything else is worth. */
  private top = 0;
  private wealth = 0;
  /** What the adviser would do. Under the classic rules it plans whole tours, which one look ahead rates too low. */
  private advice = '';
  /** Where the adviser looks some evenings ahead, the position before the move: it is only asked when a move is not the best one at first sight. */
  private before: KernelState | null = null;
  private readonly money = new Float64Array(64);
  private readonly stakes = new Float64Array(64);
  private again = false;
  /** How much a smaller stake than the best one counts against somebody. Where the sides do not meet, caution costs next to nothing: from the third day on everybody can pay the highest stake there is. */
  private caution = 1;
  private readonly beyond = new Float64Array(64);
  private readonly trips = new Float64Array(16);
  private readonly offers = { back: new Float64Array(16), invest: new Float64Array(16) };

  clear(): void { this.made = this.best = this.top = 0; }
  /** Later days say more: everything so far counts a little less. */
  fade(share: number): void { this.made *= share; this.best *= share; }

  /** What is there to do for the player, who is to move? */
  look(s: KernelState): void {
    const side = s.sides[0], t = s.rules.tables, here = side.region, left = kernelActionsLeft(s, 0), trip = side.who.talents.stride && side.trips < 1 ? 0 : 1;
    this.top = 0;
    if (s.over || (left < 1 && trip > 0)) return;
    const regions = s.rules.goal === 'regions', plan = s.rules.contest || regions ? null : mindTour(s, 0);
    this.advice = plan ? mindTarget(plan) : ''; this.caution = plan && v120PlanningRival(s.rules.version) ? 0.25 : 1; this.before = mindLooksAhead(s) ? kernelCopy(s) : null;
    this.again = side.who.talents.second >= 0 && side.abilityLeft > 0;
    mindSurvey(s, 0, MIND_STEADY, side.abilityLeft >= 1 ? side.who.talents.sure : 0);
    if (s.rules.contest) mindSurveyMap(s, 0, MIND_STEADY, MIND_SOLITARY);
    this.wealth = kernelWorth(s, 0);
    const more = left - trip + Math.max(0, s.rules.totalDays - 1 - s.day) * s.rules.actions[0];
    let top = V101_WORK_WAGE;
    for (let k = 0; k < t.sites.length; k++) { this.money[k] = mindGain[k]; this.stakes[k] = mindBet[k]; this.beyond[k] = mindWorth[k] - mindGain[k]; }
    for (const k of t.sitesIn[here]) top = Math.max(top, mindWorth[k] * Math.min(1, mindTries[k]));
    for (let r = 0; r < t.regions.length; r++) {
      this.offers.back[r] = s.rules.contest ? mindBack[r] : 0; this.offers.invest[r] = s.rules.contest ? mindInvest[r] : s.rules.assets && s.rules.goal !== 'challenges' ? mindAssetWorth(s, 0, r) : 0;
      this.trips[r] = r === here || kernelFare(s, 0, r) > side.cash ? 0 : mindTrip(s, 0, r, kernelMeanFind(s, 0, r) - kernelFare(s, 0, r), trip, Math.max(1, more), s.rules.contest ? MIND_SOLITARY : null);
      if (more > 0) top = Math.max(top, this.trips[r]);
    }
    // What the map offers is no yardstick for somebody who plays for money: there are good ways to play without it. For regions it is the match itself.
    this.top = s.rules.contest && regions ? Math.max(top, mindOffer[here]) : top;
  }

  /** The player has moved (`s` = the position after it). */
  weigh(s: KernelState, out: KernelOutcome): void {
    const { move } = out;
    if (this.top <= 0 || move.t === 'sell' || move.t === 'repay' || move.t === 'borrow' || move.t === 'extra' || move.t === 'stake' || move.t === 'cashout' || move.t === 'decide' || (move.t === 'challenge' && move.retry)) return;
    // An attempt brings what the rulebook expects of it; with a second chance in hand it brings more, which the survey has counted.
    let money = move.t !== 'challenge' ? 0 : this.again && this.stakes[move.site] > 0 ? this.money[move.site] * move.stake / this.stakes[move.site] : out.expected;
    if (move.t === 'challenge' && this.caution < 1 && money > 0 && money < this.money[move.site]) money = this.money[move.site] - this.caution * (this.money[move.site] - money);
    const advised = this.top * (move.t === 'challenge' ? (money + this.beyond[move.site]) / Math.max(1, this.money[move.site] + this.beyond[move.site]) : 1);
    let worth = mindTarget(move) === this.advice ? advised : move.t === 'challenge' ? money + this.beyond[move.site] : move.t === 'travel' ? this.trips[move.to] : move.t === 'back' ? this.offers.back[move.region] : move.t === 'invest' ? this.offers.invest[move.region]
      : move.t === 'work' ? V101_WORK_WAGE : kernelWorth(s, 0) - this.wealth;
    if (this.before && worth < this.top && mindFarTarget(this.before) === mindTarget(move)) worth = Math.max(worth, advised);
    this.made += Math.max(-this.top, Math.min(this.top, worth)); this.best += this.top;
  }

  /** The player has ended the day with this many actions left. */
  rest(actions: number): void { if (actions >= 1) this.best += Math.floor(actions) * this.top; }
}
