// <imports> written by `npm run imports`: do not edit this block
import React, { useDeferredValue, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useSteadyMemo } from '../core/steady';
import { GRAND_TOUR_FINAL_CHALLENGE, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { type GameSettingsState } from '../saves/save-load-replay';
import { isChallengeBoardActive } from '../rules/challenge-expansion';
import { type GameFeelEvent, subscribeGameFeel } from '../screens/map-motion-sound';
import { isMatchShapeMode } from '../rules/match-shape';
import { isKernelMatch } from '../data/foundations-v113';
import { isContestedMatch } from '../data/foundations-v115';
import {
  type AtlasAdviser, type AtlasAnswer, type AtlasBlock, type AtlasBriefing, type AtlasCommands, type AtlasLayer, type AtlasMove, type AtlasNotice,
  type AtlasReveal, type AtlasTab, type AtlasUi, type AtlasView,
} from '../../atlas/types';
import { atlasRegionKnown } from '../../atlas/panels';
import { Atlas } from '../../atlas/index';
import { kernelRecord } from '../../kernel/tables';
import { type KernelState } from '../../kernel/state';
import { type KernelMove, type KernelOutcome, kernelRefusal } from '../../kernel/play';
import { kernelCount } from '../../kernel/night';
import { type KernelJournal, kernelText } from '../../kernel/journal';
import { kernelNightStory } from '../../kernel/story';
import { mindFinalChance } from '../../mind/stamps';
import { mindOnAverage } from '../../mind/news';
import { type Mandate, type MandateStep } from '../../mind/mandate';
import { type Guard, type GuardPromise, guardWithout, mindGuard, mindGuardEvening, mindGuardPaid } from '../../mind/guard';
import { type KernelNews, type KernelPlay } from './kernel-play';
import { atlasBlocked, atlasCash, atlasDeal, atlasMoves } from './atlas-quotes';
import {
  atlasAdviserView, atlasDayOf, atlasDockView, atlasHeading, atlasHeadingKey, atlasImagine, atlasMapView, atlasMorningCard, atlasMoveOf, atlasNamed,
  atlasOwnWords, type AtlasPlanned, atlasPlanView, atlasRegionName, atlasRegionView, atlasRevealOf, atlasRivalLine, atlasSameMove, type AtlasScene,
  atlasSummary, type AtlasTurn, atlasWait,
} from './atlas-view';
import { Thoughts } from './thoughts';
import { atlasAdvice } from './atlas-contest';
import { type AtlasAim, atlasAimThen, atlasBroughtStamp, atlasFinalAdvised, atlasFinalMove, atlasNewStamps } from './atlas-aim';
import {
  ATLAS_ASK_BUSINESS, ATLAS_ASK_GEAR, ATLAS_ASK_HARM, ATLAS_ASK_LOAN, ATLAS_EXTRA_KEY, ATLAS_EXTRA_WORDS, atlasExtraBlocked, atlasExtraDone,
  type AtlasExtraKind, atlasExtras, type AtlasExtras, atlasExtrasKey, atlasSuffered,
} from './atlas-extras';
import { ATLAS_EXTRA_LAYERS, atlasExtraLayer } from './atlas-layers';
import { regionalChosen, type RegionalDecision, regionalDesk, regionalMorning } from './regional-decision';
import { askNamesIn } from '../ask/ask-words';
import { askCounted, askPrepare } from '../ask/ask-reader';
import { type AskKind, type AskRequest, askUnderstand } from '../ask/ask-request';
import { ASK_NO_REQUEST, type AskReply } from '../ask/ask-parts';
import { askAnswer, askOffered } from '../ask/ask-answers';
import { firstLessonNow, type FirstLessons, firstLessonsAfter, firstLessonsSeen } from './first-lessons';
import { GUARD_FALL, guardCare, type GuardCare, guardMore, guardNote, guardQuestion, type GuardQuestion } from './atlas-guard';
import { AtlasPilot, PILOT_DRAFT, pilotAnswer, pilotAsked, pilotBusy, type PilotDraft, pilotEnding, pilotNight, pilotOlder, pilotSteps, pilotTold } from './atlas-pilot';
import { knownAsked, knownClean, knownDraft, knownForget, knownHanded, knownLearn, knownRead, knownStake } from './atlas-known';
import { atlasHint, type AtlasHint, atlasHintDone, atlasHintsWanted } from './atlas-hint';
import { type AtlasHoped } from './atlas-replan';
import { TurnScene } from './turn-scene';
import { EndingReading } from './ending';
import { type AtlasEnded } from './atlas-ending';
import { warmUpInIdle } from './warm-up';
import { DEAL_ANSWERS, DEAL_KEY, DEAL_TOLD, dealMorning, type DealPress, dealPromises, dealsKey, type DealWorld } from '../windows/deal-pages';
import { playerSetting } from '../settings/player-settings';
// </imports>
// ============================================================================
// THE ATLAS IN THE GAME
// ============================================================================
// AtlasDesk keeps what the reader has open and what just happened. It lives as long as the game does, so the open tab,
// the chosen stake and the selected region survive a window, a turned phone and the end of the match. AtlasPlay draws the
// match from it. A press is compared with what was on the screen, then goes to the shared rulebook like every other move.
// ============================================================================

/** What the rest of the game does for the Atlas. Read anew at every press. */
export interface AtlasHands {
  /** Ends the player's turn, with the questions the game asks before that. */
  endDay(): void;
  /** Shows the rest of the rival's turn at once. */
  skip(): void;
  /** Takes the seat back from the Co-Pilot. */
  takeOver(): void;
  /** Tries the final of a tour. It is no site of the rulebook, so the older path plays it. `again` = the Tourist's second try. */
  final(stake: number, again: boolean): void;
  /** Answers the decision a region asks for. False = it is not open any more, or the answer cannot be given. */
  choose(decision: string, option: string): boolean;
  /** Buys a piece of equipment, sabotages the rival, or risks the last prize: no moves of the rulebook. True = it worked (the draw was won), false = it did not, null = it could not be tried. */
  extra(kind: AtlasExtraKind, id: string): boolean | null;
  /** A button of a contract or a deal. */
  deal(kind: DealPress, id: string): void;
  /** After the match: another one with the same setup, the full results, the main menu. */
  newMatch(): void;
  results(): void;
  leave(): void;
  /** Keeps what a new player has learned so far with the match. */
  learn(lessons: FirstLessons): void;
  /** Ends the player's day without the usual question: the Co-Pilot has played it. */
  sleep(): void;
  /** Units of a good that a running contract still needs. */
  wanted(good: number): number;
  /** What the player has agreed on in contracts and deals, as it stands now. */
  promises(): readonly GuardPromise[];
  /** How often the player wants to be asked before a move. */
  care(): GuardCare;
  /** Whether the game asks "End the day?" while actions are left. The player can switch that off. */
  asksEnd(): boolean;
  /** Asks one question before a press: `go` = do it anyway, `safer` = the other button, if there is one. */
  ask(question: GuardQuestion, go: () => void, safer: (() => void) | null): void;
  /** The cash that a button of a contract or a deal takes. */
  pays(kind: string, id: string): number;
  /** A window or a question is open over the map: the Co-Pilot waits. */
  busy(): boolean;
  /** The days whose mornings this browser has kept of the match on the table. */
  mornings(): Promise<readonly number[]>;
  /** Plays the finished match on from the morning of that day. */
  playOn(day: number): void;
  /** Opens the game's search with these words, or null while it is switched off. */
  readonly find: ((words: string) => void) | null;
  menu(): readonly AtlasMenuEntry[];
}
export interface AtlasMenuEntry { readonly key: string; readonly title: string; readonly detail?: string; readonly run: () => void }

interface AtlasDeskState {
  readonly ui: AtlasUi;
  /** The stake the player chose; null = not yet. */
  readonly stake: number | null;
  readonly reveal: AtlasReveal | null;
  readonly briefing: AtlasBriefing | null;
  /** What the morning card points out by itself (atlas-hint.ts). */
  readonly hint: AtlasHint | null;
  readonly notice: AtlasNotice | null;
  /** Which list of the menu is open, if any. */
  readonly menu: 'main' | 'map' | null;
  /** What the rival did last, while it plays. */
  readonly status: string;
  /** The rest of the rival's turn is shown at once. */
  readonly skipping: boolean;
  /** The earlier day that is being looked at, or null for the match as it stands. */
  readonly day: number | null;
  /** Moves and nights heard so far: a new number means that the match moved on. */
  readonly steps: number;
  /** The question in the player's own words, as it was read; `ui.question` is ATLAS_TYPED while its answer is open. */
  readonly asked: AtlasAsked | null;
  /** What the rival of a Classic match said this morning. */
  readonly voice: { readonly day: number; readonly text: string } | null;
  /** The answers in the form for handing over. */
  readonly draft: PilotDraft;
  /** What has been read about the finished match so far; null while it is being played. */
  readonly ending: AtlasEnded | null;
}
export interface AtlasAsked { readonly text: string; readonly request: AskRequest; readonly offered: readonly AtlasMove[] }
const ATLAS_TYPED = 'typed';
/** The question "Play for me": its answer is the form, what is being done, or what was done. */
export const ATLAS_PILOT = 'auto';
/** Answers to a button or a key that show nowhere else. */
const ATLAS_ANSWERS = /^(💾 )?(Game saved!|Saving as soon as|Loaded save from|Replay loaded|Comparison replay loaded|Applied |Imported |Autosave & Resume is on|Back on the morning of )/u;
/** Moves that do just what their button says, to the dollar. What they did shows in the cash, the actions and the panel. */
const ATLAS_CERTAIN: ReadonlySet<KernelMove['t']> = new Set(['sell', 'extra', 'back', 'stake', 'cashout', 'borrow', 'repay', 'work']);
/** What the key for the older progress window asks here. */
export const ATLAS_ASK_LEVEL = 'What level am I?';
/** What the adviser's own buttons ask, for a "why?" typed after one of them. */
const ATLAS_BUTTON_ASKS: Readonly<Record<string, readonly [AskKind, string]>> = { why: ['why', ''], foe: ['rival', 'next'], best: ['compare', 'plans'], here: ['whatif', 'stake'], lesson: ['why', 'mistake'] };
/** A finished match is read again in pieces of this many milliseconds. */
const ATLAS_READING_MS = 8;
const ATLAS_EMPTY_DESK: AtlasDeskState = { ui: { region: 'QLD', tab: 'region', layer: 'hold', question: null }, stake: null, reveal: null, briefing: null, hint: null, notice: null, menu: null, status: '', skipping: false, day: null, steps: 0, asked: null, voice: null, draft: PILOT_DRAFT, ending: null };

export class AtlasDesk {
  private state = ATLAS_EMPTY_DESK;
  private round: number | null = null;
  /** Where the player stood when the desk was laid out. */
  private laid = 'QLD';
  private readonly listeners = new Set<() => void>();
  private theirs: Array<{ readonly out: KernelOutcome; readonly before: KernelState; readonly after: KernelState }> = [];
  private cash = 0;
  /** The moves that stand in the open answer, for "do that" and "the second one". */
  offers: readonly AtlasMove[] = [];
  /** The decision that stands on the screen. */
  regional: RegionalDecision | null = null;
  /** Equipment, sabotage and the prize at risk, as they stand on the screen. */
  extras: AtlasExtras | null = null;
  /** Today's steps of the plan, as they stand on the screen. */
  planned: readonly MandateStep[] = [];
  /** How the plan said last evening that this day would begin, and how it says now that the next one will. */
  morning: AtlasHoped | null = null;
  private hoped: AtlasHoped | null = null;
  /** Who plays in the player's place when the player allows it. */
  readonly pilot: AtlasPilot;
  /** How long the map rests at each step of the rival's turn. */
  readonly scene = new TurnScene();
  /** The messages of this match that the Atlas tells itself. */
  private readonly told = new Set<string>();
  /** What the player has said "Do it anyway" to: the same is not asked twice on a day, and that regions do not count not twice in a match. */
  private readonly agreed = new Map<string, number>();
  /** What the rival tried in the final of a tour since the last night: that is no move of the rulebook. */
  private finals: string[] = [];
  /** What the last morning pointed out: it is not said twice in a row. */
  private pointed = '';
  constructor(private readonly game: KernelPlay) { this.pilot = new AtlasPilot(game); game.watch(news => { this.hear(news); }); }

  readonly subscribe = (listener: () => void): (() => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  readonly read = (): AtlasDeskState => this.state;
  private set(change: Partial<AtlasDeskState>): void { this.state = { ...this.state, ...change }; this.listeners.forEach(listener => { listener(); }); }

  /** Of the game's messages the Atlas shows warnings, errors and answers to an open window, as far as it does not tell them itself. The rest is in the message history. */
  readonly showsToast = (message: { readonly type?: string; readonly message?: string; readonly toastOverModal?: boolean; readonly remark?: boolean }): boolean =>
    (message.type === 'warning' || message.type === 'error' || message.toastOverModal === true || ATLAS_ANSWERS.test(message.message ?? '') || DEAL_ANSWERS.test(message.message ?? '')) && message.remark !== true && !this.told.has(message.message ?? '') && !ATLAS_EXTRA_WORDS.test(message.message ?? '') && !DEAL_TOLD.test(message.message ?? '');

  /** Lays the desk out for a match, once. `region` = where the player stands. */
  lay(round: number, region: string, older: Partial<PilotDraft> = {}): void {
    if (this.round === round) return;
    this.round = round;
    this.morning = null;
    this.hoped = null;
    this.theirs = [];
    this.finals = [];
    this.agreed.clear();
    this.pointed = '';
    this.laid = atlasRegionKnown(region) ? region : 'QLD';
    this.set({ ...ATLAS_EMPTY_DESK, ui: { ...ATLAS_EMPTY_DESK.ui, region: atlasRegionKnown(region) ? region : 'QLD' }, steps: this.state.steps + 1, draft: knownDraft(knownRead(), older) });
  }
  /** Before the first move a scenario puts the player somewhere else: the panel goes along, unless another region was opened already. */
  follow(region: string): void {
    if (!atlasRegionKnown(region) || region === this.laid) return;
    const { ui } = this.state, along = ui.region === this.laid;
    this.laid = region;
    if (along) this.set({ ui: { ...ui, region } });
  }

  look(ui: Partial<AtlasUi>): void { this.set({ ui: { ...this.state.ui, more: null, ...ui } }); }
  /** Goes to a place that the search found; `here` = where the player stands. False = it is none of the map's places. */
  visit(spot: string, here: string): boolean {
    const [kind, place, site] = spot.split(':');
    if (kind === 'go') this.lead(place, site === undefined ? 'region' : `site ${site}`);
    else if (kind === 'here') this.lead(here, place);
    else if (kind === 'tab') this.look({ tab: place as AtlasTab, question: null, more: { group: `tab ${place}`, n: ++atlasSaid } });
    else if (kind === 'layer') this.look({ layer: place as AtlasLayer, more: { group: 'layer', n: ++atlasSaid } });
    else if (kind === 'ask') this.ask(spot.slice(4));
    else return false;
    return true;
  }
  /** Opens a region's tab at one of its places: `region` = its name, `map` = on the map, a group of the fold-out, or `site <number>`. */
  lead(region: string, group: string): void { this.look({ tab: 'region', question: null, more: { group, n: ++atlasSaid }, ...(atlasRegionKnown(region) ? { region } : {}) }); }
  /** The stake that counts now: the one that was chosen, or the one this player usually begins with (null = the usual one). */
  bet(s: KernelState): number | null { return this.state.stake ?? knownStake(s, this.game.known); }
  /** Which match this is, for what the device keeps about it. */
  private get match(): string { return String(kernelRecord(this.game.live).matchSeed ?? ''); }
  /** One of the question buttons, or none of them any more. */
  wonder(question: string | null): void { if (question !== null && question !== ATLAS_PILOT) knownAsked(this.match); this.look({ question }); }
  /** The match is over: what it said about the player's habits is kept on this device. A match that was played on from an earlier morning says nothing new. */
  learn(): void { if (kernelRecord(this.game.live).playedOn !== undefined) return; const s = this.game.look(); if (this.game.past().moves.length > 0) knownLearn(this.match, `${this.match}/${this.game.past().moves.length}/${Math.round(s.sides[0].cash)}`, this.game.shown()); }
  /**
   * The match is over: the mornings from which it can be played on are looked up (`offers`), and it is read once more for its story (ending.ts), in small
   * steps, so that the page can be used meanwhile.
   */
  recall(hands: AtlasHands, offers: boolean): void {
    if (this.state.ending) return;
    const { round } = this, s = this.game.look(), journal = this.game.journal(), from = kernelRecord(this.game.live).playedOn, story = journal && s.rules.duel && !this.game.aim() ? new EndingReading(journal, this.game.level) : null;
    const tell = (news: Partial<AtlasEnded>): boolean => { const { ending } = this.state; if (this.round !== round || !ending) return false; this.set({ ending: { ...ending, ...news } }); return true; };
    this.set({ ending: { reading: story !== null, told: story ? story.told : null, kept: offers ? null : [], from: typeof from === 'number' ? from : null } });
    if (offers) void hands.mornings().then(kept => { tell({ kept }); });
    if (!story) return;
    const steps = story.read(), go = (): void => {
      if (this.round !== round) return;
      let news = false, over = false;
      try { for (const until = performance.now() + ATLAS_READING_MS; !over && performance.now() < until;) { const step = steps.next(); news = news || step.value === true; over = step.done === true || story.told.done; } } catch { over = true; }
      if ((news || over) && !tell({ reading: !over, told: story.told })) return;
      if (!over) setTimeout(go, 0);
    };
    setTimeout(go, ATLAS_READING_MS);
  }
  /** What stands on the screen, for a question that quotes it. */
  private shows(): Pick<AtlasScene, 's' | 'rival' | 'stake' | 'ahead' | 'heading' | 'extras'> {
    const s = this.game.look(), rival = this.game.opponent(s);
    return { s, rival, stake: this.state.stake, extras: this.extras, ahead: s.over ? this.game.foresee(s) : this.game.outlook(), heading: rival === '' || s.over || this.game.aim()?.tour ? [] : atlasHeading(s, this.game.level, this.game.words()) };
  }
  /** A question: from a key, the menu or the search, which lead to the answer, or typed in the panel, where the field keeps the keyboard. */
  ask(text: string, led = true): void {
    const s = this.game.look(), { ui, asked } = this.state, button = ATLAS_BUTTON_ASKS[ui.question ?? ''], last = ui.question === ATLAS_TYPED ? asked?.request ?? null : button ? { ...ASK_NO_REQUEST, kind: button[0], about: button[1] } : null;
    knownAsked(this.match);
    this.set({ asked: { text, request: askUnderstand(text, askNamesIn(s, this.game.opponent(s), () => this.shows()), last), offered: this.offers }, day: null, briefing: null, ui: { ...ui, tab: 'adviser', question: ATLAS_TYPED, more: led ? { group: 'answer', n: ++atlasSaid } : null } });
  }
  choose(key: string, value: string): void { if (key === 'stake') this.set({ stake: Number(value) }); else if (key === 'pilot-days') this.agree({ days: Number(value) }); else if (key === 'pilot-stake') this.agree({ stake: Number(value) }); }
  /** An answer in the form for handing over. */
  agree(change: Partial<PilotDraft>): void { this.set({ draft: { ...this.state.draft, ...change } }); }
  /** Hands over what the form says, and keeps its limits for the next time. */
  hand(mandate: Mandate): void { knownHanded(this.state.draft); if (mandate.task === 'money') { this.pilot.order(mandate); this.tell('Order given: it begins this evening.'); } else this.fly(mandate); }
  /** Somebody else plays from now on, within this mandate. */
  fly(mandate: Mandate): void {
    const s = this.game.look();
    if (s.over || s.turn !== 0) return;
    this.pilot.begin(mandate);
    this.set({ briefing: null, reveal: null, notice: null, menu: null, day: null, status: '' });
    this.land();
  }
  /** The next thing it does. When it hands back in the middle of a day, a line says why, and its report comes into sight. */
  beat(hands: AtlasHands): void {
    if (this.game.look().turn !== 0 && !this.game.look().over) { this.hurry(hands); return; } // while the days are handed over nobody waits for the rival's turn: the morning card tells it
    this.pilot.step(hands); if (!this.pilot.run) { this.land(); const steps = this.state.steps + 1; this.set({ steps, notice: { key: `back ${steps}`, text: this.report(), tone: 'plain' }, ui: { ...this.state.ui, more: { group: 'answer', n: steps } } }); } }
  /** Why the last hand-over ended, in one sentence. */
  private report(): string { const { run } = this.pilot.told, s = this.game.look(); return run ? pilotEnding({ s, rival: this.game.opponent(s) }, run) : ''; }
  /** The player takes over. False = nobody was playing. */
  release(): boolean { if (!this.pilot.end({ why: 'you', day: this.game.look().day })) return false; this.land(); return true; }
  /** One line in the corner. */
  private tell(text: string): void { const steps = this.state.steps + 1; this.set({ steps, notice: { key: `told ${steps}`, text, tone: 'plain' } }); }
  /** Shows what is being done, or what was done. */
  private land(): void { this.set({ steps: this.state.steps + 1, ui: { ...this.state.ui, tab: 'adviser', question: ATLAS_PILOT, more: null } }); }
  menu(open: 'main' | 'map' | null): void { this.set({ menu: open }); }
  close(what: 'reveal' | 'briefing' | 'notice'): void { if (this.state[what] !== null) this.set({ [what]: null }); }
  say(text: string, tone: AtlasNotice['tone'], quiet = false): void { this.set({ notice: { key: `said ${++atlasSaid}`, text, tone, ...(quiet ? { quiet } : {}) } }); }
  /** A line of the rival's own, for this one day (a rival that plans has its words in the match: KernelWords). */
  speak(day: number, text: string): void { this.set({ voice: { day, text } }); }
  /** Shows the match as it was on the morning of an earlier day; null = as it stands. */
  back(day: number | null): void { this.set({ day, briefing: null, reveal: null, notice: null, ui: { ...this.state.ui, question: null, ...(day !== null && this.state.day === null ? { tab: 'adviser' as const } : {}) } }); }
  skip(): void { this.set({ skipping: true }); }
  private hurry(hands: AtlasHands): void { if (!this.state.skipping) { this.skip(); hands.skip(); } }
  /** The match is over, by the final of a tour or the goals of a scenario: the map stays, with the reason for the result beside it. */
  finish(): void { const { ui } = this.state; this.set({ briefing: null, menu: null, day: null, status: '', skipping: false, ui: { ...ui, layer: 'hold', tab: 'adviser', question: 'why' } }); }
  /** The final of a tour was tried. The rulebook knows nothing about it, so the older path tells it. */
  feel(event: GameFeelEvent): void {
    if (event.label !== GRAND_TOUR_FINAL_CHALLENGE.name) return;
    const steps = this.state.steps + 1, { odds, success: won } = event;
    if (event.actor === 'human') { this.set({ steps, briefing: null, notice: null, reveal: { key: `final ${steps}`, title: 'The final', chance: odds, roll: won ? odds / 2 : (1 + odds) / 2, won, text: won ? 'Won the Grand Tour' : `Lost ${atlasCash(MINIMUM_WAGER)}` } }); return; }
    const line = `${this.game.opponent()} tried the final and ${won ? 'won' : 'failed'}`;
    this.finals.push(line); this.set({ steps, status: line });
  }
  /** The turn is the player's again. */
  resume(): void { if (this.state.skipping || this.state.status !== '') this.set({ skipping: false, status: '' }); }

  /** A button with this key was pressed; `shown` is the match as it was drawn. */
  press(key: string, shown: KernelState, hands: AtlasHands, sure = false): void {
    if (key === 'new-match') { hands.newMatch(); return; }
    if (key === 'results') { hands.results(); return; }
    if (key.startsWith('play-on:')) { hands.playOn(Number(key.slice(8))); return; }
    if (key === 'leave') { hands.leave(); return; }
    if (key === 'take-over') { hands.takeOver(); return; }
    if (key === 'end-day') { this.evening(hands); return; } // the same questions as the button in the corner
    if (key.startsWith('find:')) { hands.find?.(key.slice(5)); return; }
    if (key.startsWith('ask:')) { this.ask(key.slice(4)); return; }
    if (key === 'pilot:order-off') { this.pilot.order(null); this.tell('The order has ended: your goods stay with you.'); return; }
    if (key === 'pilot:steps') { if (this.planned.length > 0) this.fly(pilotSteps(this.game.look(), this.planned)); return; }
    if (key.startsWith('pilot:')) {
      const s = this.game.look(), mandate = pilotAsked(key, { s, stake: this.bet(s), aim: this.game.aim(), known: this.game.known, draft: this.state.draft });
      if (mandate) this.hand(mandate);
      return;
    }
    if (key.startsWith('go:')) { this.visit(key, ''); this.close('briefing'); return; }
    if (key === 'known:forget') { knownForget(); this.game.keep({ knows: undefined }); this.set({ draft: PILOT_DRAFT }); this.tell('Forgotten. I begin as with everybody else.'); return; }
    if (key.startsWith('day:')) { this.back(Number(key.slice(4))); return; }
    if (key.startsWith('layer:')) { this.menu(null); this.look({ layer: key.slice(6) as AtlasLayer }); return; }
    if (key.startsWith('tell:')) { const to = Number(key.slice(5)); this.game.announce(to); this.set({ steps: this.state.steps + 1 }); this.say(`You told ${this.game.opponent(shown)}: next I go to ${atlasRegionName(shown, to)}.`, 'plain'); return; }
    if (key.startsWith('menu:')) { const entry = hands.menu().find(e => `menu:${e.key}` === key); this.menu(null); if (entry) setTimeout(entry.run, 0); return; } // the menu closes first: the window then finds the menu button focused and returns to it
    const now = this.game.look(), changed = (): void => { this.set({ steps: this.state.steps + 1 }); this.say('That changed a moment ago. Look again before you press.', 'bad'); };
    if (key.startsWith('final:')) {
      const button = atlasFinalMove({ s: now, aim: this.game.aim(), rival: this.game.opponent(now), wait: '' });
      if (button?.key !== key || button.blocked !== undefined || mindFinalChance(shown, 0) !== mindFinalChance(now, 0)) changed(); else hands.final(Number(key.split(':')[1]), key.endsWith(':again'));
      return;
    }
    if (key.startsWith('choose:')) {
      const open = this.regional, option = open?.options.find(one => `choose:${one.key}` === key);
      if (!open || !option || now.turn !== 0 || now.day !== shown.day) { changed(); return; }
      if (!sure && option.price > 0 && this.asks(now, mindGuardPaid(now, guardWithout(now, option.price), option.price, 1, hands.promises()), [], hands, () => { this.press(key, shown, hands, true); })) return;
      if (hands.choose(open.id, option.key)) this.say(regionalChosen(option, open.region), 'good');
      return;
    }
    if (DEAL_KEY.test(key)) {
      const [kind, id] = key.split(/:(.*)/s);
      if (now.turn !== 0 || now.day !== shown.day) { changed(); return; }
      const pays = sure ? 0 : hands.pays(kind, id ?? '');
      if (pays > 0 && this.asks(now, mindGuardPaid(now, guardWithout(now, pays), pays, 1), [], hands, () => { this.press(key, shown, hands, true); })) return;
      hands.deal(kind as DealPress, id ?? ''); // the game says itself what became of it
      this.set({ steps: this.state.steps + 1, briefing: null });
      return;
    }
    if (ATLAS_EXTRA_KEY.test(key)) {
      const { extras } = this, [kind, id] = key.split(/:(.*)/s), risk = extras?.risk ?? 0;
      if (!extras || now.turn !== 0 || now.day !== shown.day || atlasExtraBlocked({ s: now, wait: '', extras }, key) !== undefined) { changed(); return; }
      const after = sure ? undefined : extras.after(now, key)[0]?.s, pays = after ? now.sides[0].cash - after.sides[0].cash : 0;
      if (after && pays > 0 && this.asks(now, mindGuardPaid(now, after, pays, kind === 'double' ? 0.5 : 1, hands.promises()), [], hands, () => { this.press(key, shown, hands, true); })) return;
      const went = hands.extra(kind as AtlasExtraKind, id ?? ''), steps = this.state.steps + 1;
      if (went === null) return; // the game has said why
      if (kind === 'double') this.set({ steps, briefing: null, notice: null, reveal: { key: `double ${steps}`, title: 'Double or nothing', chance: 0.5, roll: went ? 0.25 : 0.75, won: went, text: went ? `Won another ${atlasCash(risk)}` : `Lost the ${atlasCash(risk)}` } });
      else { this.set({ steps, briefing: null }); this.say(atlasExtraDone(extras, key, went, this.game.opponent(now)), went ? 'good' : 'bad'); }
      return;
    }
    const moves = atlasMoves(now, key);
    if (!moves || moves.length === 0) return;
    if (atlasDeal(shown, key) !== atlasDeal(now, key)) { changed(); return; }
    if (!sure && atlasBlocked(now, moves, '') === undefined && this.asks(now, mindGuard(now, moves, guardMore(now, this.game.aim(), hands.promises())), moves, hands, () => { this.press(key, shown, hands, true); })) return;
    this.cash = 0;
    if (this.game.pressAll(moves) && moves.length > 1) this.say(moves[0].t === 'sell' ? `Sold everything for ${atlasCash(this.cash)}.` : `Bought what was missing for ${atlasCash(-this.cash)}.`, 'good', true);
  }

  /** The plan stands on the screen. */
  plans({ today = [], next }: AtlasPlanned): void { this.planned = today; if (next) this.hoped = next; }

  /** The player ends the day: one question when something would be lost by it, otherwise the game's own. */
  evening(hands: AtlasHands): void {
    const now = this.game.look();
    if (now.turn !== 0 || now.over) { hands.endDay(); return; }
    const found = mindGuardEvening(now, { promises: hands.promises(), asks: hands.asksEnd() });
    if (this.asks(now, found, [], hands, () => { hands.sleep(); })) return;
    const length = (): number => this.game.journal()?.entries.length ?? 0, was = length();
    hands.endDay();
    if (found.length > 0 && hands.care() !== 'off' && length() !== was && now.day < now.rules.totalDays - 1) this.say(guardNote(now, found), 'plain'); // otherwise the game asks first, and its question says it; after the last day it would come too late
  }
  /** What the safety check adds to the game's own question before the end of a day. */
  dusk(hands: AtlasHands): string {
    const now = this.game.look(), found = hands.care() === 'off' || now.turn !== 0 || now.over ? [] : mindGuardEvening(now, { promises: hands.promises(), asks: hands.asksEnd() });
    return found.length > 0 ? guardNote(now, found) : '';
  }
  /** One question before a move that could cost the match. True = it was asked, and the answer decides. */
  private asks(now: KernelState, found: readonly Guard[], moves: readonly KernelMove[], hands: AtlasHands, go: () => void): boolean {
    const care = hands.care(), open = found.filter(one => { const day = this.agreed.get(one.why); return day === undefined || (one.why !== 'land' && day !== now.day); });
    if (care === 'off') return false;
    const worth = !open.some(one => one.level === 'ask') && !this.agreed.has(`fall ${now.day}`) && moves.some(one => one.t !== 'sell' && one.t !== 'work'), chances = worth ? this.fall(now, moves) : null, drops = chances !== null && chances[0] - chances[1] >= GUARD_FALL[care];
    if (!drops && !open.some(one => one.level === 'ask' || care === 'careful')) return false;
    const question = guardQuestion(now, open, care, moves, this.game.advice(this.bet(now)), chances), why = open[0]?.why ?? '';
    if (!question) return false;
    const { safer } = question;
    hands.ask(question, () => { this.agreed.set(drops ? `fall ${now.day}` : why, now.day); go(); }, safer && (() => { this.press(safer.key, this.game.look(), hands, true); }));
    return true;
  }
  /** The win chance now, and after these moves on average. */
  private fall(now: KernelState, moves: readonly KernelMove[]): readonly [number, number] | null {
    const ahead = this.game.outlook(); let after = now;
    if (ahead.chance === null) return null;
    for (const move of moves) { if (kernelRefusal(after, 0, move) !== null) return null; after = mindOnAverage(after, move); }
    const then = atlasImagine({ s: now, ahead, foresee: (state, style, anew) => this.game.foresee(state, style, anew) }, after, moves.some(one => one.t === 'borrow' || one.t === 'repay')).chance;
    return then === null ? null : [ahead.chance, then];
  }

  private hear(news: KernelNews): void {
    if (news.kind === 'refused') { this.told.add(news.why); this.say(atlasNamed(this.game.look(), news.why), 'bad'); return; }
    if (news.kind === 'opening') { this.say(news.words.join(' '), 'plain'); return; }
    const steps = this.state.steps + 1, { ui } = this.state, { after } = news, rival = this.game.opponent(after), tour = this.game.aim()?.tour ?? null;
    if (news.kind === 'night') {
      const words = [...(tour ? [...this.finals, atlasNewStamps(this.game.past(), tour, news.before.day, rival, after)] : []), ...(this.pilot.told.order && !this.pilot.run ? [pilotNight(this.game.past(), news.before.day)] : [])].filter(line => line !== '');
      this.finals = [];
      this.morning = this.hoped?.day === after.day ? this.hoped : null;
      this.hoped = null;
      const moves = this.theirs, over = after.over !== null, story = kernelNightStory(news.before, after, news.night, rival || 'The rival');
      this.theirs = [];
      for (const note of story) this.told.add(note.text);
      const hint = tour ? null : atlasHint(after, rival), again = hint !== null && hint.key === this.pointed;
      this.pointed = hint?.key ?? '';
      this.set({
        steps, status: '', skipping: false, day: null, reveal: null, notice: null, hint: again ? null : hint, briefing: over ? null : atlasMorningCard(news.before, after, story, moves, rival, news.night, [...words, ...news.words], moves[0]?.before),
        // The final map stays, with the reason for the result beside it.
        ...(over ? { ui: { ...ui, layer: 'hold' as const, tab: 'adviser' as const, question: rival === '' ? null : 'why' }, menu: null } : {})
      });
      // It hands back before the new day is shown: the morning card begins with that.
      if (over) this.pilot.end({ why: 'over', day: news.before.day }); else if (this.pilot.dawn()) { this.land(); const { briefing } = this.state; if (briefing) this.set({ briefing: { ...briefing, lines: [this.report(), ...briefing.lines] } }); }
      return;
    }
    const { out, notes } = news;
    for (const note of news.said) this.told.add(note.text);
    // The day has gone on: the result of the last attempt no longer stands before the map, nor before the scores.
    if (out.seat === 1) { this.scene.hear(out.move.t); this.theirs.push({ out, before: news.before, after }); this.set({ steps, reveal: null, status: atlasRivalLine(after, out, rival) ?? this.state.status }); return; }
    this.cash += out.cash;
    // Who leaves the plan is not told tomorrow that it changed.
    if (out.move.t !== 'sell' && this.hoped && !this.hoped.after.some(move => atlasSameMove(move, out.move))) this.hoped = null;
    if (news.by === 'copilot') { // told in one line in the corner, and in the list of what it did
      const line = atlasRivalLine(after, out, 'You'), went = after.rules.tables.regions[after.sides[0].region];
      this.set({ steps, reveal: null, briefing: null, status: line ?? this.state.status, notice: line ? { key: `move ${steps}`, text: line, tone: out.won === false ? 'bad' : 'good', quiet: true } : null, ui: { ...ui, more: null, ...(out.move.t === 'travel' && atlasRegionKnown(went) ? { region: went } : {}) } });
      return;
    }
    const shown = atlasRevealOf(after, out, `move ${steps}`), reveal = shown && tour && atlasBroughtStamp(this.game.past(), tour, out, after) ? { ...shown, text: `${shown.text} and the stamp` } : shown, told = (reveal ? notes.filter(note => note.loud) : notes).map(note => note.text.replace(/^(🤖|⚔️) /u, '')), region = after.rules.tables.regions[after.sides[0].region];
    const quiet = ATLAS_CERTAIN.has(out.move.t) && out.took !== true && !notes.some(note => note.loud);
    this.set({
      steps, reveal, briefing: null, notice: told.length > 0 ? { key: `move ${steps}`, text: atlasOwnWords(atlasNamed(after, told.join(' '))), tone: out.won === false ? 'bad' : 'good', ...(quiet ? { quiet } : {}) } : null,
      ui: { ...ui, question: null, more: null, ...(out.move.t === 'travel' && atlasRegionKnown(region) ? { region, tab: 'region' as const } : {}) }
    });
  }
}
let atlasSaid = 0;

export interface AtlasPlayProps {
  readonly desk: AtlasDesk;
  readonly game: KernelPlay;
  /** The match as the game drew it last. The Atlas reads the match itself; these four say when to read it again. */
  readonly match: unknown;
  readonly you: unknown;
  readonly foe: unknown;
  readonly settings: unknown;
  /** The lessons of a first match, or null in every other one. */
  readonly lessons: FirstLessons | null;
  /** Counts matches: a new number lays the desk out anew. */
  readonly round: number;
  /** The game says that the match is over. */
  readonly ended: boolean;
  /** "Chapter 2 of 8" when the finished match belongs to a campaign, otherwise ''. */
  readonly chapter: string;
  /** Who is playing now. */
  readonly turn: AtlasTurn;
  readonly calm: boolean;
  readonly textSize: number;
  readonly hands: () => AtlasHands;
}

/** The same blocks without the buttons that `real` refuses. */
const atlasOnlyReal = (blocks: readonly AtlasBlock[], real: (move: AtlasMove) => boolean): readonly AtlasBlock[] => blocks.map((block): AtlasBlock => (block.kind === 'moves' ? { ...block, rows: block.rows.filter(real) }
  : block.kind === 'facts' ? { ...block, rows: block.rows.map(row => (!row.move || real(row.move) ? row : { key: row.key, label: row.label, ...(row.text === undefined ? {} : { text: row.text }) })) } : block));
const atlasRealPlan = (plan: AtlasPlanned, real: (move: AtlasMove) => boolean): AtlasPlanned => (plan.goals ? { ...plan, goals: { ...plan.goals, blocks: atlasOnlyReal(plan.goals.blocks, real) } } : plan);

const ATLAS_NOTHING_ASKED: AtlasAdviser = { title: '', reason: '', questions: [], answer: null };
/** What stands under a question while its answer is worked out: a moment, seldom longer. */
const ATLAS_COMING: AskReply = { title: 'One moment…', blocks: [], offers: [], next: [] };
const ATLAS_NOTHING_PLANNED: AtlasPlanned = { title: '', steps: [], empty: '', blocks: [], chartTitle: '', chart: null };

/** How long the Co-Pilot waits before its next move, in milliseconds, by the pace the player chose for the rival's turns. */
const ATLAS_PILOT_PACE: Readonly<Record<string, number>> = { normal: 900, fast: 320, instant: 30 };

const ATLAS_NOWHERE: AtlasScene['heading'] = [];

export const AtlasPlay = React.memo(function AtlasPlay({ desk, game, match, you, foe, settings, lessons, round, ended, chapter, turn, calm, textSize, hands }: AtlasPlayProps) {
  const open = React.useSyncExternalStore(desk.subscribe, desk.read, desk.read);
  // The position keeps its object as long as nothing has changed that the rulebook knows, and so does everything that is worked out from it below.
  const kept = useRef<{ readonly text: string; readonly journal: KernelJournal | null; readonly live: KernelState; readonly goals: AtlasAim | null } | null>(null);
  const { live, goals } = useMemo(() => {
    const now = game.look(), about = game.aim();
    // A match can also be ended from outside the rulebook: by the final of a tour or the goals of a scenario. Without those the scores decide, as on the last evening.
    if (about?.over) now.over = { reason: 'days', winner: about.over.won ? 0 : 1, decidedBy: null }; else if (ended && !now.over) now.over = { reason: 'days', ...kernelCount(now) };
    const text = kernelText(now), at = game.journal(), was = kept.current;
    return was && was.text === text && was.journal === at && was.goals === about ? was : (kept.current = { text, journal: at, live: now, goals: about });
  }, [game, open.steps, match, you, foe, settings, ended]); // eslint-disable-line react-hooks/exhaustive-deps
  const journal = game.journal(), whole = game.past(), rival = game.opponent(live), { ui } = open;
  // Looking back: the same screen, built from the journal as it was on that morning. A day that is over does not change any more.
  const that = useMemo(() => (open.day === null || !journal ? null : atlasDayOf(journal, open.day, rival, game.level, goals ? 'money' : null)), [open.day, round, rival]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = that ? that.s : live, past = that ? that.past : whole, days = past.values.length, moves = past.moves.length, standing = live.rules.tables.regions[live.sides[0].region];
  const knows = kernelRecord(match).knows, known = useMemo(() => knownClean(knows), [knows]), stake = open.stake ?? knownStake(s, known);
  const aim = useMemo(() => (goals && that ? atlasAimThen(goals, that.s, that.past) : goals), [goals, that]);
  const wait = s.over || that ? '' : atlasWait(s, turn, rival);
  const words = useMemo(() => (that ? null : game.words()), [game, that, live]), claim = words?.claim, regional = useSteadyMemo(() => (that ? null : regionalDesk(match, settings)), [that, match, settings]);
  const ease = live.sides[0].mods.interest, extraKey = that ? '' : atlasExtrasKey(match, you, foe, settings, ease), extras = useMemo(() => (extraKey === '' ? null : atlasExtras(match, you, foe, settings, ease)), [extraKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const world: DealWorld = { gameState: match, settings, you, foe }, dealKey = that ? '' : dealsKey(world), deals = useMemo(() => (dealKey === '' ? null : world), [dealKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { desk.regional = regional?.open ?? null; desk.extras = extras; }, [desk, regional, extras]);
  // Where the rival is heading is thought about after a press has been drawn: until then the map keeps the former guess, unless the rival itself has moved.
  const headingKey = rival === '' || s.over || that || aim?.tour ? '' : `${atlasHeadingKey(s)} ${claim?.day ?? 0} ${JSON.stringify(claim?.aim ?? null)}`, headingSoon = useDeferredValue(headingKey), from = s.sides[1].region;
  const guess = useSteadyMemo(() => ({ from, list: headingSoon === '' ? ATLAS_NOWHERE : atlasHeading(s, game.level, words) }), [headingSoon]), heading = headingKey === '' || guess.from !== from ? ATLAS_NOWHERE : guess.list;
  // The one forecast of the match (a match ended from outside the rulebook is over for it, too).
  const ahead = useMemo(() => that?.ahead ?? (live.over ? game.foresee(live) : game.outlook()), [game, that, live]);
  const thoughts = useMemo(() => new Thoughts(that?.foresee ?? ((state, style, anew) => game.foresee(state, style, anew))), [game, that, live]), { foresee, long } = thoughts; // eslint-disable-line react-hooks/exhaustive-deps
  // Somebody else at the wheel: what was agreed on is kept with the match.
  const { run, order } = pilotTold(match), playing = turn === 'copilot' && run !== null && !run.over, pilot = useMemo(() => ({ told: { run, order }, draft: open.draft }), [run, order, open.draft]);
  const cares = guardCare(kernelRecord(settings).moveCheck) !== 'off' && !that && wait === '', guard = useMemo(() => (cares ? guardMore(s, aim, dealPromises(deals, s)) : null), [cares, s, aim, deals]);
  const scene = useMemo((): AtlasScene => ({ s, past, ui, stake, rival, level: game.level, wait, status: open.status, heading, that, ahead, foresee, long, words, voice: open.voice, aim, regional, extras, deals, pilot, guard, known, hoped: desk.morning, ending: open.ending }), [s, past, days, moves, ui, stake, rival, wait, open.status, heading, that, ahead, foresee, long, words, open.voice, aim, regional, extras, deals, pilot, guard, known, open.ending]);
  const best = useMemo(() => (wait === '' && !that ? atlasAdvice({ s, stake, ahead, foresee, aim }) : null), [s, stake, wait, that, ahead, foresee, aim]);
  const layer = atlasExtraLayer(ui.layer), map = useMemo(() => atlasMapView(scene, layer), [s, stake, wait, heading, days, moves, words?.claim, aim, layer]); // eslint-disable-line react-hooks/exhaustive-deps
  const summary = useMemo(() => atlasSummary(scene), [s, days, aim]); // eslint-disable-line react-hooks/exhaustive-deps
  // While a result is being told, the scores still stand as they were before it.
  const told = open.reveal?.key ?? '', held = useRef({ told: '', before: summary, now: summary }), scores = told === '' ? summary : held.current.told === told ? held.current.before : held.current.now;
  useLayoutEffect(() => { held.current = { told, before: held.current.told === told ? held.current.before : held.current.now, now: summary }; });
  const dock = useMemo(() => { const bar = atlasDockView(scene, best); return turn === 'copilot' && !s.over && !that ? { ...bar, end: { key: 'take-over', title: 'Take over', spoken: 'Take back control from the Co-Pilot' } } : bar; }, [s, best, wait, open.status, turn, that, aim, open.ending?.kept]); // eslint-disable-line react-hooks/exhaustive-deps
  // A window whose rule is off in this match has no button anywhere.
  const real = useMemo(() => { const rows = new Set(hands().menu().map(entry => `menu:${entry.key}`)); return (move: AtlasMove): boolean => (move.key.startsWith('find:') ? hands().find !== null : !move.key.startsWith('menu:') || rows.has(move.key)); }, [hands, settings, s.over]);
  // A typed question is answered a little at a time (thoughts.ts). Until the answer is there, the one from before the last move stays, or a line says that it is coming.
  const asked = ui.question === ATLAS_TYPED && ui.tab === 'adviser' && !that ? open.asked : null, [goes, goOn] = useReducer((n: number) => n + 1, 0), latest = useRef<{ readonly asked: AtlasAsked; readonly said: AskReply } | null>(null);
  const thought = useRef<Thoughts | null>(null), anew = asked !== null && latest.current?.asked === asked && thought.current !== thoughts; // the match has gone on under an open answer: the new position is drawn first
  const answer = useMemo(() => (asked ? thoughts.go(() => askAnswer(scene, asked.request, best, asked.offered), !anew) : null), [asked, thoughts, scene, best, goes]), due = asked !== null && answer === null; // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!due) return undefined; const next = setTimeout(goOn, 0); return () => { clearTimeout(next); }; }, [due, goes, scene]);
  useLayoutEffect(() => { thought.current = thoughts; if (asked && answer) latest.current = { asked, said: answer.said }; }, [asked, answer, thoughts]);
  const reply = useMemo((): (AskReply & Pick<AtlasAnswer, 'thinks'>) | null => {
    if (!asked) return null;
    const said = answer?.said ?? (latest.current?.asked === asked ? latest.current.said : ATLAS_COMING);
    return { ...said, offers: said.offers.filter(real), blocks: atlasOnlyReal(said.blocks, real), ...(answer ? {} : { thinks: true }) };
  }, [asked, answer, real]);
  const adviser = useMemo((): AtlasAdviser => {
    if (ui.tab !== 'adviser') return ATLAS_NOTHING_ASKED;
    const plain = atlasAdviserView(scene, best), seen = s.over || that ? plain : playing && run ? { ...pilotBusy(scene, run), questions: plain.questions, answer: plain.answer } : { ...plain, questions: [...plain.questions, { key: ATLAS_PILOT, label: 'Play for me' }], ...(ui.question === ATLAS_PILOT ? { answer: pilotAnswer(scene, { run, order }, open.draft, (mandate, most) => desk.pilot.preview(mandate, most)) } : {}) }, own = chapter !== '' && s.over && !that ? { ...seen, reason: `${chapter} of your campaign. The result is kept.`, move: { key: 'new-match', title: 'On with the campaign' } } : seen;
    return { ...own, ...(that ? {} : { ask: 'Ask anything about this match' }), ...(reply && asked ? { answer: { title: reply.title, blocks: reply.blocks, asked: asked.text, next: reply.next, ...(reply.thinks ? { thinks: true } : {}) } } : {}) };
  }, [scene, best, that, reply, asked, chapter, run, order, open.draft]); // eslint-disable-line react-hooks/exhaustive-deps
  const [beat, setBeat] = useState(0), pace = ATLAS_PILOT_PACE[String(kernelRecord(settings).rivalTurnPace)] ?? ATLAS_PILOT_PACE.normal, waits = open.menu !== null || that !== null;
  useEffect(() => {
    if (!playing || waits) return undefined;
    const next = setTimeout(() => { if (!hands().busy()) desk.beat(hands()); setBeat(n => n + 1); }, pace);
    return () => { clearTimeout(next); };
  }, [playing, waits, beat, live, pace, desk, hands]);
  useLayoutEffect(() => { desk.offers = reply ? reply.offers : askOffered(adviser, atlasFinalAdvised(scene, best) ?? (best ? atlasMoveOf(s, best, wait) : null)); }, [desk, reply, adviser, best, s, wait, scene]);
  // The first match of a new player: what was done since the last look belongs to the lessons, and those to the match.
  const learned = useMemo(() => lessons && firstLessonsAfter(lessons, firstLessonsSeen(whole, ui), live), [lessons, whole, whole.moves.length, ui, live]);
  useEffect(() => { if (learned && learned !== lessons) hands().learn(learned); }, [learned, lessons, hands]);
  const lesson = useMemo(() => (learned && !that ? firstLessonNow(learned, live, rival, wait) : null), [learned, that, live, rival, wait]);
  // One line nobody asked for, unless the recommendation says it already or hints are switched off.
  const hint = useMemo(() => (open.hint && open.briefing && wait === '' && !atlasHintDone(s, open.hint, best) && atlasHintsWanted(settings) ? { hint: { text: open.hint.text, move: open.hint.move } } : null), [open.hint, open.briefing, wait, s, best, settings]);
  const asks = useMemo(() => [...atlasSuffered(extras, rival), ...dealMorning(deals, live, rival), ...regionalMorning(regional, live.day)], [extras, rival, regional, deals, live]);
  // The way of the plan stands on the map as long as the plan is open.
  const plan = useMemo(() => (ui.tab === 'plan' ? atlasRealPlan(atlasPlanView(scene, best), real) : ATLAS_NOTHING_PLANNED), [scene, best, real]);
  useLayoutEffect(() => { desk.plans(plan); }, [desk, plan]);
  const way = plan.route?.join(' ') ?? '', drawn = useMemo(() => (plan.route ? { ...map, route: plan.route } : map), [map, way]); // eslint-disable-line react-hooks/exhaustive-deps
  const view = useMemo((): AtlasView => ({
    summary: scores, rivalName: rival, ...(aim?.tour ? { holdName: 'Stamps' } : {}), map: drawn, dock, over: s.over !== null, region: atlasRegionView(scene, map.sites),
    adviser, plan,
    briefing: playing ? null : open.briefing && (asks.length > 0 || hint) ? { ...open.briefing, lines: [...open.briefing.lines, ...asks], ...hint } : open.briefing, reveal: open.reveal, notice: open.notice, lesson,
    menu: open.menu === 'map' ? { title: 'What the map shows', close: 'Leave it as it is', rows: ATLAS_EXTRA_LAYERS.map(([key, title, detail]) => ({ key: `layer:${key}`, title, detail })) } : open.menu ? { title: 'Menu', close: 'Back to the match', rows: hands().menu().map(entry => ({ key: `menu:${entry.key}`, title: entry.title, ...(entry.detail ? { detail: entry.detail } : {}) })) } : null
  }), [scores, drawn, dock, scene, adviser, plan, playing, open.briefing, open.reveal, open.notice, open.menu, lesson, hands, real, asks, hint]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => { desk.lay(round, standing, pilotOlder(settings)); }, [desk, round]); // eslint-disable-line react-hooks/exhaustive-deps
  // A key, the menu and the search ask questions, too, before anybody has typed one.
  useEffect(() => warmUpInIdle('questions', askCounted), []);
  const begun = whole.moves.length > 0;
  useLayoutEffect(() => { if (!begun) desk.follow(standing); }, [desk, begun, standing]);
  useEffect(() => { if (turn === 'you' && live.turn === 0) desk.resume(); }, [desk, turn, live]);
  const races = goals?.tour != null, finished = ended && goals !== null;
  useEffect(() => (races ? subscribeGameFeel(event => { desk.feel(event); }) : undefined), [desk, races]);
  useEffect(() => { if (finished) desk.finish(); }, [desk, finished, round]);
  useEffect(() => { if (ended) { desk.learn(); desk.recall(hands(), chapter === ''); } }, [desk, ended, round]); // eslint-disable-line react-hooks/exhaustive-deps

  // The commands keep their identity, so a press redraws only what it changed; they read what is on the screen when they run.
  const screen = useRef({ s, turn });
  useLayoutEffect(() => { screen.current = { s, turn }; }, [s, turn]);
  const on = useMemo((): AtlasCommands => ({
    play: key => { desk.press(key, screen.current.s, hands()); },
    endDay: () => { const now = screen.current; if (desk.read().day !== null) desk.back(null); else if (now.turn === 'copilot') hands().takeOver(); else if (now.turn === 'rival' || now.s.turn === 1) { desk.skip(); hands().skip(); } else desk.evening(hands()); },
    select: region => { desk.look({ region, tab: 'region', question: null }); },
    openTab: tab => { desk.look({ tab }); },
    showLayer: layer => { desk.look({ layer }); },
    ask: question => { desk.wonder(question); },
    askOwn: text => { desk.ask(text, false); }, askSoon: askPrepare,
    choose: (key, value) => { desk.choose(key, value); }, explain: why => { desk.say(`${why.replace(/\.$/, '')}.`, 'plain'); },
    closeBriefing: () => { desk.close('briefing'); }, closeReveal: () => { desk.close('reveal'); }, closeNotice: () => { desk.close('notice'); },
    openMenu: () => { desk.menu('main'); }, closeMenu: () => { desk.menu(null); }
  }), [desk, hands]);
  return <Atlas view={view} ui={ui} on={on} calm={calm} textSize={textSize} />;
});

// ---- Where the Atlas is offered, and what surrounds it ---------------------------------------------------------------

/** Why this match keeps the old play page, or '' when the Atlas can show it. */
export function atlasMisfit(gameState: { readonly rulesVersion?: unknown; readonly selectedMode?: unknown }, settings: GameSettingsState, firstMatch: boolean): string {
  if (!['ai', 'single', 'grand_tour', 'scenario'].includes(String(gameState.selectedMode))) return 'Team matches are still played on the old page.';
  if (!isKernelMatch(gameState)) return 'This match was started under older rules, which only the old page knows.';
  if (isContestedMatch(gameState)) return ''; // these rules live on this screen, with the eight regions and their own sites
  if (firstMatch) return 'The guided first match is still played on the old page.';
  if (settings.externalTerritoriesEnabled === true) return 'The offshore territories are not on this map yet.';
  if (isChallengeBoardActive(settings)) return 'The extended challenge board is still played on the old page.';
  if (settings.challengeApproachesEnabled === true) return 'Ways to take on a site are still chosen on the old page.';
  if (settings.matchShapeEnabled === true && isMatchShapeMode(gameState.selectedMode)) return 'Secret objectives and the final stretch are still played on the old page.';
  return '';
}

/** A shortcut key that names a place on the Atlas goes there. False = the key means what it always did. */
export function atlasAnswersKey(desk: AtlasDesk, action: string, here: string): boolean {
  if (action === 'openWorkshop' || action === 'openResources') { desk.lead(here, action === 'openWorkshop' ? 'workshop' : 'bag'); return true; }
  if (action === 'openProgress') { desk.ask(ATLAS_ASK_LEVEL); return true; }
  if (!['openChallenges', 'openTravel', 'openMap'].includes(action)) return false;
  desk.lead(action === 'openTravel' ? '' : here, action === 'openMap' ? 'map' : 'region');
  return true;
}

/** The rows behind the menu button. Rules that are switched off have no row. */
export function atlasMenuEntries(p: {
  over: boolean; contested: boolean; settings: GameSettingsState; /** The rules let the two sides act against each other (not in a scenario). */ rivalry: boolean; /** Regional contracts can be signed in this match. */ contracts: boolean; /** Regions change hands by agreement in this match. */ offers: boolean; talk: () => void; /** Asks the adviser. */ ask: (question: string) => void; open: (flags: Record<string, boolean>) => void; find: (() => void) | null; oldPage: () => void; results: () => void; leave: () => void; toMenu: () => void;
  /** Opens the list of the map's other layers. */
  layers: () => void;
  /** Ends the lessons of a first match; null when there are none. */
  lessonsOff: (() => void) | null;
}): AtlasMenuEntry[] {
  const window = (key: string, title: string, detail: string, flag: string): AtlasMenuEntry => ({ key, title, detail, run: () => { p.open({ [flag]: true }); } });
  if (p.over) return [{ key: 'results', title: 'Full results', run: p.results }, window('save', 'Save or load', 'Keep this match as a file, or open another', 'showSaveLoadModal'), { key: 'main-menu', title: 'Start page', run: p.toMenu }];
  return [
    { key: 'layers', title: 'What the map shows', detail: 'Odds, prices, fares or events, region by region', run: p.layers },
    window('market', 'Buy goods', 'For the workshop, or to sell them elsewhere', 'showResourceMarket'),
    ...(p.settings.investmentsEnabled && !p.contested ? [{ key: 'invest', title: 'Businesses', detail: 'What each one costs and pays', run: () => { p.ask(ATLAS_ASK_BUSINESS); } }] : []),
    ...(p.settings.equipmentShopEnabled ? [{ key: 'shop', title: 'Equipment', detail: 'What each piece would change', run: () => { p.ask(ATLAS_ASK_GEAR); } }] : []),
    ...(p.settings.sabotageEnabled && p.rivalry ? [{ key: 'sabotage', title: 'Sabotage', detail: 'What each one would do to the rival', run: () => { p.ask(ATLAS_ASK_HARM); } }] : []),
    ...(p.settings.advancedLoansEnabled && p.settings.advancedLoansAccessMode !== 'ai_only' ? [{ key: 'loans', title: 'The bank', detail: 'What it lends, and what you owe', run: () => { p.ask(ATLAS_ASK_LOAN); } }] : []),
    ...(p.contracts ? [window('contracts', 'Regional contracts', 'Deliver goods for cash and standing', 'showRegionalContractsModal')] : []),
    ...(p.offers ? [{ key: 'negotiate', title: 'Deals with the rival', detail: 'Buy a region by agreement, or answer an offer', run: p.talk }] : []),
    window('copilot', 'Co-Pilot', 'Hand over days, a region or your money', 'showCoPilotModal'),
    window('history', 'What happened', 'Day by day, and every message', 'showNotifications'),
    window('save', 'Save or load', 'Keep this match as a file, or open another', 'showSaveLoadModal'),
    window('settings', 'Settings', 'Rules, sound, text size, assistants', 'showSettings'),
    window('help', 'Help', 'Keys, and how the game works', 'showHelp'),
    ...(p.find ? [{ key: 'find', title: 'Find anything', detail: 'Places, sites, goods, settings, older tools', run: p.find }] : []),
    ...(p.contested ? [] : [{ key: 'old-page', title: 'Old play page', detail: 'The match goes on there, move for move', run: p.oldPage }]),
    ...(p.lessonsOff ? [{ key: 'lessons', title: 'End the lessons', detail: 'The match goes on without them', run: p.lessonsOff }] : []),
    { key: 'leave', title: 'Leave the match', run: p.leave }
  ];
}

export function AtlasSettingRow({ on, misfit, care, onToggle, onCare, onClassName, offClassName }: { on: boolean; misfit: string; care: GuardCare; onToggle: () => void; onCare: (care: GuardCare) => void; onClassName: string; offClassName: string }): React.ReactElement {
  const row = playerSetting('moveCheck')!;
  return (
    <div className="space-y-3 text-xs" data-testid="atlas-settings">
      <div id="settings-field-atlasPlayScreen" data-setting-key="atlasPlayScreen" className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">Atlas play screen</div>
          <div className="opacity-75">Play on one large map with a single panel beside it. Off brings back the start and play pages of earlier versions, until V12.1. (On by default)</div>
          {on && misfit !== '' && <div className="font-semibold">{misfit}</div>}
        </div>
        <button type="button" data-testid="atlas-setting-toggle" aria-pressed={on} aria-label={`Atlas play screen: ${on ? 'on' : 'off'}`} onClick={onToggle} className={`px-4 py-2 rounded font-semibold shrink-0 ${on ? onClassName : offClassName}`}>{on ? 'ON' : 'OFF'}</button>
      </div>
      <div id="settings-field-moveCheck" data-setting-key="moveCheck" className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">{row.label}</div>
          <div className="opacity-75">On the map only. {row.text}</div>
        </div>
        <div role="group" aria-label={row.label} className="flex gap-1 shrink-0">
          {(row.options ?? []).map(({ value, label }) => { const on = care === value; return <button key={value} type="button" aria-pressed={on} onClick={() => onCare(guardCare(value))} className={`px-4 py-2 rounded font-semibold shrink-0 ${on ? onClassName : offClassName}`}>{label}</button>; })}
        </div>
      </div>
    </div>
  );
}
