// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { createDefaultCoPilotSettings } from '../data/default-settings';
import { type AtlasAdviser, type AtlasAnswer, type AtlasBlock, type AtlasFieldValue, type AtlasRow } from '../../atlas/types';
import { atlasRegionKnown } from '../../atlas/panels';
import { kernelRecord } from '../../kernel/tables';
import { kernelCopy, type KernelState } from '../../kernel/state';
import { kernelBackingPrice, kernelFare, kernelHolder, type KernelMove, kernelStakeToTake } from '../../kernel/play';
import { type KernelChronicle, type KernelPast } from '../../kernel/chronicle';
import { kernelExpect, type KernelSpread } from '../../kernel/expect';
import { type MindForecast } from '../../mind/forecast';
import {
  type Delegation, type Mandate, MANDATE_OPEN, mandateBegin, type MandateEnd, mandateEnds, mandateLands, mandateMoney, mandateNext, type MandateNext,
  type MandateRun, type MandateStep, type MandateThinks,
} from '../../mind/mandate';
import { type Guard, type GuardPromise, mindGuard, mindGuardEvening } from '../../mind/guard';
import { type KernelPlay } from './kernel-play';
import { atlasCash, atlasList, atlasMany, atlasSales, atlasStakes } from './atlas-quotes';
import { atlasChance, atlasDayLines, type AtlasForesight, atlasMoveOf, atlasNamed, atlasRegionName, type AtlasScene, atlasSum, atlasThen } from './atlas-view';
import { atlasAdvice } from './atlas-contest';
import { type AtlasAim, atlasMissing, atlasWantsLand } from './atlas-aim';
import { guardMore, guardSays } from './atlas-guard';
import { knownReserve } from './atlas-known';
// </imports>
// ============================================================================
// THE CO-PILOT ON THE MAP
// ============================================================================
// It plays in the player's place under a mandate (src/mind/mandate.ts): some days with limits, one region, or the steps of a
// plan as they were approved. Before every single move it asks again whether something ends the mandate, thinks about the
// match as it stands now, and checks the move against the limits. It never plays another move in the place of an approved
// one: when that does not hold any more it stops, says why, and the match is the player's again. What it was allowed to do
// is kept with the match, what it did stands in the journal like every other move.
// ============================================================================

/** What it needs from the rest of the game. */
export interface PilotHands {
  /** Ends the player's day; the usual question is not asked. */
  sleep(): void;
  /** Units of a good that a running contract still needs. */
  wanted(good: number): number;
  /** What the player has agreed on: the safety check knows it. */
  promises(): readonly GuardPromise[];
}

/** What was agreed on in a match, as it is kept with it. */
export const pilotTold = (gameState: unknown): Delegation => { const told = kernelRecord(gameState).delegation as Delegation | undefined; return { run: told?.run ?? null, order: told?.order ?? null }; };
/** True while somebody else plays the player's days in this match. */
export const pilotPlays = (gameState: unknown): boolean => { const { run } = pilotTold(gameState); return run !== null && run.over === null; };

export class AtlasPilot {
  /** Steps of the approved plan that are made. */
  private made = 0;
  constructor(private readonly game: KernelPlay) {}

  /** What was agreed on in this match, as it is kept with it. */
  get told(): Delegation { return pilotTold(this.game.live); }
  /** The mandate that is being played, or null. */
  get run(): MandateRun | null { const { run } = this.told; return run && !run.over ? run : null; }
  private keep(change: Partial<Delegation>): void { this.game.keep({ delegation: { ...this.told, ...change } }); }

  /** What the adviser would do in this view of the match. */
  private readonly thinks: MandateThinks = (view, most) => {
    const { game } = this, aim = game.aim(), foresee: AtlasForesight = (state, style, anew) => game.foresee(state, style, anew);
    let ahead: MindForecast | undefined; // only worked out when a decision is open
    const move = atlasAdvice({ s: view, stake: null, most, aim, foresee, get ahead() { return (ahead ??= game.foresee(view)); } });
    return move === null && aim?.tour && atlasMissing(aim.tour) === 0 ? 'final' : move;
  };
  private readonly chance = (): number | null => this.game.outlook().chance;
  /** Its own moves in this run, and what they brought. */
  private done(run: MandateRun): readonly KernelPast[] { return this.game.past().moves.slice(run.start.moves).filter(({ by, out }) => by === 'copilot' && out.seat === 0); }

  begin(mandate: Mandate): void {
    const s = this.game.look();
    this.made = 0;
    this.keep({ run: mandateBegin(s, mandate, this.chance(), this.game.past().moves.length) });
  }
  /** The standing order to look after the money, or null to end it. */
  order(order: Mandate | null): void { this.keep({ order }); }
  /** Hands back. False = nobody was playing. */
  end(end: MandateEnd): boolean { const { run } = this; if (!run) return false; this.keep({ run: { ...run, over: end } }); return true; }

  /** What it would do today under this mandate, on average and in the words of the map's buttons: at most `most` moves. Nothing is changed. */
  preview(mandate: Mandate, most = 5): readonly AtlasRow[] {
    const s = kernelCopy(this.game.look()), run = mandateBegin(s, mandate, null, 0), rows: AtlasRow[] = [], spread: KernelSpread = { v: [0, 0], strict: true };
    let cost = 0, worked = 0;
    for (let n = 0; n < 4 * most && rows.length < most && !s.over; n++) {
      const next: MandateNext = mandate.task === 'money' ? ((move): MandateNext => (move ? { do: 'move', move } : { do: 'day' }))(mandateMoney(s, mandate, worked)) : mandateNext(s, run, cost, 0, () => null, this.thinks);
      if (next.do !== 'move') break;
      const { move } = next, { title, detail } = atlasMoveOf(s, move, ''), text = `${detail ?? ''}${move.t === 'challenge' ? `, with ${atlasCash(move.stake)} at stake` : ''}`, had = s.sides[0].cash;
      const known = move.t === 'challenge' ? rows.findIndex(row => row.label === title) : -1; // a second try stands beside its first; any other move made twice costs twice and has two rows
      if (known < 0) rows.push({ key: `${n}`, label: title, text: `${text}.` });
      else { const row = rows[known]!, said = row.text ?? ''; if (!said.includes('once more')) rows[known] = { ...row, text: said.replace(/\.$/, '; once more if it fails.') }; }
      if (move.t === 'work') worked++;
      for (const one of move.t === 'sell' ? atlasSales(s) : [move]) kernelExpect(s, 0, one, spread);
      cost += s.sides[0].cash - had;
    }
    return rows;
  }

  /** Whether the new morning ends the mandate. */
  dawn(): boolean { const { run } = this, s = this.game.look(), end = run && mandateEnds(s, run, this.chance); return end ? this.end(end) : false; }

  /** The next thing it does. */
  step(hands: PilotHands): void {
    const { run, game } = this, now = game.look();
    if (!run || (now.turn !== 0 && !now.over)) return;
    const promises = hands.promises(), more = guardMore(now, game.aim(), promises), s = pilotSpared(now, promises);
    const next = mandateNext(s, run, atlasSum(this.done(run).map(({ out }) => out.cash)), this.made, this.chance, this.thinks);
    if (next.do === 'back') { this.end(next.end); return; }
    // Without a limit on actions a day of wages has no end.
    const stops = (found: readonly Guard[]): boolean => { const danger = found.find(one => one.level === 'ask'); if (danger) this.end({ why: 'guard', day: s.day, text: guardSays(now, danger).text }); return danger !== undefined; };
    if (next.do === 'day' || (!s.rules.limited && this.done(run).filter(({ day }) => day === s.day).length >= PILOT_MOST)) { if (!stops(mindGuardEvening(now, more))) hands.sleep(); return; }
    const moves = next.move.t === 'sell' ? atlasSales(s) : [next.move];
    if (stops(mindGuard(now, moves, more))) return; // where the player would be asked, the Co-Pilot stops and asks
    for (const move of moves) { const out = game.play(0, move, 'copilot'); if (!out.ok) { this.end({ why: 'stuck', day: s.day, ...(next.step === undefined ? {} : { step: next.step }), text: out.why ?? 'That is not possible now.' }); return; } }
    if (next.step !== undefined) this.made = next.step + 1;
  }

  /** The player ends the day: the standing order sells, repays and works with what is left of it. */
  dusk(hands: Pick<PilotHands, 'wanted'>): void {
    const { order } = this.told, { game } = this;
    if (!order || this.run) return;
    for (let n = 0; n < 40; n++) {
      const s = game.look(), worked = game.past().moves.filter(({ day, by, out }) => day === s.day && by === 'copilot' && out.move.t === 'work').length, move = mandateMoney(s, order, worked, good => hands.wanted(good));
      if (!move || !game.play(0, move, 'copilot').ok) return;
    }
  }
}
/** The match without the goods that somebody waits for: what the Co-Pilot does not see it does not sell. */
function pilotSpared(s: KernelState, promises: readonly GuardPromise[]): KernelState {
  const kept = promises.flatMap(one => (one.kind === 'goods' ? [one] : []));
  if (kept.length === 0) return s;
  const c = kernelCopy(s), { goods } = c.sides[0];
  for (const { good, units } of kept) goods[good] = Math.max(0, goods[good] - units);
  return c;
}
/** The most moves of one day in a match without a limit on actions. */
const PILOT_MOST = 12;

// ---- The form in the adviser's tab, and what was done ------------------------------------------------------------------

/** The answers in the form. Null = the usual one for this moment. */
export interface PilotDraft {
  readonly task: 'play' | 'region' | 'money';
  readonly region: number | null;
  /** How many days, today included. 0 = to the end. */
  readonly days: number;
  readonly stake: number | null;
  /** Cash that always stays in hand. Null = what the player usually leaves alone. */
  readonly keep: number | null;
  readonly budget: number | null;
  /** Extra actions a day it may buy. */
  readonly extra: number;
  /** Actions a day it may use for wages. */
  readonly spare: number;
  readonly borrow: boolean;
  /** Hands back when the win chance is this much lower; 0 = never. */
  readonly chance: number;
  /** Hands back when the cash is below this share of what it was; 0 = never. */
  readonly floor: number;
  readonly land: boolean;
}
/** The draft after an answer in the window's form. */
export function pilotAnswered(key: string, value: AtlasFieldValue): Partial<PilotDraft> {
  if (key === 'task') return { task: value === 'region' || value === 'money' ? value : 'play' };
  if (key === 'borrow' || key === 'land') return { [key]: value === true };
  if (key === 'budget' || key === 'stake') return { [key]: Number(value) || null };
  return ['region', 'days', 'keep', 'extra', 'spare', 'chance', 'floor'].includes(key) ? { [key]: Number(value) } : {};
}
export const PILOT_DRAFT: PilotDraft = { task: 'play', region: null, days: 2, stake: null, keep: null, budget: null, extra: 3, spare: 1, borrow: false, chance: 0.1, floor: 0.5, land: true };

/**
 * The limits a player gave the Co-Pilot of the older play page, as far as they were changed: the first hand-over on this device begins with them.
 * Only limits: what that Co-Pilot did by itself, a mandate has to be given for.
 */
export function pilotOlder(settings: unknown): Partial<PilotDraft> {
  const older = kernelRecord(kernelRecord(settings).coPilotSettings), caps = kernelRecord(older.spendingCaps), usual = createDefaultCoPilotSettings().spendingCaps;
  const keep = Number(caps.minimumCashReserve ?? NaN), most = Number(caps.maximumSpendPerAction ?? NaN), days = older.limitByPlayerDaysEnabled === true ? PILOT_DAYS.find(n => n <= Number(older.playerDayLimitCount)) : undefined;
  return { ...(keep >= 0 && keep !== usual.minimumCashReserve ? { keep } : {}), ...(most >= MINIMUM_WAGER && most !== usual.maximumSpendPerAction ? { stake: most } : {}), ...(days === undefined ? {} : { days }) };
}
const PILOT_DAYS: readonly number[] = [7, 3, 2, 1];
/** Whether something is switched on that acts by itself on the older play page: the rescue of its Co-Pilot, automation rules, Auto Mode. On the map all of that rests. */
export function pilotRests(settings: unknown, rules: readonly { readonly enabled?: boolean; readonly authorityMode?: string }[]): boolean {
  const all = kernelRecord(settings), older = kernelRecord(all.coPilotSettings);
  return (all.humanAutomationEnabled === true && rules.some(rule => rule.enabled === true && rule.authorityMode !== 'disabled')) || kernelRecord(all.autoModeSettings).autoModeEnabled === true
    || (older.coPilotEnabled === true && older.authorityMode === 'automatic_rescue' && older.automaticRescueEnabled !== false);
}

type PilotScene = Pick<AtlasScene, 's' | 'past' | 'rival' | 'stake' | 'wait' | 'ahead' | 'foresee' | 'aim' | 'known'>;
const pilotLast = (s: KernelState): number => s.rules.totalDays - 1;
/** The last day of a form that says "2 days". */
export const pilotUntil = (s: KernelState, days: number): number => (days === 0 ? pilotLast(s) : Math.min(pilotLast(s), s.day + days - 1));
/** The regions that could be won: those the player does not hold, where holding one counts. */
export const pilotRegions = (s: KernelState, aim: AtlasAim | null = null): readonly number[] => ((mandateLands(s) || atlasWantsLand(aim)) && !s.rules.talks ? s.rules.tables.regions.flatMap((id, r) => (atlasRegionKnown(id) && kernelHolder(s, r) !== 0 ? [r] : [])) : []);

/** The largest stake button that stays inside a limit. A limit below the smallest one counts as it is. */
const pilotStake = (s: KernelState, most: number): number => (most >= MANDATE_OPEN ? most : [...atlasStakes(s, null).options].reverse().find(amount => amount <= most) ?? most);
/** The mandate that these answers make. */
export function pilotMandate({ s, stake, aim, known }: Pick<AtlasScene, 's' | 'stake' | 'aim' | 'known'>, draft: PilotDraft): Mandate {
  const keep = draft.keep ?? knownReserve(s, known), cash = Math.floor(s.sides[0].cash), regions = pilotRegions(s, aim), region = draft.task === 'region' ? (draft.region !== null && regions.includes(draft.region) ? draft.region : regions.includes(s.sides[0].region) ? s.sides[0].region : regions[0] ?? -1) : -1;
  if (draft.task === 'money') return { version: 1, task: 'money', region: -1, until: pilotUntil(s, draft.days), stake: 0, keep, budget: 0, actions: draft.spare, borrow: false, stops: { cash: 0, chance: 0, land: false } };
  return {
    version: 1, task: region < 0 ? 'play' : 'region', region, until: pilotUntil(s, draft.days), stake: draft.stake === null ? atlasStakes(s, stake).value : pilotStake(s, draft.stake), keep, budget: region < 0 ? 0 : draft.budget ?? pilotBudget(s, region),
    actions: s.rules.extraAllowed && s.rules.limited ? Math.min(s.rules.extraMax, draft.extra) : 0, borrow: draft.borrow, stops: { cash: Math.floor(cash * draft.floor), chance: s.rules.duel ? draft.chance : 0, land: draft.land && mandateLands(s) && s.rules.duel }
  };
}
/** The approval of today's part of a plan: exactly these steps, on the terms they are shown with. */
export const pilotSteps = (s: KernelState, steps: readonly MandateStep[]): Mandate => ({ version: 1, task: 'steps', region: -1, until: s.day, stake: 0, keep: 0, budget: 0, actions: 0, borrow: false, stops: { cash: 0, chance: 0, land: false }, steps });
/** What a region usually takes: its stake under the older rule, else the trip and backing it three times; in round hundreds. */
export const pilotBudget = (s: KernelState, region: number): number => Math.ceil((kernelFare(s, 0, region) * Number(s.sides[0].region !== region) + (s.rules.contest ? 3 * kernelBackingPrice(s, 0) : kernelStakeToTake(s, 0, region))) / 100 + 1) * 100;

/** Why it handed back, in one sentence. */
export function pilotEnding({ s, rival }: Pick<AtlasScene, 's' | 'rival'>, { mandate, start, over }: MandateRun): string {
  if (!over) return '';
  const place = over.region === undefined ? '' : atlasRegionName(s, over.region), step = over.step === undefined ? undefined : mandate.steps?.[over.step], text = over.text ? atlasNamed(s, over.text) : '';
  switch (over.why) {
    case 'time': return `Handed back on day ${over.day}, as agreed.`;
    case 'cash': return `Handed back early: your cash fell below ${atlasCash(mandate.stops.cash)}.`;
    case 'chance': return `Handed back early: your win chance fell by ${Math.round(mandate.stops.chance * 100)} points.`;
    case 'land': return `Handed back early: ${rival || 'the rival'} took ${place}.`;
    case 'done': return mandate.task === 'steps' ? 'The steps of your plan are made.' : `${place} is yours, on day ${over.day}.`;
    case 'guard': return `Handed back before a risk that is yours to take. ${text}`;
    case 'stuck': return step ? `Stopped before “${step.title}”. ${text}` : place ? `${place} cannot be won within your limits. ${text}` : `Handed back early. ${text}`;
    case 'final': return 'Only the final is left. That one is yours to play.';
    case 'over': return 'The match ended while it was playing.';
    case 'loaded': return 'The match was opened again, so it is yours.';
    case 'you': return over.day === start.day ? 'You took back control.' : `You took back control on day ${over.day}.`;
  }
}

/** What it did in this run, day by day, the last days first cut off at `most` lines. */
export function pilotLog({ s, past }: Pick<AtlasScene, 's' | 'past'>, run: MandateRun, most = 8): readonly AtlasBlock[] {
  const own = past.moves.slice(run.start.moves).filter(({ by, out }) => by === 'copilot' && out.seat === 0), days = [...new Set(own.map(({ day }) => day))].reverse(), blocks: AtlasBlock[] = [];
  let left = most;
  for (const day of days) {
    if (left < 1) break;
    const rows = atlasDayLines(own.filter(move => move.day === day).map(move => ({ out: move.out, after: atlasThen(s, move) })), 'You'), shown = rows.slice(-left);
    left -= shown.length;
    blocks.push({ kind: 'title', text: `Day ${day}` }, { kind: 'log', rows: shown });
  }
  return blocks;
}

/** From how the match stood to how it stands: only where something is to be told. */
function pilotFacts({ s, ahead }: Pick<PilotScene, 's' | 'ahead'>, { start }: MandateRun): readonly AtlasBlock[] {
  const cash = Math.floor(s.sides[0].cash), rows = [{ key: 'cash', label: 'Your cash', text: cash === start.cash ? `Still ${atlasCash(cash)}.` : `${atlasCash(start.cash)} on day ${start.day}, ${atlasCash(cash)} now.` }];
  if (start.chance !== null && ahead.chance !== null) rows.push({ key: 'chance', label: 'Win chance', text: atlasChance(start.chance) === atlasChance(ahead.chance) ? `Still ${atlasChance(ahead.chance)}.` : `${atlasChance(start.chance)} then, ${atlasChance(ahead.chance)} now.` });
  return [{ kind: 'facts', rows }];
}

const PILOT_TAKE_OVER = { key: 'take-over', title: 'Take back control' } as const;
/** What stops it early, as the end of a sentence. */
export function pilotStops({ s, rival }: Pick<AtlasScene, 's' | 'rival'>, { stops }: Mandate): string {
  const parts = [...(stops.land ? [`if ${rival || 'the rival'} takes a region from you`] : []), ...(stops.cash > 0 ? [`if your cash falls below ${atlasCash(stops.cash)}`] : []), ...(stops.chance > 0 && s.rules.duel ? [`if your win chance falls by ${Math.round(stops.chance * 100)} points`] : [])];
  return `${parts.length > 0 ? `${parts.join(', ')}, or ` : ''}when you press the button`;
}

/** The adviser's tab while it plays: where it is, what it did so far, and the way back. */
export function pilotBusy(scene: PilotScene, run: MandateRun): Pick<AtlasAdviser, 'title' | 'reason' | 'log'> {
  const { s } = scene, { mandate: m } = run, until = Math.min(m.until, pilotLast(s)), task = m.task === 'steps' ? 'It makes the steps you approved' : m.task === 'region' ? `It is after ${atlasRegionName(s, m.region)}${m.until > s.day ? `, until day ${until}` : ''}` : until > s.day ? `Until the end of day ${until}` : 'For the rest of today', log = pilotLog(scene, run);
  return { title: `Playing for you, day ${Math.min(s.day, pilotLast(s))}.`, reason: `${task}. It hands back early ${m.task === 'steps' ? 'if one no longer holds, or when you press the button' : pilotStops(scene, m)}.`, log: [{ kind: 'moves', rows: [{ ...PILOT_TAKE_OVER, style: 'main' }] }, ...(log.length > 0 ? log : [{ kind: 'text' as const, text: 'Nothing done yet.' }])] };
}

/** The draft as the short form in the adviser's tab has it: the player's own days, at most three of them. */
export function pilotShort(s: KernelState, draft: PilotDraft): PilotDraft {
  const left = pilotLast(s) - s.day + 1, days = PILOT_SHORT.filter(n => n <= Math.max(1, left));
  return { ...draft, task: 'play', days: days.includes(draft.days) ? draft.days : days[days.length - 1] };
}
const PILOT_SHORT: readonly number[] = [1, 2, 3];

/** The mandate behind a button that somebody pressed or an answer offers: pilot:go (the short form), pilot:play:<days>[:<what always stays in hand>], pilot:region:<region>:<last day>:<amount>, pilot:money. Null = no such button. */
export function pilotAsked(key: string, { draft, ...scene }: Pick<AtlasScene, 's' | 'stake' | 'aim' | 'known'> & { readonly draft: PilotDraft }): Mandate | null {
  const { s } = scene, [, what, ...more] = key.split(':'), [a = 0, b = 0, c = 0] = more.map(Number);
  switch (what) {
    case 'go': return pilotMandate(scene, pilotShort(s, draft));
    case 'play': return pilotMandate(scene, { ...draft, ...(more.length > 1 ? { keep: Math.max(0, b) } : {}), task: 'play', days: Math.max(1, a) });
    case 'region': return pilotMandate(scene, { ...draft, task: 'region', region: a, days: Math.max(1, b - s.day + 1), budget: c });
    case 'money': return pilotMandate(scene, { ...draft, task: 'money', days: 0 });
    default: return null;
  }
}
/** What it may do with the money, in one sentence. */
export const pilotMay = (m: Mandate): string => `It ${m.actions > 0 ? 'may buy extra actions' : 'buys no extra actions'} and ${m.borrow ? 'may borrow when the cash is not enough for any attempt' : 'never borrows'}${m.keep > 0 ? `; ${atlasCash(m.keep)} always stay in hand` : ''}.`;

/** What it may stake on one attempt, as part of a sentence. */
export const pilotStakes = (m: Mandate): string => (m.stake >= MANDATE_OPEN ? 'the stakes the Adviser would choose' : `at most ${atlasCash(m.stake)} on one attempt`);
/** The buttons of that limit. Without one the stakes may grow with what the map allows. */
export const pilotCaps = (options: readonly number[]): readonly { readonly value: string; readonly label: string }[] => [...options.map(n => ({ value: String(n), label: atlasCash(n) })), { value: String(MANDATE_OPEN), label: 'No limit' }];

/** "Play for me" in the adviser's tab: the form, and what was done last. */
export function pilotAnswer(scene: PilotScene, told: Delegation, draft: PilotDraft, preview: (mandate: Mandate, most: number) => readonly AtlasRow[]): AtlasAnswer {
  const { s, wait } = scene, { run } = told, short = pilotShort(s, draft), mandate = pilotMandate(scene, short), first = s.over || wait !== '' ? undefined : preview(mandate, 1)[0], left = pilotLast(s) - s.day + 1;
  const { options } = atlasStakes(s, scene.stake), ended = run?.over && run.over.day >= s.day - 1 ? run : null, blocked = s.over ? 'The match is over' : wait !== '' ? wait : undefined;
  return {
    title: ended ? pilotEnding(scene, ended) : 'Set the limits, then hand over.',
    blocks: [
      ...(ended ? [...pilotFacts(scene, ended), ...pilotLog(scene, ended), { kind: 'title' as const, text: 'Hand over again' }] : []),
      { kind: 'choices', rows: [
        { key: 'pilot-days', label: 'Play for', value: String(short.days), options: PILOT_SHORT.filter(n => n <= Math.max(1, left)).map(n => ({ value: String(n), label: atlasMany(n, 'day') })) },
        { key: 'pilot-stake', label: 'Stake at most', value: String(mandate.stake), options: pilotCaps(options) }
      ] },
      { kind: 'text', text: `It plays what the Adviser would do${first ? `, beginning with “${first.label}” (${(first.text ?? '').replace(/\.$/, '')})` : ''}. ${pilotMay(mandate)} It hands back early ${pilotStops(scene, mandate)}.` },
      { kind: 'moves', rows: [{ key: 'pilot:go', title: 'Hand over', style: 'main', ...(blocked === undefined ? {} : { blocked }) }, { key: 'menu:copilot', title: 'All limits and tasks', style: 'plain' }] }
    ]
  };
}

/** What the standing order did on the day before, for the morning card. */
export function pilotNight(past: KernelChronicle, day: number): string {
  const own = past.moves.filter(move => move.day === day && move.by === 'copilot' && move.out.seat === 0), of = (kind: KernelMove['t']): readonly KernelPast[] => own.filter(({ out }) => out.move.t === kind), sum = (list: readonly KernelPast[]): number => Math.abs(atlasSum(list.map(({ out }) => out.cash)));
  const said = [...(of('sell').length > 0 ? [`sold your goods for ${atlasCash(sum(of('sell')))}`] : []), ...(of('repay').length > 0 ? [`paid back ${atlasCash(sum(of('repay')))}`] : []), ...(of('work').length > 0 ? [`earned ${atlasCash(sum(of('work')))} in wages`] : [])];
  return said.length > 0 ? `The Co-Pilot ${atlasList(said)}` : '';
}
