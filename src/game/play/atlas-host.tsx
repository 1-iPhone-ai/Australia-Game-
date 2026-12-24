// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { type GameSettingsState } from '../saves/save-load-replay';
import { isChallengeBoardActive } from '../rules/challenge-expansion';
import { isKernelMatch } from '../data/foundations-v113';
import { isContestedMatch } from '../data/foundations-v115';
import {
  type AtlasAdviser, type AtlasBriefing, type AtlasCommands, type AtlasMove, type AtlasNotice, type AtlasPlan, type AtlasReveal, type AtlasUi,
  type AtlasView,
} from '../../atlas/types';
import { atlasRegionKnown } from '../../atlas/panels';
import { Atlas } from '../../atlas/index';
import { type KernelState } from '../../kernel/state';
import { type KernelOutcome } from '../../kernel/play';
import { kernelCount } from '../../kernel/night';
import { kernelNightStory } from '../../kernel/story';
import { type KernelNews, type KernelPlay } from './kernel-play';
import { atlasCash, atlasDeal, atlasMoves } from './atlas-quotes';
import {
  atlasAdviserView, atlasDayOf, atlasDockView, type AtlasForesight, atlasHeading, atlasHeadingKey, atlasMapView, atlasMorningCard, atlasMoveOf,
  atlasNamed, atlasPlanView, atlasRegionName, atlasRegionView, atlasRevealOf, atlasRivalLine, type AtlasScene, atlasSummary,
} from './atlas-view';
import { atlasAdvice } from './atlas-contest';
import { askNamesIn } from '../ask/ask-words';
import { askPrepare } from '../ask/ask-reader';
import { type AskKind, type AskRequest, askUnderstand } from '../ask/ask-request';
import { ASK_NO_REQUEST } from '../ask/ask-parts';
import { askAnswer, askOffered } from '../ask/ask-answers';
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
  /** After the match: another one with the same setup, the full results, the main menu. */
  newMatch(): void;
  results(): void;
  leave(): void;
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
  readonly notice: AtlasNotice | null;
  readonly menu: boolean;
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
}
export interface AtlasAsked { readonly text: string; readonly request: AskRequest; readonly offered: readonly AtlasMove[] }
const ATLAS_TYPED = 'typed';
/** What the adviser's own buttons ask, for a "why?" typed after one of them. */
const ATLAS_BUTTON_ASKS: Readonly<Record<string, readonly [AskKind, string]>> = { why: ['why', ''], foe: ['rival', 'next'], best: ['compare', 'plans'], here: ['whatif', 'stake'] };
const ATLAS_EMPTY_DESK: AtlasDeskState = { ui: { region: 'QLD', tab: 'region', layer: 'hold', question: null }, stake: null, reveal: null, briefing: null, notice: null, menu: false, status: '', skipping: false, day: null, steps: 0, asked: null };

/** The other side's name, or '' when the player is alone. */
export const atlasRivalOf = (s: KernelState): string => (s.rules.duel ? s.sides[1].who.name || 'Rival' : '');

export class AtlasDesk {
  private state = ATLAS_EMPTY_DESK;
  private round: number | null = null;
  private readonly listeners = new Set<() => void>();
  private theirs: Array<{ readonly out: KernelOutcome; readonly after: KernelState }> = [];
  private cash = 0;
  /** The moves that stand in the open answer, for "do that" and "the second one". */
  offers: readonly AtlasMove[] = [];
  /** The messages of this match that the Atlas tells itself. */
  private readonly told = new Set<string>();
  constructor(private readonly game: KernelPlay) { game.watch(news => { this.hear(news); }); }

  readonly subscribe = (listener: () => void): (() => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  readonly read = (): AtlasDeskState => this.state;
  private set(change: Partial<AtlasDeskState>): void { this.state = { ...this.state, ...change }; this.listeners.forEach(listener => { listener(); }); }

  /** Of the game's messages the Atlas shows warnings, errors and answers to an open window, as far as it does not tell them itself. The rest is in the message history. */
  readonly showsToast = (message: { readonly type?: string; readonly message?: string; readonly toastOverModal?: boolean; readonly remark?: boolean }): boolean =>
    (message.type === 'warning' || message.type === 'error' || message.toastOverModal === true) && message.remark !== true && !this.told.has(message.message ?? '');

  /** Lays the desk out for a match, once. `region` = where the player stands. */
  lay(round: number, region: string): void {
    if (this.round === round) return;
    this.round = round;
    this.theirs = [];
    this.set({ ...ATLAS_EMPTY_DESK, ui: { ...ATLAS_EMPTY_DESK.ui, region: atlasRegionKnown(region) ? region : 'QLD' }, steps: this.state.steps + 1 });
  }

  look(ui: Partial<AtlasUi>): void { this.set({ ui: { ...this.state.ui, ...ui } }); }
  /** A question typed by the player: here, or in the game's search. */
  ask(text: string): void {
    const s = this.game.look(), { ui, asked } = this.state, button = ATLAS_BUTTON_ASKS[ui.question ?? ''], last = ui.question === ATLAS_TYPED ? asked?.request ?? null : button ? { ...ASK_NO_REQUEST, kind: button[0], about: button[1] } : null;
    this.set({ asked: { text, request: askUnderstand(text, askNamesIn(s, atlasRivalOf(s)), last), offered: this.offers }, day: null, briefing: null, ui: { ...ui, tab: 'adviser', question: ATLAS_TYPED } });
  }
  choose(key: string, value: string): void { if (key === 'stake') this.set({ stake: Number(value) }); }
  menu(open: boolean): void { this.set({ menu: open }); }
  close(what: 'reveal' | 'briefing' | 'notice'): void { if (this.state[what] !== null) this.set({ [what]: null }); }
  say(text: string, tone: AtlasNotice['tone']): void { this.set({ notice: { key: `said ${++atlasSaid}`, text, tone } }); }
  /** Shows the match as it was on the morning of an earlier day; null = as it stands. */
  back(day: number | null): void { this.set({ day, briefing: null, reveal: null, notice: null, ui: { ...this.state.ui, question: null, ...(day !== null && this.state.day === null ? { tab: 'adviser' as const } : {}) } }); }
  skip(): void { this.set({ skipping: true }); }
  /** The turn is the player's again. */
  resume(): void { if (this.state.skipping || this.state.status !== '') this.set({ skipping: false, status: '' }); }

  /** A button with this key was pressed; `shown` is the match as it was drawn. */
  press(key: string, shown: KernelState, hands: AtlasHands): void {
    if (key === 'new-match') { hands.newMatch(); return; }
    if (key === 'results') { hands.results(); return; }
    if (key === 'leave') { hands.leave(); return; }
    if (key === 'take-over') { hands.takeOver(); return; }
    if (key === 'end-day') { hands.endDay(); return; } // the same questions as the button in the corner
    if (key.startsWith('find:')) { hands.find?.(key.slice(5)); return; }
    if (key.startsWith('day:')) { this.back(Number(key.slice(4))); return; }
    if (key.startsWith('tell:')) { const to = Number(key.slice(5)); this.game.announce(to); this.set({ steps: this.state.steps + 1 }); this.say(`You told ${atlasRivalOf(shown)}: next I go to ${atlasRegionName(shown, to)}.`, 'plain'); return; }
    if (key.startsWith('menu:')) { const entry = hands.menu().find(e => `menu:${e.key}` === key); this.menu(false); if (entry) setTimeout(entry.run, 0); return; } // the menu closes first: the window then finds the menu button focused and returns to it
    const now = this.game.look(), moves = atlasMoves(now, key);
    if (!moves || moves.length === 0) return;
    if (atlasDeal(shown, key) !== atlasDeal(now, key)) { this.set({ steps: this.state.steps + 1 }); this.say('That changed a moment ago. Look again before you press.', 'bad'); return; }
    this.cash = 0;
    if (this.game.pressAll(moves) && moves.length > 1) this.say(moves[0].t === 'sell' ? `Sold everything for ${atlasCash(this.cash)}.` : `Bought what was missing for ${atlasCash(-this.cash)}.`, 'good');
  }

  private hear(news: KernelNews): void {
    if (news.kind === 'refused') { this.told.add(news.why); this.say(atlasNamed(this.game.look(), news.why), 'bad'); return; }
    if (news.kind === 'opening') { this.say(news.words.join(' '), 'plain'); return; }
    const steps = this.state.steps + 1, { ui } = this.state, { after } = news, rival = atlasRivalOf(after);
    if (news.kind === 'night') {
      const moves = this.theirs, over = after.over !== null, story = kernelNightStory(news.before, after, news.night, rival || 'The rival');
      this.theirs = [];
      for (const note of story) this.told.add(note.text);
      this.set({
        steps, status: '', skipping: false, day: null, notice: null, briefing: over ? null : atlasMorningCard(news.before, after, story, moves, rival, news.night, news.words),
        // The final map stays, with the reason for the result beside it.
        ...(over ? { ui: { ...ui, tab: 'adviser', question: rival === '' ? null : 'why' }, menu: false } : {})
      });
      return;
    }
    const { out, notes } = news;
    for (const note of news.said) this.told.add(note.text);
    if (out.seat === 1) { this.theirs.push({ out, after }); this.set({ steps, status: atlasRivalLine(after, out, rival) ?? this.state.status }); return; }
    this.cash += out.cash;
    const reveal = atlasRevealOf(after, out, `move ${steps}`), told = (reveal ? notes.filter(note => note.loud) : notes).map(note => note.text.replace(/^(🤖|⚔️) /u, '')), region = after.rules.tables.regions[after.sides[0].region];
    this.set({
      steps, reveal, briefing: null, notice: told.length > 0 ? { key: `move ${steps}`, text: atlasNamed(after, told.join(' ')), tone: out.won === false ? 'bad' : 'good' } : null,
      ui: { ...ui, question: null, ...(out.move.t === 'travel' && atlasRegionKnown(region) ? { region, tab: 'region' as const } : {}) }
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
  /** Counts matches: a new number lays the desk out anew. */
  readonly round: number;
  /** The game says that the match is over. */
  readonly ended: boolean;
  /** Who is playing now. */
  readonly turn: 'you' | 'rival' | 'copilot';
  readonly calm: boolean;
  readonly textSize: number;
  readonly hands: () => AtlasHands;
}

const ATLAS_NOTHING_ASKED: AtlasAdviser = { title: '', reason: '', questions: [], answer: null };
const ATLAS_NOTHING_PLANNED: AtlasPlan = { title: '', steps: [], empty: '', blocks: [], chartTitle: '', chart: null };

export const AtlasPlay = React.memo(function AtlasPlay({ desk, game, match, you, foe, settings, round, ended, turn, calm, textSize, hands }: AtlasPlayProps) {
  const open = React.useSyncExternalStore(desk.subscribe, desk.read, desk.read);
  const live = useMemo(() => {
    const now = game.look();
    // A match can also be ended from outside the rulebook. The scores decide then, as on the last evening.
    if (ended && !now.over) now.over = { reason: 'days', ...kernelCount(now) };
    return now;
  }, [game, open.steps, match, you, foe, settings, ended]); // eslint-disable-line react-hooks/exhaustive-deps
  const journal = game.journal(), whole = game.past(), rival = atlasRivalOf(live), { ui, stake } = open;
  // Looking back: the same screen, built from the journal as it was on that morning. A day that is over does not change any more.
  const that = useMemo(() => (open.day === null || !journal ? null : atlasDayOf(journal, open.day, rival, game.level)), [open.day, round, rival]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = that ? that.s : live, past = that ? that.past : whole, days = past.values.length, moves = past.moves.length, standing = live.rules.tables.regions[live.sides[0].region];
  const wait = s.over || that ? '' : turn === 'copilot' ? 'Co-Pilot is playing for you' : turn === 'rival' || s.turn === 1 ? `${rival || 'The night'} is ${rival ? 'playing' : 'falling'}` : '';
  const words = useMemo(() => (that ? null : game.words()), [game, that, live]), claim = words?.claim;
  const headingKey = rival === '' || s.over || that ? '' : atlasHeadingKey(s), heading = useMemo(() => (headingKey === '' ? [] : atlasHeading(s, game.level, words)), [headingKey, claim?.aim, claim?.day]); // eslint-disable-line react-hooks/exhaustive-deps
  // The one forecast of the match (a match ended from outside the rulebook is over for it, too).
  const foresee = useMemo((): AtlasForesight => that?.foresee ?? ((state, style, anew) => game.foresee(state, style, anew)), [game, that]), ahead = useMemo(() => that?.ahead ?? (live.over ? game.foresee(live) : game.outlook()), [game, that, live]);
  const scene = useMemo((): AtlasScene => ({ s, past, ui, stake, rival, level: game.level, wait, status: open.status, heading, that, ahead, foresee, words }), [s, past, days, moves, ui, stake, rival, wait, open.status, heading, that, ahead, foresee, words]);
  const best = useMemo(() => (wait === '' && !that ? atlasAdvice({ s, stake, ahead, foresee }) : null), [s, stake, wait, that, ahead, foresee]);
  const map = useMemo(() => atlasMapView(scene), [s, stake, wait, heading, days, moves, words?.claim]); // eslint-disable-line react-hooks/exhaustive-deps
  const summary = useMemo(() => atlasSummary(scene), [s, days]); // eslint-disable-line react-hooks/exhaustive-deps
  // While a result is being told, the scores still stand as they were before it.
  const told = open.reveal?.key ?? '', held = useRef({ told: '', before: summary, now: summary }), scores = told === '' ? summary : held.current.told === told ? held.current.before : held.current.now;
  useLayoutEffect(() => { held.current = { told, before: held.current.told === told ? held.current.before : held.current.now, now: summary }; });
  const dock = useMemo(() => { const bar = atlasDockView(scene, best); return turn === 'copilot' && !s.over && !that ? { ...bar, end: { key: 'take-over', title: 'Take over', spoken: 'Take back control from the Co-Pilot' } } : bar; }, [s, best, wait, open.status, turn, that]); // eslint-disable-line react-hooks/exhaustive-deps
  const asked = ui.question === ATLAS_TYPED && ui.tab === 'adviser' && !that ? open.asked : null, reply = useMemo(() => {
    if (!asked) return null;
    const said = askAnswer(scene, asked.request, best, asked.offered), rows = new Set(hands().menu().map(entry => `menu:${entry.key}`)), real = (move: AtlasMove): boolean => (move.key.startsWith('find:') ? hands().find !== null : !move.key.startsWith('menu:') || rows.has(move.key));
    return { ...said, offers: said.offers.filter(real), blocks: said.blocks.map(block => (block.kind === 'moves' ? { ...block, rows: block.rows.filter(real) } : block)) };
  }, [asked, scene, best, hands]);
  const adviser = useMemo((): AtlasAdviser => {
    if (ui.tab !== 'adviser') return ATLAS_NOTHING_ASKED;
    const own = atlasAdviserView(scene, best);
    return { ...own, ...(that ? {} : { ask: 'Ask anything about this match' }), ...(reply && asked ? { answer: { title: reply.title, blocks: reply.blocks, asked: asked.text, next: reply.next } } : {}) };
  }, [scene, best, that, reply, asked]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { desk.offers = reply ? reply.offers : askOffered(adviser, best ? atlasMoveOf(s, best, wait) : null); }, [desk, reply, adviser, best, s, wait]);
  const view = useMemo((): AtlasView => ({
    summary: scores, rivalName: rival, map, dock, over: s.over !== null, region: atlasRegionView(scene, map.sites),
    adviser, plan: ui.tab === 'plan' ? atlasPlanView(scene, best) : ATLAS_NOTHING_PLANNED,
    briefing: open.briefing, reveal: open.reveal, notice: open.notice,
    menu: open.menu ? { title: 'Menu', close: 'Back to the match', rows: hands().menu().map(entry => ({ key: `menu:${entry.key}`, title: entry.title, ...(entry.detail ? { detail: entry.detail } : {}) })) } : null
  }), [scores, map, dock, scene, best, adviser, open.briefing, open.reveal, open.notice, open.menu, hands]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => { desk.lay(round, standing); }, [desk, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (turn === 'you' && live.turn === 0) desk.resume(); }, [desk, turn, live]);

  // The commands keep their identity, so a press redraws only what it changed; they read what is on the screen when they run.
  const screen = useRef({ s, turn });
  useLayoutEffect(() => { screen.current = { s, turn }; }, [s, turn]);
  const on = useMemo((): AtlasCommands => ({
    play: key => { desk.press(key, screen.current.s, hands()); },
    endDay: () => { const now = screen.current; if (desk.read().day !== null) desk.back(null); else if (now.turn === 'copilot') hands().takeOver(); else if (now.turn === 'rival' || now.s.turn === 1) { desk.skip(); hands().skip(); } else hands().endDay(); },
    select: region => { desk.look({ region, tab: 'region', question: null }); },
    openTab: tab => { desk.look({ tab }); },
    showLayer: layer => { desk.look({ layer }); },
    ask: question => { desk.look({ question }); },
    askOwn: text => { desk.ask(text); }, askSoon: askPrepare,
    choose: (key, value) => { desk.choose(key, value); },
    closeBriefing: () => { desk.close('briefing'); }, closeReveal: () => { desk.close('reveal'); }, closeNotice: () => { desk.close('notice'); },
    openMenu: () => { desk.menu(true); }, closeMenu: () => { desk.menu(false); }
  }), [desk, hands]);
  return <Atlas view={view} ui={ui} on={on} calm={calm} textSize={textSize} />;
});

// ---- Where the Atlas is offered, and what surrounds it ---------------------------------------------------------------

/** Why this match keeps the old play page, or '' when the Atlas can show it. */
export function atlasMisfit(gameState: { readonly rulesVersion?: unknown; readonly selectedMode?: unknown }, settings: GameSettingsState, firstMatch: boolean): string {
  if (gameState.selectedMode !== 'ai' && gameState.selectedMode !== 'single') return 'Scenarios, the Grand Tour and team matches are still played on the old page.';
  if (!isKernelMatch(gameState)) return 'This match was started under older rules, which only the old page knows.';
  if (isContestedMatch(gameState)) return ''; // these rules live on this screen, with the eight regions and their own sites
  if (firstMatch) return 'The guided first match is still played on the old page.';
  if (settings.externalTerritoriesEnabled === true) return 'The offshore territories are not on this map yet.';
  if (isChallengeBoardActive(settings)) return 'The extended challenge board is still played on the old page.';
  return '';
}

/** A shortcut key that names a place on the Atlas goes there. False = the key means what it always did. */
export function atlasAnswersKey(desk: AtlasDesk, action: string, here: string): boolean {
  if (!['openChallenges', 'openTravel', 'openMap', 'openResources'].includes(action)) return false;
  desk.look({ tab: 'region', question: null, ...(action !== 'openTravel' && atlasRegionKnown(here) ? { region: here } : {}) });
  return true;
}

/** The rows behind the menu button. Rules that are switched off have no row. */
export function atlasMenuEntries(p: {
  over: boolean; contested: boolean; settings: GameSettingsState; open: (flags: Record<string, boolean>) => void; find: (() => void) | null; oldPage: () => void; results: () => void; leave: () => void; toMenu: () => void;
}): AtlasMenuEntry[] {
  const window = (key: string, title: string, detail: string, flag: string): AtlasMenuEntry => ({ key, title, detail, run: () => { p.open({ [flag]: true }); } });
  if (p.over) return [{ key: 'results', title: 'Full results', run: p.results }, window('save', 'Save or load', 'Keep this match as a file, or open another', 'showSaveLoadModal'), { key: 'main-menu', title: 'Main menu', run: p.toMenu }];
  return [
    ...(p.settings.investmentsEnabled && !p.contested ? [window('invest', 'Investments', 'Businesses that pay every night', 'showInvestments')] : []),
    ...(p.settings.equipmentShopEnabled ? [window('shop', 'Equipment', 'Gear that helps your moves', 'showShop')] : []),
    ...(p.settings.sabotageEnabled ? [window('sabotage', 'Sabotage', 'Moves against the rival', 'showSabotage')] : []),
    window('copilot', 'Co-Pilot', 'Let it play for you, within your limits', 'showCoPilotModal'),
    window('history', 'Messages', 'Everything that happened, day by day', 'showNotifications'),
    window('save', 'Save or load', 'Keep this match as a file, or open another', 'showSaveLoadModal'),
    window('settings', 'Settings', 'Rules, sound, text size, assistants', 'showSettings'),
    window('help', 'Help', 'Keys, and how the game works', 'showHelp'),
    ...(p.find ? [{ key: 'find', title: 'Find anything', detail: 'Search every screen, tool and setting', run: p.find }] : []),
    ...(p.contested ? [] : [{ key: 'old-page', title: 'Old play page', detail: 'The match goes on there, move for move', run: p.oldPage }]),
    { key: 'leave', title: 'Leave the match', run: p.leave }
  ];
}

export function AtlasSettingRow({ on, misfit, onToggle, onClassName, offClassName }: { on: boolean; misfit: string; onToggle: () => void; onClassName: string; offClassName: string }): React.ReactElement {
  return (
    <div className="space-y-3 text-xs" data-testid="atlas-settings">
      <div id="settings-field-atlasPlayScreen" data-setting-key="atlasPlayScreen" className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">Atlas play screen</div>
          <div className="opacity-75">Play on one large map with a single panel beside it. The old play page stays available. (Off by default)</div>
          {on && misfit !== '' && <div className="font-semibold">{misfit}</div>}
        </div>
        <button type="button" data-testid="atlas-setting-toggle" aria-pressed={on} aria-label={`Atlas play screen: ${on ? 'on' : 'off'}`} onClick={onToggle} className={`px-4 py-2 rounded font-semibold shrink-0 ${on ? onClassName : offClassName}`}>{on ? 'ON' : 'OFF'}</button>
      </div>
    </div>
  );
}
