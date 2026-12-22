// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { AI_DIFFICULTY_PROFILES, CHARACTERS, LOAN_AMOUNT, LOAN_INTEREST_RATE } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings } from '../../../src/game/data/default-settings';
import { resolveThemeStyles } from '../../../src/game/rules/actions-and-reducer';
import { playerReducer } from '../../../src/game/rival/decision-systems';
import {
  buildAskEngineIntelligenceAnswer, derivePlayerControlState, type PlayerControlState, type PlayerControlStateInput, PlayerControlStatusBar,
  type PlayerControlStatusBarProps, type V9SelfTestResult,
} from '../../../src/game/screens/play-experience';
import { resolveV9GameplayCohesion } from '../../../src/game/advice/cohesion';
import {
  applyLearningEvent, LEARNING_CONCEPT_BY_ID, LEARNING_CONCEPTS, type LearningContext, type PlayerLearningState, sanitizeLearningState,
  selectNextLearningMoment,
} from '../../../src/game/screens/guided-learning';
import { EXPERIENCE_MODE_OPTIONS } from '../../../src/game/advice/experience-modes';
import {
  applyFirstRunPatch, createFirstRunState, FIRST_RUN_ALL_CONCEPTS, FIRST_RUN_EXPLANATIONS, FIRST_RUN_GOAL, FirstRunPanel, type FirstRunSignals,
  type FirstRunView, isFirstRunVisible,
} from '../../../src/game/screens/first-run';
import { type V99StorageLike } from '../../../src/game/data/foundations-v99';
import { matchLengthInDays } from '../../../src/game/rival/match-flow';
import { unloadGuardPlan } from '../../../src/game/saves/session-safety';
import { autosaveLineShown } from '../../../src/game/saves/match-recovery';
import { V100_RULES_VERSION, v100FirstRunPanelView } from '../../../src/game/data/foundations-v100';
import { isV101Match } from '../../../src/game/data/foundations-v101';
import {
  V101_FIRST_MATCH_DIFFICULTY, V101_GOOD_FIRST_CHOICE_LABEL, V101_LAYER_HELD_LINE, V101_MODE_BLURBS, V101_REPLAY_OFF_NOTE, V101_SAFETY_LESSON_ID,
  V101_SAFETY_STORAGE_KEY, V101_TRAVEL_LOOP_LINE, v101AbilityChipTitle, v101ApHeaderText, v101CharacterLine, v101ControlBarIsCompact,
  v101EffectiveExperienceLayer, V101FirstRunAnswer, v101FirstRunChrome, v101FirstRunInlineAnswer, v101FirstRunVoices, V101HowToPlay, v101HowToPlayLines,
  v101IsCardActivation, v101IsFirstRunAnnouncement, type V101MenuMode, V101ModeBlurb, v101NextSafetyRecord, v101NormalizePlayerName, v101ReadSafetyNudge,
  v101ReplaceAutosaveGuard, v101ReplayStudioNeedsSetting, v101RouteLayerRequest, V101SafetyNudgeCard, v101SafetyNudgeDue, type V101SafetyNudgeRecord,
  v101SanitizeSafetyNudge, v101WriteSafetyNudge,
} from '../../../src/game/saves/first-run-and-save-safety';
import { createV9CohesionFixture } from '../advice/cohesion';
import { createLearningContextFixture } from '../screens/guided-learning';
import { createV99MemoryStorage } from '../data/foundations-v99';
// </imports>
export const V101_MENU_MODES: readonly V101MenuMode[] = ['single', 'ai', 'grand_tour', 'team_human_ai_vs_ai_ai', 'team_ai_vs_ai', 'scenario'];

type V101Node = { type?: unknown; props?: { children?: unknown; onClick?: () => void; className?: string; [k: string]: unknown } };

export function runV101FirstRunSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  // Walks a React element tree (components here are hook-free, so they can be called like functions).
  const flat = (node: unknown): V101Node[] => {
    if (Array.isArray(node)) return node.flatMap(flat);
    if (!node || typeof node !== 'object') return [];
    const n = node as V101Node;
    return [n, ...flat(n.props ? n.props.children : null)];
  };
  const words = (node: unknown): string => (Array.isArray(node) ? node.map(words).join('') : typeof node === 'string' || typeof node === 'number' ? String(node) : node && typeof node === 'object' ? words((node as V101Node).props ? (node as V101Node).props!.children : null) : '');
  const theme = { card: 'c', button: 'b', buttonSecondary: 'bs' };
  const idle = (o: Partial<{ day: number; recoveryOn: boolean; firstRunBlocks: boolean; record: V101SafetyNudgeRecord }> = {}) => ({ day: 3, recoveryOn: false, firstRunBlocks: false, record: v101SanitizeSafetyNudge(null), ...o });
  const manualControl = (o: Partial<PlayerControlState> = {}): PlayerControlState => derivePlayerControlState({ gameSettings: createDefaultGameSettings(), gameState: { gameMode: 'game', selectedMode: 'ai' }, takeoverSession: null, isHumanTurn: true, ...o } as PlayerControlStateInput);

  check('v101fr_01_name_normaliser', 'A blank, whitespace-only or padded name becomes "Player"/the trimmed name, 32 characters at most, control characters are spaces; the match reducer uses the same rule', () => {
    const table: Array<[unknown, string]> = [['   ', 'Player'], ['', 'Player'], [undefined, 'Player'], [null, 'Player'], [' Bob ', 'Bob'], ['A\tB\nC', 'A B C'], ['x'.repeat(40), 'x'.repeat(32)], [`${' '.repeat(5)}${'y'.repeat(40)}`, 'y'.repeat(32)], [{}, 'Player'], [7, '7']];
    const wrong = table.filter(([raw, want]) => v101NormalizePlayerName(raw) !== want);
    const fromReducer = ['   ', ' Bob ', ''].map(name => (playerReducer({}, { type: 'RESET_PLAYER', payload: { characterIndex: 0, name } }) as { name: string }).name);
    return (wrong.length === 0 && json(fromReducer) === json(['Player', 'Bob', 'Player'])) || json({ wrong, fromReducer });
  });
  check('v101fr_02_first_run_copy_is_exact', 'The first-run goal says "Reach $2,000 cash", every one-line explanation is <= 140 characters with no newline, Loans names the real rate, Teams names no "New Game" button', () => {
    const bad = FIRST_RUN_ALL_CONCEPTS.filter(c => { const t = FIRST_RUN_EXPLANATIONS[c]; return !t || /\n/.test(t) || t.length > 140; });
    const loans = FIRST_RUN_EXPLANATIONS.loans;
    const rate = `${Math.round(LOAN_INTEREST_RATE * 100)}%`;
    const perDay = `$${Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE)}`;
    return (FIRST_RUN_GOAL.text === 'Reach $2,000 cash and win 3 challenges by day 7' && !/Earn \$2,000/.test(FIRST_RUN_GOAL.text) && bad.length === 0
      && loans.includes(rate) && loans.includes(perDay) && loans.includes(`$${LOAN_AMOUNT}`) && !/New Game/.test(FIRST_RUN_EXPLANATIONS.teams) && /Leave match/.test(FIRST_RUN_EXPLANATIONS.teams)) || json({ bad, loans, goal: FIRST_RUN_GOAL.text });
  });
  check('v101fr_03_core_loop_said_where_the_player_is', 'The core loop is said once, where the player is: the travel line (<= 140), the Travel window line and the travel lesson all say an arrival collects one local resource to sell', () => {
    const t = FIRST_RUN_EXPLANATIONS.travel;
    const lesson = json(LEARNING_CONCEPT_BY_ID.travel.lesson(createLearningContextFixture()));
    return (/arrival collects one local resource/.test(t) && t.length <= 140 && V101_TRAVEL_LOOP_LINE === 'Each arrival collects one local resource - sell it for cash.' && /Each arrival collects one local resource/.test(lesson)
      && /cash/.test(FIRST_RUN_EXPLANATIONS.sell)) || json({ t, lesson });
  });
  check('v101fr_04_chrome_gate', 'While the guided first match is active the tab bar is omitted, the page is on PLAY whatever was saved and the control bar is compact; with no first run (a V10.0 or older match, a loaded save) nothing is hidden', () => {
    const on = v101FirstRunChrome(createFirstRunState());
    const finished = v101FirstRunChrome(applyFirstRunPatch(createFirstRunState(), { kind: 'finish', outcome: 'skipped', day: 2 }));
    const none = v101FirstRunChrome(null);
    return (on.active && !on.showLayerNav && on.compactControl && on.forcedLayer === 'play' && !finished.active && finished.showLayerNav && !finished.compactControl && finished.forcedLayer === null && none.showLayerNav && !none.compactControl
      && v101EffectiveExperienceLayer('lab', createFirstRunState()) === 'play' && v101EffectiveExperienceLayer('intelligence', createFirstRunState()) === 'play' && v101EffectiveExperienceLayer('lab', null) === 'lab' && v101EffectiveExperienceLayer('intelligence', finished as unknown as { active: boolean }) === 'intelligence')
      || json({ on, finished, none });
  });
  check('v101fr_05_control_bar_compacts_only_when_manual', 'The real control bar shrinks to the one-line chip for the manual human player (no AI label, no Change control) and stays whole when Co-Pilot is in play', () => {
    const control = manualControl();
    const bar = PlayerControlStatusBar as unknown as { type: (p: PlayerControlStatusBarProps) => React.ReactElement };
    const draw = (c: PlayerControlState, compact: boolean) => { const outer = bar.type({ control: c, theme: resolveThemeStyles('dark', true), onTakeControl: () => {}, onStart: () => {}, onResume: () => {}, onOpenControl: () => {}, firstRunCompact: compact }); const inner = outer.type as unknown as (p: unknown) => React.ReactElement; return inner(outer.props); };
    const compact = draw(control, true), full = draw(control, false);
    const compactText = words(compact), fullText = words(full);
    const advisor = manualControl({ gameSettings: { ...createDefaultGameSettings(), smartSettingsProfile: { ...createDefaultGameSettings().smartSettingsProfile, coPilotMode: 'assistant' } } } as unknown as Partial<PlayerControlStateInput>);
    return (v101ControlBarIsCompact(control) && compactText.includes(control.headline) && !/AI:/.test(compactText) && !/Change control/.test(compactText)
      && /AI:/.test(fullText) && /Change control/.test(fullText) && (advisor.mode === 'manual' || !v101ControlBarIsCompact(advisor))
      && !v101ControlBarIsCompact({ ...control, mode: 'assistant' }) && !v101ControlBarIsCompact({ ...control, owner: 'copilot' }) && !v101ControlBarIsCompact({ ...control, canResume: true }) && !v101ControlBarIsCompact({ ...control, copilotHoldsControl: true })) || json({ compactText, fullText });
  });
  check('v101fr_06_one_voice', 'One voice at a time: while a tour step is up in the guided first match the tip, content card and welcome / unlock toasts wait; with no tour step, or outside the first run, nothing is held', () => {
    const on = v101FirstRunVoices(createFirstRunState(), true), noStep = v101FirstRunVoices(createFirstRunState(), false), outside = v101FirstRunVoices(null, true);
    const toasts = [{ message: '🎓 Welcome! Your first match' }, { message: '🆕 Trade unlocked — sell what you carry' }, { message: 'Found Coal!' }, { message: 'Traveled to Victoria for $200' }, null, { message: 7 }];
    return (on.oneVoice && on.holdTip && on.holdContent && on.holdToasts && !noStep.holdTip && !noStep.holdToasts && !outside.oneVoice && !outside.holdContent
      && json(toasts.map(t => v101IsFirstRunAnnouncement(t as { message?: unknown } | null))) === json([true, true, false, false, false, false])) || json({ on, noStep, outside });
  });
  check('v101fr_07_panel_says_one_goal_and_the_match_length', 'The tutorial panel (real component) says it is a warm-up and names the match length; the coach button reads "Hide these tips" in the first run, and ending the tutorial is what the other button does', () => {
    const state = createFirstRunState();
    const sig: FirstRunSignals = { day: 1, money: 1000, inventoryCount: 0, challengesWon: 0, rivalAhead: false, diplomacyOffer: false, inShopRegion: false };
    const view = v100FirstRunPanelView(state, sig, null, matchLengthInDays(30));
    const panel = FirstRunPanel as unknown as { type: (p: { view: FirstRunView; onSkip: () => void; theme: { card: string; border: string; shadow: string } }) => React.ReactElement };
    const text = words(panel.type({ view, onSkip: () => {}, theme: { card: '', border: '', shadow: '' } }));
    const old = words(panel.type({ view: v100FirstRunPanelView(state, sig), onSkip: () => {}, theme: { card: '', border: '', shadow: '' } }));
    return (view.matchDays === 29 && /Reach \$2,000 cash/.test(text) && /of your warm-up/.test(text) && /the match runs 30 days \(the last day played is 29\)/.test(text) && /Skip tutorial/.test(text) && !/the match runs/.test(old) && /Day 1 of 7/.test(old)) || json({ text, old });
  });
  check('v101fr_08_actions_label_says_left_today', 'The header says "3 actions left today" / "1 action left today"; "Unlimited actions" and the cohesion label itself stay as they were', () => {
    const header = resolveV9GameplayCohesion(createV9CohesionFixture({})).header;
    return (v101ApHeaderText('3 actions') === '3 actions left today' && v101ApHeaderText('1 action') === '1 action left today' && v101ApHeaderText('0 actions') === '0 actions left today' && v101ApHeaderText('Unlimited actions') === 'Unlimited actions' && v101ApHeaderText('') === ''
      && /^(\d+ actions?|Unlimited actions)$/.test(header.apLabel)) || json({ ap: header.apLabel });
  });
  check('v101fr_09_ability_chip_explains_itself', 'The special-ability chip has a tooltip that says what the ability does and how many uses are left, enabled or not', () => {
    const tourist = CHARACTERS.find(c => c.name === 'Tourist')!;
    const on = v101AbilityChipTitle(tourist.specialAbility, 1, null), off = v101AbilityChipTitle(tourist.specialAbility, 0, 'No uses left');
    return (on.startsWith('Tourist Luck: ') && /retry a failed challenge/.test(on) && /1 use left today\.$/.test(on) && /0 uses left today\./.test(off) && /\(No uses left\)$/.test(off) && v101AbilityChipTitle(null, 2) === 'Special ability. 2 uses left today.') || json({ on, off });
  });
  check('v101fr_10_safety_nudge_due', 'The save lesson is due from day 3, only while Autosave is off and the guided first match is not running, never after "turned on" / "Don\'t ask again", and at most twice after "Not now"', () => {
    const later = (n: number): V101SafetyNudgeRecord => ({ version: 1, status: 'later', later: n });
    const table: Array<[string, boolean, boolean]> = [
      ['day 3', v101SafetyNudgeDue(idle()), true], ['day 2', v101SafetyNudgeDue(idle({ day: 2 })), false], ['day 1', v101SafetyNudgeDue(idle({ day: 1 })), false], ['day 20', v101SafetyNudgeDue(idle({ day: 20 })), true],
      ['autosave on', v101SafetyNudgeDue(idle({ recoveryOn: true })), false], ['first run', v101SafetyNudgeDue(idle({ firstRunBlocks: true })), false],
      ['never', v101SafetyNudgeDue(idle({ record: { version: 1, status: 'never', later: 0 } })), false], ['enabled', v101SafetyNudgeDue(idle({ record: { version: 1, status: 'enabled', later: 0 } })), false],
      ['later once', v101SafetyNudgeDue(idle({ record: later(1) })), true], ['later twice', v101SafetyNudgeDue(idle({ record: later(2) })), false], ['junk day', v101SafetyNudgeDue(idle({ day: Number.NaN })), false]
    ];
    const wrong = table.filter(([, got, want]) => got !== want).map(([n]) => n);
    return wrong.length === 0 || json(wrong);
  });
  check('v101fr_11_safety_answers_are_remembered', 'The three answers are written to aussie.v101.safetyNudge and read back; junk, a blocked browser and a throwing store read as "never asked" and never throw', () => {
    const mem = createV99MemoryStorage();
    const a = v101NextSafetyRecord(v101SanitizeSafetyNudge(null), 'later'), b = v101NextSafetyRecord(a, 'later'), c = v101NextSafetyRecord(b, 'never'), d = v101NextSafetyRecord(c, 'enabled');
    const wrote = v101WriteSafetyNudge(mem, b);
    const back = v101ReadSafetyNudge(mem);
    const junk = v101ReadSafetyNudge(createV99MemoryStorage({ [V101_SAFETY_STORAGE_KEY]: '{"status":"maybe","later":"x"}' })), garbage = v101ReadSafetyNudge(createV99MemoryStorage({ [V101_SAFETY_STORAGE_KEY]: 'not json' }));
    const boom: V99StorageLike = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); }, removeItem: () => { throw new Error('blocked'); } };
    return (V101_SAFETY_STORAGE_KEY === 'aussie.v101.safetyNudge' && a.later === 1 && b.later === 2 && b.status === 'later' && c.status === 'never' && d.status === 'enabled' && wrote && json(back) === json(b)
      && json(junk) === json({ version: 1, status: 'none', later: 0 }) && garbage.status === 'none' && v101ReadSafetyNudge(boom).status === 'none' && v101ReadSafetyNudge(null).status === 'none' && v101WriteSafetyNudge(boom, a) === false && v101WriteSafetyNudge(null, a) === false) || json({ a, b, back });
  });
  check('v101fr_12_lesson_is_in_the_real_selector', 'The save lesson is one more lesson in the real Guided Learning table: the real selector picks it when it is due, not otherwise, not after it is dismissed, and never when guidance is off', () => {
    const everythingElse = Object.fromEntries(LEARNING_CONCEPTS.filter(c => c.id !== V101_SAFETY_LESSON_ID).map(c => [c.id, { status: 'understood' }]));
    const learning = (o: Partial<PlayerLearningState> = {}): PlayerLearningState => sanitizeLearningState({ welcome: 'started', concepts: everythingElse, ...o });
    const guided = { playerIntentOnboardingEnabled: true, smartSettingsProfile: { guidance: 'guided' } };
    const pick = (ctx: Partial<LearningContext>, st: PlayerLearningState, settings: unknown = guided, presentation = 'guided') => selectNextLearningMoment(createLearningContextFixture(ctx), st, settings, presentation).moment?.conceptId ?? null;
    const dismissed = applyLearningEvent(learning(), { kind: 'dismiss', conceptId: V101_SAFETY_LESSON_ID, turn: 3 });
    // Another lesson is still on screen (a player who never presses "Got it"): the save lesson takes its place; the welcome card and the tour still come first.
    const onScreen = applyLearningEvent(sanitizeLearningState({ welcome: 'started', concepts: { ...everythingElse, current_focus: { status: 'introduced' } }, activeLessonId: 'current_focus' }), { kind: 'shown', conceptId: 'current_focus', turn: 2 });
    const classOff = sanitizeLearningState({ welcome: 'started', concepts: everythingElse, dismissedClasses: ['basics', 'economy'] });
    const lesson = LEARNING_CONCEPT_BY_ID[V101_SAFETY_LESSON_ID];
    return (lesson !== undefined && lesson.priority > 2 && pick({ v101SafetyNudge: true, day: 3, turn: 3 }, learning()) === V101_SAFETY_LESSON_ID && pick({ v101SafetyNudge: false }, learning()) === null && pick({}, learning()) === null
      && pick({ v101SafetyNudge: true }, dismissed) === null && pick({ v101SafetyNudge: true, isHumanTurn: false }, learning()) === null
      && pick({ v101SafetyNudge: true }, learning(), { ...guided, playerIntentOnboardingEnabled: false }) === null && pick({ v101SafetyNudge: true }, learning({ skipGuidance: true })) === null
      && pick({ v101SafetyNudge: true, day: 4, turn: 4 }, onScreen) === V101_SAFETY_LESSON_ID && pick({ v101SafetyNudge: false, turn: 4 }, onScreen) === 'current_focus'
      && pick({ v101SafetyNudge: true }, classOff) === V101_SAFETY_LESSON_ID && pick({ v101SafetyNudge: true }, sanitizeLearningState({ welcome: 'pending', concepts: everythingElse })) === null
      && pick({ v101SafetyNudge: true }, learning({ basicsStep: 1 })) === null && pick({ v101SafetyNudge: true, decisionActive: true }, onScreen) === 'current_focus' && pick({ v101SafetyNudge: true }, learning(), guided, 'expert') === null
      && /not saved automatically/.test(lesson.lesson(createLearningContextFixture()).headline) && /Autosave & Resume so a closed tab does not cost you this match/.test(lesson.lesson(createLearningContextFixture()).lines.join(' '))) || json({ picked: pick({ v101SafetyNudge: true }, learning()) });
  });
  check('v101fr_13_safety_card_buttons', 'The save lesson card (real component) says it in plain words and its three buttons call Turn on / Not now / Don\'t ask again', () => {
    const calls: string[] = [];
    const tree = V101SafetyNudgeCard({ theme, onEnable: () => calls.push('on'), onNotNow: () => calls.push('later'), onNever: () => calls.push('never') });
    const buttons = flat(tree).filter(n => n.type === 'button');
    buttons.forEach(b => b.props?.onClick?.());
    const text = words(tree);
    return (buttons.length === 3 && json(calls) === json(['on', 'later', 'never']) && /Matches are not saved automatically/.test(text) && /Turn on Autosave & Resume/.test(text) && /Not now/.test(text) && /Don't ask again/.test(text)) || json({ calls, text });
  });
  check('v101fr_14_replace_autosave_guard', 'Starting a match or loading a file asks first only when Autosave is on and a readable autosaved match is stored; the question names its day and says it replaces it', () => {
    const card = { usable: true, headline: 'Day 7 of 30 · $1,950 · AI Opponent' };
    const asks = v101ReplaceAutosaveGuard({ autosaveOn: true, card });
    const off = v101ReplaceAutosaveGuard({ autosaveOn: false, card }), none = v101ReplaceAutosaveGuard({ autosaveOn: true, card: null }), unreadable = v101ReplaceAutosaveGuard({ autosaveOn: true, card: { usable: false, headline: 'An autosaved match is stored in this browser, but it cannot be read.' } });
    const noDay = v101ReplaceAutosaveGuard({ autosaveOn: true, card: { usable: true, headline: '' } });
    return (asks.needed && asks.day === 7 && /replaces your autosaved match \(Day 7\)/.test(asks.message) && /Resume match/.test(asks.message) && asks.confirmText === 'Start new match' && !off.needed && !none.needed && !unreadable.needed && noDay.needed && noDay.day === null && /saved earlier/.test(noDay.message)) || json({ asks, off, none, unreadable });
  });
  check('v101fr_15_how_to_play_first_in_help', 'Help starts with five "How to play" lines that name the loop, wagers, actions per day, the real win goal and where saving lives; the full-rules link works', () => {
    const lines = v101HowToPlayLines({ winCondition: 'netWorth', actionsPerDay: 3, autosaveOn: false });
    let opened = 0;
    const tree = V101HowToPlay({ lines, onOpenRules: () => { opened += 1; } });
    const link = flat(tree).filter(n => n.type === 'button');
    link.forEach(b => b.props?.onClick?.());
    const text = words(tree);
    const on = v101HowToPlayLines({ winCondition: 'money', actionsPerDay: null, autosaveOn: true });
    const items = flat(tree).filter(n => n.type === 'li');
    return (lines.length === 5 && items.length === 5 && /Travel collects one local resource/.test(lines[0]) && /Sell turns/.test(lines[0]) && /wagers/.test(lines[1]) && /3 actions/.test(lines[2]) && /End Turn/.test(lines[2]) && /highest net worth/.test(lines[3]) && /not saved automatically/.test(lines[4])
      && /^How to play/.test(text) && link.length === 1 && opened === 1 && on.length === 5 && /most cash/.test(on[3]) && /no daily action limit/.test(on[2]) && /Autosave & Resume is on/.test(on[4])) || json({ lines, opened, text });
  });
  check('v101fr_16_every_mode_says_what_it_is', 'Every main-menu mode has a one-line description (real component); AI Opponent is "Start here", Medium is "Good first choice", and no mode was removed', () => {
    const drawn = V101_MENU_MODES.map(m => words(V101ModeBlurb({ mode: m })));
    const startHere = V101_MENU_MODES.filter(m => V101_MODE_BLURBS[m].startHere);
    return (V101_MENU_MODES.length === 6 && drawn.every(t => t.length > 20) && json(startHere) === json(['ai']) && /Start here/.test(drawn[1]) && !/Start here/.test(drawn[0]) && /no rival/i.test(drawn[0]) && /do not play/.test(drawn[4]) && /passport/.test(drawn[2])
      && V101_FIRST_MATCH_DIFFICULTY === 'medium' && Object.keys(AI_DIFFICULTY_PROFILES).includes(V101_FIRST_MATCH_DIFFICULTY) && V101_GOOD_FIRST_CHOICE_LABEL === 'Good first choice') || json(drawn);
  });
  check('v101fr_17_scenario_cards_by_keyboard', 'A scenario card opens with Enter or Space pressed on the card itself, not by other keys and not by a key pressed on a button inside it', () => {
    const got = [['Enter', true], [' ', true], ['Spacebar', true], ['Tab', true], ['a', true], ['Enter', false], [' ', false]].map(([k, t]) => v101IsCardActivation(k as string, t as boolean));
    return json(got) === json([true, true, true, false, false, false, false]) || json(got);
  });
  check('v101fr_18_replay_studio_has_a_way_to_the_setting', 'The Replay Studio card offers the Record Replays setting only when recording is off and there is nothing to open', () => {
    const got = [v101ReplayStudioNeedsSetting({ recordingOn: false, hasRecording: false, hasLoadedReplay: false }), v101ReplayStudioNeedsSetting({ recordingOn: true, hasRecording: false, hasLoadedReplay: false }),
      v101ReplayStudioNeedsSetting({ recordingOn: false, hasRecording: true, hasLoadedReplay: false }), v101ReplayStudioNeedsSetting({ recordingOn: false, hasRecording: false, hasLoadedReplay: true })];
    return (json(got) === json([true, false, false, false]) && /Record Replays is off/.test(V101_REPLAY_OFF_NOTE) && /Settings/.test(V101_REPLAY_OFF_NOTE)) || json(got);
  });
  check('v101fr_19_explorer_card_promises_only_what_is_on', 'The Explorer card no longer promises the shop, sabotage and diplomacy as if they were on: it says they are optional switches in Settings (their defaults are off)', () => {
    const explorer = EXPERIENCE_MODE_OPTIONS.find(o => o.id === 'explorer')!;
    const nation = EXPERIENCE_MODE_OPTIONS.find(o => o.id === 'nation')!;
    const defaults = createDefaultGameSettings();
    return (defaults.equipmentShopEnabled === false && defaults.sabotageEnabled === false && defaults.negotiationMode === false && /optional switches in Settings/.test(explorer.description) && !/trade, craft, shop, borrow, sabotage/.test(explorer.description)
      && !explorer.includes.some(l => /^Crafting, shop, loans and sabotage/.test(l)) && !nation.includes.some(l => /V10\.0–V10\.13/.test(l))) || json({ d: explorer.description });
  });
  check('v101fr_20_old_behaviour_is_unchanged', 'Regression guard for V10.0 and older matches: the leave-site warning is still off by default (the autosave is on since V11.3), the Save / Load dialog still shows no autosave line while it is off, no first run means nothing is hidden, and a V10.0 stamp is not a V10.1 match', () => {
    const d = createDefaultGameSettings();
    return (d.matchRecoveryEnabled === true && d.warnBeforeUnloadEnabled === false && unloadGuardPlan(true, { matchRecoveryEnabled: false, warnBeforeUnloadEnabled: false }) === 'none' && autosaveLineShown({ state: 'off' }) === false
      && isFirstRunVisible(null, 'advanced') && isFirstRunVisible(null, 'sell') && !isV101Match({ rulesVersion: V100_RULES_VERSION }) && !isV101Match({})
      && !v101SafetyNudgeDue(idle({ recoveryOn: true })) && v101FirstRunChrome(undefined).showLayerNav && !v101FirstRunVoices(null, true).oneVoice && V101_SAFETY_LESSON_ID === 'save_safety') || 'a default or an old behaviour changed';
  });
  check('v101fr_21_character_line', 'The menu shows the chosen character\'s description and perk in one line (every character has one)', () => {
    const lines = CHARACTERS.map(c => v101CharacterLine(c));
    return (lines.every(l => l.length > 20 && l.endsWith('.')) && /^Tourist: Gets a 20% bonus on challenge winnings\. Has a 10% higher chance/.test(lines[0]) && v101CharacterLine(null) === '') || json(lines);
  });
  check('v101fr_22_ask_is_answered_on_play_in_the_first_match', 'In the guided first match an Ask (a real answer) is routed to PLAY and shown inline: the newest answer, closable, with a working line while it is busy; outside the first run the layer switch goes where it asked and nothing is drawn inline', () => {
    const on = createFirstRunState();
    const done = applyFirstRunPatch(createFirstRunState(), { kind: 'finish', outcome: 'skipped', day: 2 });
    const route = [v101RouteLayerRequest('intelligence', on), v101RouteLayerRequest('lab', on), v101RouteLayerRequest('play', on), v101RouteLayerRequest('intelligence', null), v101RouteLayerRequest('lab', done)];
    const wantRoute = [{ layer: 'play', inline: true }, { layer: 'play', inline: true }, { layer: 'play', inline: false }, { layer: 'intelligence', inline: false }, { layer: 'lab', inline: false }];
    const first = buildAskEngineIntelligenceAnswer('What should I do?', null);
    const second = { ...buildAskEngineIntelligenceAnswer('How do I make money?', null), id: `${first.id}-b` };
    const shown = v101FirstRunInlineAnswer(on, [first, second], null, false);
    const closed = v101FirstRunInlineAnswer(on, [first, second], second.id, false);
    const busyOnly = v101FirstRunInlineAnswer(on, [], null, true);
    const noneNow = [v101FirstRunInlineAnswer(on, [], null, false), v101FirstRunInlineAnswer(on, null, null, false), v101FirstRunInlineAnswer(null, [first], null, true), v101FirstRunInlineAnswer(done, [first], null, false)];
    const frame = V101FirstRunAnswer({ theme, busy: true, onClose: () => undefined, children: 'ANSWER-BODY' });
    let closedCalls = 0;
    const framed = V101FirstRunAnswer({ theme, busy: false, onClose: () => { closedCalls += 1; }, children: 'ANSWER-BODY' });
    const closeBtn = flat(framed).find(n => n.type === 'button' && /Close/.test(words(n)));
    closeBtn?.props?.onClick?.();
    const noBody = flat(V101FirstRunAnswer({ theme, busy: true, onClose: () => undefined })).filter(n => n.type === 'button');
    return (json(route) === json(wantRoute) && shown?.answer?.id === second.id && closed === null && busyOnly?.answer === null && busyOnly.busy === true
      && noneNow.every(v => v === null) && /Your answer/.test(words(frame)) && /ANSWER-BODY/.test(words(frame)) && /Working it out/.test(words(frame)) && closedCalls === 1 && noBody.length === 0
      && /tutorial ends/.test(V101_LAYER_HELD_LINE) && /Skip tutorial/.test(V101_LAYER_HELD_LINE)) || json({ route, shown: shown?.answer?.id, closed, busyOnly, noneNow, closedCalls, noBody: noBody.length });
  });
  return results;
}

