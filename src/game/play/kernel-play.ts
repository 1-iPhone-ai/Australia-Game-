// <imports> written by `npm run imports`: do not edit this block
import { sameContent } from '../core/steady';
import { type CommittedMemoryAction } from '../rival/memory';
import { AI_SAFETY_BUFFER, LOAN_AMOUNT, LOAN_INTEREST_RATE } from '../data/regions-challenges-goods';
import { type ChallengeCompletionLogEntry, type RegionControlStats, type RegionDeposits } from '../data/types';
import { globalDeterministicCounters, nextCorrelationId } from '../core/helpers';
import { type AIAction, type ConfirmationDialog } from '../advice/ask-the-game';
import { computeRegionControlStats } from '../assistants/command-center';
import { emitGameFeel } from '../screens/map-motion-sound';
import { fmtMoney } from '../data/foundations-v99';
import { v99ShouldAnnounceDoubleOrNothing } from '../advice/trustworthy-advice';
import { buildEmergencyLoanConfirmMessage, type V99BulkSaleQuote, v99SaleConfirmMessage, v99SaleNeedsConfirmation } from '../screens/play-screen-v99';
import { isKernelMatch } from '../data/foundations-v113';
import { V115_RULES_VERSION } from '../data/foundations-v115';
import { ruleOversupply } from '../../kernel/arithmetic';
import { kernelNumber, kernelRecord, type KernelSite, kernelTables, type KernelTables } from '../../kernel/tables';
import { kernelCopy, type KernelGoal, type KernelSeat, type KernelSource, type KernelState } from '../../kernel/state';
import { kernelDecision } from '../../kernel/decisions';
import {
  kernelActionsLeft, kernelAttempt, kernelChance, kernelExtraPrice, kernelFare, kernelHolder, type KernelMove, kernelMoveActions, kernelMoveCost,
  kernelNeedsAction, type KernelOutcome, kernelRefusal, kernelRegionName, kernelSale, kernelWorth,
} from '../../kernel/play';
import { type KernelExtras, type KernelNight } from '../../kernel/night';
import { type KernelBy, type KernelJournal, type KernelRegistry, kernelText } from '../../kernel/journal';
import { type KernelNote, kernelOneMessage, kernelStory } from '../../kernel/story';
import { KernelChronicle, kernelCounted } from '../../kernel/chronicle';
import { type MindStyle } from '../../mind/forage';
import { mindForecast, type MindForecast, MindHabits, mindLevel, type MindLevel } from '../../mind/forecast';
import { type MindClaim, MindNotes, type MindRemark, type MindTold } from '../../mind/notes';
import { mindPlans, mindRivalMind } from '../../mind/rival';
import {
  KERNEL_ACTION_TYPES, kernelAnnounced, kernelCloseTurn, kernelJournalOf, kernelMovesFor, kernelSee, kernelSettled, kernelTakeMove, kernelThread,
  type KernelThread, kernelTurnDay, type KernelWrite,
} from './kernel-match';
import { kernelRivalDecision } from './rival-turn';
import { atlasRivalSays } from './atlas-rival';
import { atlasAdvice } from './atlas-contest';
import { type AtlasAim, atlasAimOf } from './atlas-aim';
import { type Known, knownClean, type KnownMatch, KnownReader } from './atlas-known';
// </imports>
// ============================================================================
// V11.3 THE PLAY SCREEN AND THE SHARED RULEBOOK
// ============================================================================
// One object per play screen. In a match on the shared rulebook every move goes through it: the player's buttons, the
// rival, the Co-Pilot and the night. It asks what the game asks before a move, lets the rulebook play it, and passes on
// what changed, the messages and the records. What the screen has to do for it is listed in KernelHands.
// ============================================================================

/** A question before a move, in the form of the game's question box. */
export interface KernelQuestion {
  readonly type: NonNullable<ConfirmationDialog['type']>;
  readonly title: string;
  readonly text: string;
  readonly button: string;
  readonly data?: Readonly<Record<string, unknown>>;
}

/** What the screen has to write. Money comes as a difference, so that a payment that is still on its way is not lost. */
export interface KernelChange {
  readonly player: Readonly<Record<string, unknown>>;
  readonly ai: Readonly<Record<string, unknown>>;
  readonly cash: readonly [number, number];
  readonly match: Readonly<Record<string, unknown>>;
}

/** Fields to write beside the ones the rulebook changed. */
export interface KernelMore { readonly player?: Readonly<Record<string, unknown>>; readonly ai?: Readonly<Record<string, unknown>>; readonly match?: Readonly<Record<string, unknown>> }

/** One line for the activity ledger (and, through it, for the recording). */
export interface KernelLedgerLine {
  readonly actorId: 'player' | 'ai';
  readonly actionType: string;
  readonly summary: string;
  readonly payload: Readonly<Record<string, unknown>>;
}

/** What the play screen does for the rulebook. */
export interface KernelHands {
  /** The match as it is this very moment (the synchronous mirrors, never a render's copy). */
  live(): KernelSource;
  dice(): KernelRegistry;
  write(change: KernelChange): void;
  say(note: KernelNote): void;
  ask(question: KernelQuestion, go: () => void): void;
  /** True, and said so, while the player's buttons have to wait for the rival. */
  blocked(label: string): boolean;
  ledger(line: KernelLedgerLine): void;
  record(kind: 'challenge' | 'consecutiveWins' | 'earned' | 'resource' | 'money', value: unknown): void;
  remember(event: CommittedMemoryAction): void;
  /** The underdog's second roll (match shape): whether a side may use one this turn, and that it did. */
  spare(seat: KernelSeat): boolean;
  spared(seat: KernelSeat, won: boolean): void;
  /** An attempt was made: the match shape counts it, the Grand Tour stamps it. */
  attempted(seat: KernelSeat, site: KernelSite, won: boolean): void;
  /** A press was refused, and why. */
  refused(move: KernelMove, why: string): void;
  /** The Tourist may try this challenge once more; null = not any more. */
  retry(failed: { readonly name: string; readonly stake: number } | null): void;
  /** A move of the player's is done: its window closes, an ability that was used goes out. */
  done(move: KernelMove): void;
  /** Marks this moment in the recording, before a risky stake. */
  checkpoint(label: string): void;
  /** The player is about to act: this morning is kept now, if it has not been yet (mornings.ts). */
  keepMorning?(): void;
}

/** Colour, sound and place of a message, by what it is about. */
export const KERNEL_NOTE_TYPES: Readonly<Record<KernelNote['kind'], 'success' | 'error' | 'money' | 'travel' | 'resource' | 'market' | 'levelup' | 'info' | 'warning' | 'ai'>> = {
  win: 'success', loss: 'error', money: 'money', trip: 'travel', find: 'resource', market: 'market', level: 'levelup', info: 'info', warning: 'warning', rival: 'ai'
};

const KERNEL_PRICES: Readonly<Partial<Record<KernelMove['t'], string>>> = { challenge: 'the stake on this challenge', travel: 'the trip', buy: 'the purchase', stake: 'the deposit' };
const KERNEL_BUTTONS: Readonly<Record<KernelMove['t'], string>> = {
  challenge: 'Challenge', travel: 'Travel', sell: 'Selling', buy: 'Buying resources', work: 'Working', craft: 'Crafting', stake: 'Regional deposit', cashout: 'Cash-out',
  back: 'Backing a region', invest: 'Buying a business', decide: 'Deciding', borrow: 'An emergency loan', repay: 'Repaying a loan', extra: 'One more action'
};

/** What the game asks before a move the player pressed, or null when it asks nothing. */
export function kernelQuestion(s: KernelState, move: KernelMove): KernelQuestion | null {
  const t = s.rules.tables, side = s.sides[0];
  switch (move.t) {
    case 'challenge': {
      const site = t.sites[move.site], chance = kernelAttempt(side.who.talents, kernelChance(s, 0, move.site), site.difficulty, Boolean(move.ability), Boolean(move.retry));
      if (chance >= 0.5) return null;
      const lucky = (move.ability || move.retry) && side.who.talents.second >= 0 ? ` (${side.who.ability} active!)` : '';
      return { type: 'challenge', title: 'Risky Challenge', text: `This challenge has only a ${Math.round(chance * 100)}% success rate. Wager ${fmtMoney(move.stake)}?${lucky}`, button: 'Take Challenge', data: { challenge: { name: site.name }, wager: move.stake, successChance: chance } };
    }
    case 'travel': {
      const cost = kernelFare(s, 0, move.to);
      return { type: 'travel', title: 'Confirm Travel', text: `Travel to ${kernelRegionName(t, move.to)} for ${fmtMoney(cost)}?`, button: 'Travel', data: { region: t.regions[move.to], cost } };
    }
    case 'sell': {
      const quote = kernelSaleQuote(s, 0, move.good, move.units), price = move.good < t.priced ? s.prices[move.good] : t.basePrice[move.good];
      return v99SaleNeedsConfirmation(price, quote) ? { type: 'sell', title: 'Confirm Sale', text: v99SaleConfirmMessage(t.goods[move.good], quote), button: 'Sell', data: { resource: t.goods[move.good], price } } : null;
    }
    case 'borrow': return { type: 'emergencyLoan', title: 'Take an emergency loan?', text: buildEmergencyLoanConfirmMessage(LOAN_AMOUNT, LOAN_INTEREST_RATE), button: `Borrow ${fmtMoney(LOAN_AMOUNT)}` };
    default: return null;
  }
}

/** What selling several units brings, in the form the sale window shows. */
export function kernelSaleQuote(s: KernelState, seat: KernelSeat, good: number, units: number): V99BulkSaleQuote {
  const prices = kernelSale(s, seat, good, units);
  return {
    units, total: prices.reduce((sum, price) => sum + price, 0), unitPrices: prices, first: prices[0] ?? 0, last: prices[prices.length - 1] ?? 0,
    regionalBonus: s.rules.tables.demand[s.sides[seat].region][good], supplyDemandModFirst: ruleOversupply(s.sold[good]), supplyDemandModLast: ruleOversupply(s.sold[good] + Math.max(0, units - 1))
  };
}

const kernelOwnerId = (seat: KernelSeat | null): string => (seat === null ? 'none' : seat === 0 ? 'player' : 'ai');

/** What a move adds to the match beside the rulebook's own numbers: the list of wins, the offer to double a win, the history of who held a region, the count of moves this turn. */
function kernelBooks(live: KernelSource, step: KernelWrite, out: KernelOutcome): { player: Record<string, unknown>; ai: Record<string, unknown>; match: Record<string, unknown> } {
  const raw = kernelRecord(live.gameState), t = step.after.rules.tables, day = step.before.day, move = out.move;
  const match: Record<string, unknown> = {}, actor: Record<string, unknown> = {};
  if (out.actions > 0) match.actionsThisTurn = kernelNumber(raw.actionsThisTurn) + 1;
  if (move.t === 'challenge') {
    const site = t.sites[move.site];
    if (out.won) {
      const done: ChallengeCompletionLogEntry = { id: nextCorrelationId(globalDeterministicCounters, 'chal_comp'), playerId: kernelOwnerId(out.seat), challengeName: site.name, region: t.regions[site.region], turn: day, timestamp: Date.now() };
      match.challengeCompletions = [...(Array.isArray(raw.challengeCompletions) ? raw.challengeCompletions : []), done].slice(-1000);
    }
    if (out.seat === 0) {
      const again = out.won === true && out.cash >= 100;
      if (Boolean(raw.doubleOrNothingAvailable) !== again) match.doubleOrNothingAvailable = again;
      if (kernelNumber(raw.lastChallengeReward) !== (again ? out.cash : 0)) match.lastChallengeReward = again ? out.cash : 0;
    }
  }
  if ((move.t === 'stake' || move.t === 'cashout') && step.match.regionDeposits) {
    const was = kernelHolder(step.before, move.region), now = kernelHolder(step.after, move.region);
    const known = kernelRecord(raw.regionControlStats).controlHistory, history = (Array.isArray(known) ? known : []) as RegionControlStats['controlHistory'];
    const next: RegionControlStats['controlHistory'] = was === now ? history : [...history, { turn: day, region: t.regions[move.region], fromPlayer: kernelOwnerId(was), toPlayer: kernelOwnerId(now), method: was !== null && now !== null ? 'steal' as const : 'deposit' as const }].slice(-250);
    match.regionControlStats = computeRegionControlStats(step.match.regionDeposits as RegionDeposits, next);
  }
  if (move.t === 'stake') {
    const known = kernelRecord(kernelRecord(out.seat === 0 ? live.player : live.ai).contributionStats);
    actor.contributionStats = { ...known, regionsInvested: kernelNumber(known.regionsInvested) + move.amount };
  }
  return out.seat === 0 ? { player: actor, ai: {}, match } : { player: {}, ai: actor, match };
}

/** The numbers of a move as the ledger keeps them. */
function kernelParameters(t: KernelTables, out: KernelOutcome, before: KernelState): Record<string, unknown> {
  const move = out.move, cost = Math.abs(out.cash);
  switch (move.t) {
    case 'challenge': return { challengeName: t.sites[move.site].name, wager: move.stake, difficulty: t.sites[move.site].difficulty, successChance: out.chance, won: out.won === true };
    case 'travel': return { region: t.regions[move.to], cost };
    case 'sell': return { resource: t.goods[move.good], quantity: move.units, price: cost };
    case 'buy': return { resource: t.goods[move.good], quantity: move.units, totalCost: cost };
    case 'craft': return { recipeId: t.recipes[move.recipe].id, won: out.won === true };
    case 'stake': return { region: t.regions[move.region], amount: move.amount };
    case 'cashout': case 'back': case 'invest': return { region: t.regions[move.region], amount: cost };
    case 'decide': { const asked = before.asked!; return { decision: asked.kind, option: kernelDecision(asked).options[move.option].label, region: t.regions[asked.region], amount: cost }; }
    default: return { amount: cost };
  }
}

/** The abilities that change an attempt. The other two (Market Insight, Scout Ahead) only show the player something. */
export const KERNEL_READY_ABILITIES: readonly string[] = ['Tourist Luck', 'Calculate Odds'];

/** What became of a move, or of several that were one decision, with the match as it is afterwards. */
export interface KernelDone {
  readonly ok: boolean;
  readonly why?: string;
  /** The difference to the side's cash, and the actions used. */
  readonly cash: number;
  readonly actions: number;
  readonly live: KernelSource;
}

/** What a screen that watches the match hears: each move that was made, each night, and each press that was refused. */
export type KernelNews =
  | { readonly kind: 'move'; readonly by: KernelBy; readonly out: KernelOutcome; readonly before: KernelState; readonly after: KernelState; readonly notes: readonly KernelNote[]; /** The same as the messages that were shown. */ readonly said: readonly KernelNote[] }
  | { readonly kind: 'night'; readonly night: KernelNight; readonly before: KernelState; readonly after: KernelState; /** What the rival says this morning. */ readonly words: readonly string[] }
  /** The match begins, and the rival has something to say. */
  | { readonly kind: 'opening'; readonly words: readonly string[] }
  /** A press that could not be carried out, and why. */
  | { readonly kind: 'refused'; readonly why: string };

/** What was said across the table: the rival's remarks and its last announcement, and yours. `listens` = a rival of this level takes notice of what you say, `bluffs` = it does not always mean what it says. */
export interface KernelWords { readonly said: readonly MindRemark[]; readonly claim: MindClaim | null; readonly told: readonly MindTold[]; readonly listens: boolean; readonly bluffs: boolean }

/** What the values of a match are counted in when its score does not decide it: a tour is a race for stamps and a scenario has goals of its own, whatever "What counts" was set to last. Null = the goal of the match. */
export const kernelCountsIn = (gameState: unknown): KernelGoal | null => { const mode = kernelRecord(gameState).selectedMode; return mode === 'grand_tour' || mode === 'scenario' ? 'money' : null; };
const kernelSame = (a: KernelSource, b: KernelSource): boolean => a.gameState === b.gameState && a.player === b.player && a.ai === b.ai && a.settings === b.settings && a.again === b.again;
const kernelNameOf = (actor: unknown, otherwise: string): string => { const name = kernelRecord(actor).name; return typeof name === 'string' && name !== '' ? name : otherwise; };

export class KernelPlay {
  private thread: KernelThread | null = null;
  private readonly habits = new MindHabits();
  /** What the rival has noted down. Its own brain reads all of it; the screens get only what it said (`words`). */
  private readonly notes = new MindNotes(() => this.level);
  /** What the player does with their own hand (atlas-known.ts). */
  private readonly own = new KnownReader();
  private readonly chronicle = new KernelChronicle(this.habits, this.notes, this.own);
  private told: { readonly live: KernelSource; readonly text: string; readonly journal: KernelJournal | null; readonly level: MindLevel; readonly outlook: MindForecast } | null = null;
  private aimed: { readonly live: KernelSource; readonly aim: AtlasAim | null } | null = null;
  private readonly watchers = new Set<(news: KernelNews) => void>();
  /** `hands` is read anew at every step: the screen replaces them whenever it draws. */
  constructor(private readonly hands: () => KernelHands) {}

  /** True while a match on the shared rulebook is on the table. */
  get on(): boolean { return isKernelMatch(this.hands().live().gameState); }

  /** Tells a screen about every move and every night from now on, after they were written. Returns the way to stop. */
  watch(listener: (news: KernelNews) => void): () => void { this.watchers.add(listener); return () => { this.watchers.delete(listener); }; }
  private tell(news: KernelNews): void { this.watchers.forEach(listener => { listener(news); }); }
  private refuse(move: KernelMove, why: string): void { this.hands().refused(move, why); this.tell({ kind: 'refused', why }); }

  private source(): KernelSource {
    const live = this.hands().live();
    this.thread = kernelThread(kernelJournalOf(live.gameState), this.thread);
    return live;
  }

  /** The match as the rulebook sees it now: for quotes. Nothing is written and no die is rolled. */
  look(): KernelState { return this.see(this.source()); }
  private see(live: KernelSource): KernelState { return kernelCounted(kernelSee(live, this.thread), kernelCountsIn(live.gameState)); }

  /** The other side's name, or '' when the player is alone. In a tour or a scenario a rival plays, too, although the two scores decide nothing there. */
  opponent(s: KernelState = this.look()): string { return s.rules.duel || kernelCountsIn(this.hands().live().gameState) !== null ? s.sides[1].who.name || 'Rival' : ''; }

  /** What this match is about beside its score: the stamps of a tour, the goals of a scenario. Null in every other match. */
  aim(): AtlasAim | null {
    const live = this.source();
    if (this.aimed && kernelSame(this.aimed.live, live)) return this.aimed.aim;
    const now = kernelCountsIn(live.gameState) === null ? null : atlasAimOf(live, this.see(live)), aim = this.aimed && sameContent(this.aimed.aim, now) ? this.aimed.aim : now;
    this.aimed = { live, aim };
    return aim;
  }

  /** The match itself, this very moment: for what is kept with it beside the rulebook's numbers. */
  get live(): unknown { return this.hands().live().gameState; }
  /** Keeps something with the match that is no part of the rulebook. */
  keep(match: Readonly<Record<string, unknown>>): void { this.hands().write({ player: {}, ai: {}, cash: [0, 0], match }); }

  /** The player's habits that this match goes by: those the device knew when it began. */
  get known(): Known | null { return knownClean(kernelRecord(this.live).knows); }
  /** What this match itself says about them. */
  shown(): KnownMatch { this.past(); return this.own.match; }

  /** The journal of the match on the table, or null before the first move. */
  journal(): KernelJournal | null { return kernelJournalOf(this.hands().live().gameState); }

  /** The match so far, read from its journal. Every screen that looks back asks here. */
  past(): KernelChronicle { return this.chronicle.follow(this.journal(), kernelCountsIn(this.hands().live().gameState)); }
  /** Reads on in it for about so many milliseconds. True when nothing is left: a long match takes a third of a second in one go. */
  readOn(ms: number): boolean { const until = performance.now() + ms; return this.chronicle.follow(this.journal(), kernelCountsIn(this.hands().live().gameState), () => performance.now() > until).whole; }

  /** The forecast of the match as it stands. It is worked out once for a position, so every screen that looks ahead shows the same numbers. What else changes in the match (a message, a setting of the screen) changes no position. */
  outlook(): MindForecast {
    const live = this.source(), known = this.told;
    if (known && kernelSame(known.live, live)) return known.outlook;
    const s = this.see(live), text = kernelText(s), journal = this.journal(), { level } = this;
    const outlook = known && known.text === text && known.journal === journal && known.level === level ? known.outlook : this.foresee(s);
    this.told = { live, text, journal, level, outlook };
    return outlook;
  }

  /** The same forecast for another position of this match (a move that was only imagined), or for another way to go on. A position of last evening is told as it was seen then. */
  foresee(s: KernelState, style?: MindStyle, anew?: boolean): MindForecast {
    const { first, dawn } = this.past(); if (!first) this.habits.begins(this.look());
    return mindForecast(s, this.level, (dawn && s.day < dawn.day && this.habits.yesterday) || this.habits, style, anew);
  }

  /** What the adviser recommends to the player now, for the stake that was chosen. Null = end the day. */
  advice(stake: number | null = null): KernelMove | null { return atlasAdvice({ s: this.look(), stake, ahead: this.outlook(), foresee: (state, style, anew) => this.foresee(state, style, anew), aim: this.aim() }); }
  /** What it would do if this much of the cash were not there: for somebody who must not spend it. */
  adviceWithout(keep: number): KernelMove | null {
    const s = kernelCopy(this.look()); s.sides[0].cash = Math.max(0, s.sides[0].cash - keep);
    return atlasAdvice({ s, stake: null, ahead: this.foresee(s), foresee: (state, style, anew) => this.foresee(state, style, anew), aim: this.aim() });
  }

  /** The rival's notes, brought up to this moment. */
  private noted(): MindNotes { if (!this.past().first) this.notes.begins(this.look()); return this.notes; }

  /** The rival's next move by its own brain (rival-turn.ts). Null = it ends its turn; undefined = V11.0's chooser decides. */
  rivalThinks(level: MindLevel, noise: () => number): AIAction | null | undefined { const s = this.look(); return kernelRivalDecision(s, level, noise, mindPlans(s) ? this.noted() : null); }

  /** What the rival has said so far and what you have told it: public, so every screen may show it. Null in a match whose rival says nothing. */
  words(): KernelWords | null {
    const s = this.look(); if (!s.rules.duel || !mindPlans(s)) return null;
    const { said, claim, told } = this.noted(), { recalls, bluffs } = mindRivalMind(s, this.level); return { said, claim, told, listens: recalls > 0, bluffs: bluffs > 0 };
  }

  /** What the rival says this morning, in its own words. They go to the message history, too. */
  private morning(): readonly string[] {
    const s = this.look(), said = s.over ? [] : this.words()?.said.filter(remark => remark.day === s.day).map(remark => atlasRivalSays(s, remark)) ?? [];
    said.forEach(text => { this.hands().say({ text, kind: 'rival' }); });
    return said;
  }
  /** A new match is on the table. */
  open(): void { if (!this.on || this.journal()) return; const words = this.morning(); if (words.length > 0) this.tell({ kind: 'opening', words }); }

  /** You tell the rival where you go next, true or not. It may believe you. */
  announce(region: number): void {
    const s = this.look(); if (!this.on || s.over || s.sides[0].region === region) return;
    const thread = kernelAnnounced(this.source(), this.thread, 0, region, this.hands().dice());
    this.thread = thread;
    this.hands().write({ player: {}, ai: {}, cash: [0, 0], match: { journal: thread.journal } });
  }

  /** How strong the rival plays, as the player chose it. */
  get level(): MindLevel { return mindLevel(kernelRecord(this.hands().live().gameState).aiDifficulty); }

  /** The challenge the Tourist may try once more, or null. */
  secondChance(): { readonly name: string; readonly stake: number } | null { return kernelRetryName(this.look()); }

  private commit(step: KernelWrite, more: KernelMore = {}): void {
    const { money: _mine, ...player } = step.player, { money: _theirs, ...ai } = step.ai;
    this.thread = step.thread;
    this.hands().write({
      player: { ...player, ...more.player }, ai: { ...ai, ...more.ai }, match: { ...step.match, ...more.match },
      cash: [step.after.sides[0].cash - step.before.sides[0].cash, step.after.sides[1].cash - step.before.sides[1].cash]
    });
  }

  /** Plays one move. `why` = the reason a computer gave for its own move; it is added to the message. */
  play(seat: KernelSeat, wanted: KernelMove, by: KernelBy, why = ''): KernelOutcome {
    const hands = this.hands(), live = this.source();
    if (seat === 0) hands.keepMorning?.();
    const move: KernelMove = wanted.t === 'challenge' && !wanted.spare && hands.spare(seat) ? { ...wanted, spare: true } : wanted;
    if (seat === 0 && move.t === 'challenge') {
      const cash = kernelNumber(kernelRecord(live.player).money);
      if (cash > 0 && move.stake / cash >= 0.25) hands.checkpoint(`Pre-risky action: Human wager $${move.stake} on ${kernelTables(true).sites[move.site]?.name ?? 'a challenge'}`);
    }
    const { outcome, write } = kernelTakeMove(live, this.thread, seat, move, by, hands.dice());
    if (!write) return outcome;
    const { before, after } = write, t = after.rules.tables, side = after.sides[seat];
    const notes = kernelStory(before, after, outcome, seat === 0 ? null : kernelNameOf(live.ai, 'The rival')).map((note): KernelNote => (by === 'copilot' ? { ...note, by } : note));
    if (why !== '' && notes.length > 0) notes[0] = { ...notes[0], text: `${notes[0].text} (${why})` };
    if (by === 'copilot' && notes.length > 0) notes[0] = { ...notes[0], text: `🤖 Co-Pilot: ${notes[0].text}` };
    this.commit(write, kernelBooks(live, write, outcome));
    if (move.t === 'challenge') {
      const site = t.sites[move.site], won = outcome.won === true;
      if (outcome.spare) hands.spared(seat, won);
      emitGameFeel({ kind: 'challenge', actor: seat === 0 ? 'human' : 'ai', success: won, odds: Math.min(1, outcome.chance ?? 0), label: site.name });
      hands.attempted(seat, site, won);
    }
    const messages = kernelOneMessage(notes);
    messages.forEach(note => hands.say(note));
    if (seat === 0) {
      if (move.t === 'challenge') {
        if (outcome.won) { hands.record('challenge', outcome.cash); hands.record('consecutiveWins', outcome.streak ?? side.streak); hands.record('earned', outcome.cash); }
        if (outcome.won && v99ShouldAnnounceDoubleOrNothing(live.settings, outcome.cash)) hands.say({ text: 'Double or Nothing available! Risk your reward for 2x!', kind: 'info', loud: true });
      }
      if (before.sides[0].retry !== side.retry) hands.retry(kernelRetryName(after));
      if (move.t === 'sell') { hands.record('resource', { resource: t.goods[move.good], price: outcome.unitPrices?.[0] ?? 0 }); hands.record('earned', outcome.cash); hands.record('money', side.cash); }
      if (move.t === 'stake' || move.t === 'cashout') hands.remember(kernelMemoryOf(live, t, move, outcome));
      hands.done(move);
    }
    const said = notes[0]?.text ?? '', actionType = KERNEL_ACTION_TYPES[move.t];
    let held = 0;
    t.regions.forEach((_, r) => { held += Number(kernelHolder(after, r) === seat) - Number(kernelHolder(before, r) === seat); });
    hands.ledger({
      actorId: seat === 0 ? 'player' : 'ai', actionType, summary: said,
      payload: {
        category: 'action', actionType, description: said, success: outcome.won !== false, parameters: kernelParameters(t, outcome, before),
        stateDelta: { numericDeltas: { moneyDelta: outcome.cash, netWorthDelta: kernelWorth(after, seat) - kernelWorth(before, seat), ...(held !== 0 ? { regionsControlledDelta: held } : {}) } }
      }
    });
    this.tell({ kind: 'move', by, out: outcome, before, after, notes, said: messages });
    return outcome;
  }

  /**
   * A press of the player's: asks what the game asks, offers one more action when that is all that is missing, then
   * plays. True when the move was made at once. `sure` = the button already stood beside the exact price and odds.
   */
  press(move: KernelMove, sure = false, by: KernelBy = 'hand'): boolean {
    const hands = this.hands();
    if (hands.blocked(KERNEL_BUTTONS[move.t])) return false;
    const s = this.look();
    if (kernelNeedsAction(s, 0, move)) { this.offerAction(s, move, sure, by); return false; }
    const refused = kernelRefusal(s, 0, move);
    if (refused !== null) { this.refuse(move, refused); return false; }
    const question = sure ? null : kernelQuestion(s, move);
    // The answer is a new press: what was true when the question was asked is checked again.
    if (question) { hands.ask(question, () => { this.press(move, true, by); }); return false; }
    return this.play(0, move, by).ok;
  }

  /** A press on one of the older buttons, in the older terms. Null = the rulebook has no such move, or the match is an older one: the older code carries it out. */
  button(type: string, data: Readonly<Record<string, unknown>>, sure = false): boolean | null {
    if (!this.on) return null;
    const moves = kernelMovesFor(this.look(), 0, type, data);
    return moves && moves.length === 1 ? this.press(moves[0], sure) : null;
  }

  /** One press for several moves, for example "Sell everything". The button stood beside the exact amounts, so nothing is asked. */
  pressAll(moves: readonly KernelMove[]): boolean {
    if (moves.length === 0) return false;
    if (moves.length === 1) return this.press(moves[0], true);
    const hands = this.hands();
    if (hands.blocked(KERNEL_BUTTONS[moves[0].t])) return false;
    const done = this.several(0, moves, 'hand');
    if (!done.ok) this.refuse(moves[0], done.why ?? 'That is not possible now.');
    return done.ok;
  }

  /** Several moves that are one decision: all of them, or none when there are not enough actions for all. */
  private several(seat: KernelSeat, moves: readonly KernelMove[], by: KernelBy, why = ''): KernelDone {
    const s = this.look();
    let cash = 0, actions = 0, refused = moves.reduce((sum, move) => sum + kernelMoveActions(s, seat, move), 0) > kernelActionsLeft(s, seat) ? 'Not enough actions left today.' : undefined;
    for (let i = 0; i < moves.length && refused === undefined; i++) {
      const out = this.play(seat, moves[i], by, why);
      if (!out.ok) { if (i === 0) refused = out.why ?? 'That is not possible now.'; break; }
      cash += out.cash;
      actions += out.actions;
    }
    return { ok: refused === undefined, why: refused, cash, actions, live: this.hands().live() };
  }

  /**
   * A move the Co-Pilot or one of the player's automations decided on, in its own terms. Nothing is asked here: whoever
   * calls has the player's permission. Null = the rulebook has no such move, or the match is an older one.
   */
  automatic(type: string, data: Readonly<Record<string, unknown>>): KernelDone | null {
    if (!this.on) return null;
    const moves = kernelMovesFor(this.look(), 0, type, data);
    return moves ? this.several(0, moves, 'copilot', typeof data.reason === 'string' ? data.reason : '') : null;
  }

  /** Writes down what changed outside the rulebook since the last step, so that the journal ends where the match does. */
  settle(): void {
    if (!this.on) return;
    const thread = kernelSettled(this.source(), this.thread, this.hands().dice());
    if (thread === this.thread) return;
    this.thread = thread;
    this.hands().write({ player: {}, ai: {}, cash: [0, 0], match: { journal: thread.journal } });
  }

  /** Only an action is missing: offers to pay for one more. */
  private offerAction(s: KernelState, move: KernelMove, sure: boolean, by: KernelBy): void {
    const hands = this.hands(), side = s.sides[0], need = kernelMoveActions(s, 0, move), left = kernelActionsLeft(s, 0), price = kernelExtraPrice(s, 0), cost = kernelMoveCost(s, 0, move);
    const stop = (text: string): void => hands.ask({ type: 'actionLimitNotice', title: 'Action Limit Reached', text, button: 'Close' }, () => {});
    const short = `This needs ${need} action${need === 1 ? '' : 's'}; ${left} left today.`;
    if (!s.rules.extraAllowed) { stop(`${short} Buying more is switched off in this match. End your turn or wait until tomorrow.`); return; }
    if (side.bought >= s.rules.extraMax) { stop(`${short} You already bought ${s.rules.extraMax} more today, which is the limit. End your turn or wait until tomorrow.`); return; }
    if (side.cash < price) { stop(`${short} One more costs ${fmtMoney(price)}; you have ${fmtMoney(Math.floor(side.cash))}. Not enough money.`); return; }
    if (side.cash < price + cost) { hands.say({ text: `No actions left: one more costs ${fmtMoney(price)} and ${KERNEL_PRICES[move.t] ?? 'this move'} costs ${fmtMoney(cost)}. You have ${fmtMoney(Math.floor(side.cash))}.`, kind: 'warning', loud: true }); return; }
    const more = s.rules.extraMax - side.bought;
    hands.ask({ type: 'actionOverride', title: 'Action Limit Reached', text: `${short} Pay ${fmtMoney(price)} to go over the limit? (You can do that ${more === 1 ? 'once' : `${more} times`} more today.)`, button: 'Pay & Continue' }, () => {
      if (kernelNeedsAction(this.look(), 0, move)) {
        const paid = this.play(0, { t: 'extra', actions: need - left }, by);
        if (!paid.ok) { this.hands().say({ text: paid.why ?? 'That is not possible any more.', kind: 'warning', loud: true }); return; }
      }
      this.press(move, sure, by);
    });
  }

  /**
   * A move the rival decided on: `data.move` when its own brain chose it (rival-turn.ts), else in the terms of the older
   * chooser. Null = not a move of the rulebook: an optional system carries it out. `ability` = the ability the rival made
   * ready; an attempt uses it up, as the player's does. Since V11.5 its character's sure win needs no making ready.
   */
  rival(type: string, data: Readonly<Record<string, unknown>>, ability: string | null): { readonly ok: boolean; /** No action was used. */ readonly free: boolean; readonly abilityUsed: boolean } | null {
    const s = this.look(), own = data.move as KernelMove | undefined, moves = own ? [own] : kernelMovesFor(s, 1, type, data), refused = { ok: false, free: false, abilityUsed: false };
    if (!moves) return null;
    const first = moves[0];
    if (!own && first.t === 'challenge' && s.rules.version >= V115_RULES_VERSION && s.sides[1].abilityLeft >= 1 && s.rules.tables.sites[first.site].difficulty <= s.sides[1].who.talents.sure) moves[0] = { ...first, ability: true };
    // The rival keeps a reserve when it shops.
    if (moves[0].t === 'buy' && s.sides[1].cash - moves.reduce((sum, move) => sum + kernelMoveCost(s, 1, move), 0) < AI_SAFETY_BUFFER) return refused;
    const abilityUsed = moves[0].t === 'challenge' && KERNEL_READY_ABILITIES.includes(ability ?? '');
    const done = this.several(1, moves.map(move => (move.t === 'challenge' && abilityUsed ? { ...move, ability: true } : move)), 'rival', typeof data.reason === 'string' ? data.reason : '');
    return done.ok ? { ok: true, free: done.actions === 0, abilityUsed } : refused;
  }

  /** Ends a side's turn in the journal. A turn that already ended is left alone. */
  endTurn(seat: KernelSeat): void {
    if (seat === 0) this.hands().keepMorning?.();
    const live = this.source();
    if (this.thread && (this.thread.mark.plain as { turn: KernelSeat }).turn !== seat) return;
    const step = kernelCloseTurn(live, this.thread, seat, this.hands().dice());
    this.commit(step);
    if (seat === 0 && step.before.sides[0].retry) this.hands().retry(null);
  }

  /**
   * Turns the day, after closing whatever turn is still open. `extras` = what optional systems pay or take tonight,
   * `more` = other fields of the sides and of the match to write in the same stroke. The screen tells the night's story
   * itself: it stands beside the other systems' news.
   */
  night(extras?: KernelExtras, more: () => KernelMore = () => ({})): KernelWrite & { readonly night: KernelNight } {
    this.endTurn(0);
    this.endTurn(1);
    const step = kernelTurnDay(this.source(), this.thread, this.hands().dice(), extras);
    this.commit(step, more());
    this.tell({ kind: 'night', night: step.night, before: step.before, after: step.after, words: this.morning() });
    return step;
  }
}

/** The Tourist's second chance, by name. */
function kernelRetryName(s: KernelState): { name: string; stake: number } | null {
  const retry = s.sides[0].retry;
  return retry ? { name: s.rules.tables.sites[retry.site].name, stake: retry.stake } : null;
}

/** What the rival remembers of the player's stake in a region, or of cashing one out. */
function kernelMemoryOf(live: KernelSource, t: KernelTables, move: Extract<KernelMove, { t: 'stake' | 'cashout' }>, out: KernelOutcome): CommittedMemoryAction {
  const turn = kernelNumber(kernelRecord(live.gameState).turnCounter), region = t.regions[move.region], money = Math.abs(out.cash), who = kernelNameOf(live.player, 'Player');
  return move.t === 'stake'
    ? { actionType: 'region_deposit', actorId: 'player', regionId: region, magnitude: money, success: true, turn, summary: `${who} deposited ${fmtMoney(money)} in ${kernelRegionName(t, move.region)}.`, stableKey: `human-deposit-${turn}-player-${region}-${money}` }
    : { actionType: 'cashout_region', actorId: 'player', regionId: region, magnitude: money, success: true, turn, summary: `${who} cashed out ${region} for ${fmtMoney(money)}.`, stableKey: `cashout:${turn}:player:${region}:${money}` };
}
