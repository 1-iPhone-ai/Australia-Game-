// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { GameplayRngRegistry } from '../core/helpers';
import { kernelNumber, kernelRecord } from '../../kernel/tables';
import { kernelCopy, type KernelEnding, kernelRead, type KernelSeat, type KernelSide, type KernelSource, type KernelState } from '../../kernel/state';
import { kernelEndTurn, kernelLoanDue, type KernelMove, type KernelOutcome, kernelPlay } from '../../kernel/play';
import { type KernelExtra, type KernelExtras, kernelNight, type KernelNight } from '../../kernel/night';
import { kernelMatchDice } from '../../kernel/dice';
import { kernelMatchPatch, kernelSidePatch } from '../../kernel/live';
import {
  type KernelBy, type KernelEntry, kernelJournal, type KernelJournal, kernelMark, type KernelMark, kernelNightEntry, kernelOutside, type KernelRegistry,
  kernelReplay,
} from '../../kernel/journal';
import { atlasMoves } from './atlas-quotes';
// </imports>
// ============================================================================
// V11.3 A LIVE MATCH ON THE SHARED RULEBOOK
// ============================================================================
// Reads the match from the screen's own state, lets the rulebook play a move, end a turn or turn the day on a copy, and
// hands back what to write: the changed fields of both sides and of the match, with the journal. Nothing here knows
// React, so the play screen, the headless matches and the tests take exactly the same steps.
// ============================================================================

/** A journal, and the state it leads to. The state is kept beside the journal so that a change from outside the rulebook is noticed and written down. */
export interface KernelThread { readonly journal: KernelJournal; readonly mark: KernelMark }

/** What a step changed, ready to be written back. */
export interface KernelWrite {
  readonly before: KernelState;
  readonly after: KernelState;
  readonly thread: KernelThread;
  /** Changed fields of the human's seat and of the rival's. */
  readonly player: Readonly<Record<string, unknown>>;
  readonly ai: Readonly<Record<string, unknown>>;
  /** Changed fields of the match, the journal among them. */
  readonly match: Readonly<Record<string, unknown>>;
}

/** The journal a match carries, or null. */
export function kernelJournalOf(gameState: unknown): KernelJournal | null {
  const raw = kernelRecord(kernelRecord(gameState).journal);
  return raw.v === 1 && Array.isArray(raw.entries) && typeof raw.seed === 'number' && raw.start !== undefined ? (raw as unknown as KernelJournal) : null;
}

/** The thread of a journal: the one in hand when it belongs to this very journal; otherwise (a match that was loaded or taken back) the journal is played again. Null = the journal cannot be read. */
export function kernelThread(journal: KernelJournal | null, inHand: KernelThread | null): KernelThread | null {
  if (!journal) return null;
  if (inHand?.journal === journal) return inHand;
  try {
    const registry = new GameplayRngRegistry(journal.seed);
    const s = kernelReplay(journal, undefined, registry);
    return { journal, mark: kernelMark(s, registry) };
  } catch { return null; }
}

/** What only the journal knows: whose turn it is (the screen flips it a moment later, and in a match without a rival not at all), how the match ended, and a failed attempt that may be tried once more. */
interface KernelCarried { readonly turn: KernelSeat; readonly over?: KernelEnding | null; readonly sides: readonly [Pick<KernelSide, 'retry'>, Pick<KernelSide, 'retry'>] }

/** The match as the rulebook sees it now, for looking only. */
export function kernelSee(live: KernelSource, thread: KernelThread | null): KernelState {
  const s = kernelRead(live);
  if (thread) {
    const known = thread.mark.plain as unknown as KernelCarried;
    s.turn = known.turn;
    s.over = known.over ?? null;
    s.sides[0].retry = known.sides[0].retry;
    s.sides[1].retry = known.sides[1].retry;
  }
  return s;
}

/** The match as the rulebook sees it now, with the journal brought up to date: whatever changed from outside since the last step becomes an entry. A match without a journal begins one here. */
function kernelReading(live: KernelSource, inHand: KernelThread | null, dice: KernelRegistry): { s: KernelState; thread: KernelThread } {
  const known = kernelThread(kernelJournalOf(live.gameState), inHand), s = kernelSee(live, known);
  if (!known) return { s, thread: { journal: kernelJournal(s, dice), mark: kernelMark(s, dice) } };
  const outside = kernelOutside(known.mark, s, dice);
  return outside.length === 0 ? { s, thread: known } : { s, thread: { journal: { ...known.journal, entries: [...known.journal.entries, ...outside] }, mark: kernelMark(s, dice) } };
}

function kernelWriting(live: KernelSource, before: KernelState, after: KernelState, thread: KernelThread, entry: KernelEntry, dice: KernelRegistry, gained: readonly [readonly number[], readonly number[]] = [[], []]): KernelWrite {
  const journal: KernelJournal = { ...thread.journal, entries: [...thread.journal.entries, entry] }, t = after.rules.tables;
  return {
    before, after, thread: { journal, mark: kernelMark(after, dice) },
    player: kernelSidePatch(kernelRecord(live.player), before.sides[0], after.sides[0], t, gained[0]),
    ai: kernelSidePatch(kernelRecord(live.ai), before.sides[1], after.sides[1], t, gained[1]),
    match: { ...kernelMatchPatch(kernelRecord(live.gameState), before, after), journal }
  };
}

/** Plays one move of a live match. `write` is null when the move was refused; nothing has to be written then. */
export function kernelTakeMove(live: KernelSource, inHand: KernelThread | null, seat: KernelSeat, move: KernelMove, by: KernelBy, dice: KernelRegistry): { readonly outcome: KernelOutcome; readonly write: KernelWrite | null } {
  const { s: before, thread } = kernelReading(live, inHand, dice), after = kernelCopy(before);
  const outcome = kernelPlay(after, seat, move, kernelMatchDice(dice));
  if (!outcome.ok) return { outcome, write: null };
  const gained = outcome.gained ?? [];
  return { outcome, write: kernelWriting(live, before, after, thread, ['m', by, seat, move], dice, seat === 0 ? [gained, []] : [[], gained]) };
}

/** The thread with everything that changed outside the rulebook since the last step written down. */
export function kernelSettled(live: KernelSource, inHand: KernelThread | null, dice: KernelRegistry): KernelThread { return kernelReading(live, inHand, dice).thread; }

/** Writes down that a side has announced where it goes next. Nothing else changes. */
export function kernelAnnounced(live: KernelSource, inHand: KernelThread | null, seat: KernelSeat, region: number, dice: KernelRegistry): KernelThread {
  const { thread } = kernelReading(live, inHand, dice);
  return { journal: { ...thread.journal, entries: [...thread.journal.entries, ['s', seat, region]] }, mark: thread.mark };
}

/** Ends a side's turn. */
export function kernelCloseTurn(live: KernelSource, inHand: KernelThread | null, seat: KernelSeat, dice: KernelRegistry): KernelWrite {
  const { s: before, thread } = kernelReading(live, inHand, dice), after = kernelCopy(before);
  kernelEndTurn(after, seat);
  return kernelWriting(live, before, after, thread, ['e', seat], dice);
}

/** Turns the day. `extras` = what optional systems pay or take tonight. */
export function kernelTurnDay(live: KernelSource, inHand: KernelThread | null, dice: KernelRegistry, extras?: KernelExtras): KernelWrite & { readonly night: KernelNight } {
  const { s: before, thread } = kernelReading(live, inHand, dice), after = kernelCopy(before);
  let paid: readonly [KernelExtra, KernelExtra] | null = null;
  const night = kernelNight(after, kernelMatchDice(dice), extras ? (s, n) => (paid = extras(s, n)) : undefined);
  return { ...kernelWriting(live, before, after, thread, kernelNightEntry(after, paid), dice), night };
}

/** What a rulebook move is called by the systems that were there before it (the ledger, the memory, the advice). */
export const KERNEL_ACTION_TYPES: Readonly<Record<KernelMove['t'], string>> = {
  challenge: 'challenge', travel: 'travel', sell: 'sell', buy: 'buy_market', work: 'work', craft: 'craft', stake: 'region_deposit', cashout: 'cashout_region',
  back: 'region_backing', invest: 'region_business', decide: 'match_decision', borrow: 'emergency_loan', repay: 'repay_emergency_loan', extra: 'action_override'
};

/** The loan that costs least to repay (-1 = none). */
export function kernelCheapestLoan(side: KernelSide): number {
  let best = -1;
  side.loans.forEach((loan, i) => { if (best < 0 || kernelLoanDue(loan) < kernelLoanDue(side.loans[best])) best = i; });
  return best;
}

/**
 * The rulebook's moves for an action another system names: its type, and its data in any of the forms in use (a challenge
 * as an object or by name, a wager or a stake …). Null = the rulebook has no such move (a finale challenge, a trip that
 * takes several days, an optional system): the older code carries it out, and the journal notes what it changed.
 */
export function kernelMovesFor(s: KernelState, seat: KernelSeat, type: string, data: Readonly<Record<string, unknown>>): KernelMove[] | null {
  const t = s.rules.tables, side = s.sides[seat];
  const text = (...keys: string[]): string => { for (const key of keys) { const v = data[key]; if (typeof v === 'string' && v !== '') return v; } return ''; };
  const count = (fallback: number, ...keys: string[]): number => { for (const key of keys) { const v = Number(data[key]); if (data[key] !== undefined && data[key] !== null && Number.isFinite(v)) return v; } return fallback; };
  const region = (): number | undefined => t.regionOf[text('region', 'regionId', 'targetRegion', 'destinationRegion', 'destination', 'regionCode', 'targetId')];
  if (typeof data.rulebook === 'string') return atlasMoves(s, data.rulebook); // one of the adviser's moves (adviser-moves.ts): its key says it all
  switch (type) {
    case 'challenge': case 'challenges': case 'attempt_challenge': {
      const challenge = data.challenge, name = challenge && typeof challenge === 'object' ? String(kernelRecord(challenge).name ?? '') : text('challenge', 'challengeName', 'name', 'targetId');
      const site = t.siteOf[name];
      return site === undefined ? null : [{ t: 'challenge', site, stake: Math.floor(count(MINIMUM_WAGER, 'wager', 'stake', 'amount')), ...(data.ability === true ? { ability: true } : {}), ...(data.retry === true ? { retry: true } : {}) }];
    }
    case 'travel': case 'move': case 'movement': { const to = region(); return to === undefined ? null : [{ t: 'travel', to }]; }
    case 'sell': case 'sellResource': case 'sell_resources': {
      const good = t.goodOf[text('resource', 'item', 'targetId')];
      return good === undefined ? null : [{ t: 'sell', good, units: Math.max(1, Math.floor(count(1, 'quantity', 'units'))) }];
    }
    case 'buy_market': case 'buyResource': case 'buy_resources': {
      const list = Array.isArray(data.purchases) ? (data.purchases as unknown[]).map(kernelRecord) : [data];
      const moves = list.map((one): KernelMove | null => { const good = t.goodOf[String(one.resource ?? one.item ?? '')]; return good === undefined ? null : { t: 'buy', good, units: Math.max(1, Math.floor(kernelNumber(one.quantity, 1))) }; });
      return moves.length === 0 || moves.some(m => m === null) ? null : (moves as KernelMove[]);
    }
    case 'work': case 'gather': return [{ t: 'work' }];
    case 'craft': { const recipe = t.recipeOf[text('recipeId', 'item', 'recipe', 'targetId')]; return recipe === undefined ? null : [{ t: 'craft', recipe }]; }
    case 'region_deposit': case 'regional_deposit': case 'stake': { const at = region() ?? side.region; return at < 0 ? null : [{ t: 'stake', region: at, amount: Math.max(1, Math.floor(count(0, 'amount', 'investmentAmount', 'cost'))) }]; }
    case 'cashout_region': { const at = region(); return at === undefined ? null : [{ t: 'cashout', region: at }]; }
    case 'region_backing': case 'region_business': return [{ t: type === 'region_backing' ? 'back' : 'invest', region: region() ?? side.region }];
    // A business under the older rule. A contested map has its own.
    case 'invest': case 'buy_investment': { const at = region(); return at === undefined || !s.rules.assets ? null : [{ t: 'invest', region: at }]; }
    case 'match_decision': return [{ t: 'decide', option: Math.floor(count(-1, 'option')) }];
    // A loan with an amount of its own belongs to the optional bank.
    case 'take_loan': if (data.principal !== undefined || data.amount !== undefined) return null; return [{ t: 'borrow' }];
    case 'emergency_loan': case 'take_emergency_loan': return [{ t: 'borrow' }];
    case 'repay_emergency_loan': case 'repay_loan': { if (data.repaymentAmount !== undefined) return null; const id = text('loanId'), at = id ? side.loans.findIndex(l => l.id === id) : -1, loan = at >= 0 ? at : kernelCheapestLoan(side); return loan < 0 ? null : [{ t: 'repay', loan }]; }
    default: return null;
  }
}
