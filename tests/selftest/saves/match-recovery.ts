// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { savedFacts } from '../../../src/game/saves/saved-facts';
import { createV95SaveFixture, prepareSaveLoadTransaction, V95_EXISTING_SUITES, V95_PROFILE_SCOPED_SETTING_KEYS } from '../../../src/game/saves/stability-and-release-checks';
import { extractCampaignFromSave } from '../../../src/game/saves/campaign';
import { v99StableStringify, type V99StorageLike } from '../../../src/game/data/foundations-v99';
import { buildMatchEndRecord } from '../../../src/game/rival/match-flow';
import { describeLeaveMatch, saveTimingForTurn, V99_PERSISTED_PROFILE_SETTING_KEYS } from '../../../src/game/saves/session-safety';
import {
  adoptRecoveryLineage, autosaveLineShown, buildRecoveryCardView, buildRecoverySlotText, clearRecoveryCopies, createMatchRecoverySession,
  describeAutosaveLine, describeLeaveMatchWithRecovery, describeMatchSavesNote, describeRecoveryAge, describeRecoveryBundle, describeRecoveryLoadFailure,
  describeRecoveryPaused, describeRecoverySlots, describeRecoverySwitchedOff, dropRecoveryCopiesExcept, flushMatchRecovery, forgetRecoveryCopy,
  loadRecoveryCopy, MATCH_RECOVERY_DESCRIPTION, MATCH_RECOVERY_SLOT_KEYS, MATCH_RECOVERY_SPECTATOR_DELAY_MS, MATCH_RECOVERY_TURN_DELAY_MS,
  matchChoiceWaitsForTurn, type MatchRecoveryCardView, type MatchRecoveryLoadResult, matchRecoveryNoFlush, type MatchRecoverySession,
  parseRecoverySlotText, readRecoverySlots, recoveryCoverageOf, type RecoveryFlushInput, recoveryFlushIsForced, type RecoveryFlushReason,
  type RecoveryGameStateView, recoveryIsPlayersTurn, recoveryMatchParts, recoveryModeLabel, recoveryPositionMarker, recoveryStateIsUnstored,
  type RecoveryStateParts, recoveryStatusOf, recoveryTurnKey, recoveryWriteAllowed, type RecoveryWriteView, sameRecoveryState, sanitizeRecoveryHeader,
  sanitizeRecoverySummary, switchOffMatchRecovery, V99AutosaveLine, V99ResumeMatchCardBody, writeRecoveryCopy,
} from '../../../src/game/saves/match-recovery';
import { createCampaignSaveFixture } from './campaign';
import { createV99MemoryStorage } from '../data/foundations-v99';
import { v99ElementText, v99FindElements } from './session-safety';
// </imports>

export function runV99MatchRecoverySelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  check('v99mr_00_registered', 'Suite v99mr is registered in V95_EXISTING_SUITES', () => V95_EXISTING_SUITES.some(s => s.id === 'v99mr') || 'v99mr is not registered');
  const json = (v: unknown) => JSON.stringify(v);
  const [KEY_A, KEY_B] = MATCH_RECOVERY_SLOT_KEYS;
  /** A save bundle of a match in progress on `day` (the player's turn), stamped so that a later day is a later save. */
  const fx = (day: number, over: { money?: number; mode?: string } = {}): SaveGameData => {
    const bundle = createV95SaveFixture({ day, money: over.money ?? 1000 + day * 10, mode: over.mode });
    return { ...bundle, metadata: { ...bundle.metadata, timestamp: 1700000000000 + day * 60000, saveDescription: MATCH_RECOVERY_DESCRIPTION } };
  };
  const withState = (bundle: SaveGameData, patch: Record<string, unknown>): SaveGameData => ({ ...bundle, gameState: { ...bundle.gameState, ...patch } as SaveGameData['gameState'] });
  /** A storage that refuses a write once the stored characters would exceed `capacity` (what a full browser quota does). */
  const limited = (capacity: number, initial: Record<string, string> = {}) => {
    const inner = createV99MemoryStorage(initial);
    const usedWithout = (skip: string) => Object.keys(inner.data).reduce((n, k) => n + (k === skip ? 0 : inner.data[k].length), 0);
    const storage: V99StorageLike = {
      getItem: key => inner.getItem(key),
      setItem: (key, value) => { if (usedWithout(key) + value.length > capacity) throw new Error('QuotaExceededError'); inner.setItem(key, value); },
      removeItem: key => inner.removeItem(key),
    };
    return { storage, data: inner.data };
  };
  /** A storage that counts every access. */
  const counting = () => {
    const inner = createV99MemoryStorage();
    const calls = { get: 0, set: 0, remove: 0 };
    const storage: V99StorageLike = { getItem: k => { calls.get += 1; return inner.getItem(k); }, setItem: (k, v) => { calls.set += 1; inner.setItem(k, v); }, removeItem: k => { calls.remove += 1; inner.removeItem(k); } };
    return { storage, calls, data: inner.data };
  };
  const hostile: V99StorageLike = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); }, removeItem: () => { throw new Error('SecurityError'); } };
  const view = (over: Partial<RecoveryWriteView> = {}): RecoveryWriteView => ({ enabled: true, sessionDisabled: false, replayActive: false, firstRunActive: false, matchEnded: false, gameMode: 'game', selectedMode: 'ai', currentTurn: 'player', currentActorId: 'player', isAiThinking: false, ...over });
  const dayOf = (r: MatchRecoveryLoadResult): number => (r.data ? Number(r.data.gameState.day) : -1);
  /** Two validated bundles hold the same match. (The save validator fills a missing top-level campaignState with a default stamped by the wall clock; the load path reads it only for a save without gameState.campaignState, so that one slice is left out of the comparison.) */
  const sameMatch = (x: SaveGameData, y: SaveGameData): boolean => v99StableStringify({ ...x, campaignState: null }) === v99StableStringify({ ...y, campaignState: null });
  const byTestId = (tree: React.ReactNode, id: string) => v99FindElements(tree, el => el.props['data-testid'] === id);
  const press = (tree: React.ReactNode, id: string): boolean => {
    const found = byTestId(tree, id);
    const handler = found.length === 1 ? found[0].props.onClick : undefined;
    if (typeof handler !== 'function') return false;
    (handler as () => void)();
    return true;
  };

  // ---- The stored copy ------------------------------------------------------------------------------------------------
  check('v99mr_01_round_trip_equals_manual_save', 'A match resumed from the recovery copy is exactly the match a manual save file of the same bundle loads', () => {
    const bundle = fx(5);
    const store = createV99MemoryStorage();
    const written = writeRecoveryCopy(store, bundle, 'm1');
    const resumed = loadRecoveryCopy(store);
    const manual = prepareSaveLoadTransaction(JSON.stringify(bundle, null, 2)); // what downloadSaveFile writes
    if (!written.ok || !resumed.ok || !resumed.data || !manual.ok || !manual.data) return json({ written: written.reason, problems: resumed.problems, manual: manual.report.fatalErrors });
    return (sameMatch(resumed.data, manual.data) && resumed.generation === 'current' && resumed.problems.length === 0 && dayOf(resumed) === 5) || 'the resumed bundle differs from the manual save';
  });
  check('v99mr_02_slot_text_is_header_plus_compact_save', 'One key holds a small header line and then the save text itself — compact, the same JSON a manual save holds', () => {
    const bundle = fx(7);
    const store = createV99MemoryStorage();
    const written = writeRecoveryCopy(store, bundle, 'm1');
    const text = store.data[KEY_A] ?? '';
    const lineEnd = text.indexOf('\n');
    const body = text.slice(lineEnd + 1);
    const parsed = parseRecoverySlotText(text);
    const header = parsed ? parsed.header : null;
    return (written.ok && written.generations === 1 && !written.retried && Object.keys(store.data).length === 1 && lineEnd > 0 && lineEnd < 600 && body === JSON.stringify(savedFacts(bundle)) && !body.includes('\n')
      && header !== null && header.bytes === body.length && header.seq === 1 && header.matchId === 'm1' && header.savedAt === bundle.metadata.timestamp && written.chars === text.length
      && json(header.summary) === json(describeRecoveryBundle(bundle)) && json(JSON.parse(body)) === json(JSON.parse(JSON.stringify(savedFacts(bundle), null, 2)))) || json({ lineEnd, header, keys: Object.keys(store.data) });
  });
  check('v99mr_03_two_generations_rotate', 'Two generations are kept: each write replaces the OLDER copy, never the newest one', () => {
    const store = createV99MemoryStorage();
    const steps: string[] = [];
    [5, 6, 7, 8].forEach(day => {
      const before = readRecoverySlots(store);
      const newestKeyBefore = before.length > 0 ? before[0].key : null;
      const w = writeRecoveryCopy(store, fx(day), 'm1');
      const after = readRecoverySlots(store);
      steps.push(`${day}:${w.ok ? w.generations : 'x'}:${after.map(s => `${s.key === KEY_A ? 'a' : 'b'}${s.header ? s.header.summary.day : '?'}#${s.header ? s.header.seq : '?'}`).join(',')}:${newestKeyBefore !== null && after[0].key === newestKeyBefore ? 'OVERWROTE-NEWEST' : 'ok'}`);
    });
    const want = ['5:1:a5#1:ok', '6:2:b6#2,a5#1:ok', '7:2:a7#3,b6#2:ok', '8:2:b8#4,a7#3:ok'];
    const resumed = loadRecoveryCopy(store);
    return (json(steps) === json(want) && dayOf(resumed) === 8 && resumed.generation === 'current' && Object.keys(store.data).length === 2) || json(steps);
  });
  check('v99mr_04_corrupt_current_falls_back', 'A newest copy that is cut short, garbled or not a save falls back to the copy before it — and says so', () => {
    const make = () => { const s = createV99MemoryStorage(); writeRecoveryCopy(s, fx(5), 'm1'); writeRecoveryCopy(s, fx(6), 'm1'); return s; };
    const outcomes = [
      (text: string) => text.slice(0, Math.floor(text.length / 2)),                 // a write that was cut short
      (text: string) => `${text.slice(0, text.indexOf('\n') + 1)}${'x'.repeat(text.length - text.indexOf('\n') - 1)}`, // right length, not JSON
      (text: string) => `${text.slice(0, text.indexOf('\n') + 1)}{"hello":"world"}`, // JSON, but not a save (and the wrong length)
    ].map(damage => {
      const store = make();
      store.data[KEY_B] = damage(store.data[KEY_B]);
      const resumed = loadRecoveryCopy(store);
      const card = describeRecoverySlots(store);
      return { ok: resumed.ok, day: dayOf(resumed), generation: resumed.generation, problems: resumed.problems.length, card: card ? `${card.usable}:${card.summary ? card.summary.day : '-'}:${card.olderCopy}` : 'none' };
    });
    const intact = loadRecoveryCopy(make());
    // A garbled body of the right length still has an intact header: the card trusts it, Resume finds out and falls back.
    return (outcomes.every(o => o.ok && o.day === 5 && o.generation === 'previous' && o.problems === 1) && outcomes[0].card === 'true:5:true' && outcomes[1].card === 'true:6:false' && outcomes[2].card === 'true:5:true'
      && dayOf(intact) === 6 && intact.generation === 'current') || json(outcomes);
  });
  check('v99mr_05_nothing_usable', 'When no copy can be read Resume fails cleanly (nothing thrown, reasons named) and the card only offers Discard', () => {
    const store = createV99MemoryStorage({ [KEY_A]: '{"version":1}\nnot a save', [KEY_B]: 'garbage' });
    const resumed = loadRecoveryCopy(store);
    const card = describeRecoverySlots(store);
    const cardView = card ? buildRecoveryCardView(card, 0) : null;
    const empty = createV99MemoryStorage();
    return (!resumed.ok && resumed.data === null && resumed.problems.length === 2 && card !== null && !card.usable && cardView !== null && !cardView.usable && cardView.headline.includes('cannot be read')
      && describeRecoverySlots(empty) === null && !loadRecoveryCopy(empty).ok && loadRecoveryCopy(null).ok === false && describeRecoverySlots(null) === null
      && describeRecoveryLoadFailure(resumed.problems).includes('could not be opened')) || json({ resumed: resumed.problems, card });
  });
  check('v99mr_06_quota_one_generation', 'No room for two copies: the write is retried once smaller — one generation, replaced in place, content untouched', () => {
    const one = buildRecoverySlotText(fx(5), 1, 'm1');
    if (!one) return 'fixture not buildable';
    const roomy = limited(Math.floor(one.text.length * 1.5)); // one copy fits, two do not
    const first = writeRecoveryCopy(roomy.storage, fx(5), 'm1');
    const second = writeRecoveryCopy(roomy.storage, fx(6), 'm1');
    const third = writeRecoveryCopy(roomy.storage, fx(7), 'm1');
    const resumed = loadRecoveryCopy(roomy.storage);
    const manual = prepareSaveLoadTransaction(JSON.stringify(fx(7), null, 2));
    return (first.ok && !first.retried && second.ok && second.retried && second.generations === 1 && third.ok && third.retried && Object.keys(roomy.data).length === 1
      && dayOf(resumed) === 7 && resumed.generation === 'current' && manual.data !== null && resumed.data !== null && sameMatch(resumed.data, manual.data)) || json({ first, second: { ...second, header: null }, keys: Object.keys(roomy.data) });
  });
  check('v99mr_07_quota_gives_up_keeps_copy', 'No room even for one: the write fails without throwing, the copy that was there stays loadable, and autosave pauses with one message', () => {
    const one = buildRecoverySlotText(fx(5), 1, 'm1');
    if (!one) return 'fixture not buildable';
    const tight = limited(one.text.length + 10);
    const first = writeRecoveryCopy(tight.storage, fx(5), 'm1');
    tight.data['other-feature'] = 'x'.repeat(2000); // something else filled the storage in the meantime
    const session = createMatchRecoverySession();
    session.lineageEpoch = 1; session.matchId = 'm1'; session.day = 5;
    const flush = (day: number) => flushMatchRecovery(session, { view: view(), epoch: 1, marker: `d${day}`, storage: () => tight.storage, build: () => fx(day) });
    const a = flush(6);
    const b = flush(7);
    const resumed = loadRecoveryCopy(tight.storage);
    const blocked = writeRecoveryCopy(hostile, fx(5), 'm1');
    const none = writeRecoveryCopy(null, fx(5), 'm1');
    return (first.ok && a.result !== null && !a.result.ok && a.result.reason === 'storage_full' && a.result.retried && !a.covered && !a.wrote && typeof a.notice === 'string' && a.notice.includes('paused') && a.notice.includes('day 5')
      && session.disabled && b.result === null && b.notice === null && !b.wrote && dayOf(resumed) === 5 && tight.data['other-feature'].length === 2000
      && !blocked.ok && blocked.reason === 'storage_full' && !none.ok && none.reason === 'no_storage' && describeRecoveryPaused('no_storage', null).includes('cannot work here')) || json({ a: a.result, notice: a.notice, b, day: dayOf(resumed) });
  });
  check('v99mr_08_off_touches_nothing', 'With the setting off nothing is built, read or written — and a throwing storage is never even asked for', () => {
    const c = counting();
    let builds = 0;
    let asked = 0;
    const session = createMatchRecoverySession();
    const off = flushMatchRecovery(session, { view: view({ enabled: false }), epoch: 1, marker: 'm', storage: () => { asked += 1; return c.storage; }, build: () => { builds += 1; return fx(5); } });
    const rival = flushMatchRecovery(session, { view: view({ currentTurn: 'ai' }), epoch: 1, marker: 'm', storage: () => { asked += 1; return c.storage; }, build: () => { builds += 1; return fx(5); } });
    const before = json(session);
    const on = flushMatchRecovery(session, { view: view(), epoch: 1, marker: 'm', storage: () => { asked += 1; return c.storage; }, build: () => { builds += 1; return fx(5); } });
    return (!off.covered && !off.wrote && !rival.covered && !rival.wrote && before === json(createMatchRecoverySession()) && on.wrote && on.covered && builds === 1 && asked === 1 && c.calls.set === 1 && Object.keys(c.data).length === 1
      && recoveryStatusOf(createMatchRecoverySession(), false, 1).state === 'off') || json({ off, rival, builds, asked, calls: c.calls });
  });
  check('v99mr_09_v98_save_in_slot_loads', 'A save file exactly as V9.8 wrote it (indented, stamped 9.6.0, no header), placed in the slot, is offered and loads', () => {
    const v98 = fx(6);
    const text = JSON.stringify({ ...v98, metadata: { ...v98.metadata, gameVersion: '9.6.0', saveDescription: 'Manual Save Day 6' } }, null, 2);
    const store = createV99MemoryStorage({ [KEY_B]: text });
    const parsed = parseRecoverySlotText(text);
    const card = describeRecoverySlots(store);
    const resumed = loadRecoveryCopy(store);
    const viaFile = prepareSaveLoadTransaction(text);
    // The next autosave of the resumed match starts its own line of copies and replaces the bare save.
    const next = writeRecoveryCopy(store, fx(7), 'm-after');
    return (parsed !== null && parsed.header === null && parsed.body === text && card !== null && card.usable && card.summary !== null && card.summary.day === 6 && card.savedAt === v98.metadata.timestamp
      && resumed.ok && resumed.header === null && dayOf(resumed) === 6 && resumed.report !== null && resumed.report.sourceVersion === '9.6.0' && viaFile.data !== null && resumed.data !== null
      && sameMatch(resumed.data, viaFile.data) && next.ok && next.generations === 1 && Object.keys(store.data).length === 1 && dayOf(loadRecoveryCopy(store)) === 7) || json({ card, problems: resumed.problems, keys: Object.keys(store.data) });
  });
  check('v99mr_10_new_match_replaces_old_copies', 'A match started (or loaded) over the stored one replaces its copies — the old match never lingers as the "previous" generation', () => {
    const store = createV99MemoryStorage();
    writeRecoveryCopy(store, fx(9), 'old');
    writeRecoveryCopy(store, fx(10), 'old');
    const first = writeRecoveryCopy(store, fx(1), 'new');
    const afterFirst = readRecoverySlots(store).map(s => (s.header ? `${s.header.matchId}:${s.header.summary.day}:${s.header.seq}` : '?'));
    const second = writeRecoveryCopy(store, fx(2), 'new');
    const afterSecond = readRecoverySlots(store).map(s => (s.header ? `${s.header.matchId}:${s.header.summary.day}:${s.header.seq}` : '?'));
    return (first.ok && first.generations === 1 && json(afterFirst) === json(['new:1:1']) && second.ok && second.generations === 2 && json(afterSecond) === json(['new:2:2', 'new:1:1'])) || json({ afterFirst, afterSecond });
  });
  check('v99mr_11_clear_removes_only_its_keys', 'Clearing removes both copies and nothing else; it never throws', () => {
    const store = createV99MemoryStorage({ 'aussie-adventure.v99.profile-settings': '{"version":1,"settings":{}}', 'aussie-adventure.v98.campaign': 'kept' });
    writeRecoveryCopy(store, fx(5), 'm1');
    writeRecoveryCopy(store, fx(6), 'm1');
    const had = Object.keys(store.data).length;
    const cleared = clearRecoveryCopies(store);
    return (had === 4 && cleared && json(Object.keys(store.data).sort()) === json(['aussie-adventure.v98.campaign', 'aussie-adventure.v99.profile-settings']) && describeRecoverySlots(store) === null
      && clearRecoveryCopies(null) === false && clearRecoveryCopies(hostile) === false && MATCH_RECOVERY_SLOT_KEYS.length === 2 && MATCH_RECOVERY_SLOT_KEYS.every(k => k.startsWith('aussie-adventure.v99.recovery.'))) || json(Object.keys(store.data));
  });
  check('v99mr_12_finished_match_not_stored_or_offered', 'A finished match is never stored as "in progress" and never offered for Resume', () => {
    const ended = withState(fx(30), { matchEnd: buildMatchEndRecord('day_limit', 'player', 30) });
    const endScreen = withState(fx(30), { gameMode: 'end' });
    const store = createV99MemoryStorage();
    const a = writeRecoveryCopy(store, ended, 'm1');
    const b = writeRecoveryCopy(store, endScreen, 'm1');
    // … and one put there by hand is refused at Resume and described as unusable.
    const planted = createV99MemoryStorage({ [KEY_A]: JSON.stringify(endScreen) });
    const resumed = loadRecoveryCopy(planted);
    const card = describeRecoverySlots(planted);
    return (!a.ok && a.reason === 'not_a_live_match' && !b.ok && Object.keys(store.data).length === 0 && describeRecoveryBundle(ended) === null && describeRecoveryBundle(endScreen) === null && describeRecoveryBundle(fx(30)) !== null
      && !resumed.ok && resumed.problems.join(' ').includes('already over') && card !== null && !card.usable
      && [null, undefined, 'x', 5, [], {}, { gameState: {}, player: {} }, { gameState: { day: 'x' }, player: {} }].every(v => describeRecoveryBundle(v) === null)) || json({ a, b, problems: resumed.problems, card });
  });
  check('v99mr_13_campaign_chapter_round_trip', 'A campaign chapter in progress is stored as its campaign bundle: Resume brings back the chapter, and the card names it', () => {
    const bundle = createCampaignSaveFixture('mid_chapter_4');
    const store = createV99MemoryStorage();
    const written = writeRecoveryCopy(store, bundle, 'chapter');
    const resumed = loadRecoveryCopy(store);
    const card = describeRecoverySlots(store);
    const want = bundle.campaign;
    const got = resumed.data ? resumed.data.campaign : undefined;
    const plain = describeRecoveryBundle(fx(5));
    const cardText = card ? buildRecoveryCardView(card, 0).headline : '';
    return (written.ok && resumed.ok && want !== undefined && got !== undefined && v99StableStringify(got) === v99StableStringify(want) && want.chapterStatus === 'playing'
      && extractCampaignFromSave(resumed.data, { rivalryCampaignEnabled: true }) !== null && card !== null && card.summary !== null && card.summary.campaignChapter === want.chapterIndex + 1
      && cardText.includes(`Campaign chapter ${want.chapterIndex + 1}`) && plain !== null && plain.campaignChapter === null) || json({ written: written.reason, problems: resumed.problems, card });
  });
  check('v99mr_14_header_sanitiser', 'A header is accepted only when every field is well-formed; anything else reads as a bare save, never as a wrong card', () => {
    const good = buildRecoverySlotText(fx(5), 3, 'm1');
    if (!good) return 'fixture not buildable';
    const h = good.header;
    const bad: unknown[] = [null, 5, 'x', [], {}, { ...h, version: 2 }, { ...h, seq: -1 }, { ...h, seq: 'three' }, { ...h, savedAt: NaN }, { ...h, bytes: null }, { ...h, matchId: '' }, { ...h, matchId: 'x'.repeat(65) }, { ...h, marker: 7 },
      { ...h, summary: null }, { ...h, summary: { ...h.summary, day: 0 } }, { ...h, summary: { ...h.summary, cash: 'lots' } }, { ...h, summary: { ...h.summary, yourTurn: 'yes' } }, { ...h, summary: { ...h.summary, mode: 5 } }];
    const accepted = bad.filter(v => sanitizeRecoveryHeader(v) !== null).length;
    const again = sanitizeRecoveryHeader(JSON.parse(json(h)));
    const longLine = parseRecoverySlotText(`${'{"a":"'}${'x'.repeat(3000)}"}\nbody`);
    return (accepted === 0 && json(again) === json(h) && parseRecoverySlotText('') === null && parseRecoverySlotText(null) === null && parseRecoverySlotText(42) === null
      && longLine !== null && longLine.header === null && json(parseRecoverySlotText('{"version":1}\nrest')) === json({ header: null, body: '{"version":1}\nrest' })) || `accepted ${accepted} malformed headers`;
  });

  // ---- When a copy may be written ---------------------------------------------------------------------------------------
  check('v99mr_15_write_only_on_players_turn', 'A copy is written only on the player\'s own turn of a running match: never during a rival\'s turn, on the menu, after the end, in a replay or in the guided first match', () => {
    const rows: [string, Partial<RecoveryWriteView>, boolean][] = [
      ['your turn, solo rival mode', {}, true],
      ['single player', { selectedMode: 'single' }, true],
      ['scenario, your turn', { selectedMode: 'scenario' }, true],
      ['setting off', { enabled: false }, false],
      ['rival\'s turn', { currentTurn: 'ai' }, false],
      ['rival thinking', { isAiThinking: true }, false],
      ['turn handed back but the rival is still finishing', { currentTurn: 'player', isAiThinking: true }, false],
      ['main menu', { gameMode: 'menu' }, false],
      ['result screen', { gameMode: 'end' }, false],
      ['end record written, screen not switched yet', { matchEnded: true }, false],
      ['isolated replay', { replayActive: true }, false],
      ['guided first match', { firstRunActive: true }, false],
      ['paused for the session', { sessionDisabled: true }, false],
      ['team mode, your turn', { selectedMode: 'team_human_ai_vs_ai_ai', currentActorId: 'player' }, true],
      ['team mode, a teammate\'s turn', { selectedMode: 'team_human_ai_vs_ai_ai', currentActorId: 'ally_ai' }, false],
      ['team mode, an opponent thinking', { selectedMode: 'team_human_ai_vs_ai_ai', currentActorId: 'ai', isAiThinking: true }, false],
      ['simulation, between two AI turns', { selectedMode: 'team_ai_vs_ai', currentActorId: 'ai' }, true],
      ['simulation, an AI moving', { selectedMode: 'team_ai_vs_ai', currentActorId: 'ai', isAiThinking: true }, false],
    ];
    const wrong = rows.filter(([, over, want]) => recoveryWriteAllowed(view(over)) !== want).map(([label]) => label);
    const agrees = saveTimingForTurn({ gameMode: 'game', selectedMode: 'ai', currentTurn: 'ai', isAiThinking: true }) === 'after_rival_turn' && !recoveryWriteAllowed(view({ currentTurn: 'ai', isAiThinking: true }));
    return (wrong.length === 0 && agrees) || `wrong: ${wrong.join(' | ')}`;
  });
  check('v99mr_16_once_per_position', 'The same position is written once; a moved position is written again; a new match (epoch) is a new position', () => {
    const c = counting();
    const session = createMatchRecoverySession();
    const flush = (epoch: number, marker: string, day: number) => flushMatchRecovery(session, { view: view(), epoch, marker, storage: () => c.storage, build: () => fx(day) });
    const a = flush(1, 'p1', 5);
    const again = flush(1, 'p1', 5);
    const moved = flush(1, 'p2', 5);
    const lineage = session.matchId;
    const newMatch = flush(2, 'p2', 1);
    const kept = readRecoverySlots(c.storage).map(s => (s.header ? s.header.summary.day : -1));
    return (a.wrote && a.covered && !again.wrote && again.covered && moved.wrote && c.calls.set === 3 && newMatch.wrote && session.matchId !== lineage && session.lineageEpoch === 2 && json(kept) === json([1])
      && recoveryStatusOf(session, true, 2).state === 'saved' && recoveryStatusOf(session, true, 2).day === 1 && recoveryStatusOf(session, true, 3).state === 'waiting') || json({ sets: c.calls.set, kept, session });
  });
  check('v99mr_17_rival_turn_keeps_last_copy', 'During the rival\'s turn nothing is written: the copy stays the player\'s turn as they left it — which covers everything they did, unless their last move was not stored yet', () => {
    const c = counting();
    const session = createMatchRecoverySession();
    const rival = view({ currentTurn: 'ai', isAiThinking: true });
    const mine = flushMatchRecovery(session, { view: view(), epoch: 1, marker: 'my-turn', storage: () => c.storage, build: () => fx(4) });
    const setsAfterMine = c.calls.set;
    let rivalBuilds = 0;
    const rivalMoved = flushMatchRecovery(session, { view: rival, epoch: 1, marker: 'rival-acted', storage: () => c.storage, build: () => { rivalBuilds += 1; return withState(fx(4), { currentTurn: 'ai' }); } });
    const resumed = loadRecoveryCopy(c.storage);
    // The player moves once more, but that copy is not made (the page dies before the moment has passed): not covered.
    const notStored = flushMatchRecovery(session, { view: view(), epoch: 1, marker: 'my-last-move', storage: () => c.storage, build: () => null });
    const rivalAfter = flushMatchRecovery(session, { view: rival, epoch: 1, marker: 'rival-acted', storage: () => c.storage, build: () => { rivalBuilds += 1; return fx(4); } });
    // A match that was loaded in the middle of a rival's turn has no copy of its own yet.
    const otherMatch = flushMatchRecovery(session, { view: rival, epoch: 2, marker: 'rival-acted', storage: () => c.storage, build: () => { rivalBuilds += 1; return fx(4); } });
    return (mine.wrote && c.calls.set === setsAfterMine && rivalBuilds === 0 && rivalMoved.covered && !rivalMoved.wrote && dayOf(resumed) === 4
      && resumed.data !== null && resumed.data.gameState.currentTurn !== 'ai' && resumed.header !== null && resumed.header.summary.yourTurn
      && !notStored.covered && !notStored.wrote && !rivalAfter.covered && !otherMatch.covered
      && recoveryCoverageOf(session, 1, '1|rival-acted', false) === 'earlier' && recoveryCoverageOf(session, 1, '1|my-last-move', true) === 'exact' && recoveryCoverageOf(session, 2, '2|x', false) === 'none'
      && recoveryCoverageOf({ ...session, playerMarker: session.lastMarker }, 1, '1|rival-acted', false) === 'turn' && recoveryCoverageOf({ ...session, disabled: true }, 1, session.lastMarker, true) === 'earlier') || json({ sets: c.calls.set, rivalBuilds, rivalMoved, notStored, rivalAfter, otherMatch, session });
  });
  check('v99mr_18_turn_key_and_marker', 'One key per hand-back (per day in the simulation); the position marker moves with every action point spent, trip and trade (what it cannot see is covered by v99mr_28 and v99mr_29)', () => {
    const gs = { day: 4, turnCounter: 6, currentTurn: 'player', currentActorId: 'player', selectedMode: 'ai' };
    const p = { money: 1200, actionsUsedThisTurn: 1, currentRegion: 'NSW', inventory: ['Opals'] };
    const base = recoveryPositionMarker(gs, p);
    const variants = [recoveryPositionMarker({ ...gs, day: 5 }, p), recoveryPositionMarker({ ...gs, turnCounter: 7 }, p), recoveryPositionMarker({ ...gs, currentTurn: 'ai' }, p), recoveryPositionMarker(gs, { ...p, money: 1100 }),
      recoveryPositionMarker(gs, { ...p, actionsUsedThisTurn: 2 }), recoveryPositionMarker(gs, { ...p, currentRegion: 'VIC' }), recoveryPositionMarker(gs, { ...p, inventory: [] }), recoveryPositionMarker({ ...gs, currentActorId: 'ally_ai' }, p)];
    const sim = { ...gs, selectedMode: 'team_ai_vs_ai' };
    return (new Set([base, ...variants]).size === variants.length + 1 && recoveryPositionMarker(gs, { ...p }) === base && recoveryTurnKey(1, gs) === '1:4:6' && recoveryTurnKey(2, gs) !== recoveryTurnKey(1, gs)
      && recoveryTurnKey(1, { ...gs, turnCounter: 7 }) !== recoveryTurnKey(1, gs) && recoveryTurnKey(1, sim) === recoveryTurnKey(1, { ...sim, turnCounter: 9 }) && recoveryTurnKey(1, sim) !== recoveryTurnKey(1, { ...sim, day: 5 })
      && recoveryPositionMarker({}, null) === recoveryPositionMarker({}, undefined)) || json({ base, variants });
  });
  check('v99mr_19_resume_adopts_lineage', 'After Resume the loaded position counts as stored (no rewrite), and the next turn\'s copy joins the same line of two generations', () => {
    const store = createV99MemoryStorage();
    writeRecoveryCopy(store, fx(5), 'm1');
    writeRecoveryCopy(store, fx(6), 'm1');
    const resumed = loadRecoveryCopy(store);
    if (!resumed.ok || !resumed.data) return json(resumed.problems);
    const session = createMatchRecoverySession(); // a fresh page: the epoch counter starts again
    adoptRecoveryLineage(session, resumed.header, 1, resumed.data);
    let builds = 0;
    const samePlace = flushMatchRecovery(session, { view: view(), epoch: 1, marker: recoveryPositionMarker(resumed.data.gameState, resumed.data.player), storage: () => store, build: () => { builds += 1; return fx(6); } });
    const nextTurn = flushMatchRecovery(session, { view: view(), epoch: 1, marker: 'day-7', storage: () => store, build: () => { builds += 1; return fx(7); } });
    const kept = readRecoverySlots(store).map(s => (s.header ? `${s.header.matchId}:${s.header.summary.day}:${s.header.seq}` : '?'));
    return (session.matchId === 'm1' && session.lastTurnKey === recoveryTurnKey(1, resumed.data.gameState) && samePlace.covered && !samePlace.wrote && nextTurn.wrote && builds === 1
      && json(kept) === json(['m1:7:3', 'm1:6:2']) && recoveryStatusOf(session, true, 1).day === 7) || json({ kept, builds, session });
  });
  check('v99mr_20_forget_and_pause_lift', 'Forgetting the copy (match over, Discard) resets what the session knows; a pause stays until the setting is switched on again', () => {
    const session = createMatchRecoverySession();
    const store = createV99MemoryStorage();
    flushMatchRecovery(session, { view: view(), epoch: 1, marker: 'a', storage: () => store, build: () => fx(5) });
    session.disabled = true;
    const paused = recoveryStatusOf(session, true, 1);
    forgetRecoveryCopy(session);
    const after = recoveryStatusOf(session, true, 1);
    return (paused.state === 'paused' && paused.day === 5 && session.disabled && session.lastMarker === '' && session.matchId === '' && session.lineageEpoch === -1 && after.state === 'paused' && after.day === null
      && recoveryStatusOf({ ...session, disabled: false }, true, 1).state === 'waiting') || json({ paused, after, session });
  });

  // ---- What the player is told ------------------------------------------------------------------------------------------
  check('v99mr_21_age_text', '"Saved … ago" is worked out from a clock that is passed in, in plain words', () => {
    const t = 1700000000000;
    const rows: [number, number, string][] = [[t, t, 'just now'], [t, t + 59000, 'just now'], [t, t + 60000, '1 minute ago'], [t, t + 3 * 60000, '3 minutes ago'], [t, t + 3600000, '1 hour ago'], [t, t + 5 * 3600000, '5 hours ago'],
      [t, t + 86400000, '1 day ago'], [t, t + 3 * 86400000, '3 days ago'], [t, t - 5000, 'just now'], [0, t, 'at an unknown time'], [NaN, t, 'at an unknown time'], [t, NaN, 'at an unknown time']];
    const wrong = rows.filter(([savedAt, now, want]) => describeRecoveryAge(savedAt, now) !== want).map(([savedAt, now]) => `${now - savedAt}→${describeRecoveryAge(savedAt, now)}`);
    return wrong.length === 0 || wrong.join(' | ');
  });
  check('v99mr_22_card_text', 'The card says the day, the cash, the mode and how old the copy is; the timestamp is only ever shown', () => {
    const bundle = fx(4, { money: 1250 });
    const store = createV99MemoryStorage();
    writeRecoveryCopy(store, bundle, 'm1');
    const card = describeRecoverySlots(store);
    if (!card) return 'no card';
    const v = buildRecoveryCardView(card, Number(bundle.metadata.timestamp) + 3 * 60000);
    const team = describeRecoveryBundle(fx(4, { mode: 'team_human_ai_vs_ai_ai' }));
    const rivalTurn = describeRecoveryBundle(withState(fx(4), { currentTurn: 'ai' }));
    const rivalCard = rivalTurn ? buildRecoveryCardView({ usable: true, savedAt: 0, summary: rivalTurn, olderCopy: true, copies: 2 }, 0) : null;
    const resumed = loadRecoveryCopy(store);
    const labels = ['single', 'ai', 'grand_tour', 'team_human_ai_vs_ai_ai', 'team_ai_vs_ai', 'scenario', 'nonsense', undefined].map(recoveryModeLabel);
    return (v.usable && v.title === 'Resume match' && v.headline === 'Day 4 of 30 · $1,250 · AI Opponent' && v.detail === 'Fixture Player in NSW · autosaved 3 minutes ago' && v.note === null
      && team !== null && recoveryModeLabel(team.mode).startsWith('Team') && team.yourTurn && rivalTurn !== null && !rivalTurn.yourTurn && rivalCard !== null && rivalCard.detail.includes("rival's turn") && rivalCard.note !== null
      && resumed.data !== null && json(resumed.data).includes('"timestamp":1700000240000') && !json(resumed.data.gameState).includes('savedAt') && !json(resumed.data.gameState).includes('1700000240000')
      && new Set(labels).size === 7 && labels[6] === 'Match') || json({ v, rivalCard });
  });
  check('v99mr_23_card_buttons', 'The card has a working Resume and a two-step Discard; an unreadable copy offers Discard only', () => {
    const calls: string[] = [];
    const handlers = { onResume: () => calls.push('resume'), onAskDiscard: () => calls.push('ask'), onDiscard: () => calls.push('discard'), onKeep: () => calls.push('keep') };
    const good: MatchRecoveryCardView = { title: 'Resume match', headline: 'Day 4 of 30 · $1,250 · AI Opponent', detail: 'Matilda in NSW · autosaved just now', note: null, usable: true };
    const idle = V99ResumeMatchCardBody({ view: good, isDark: true, confirmingDiscard: false, ...handlers });
    const asking = V99ResumeMatchCardBody({ view: good, isDark: false, confirmingDiscard: true, ...handlers });
    const broken = V99ResumeMatchCardBody({ view: { ...good, usable: false }, isDark: true, confirmingDiscard: false, ...handlers });
    const pressed = [press(idle, 'v99-resume-match'), press(idle, 'v99-resume-discard'), press(asking, 'v99-resume-discard-confirm'), press(asking, 'v99-resume-discard-keep')];
    return (pressed.every(Boolean) && json(calls) === json(['resume', 'ask', 'discard', 'keep']) && byTestId(idle, 'v99-resume-discard-confirm').length === 0 && byTestId(asking, 'v99-resume-match').length === 0
      && byTestId(broken, 'v99-resume-match').length === 0 && byTestId(broken, 'v99-resume-discard').length === 1 && v99ElementText(idle).includes('Day 4 of 30') && v99ElementText(asking).includes('cannot be brought back')
      && byTestId(idle, 'v99-resume-card').length === 1) || json({ pressed, calls });
  });
  check('v99mr_24_leave_wording', '"Leave match" with autosave on says the match can be resumed from the menu; with it off the question is unchanged', () => {
    const prompt = describeLeaveMatch({ day: 6, totalDays: 30, unsavedProgress: true, rivalTurn: false, firstRunActive: false, campaignChapter: 2 });
    const none = describeLeaveMatchWithRecovery(prompt, 'none', null);
    const exact = describeLeaveMatchWithRecovery(prompt, 'exact', 6);
    const earlier = describeLeaveMatchWithRecovery(prompt, 'earlier', 5);
    const earlierUnknown = describeLeaveMatchWithRecovery(prompt, 'earlier', null);
    const turn = describeLeaveMatchWithRecovery(prompt, 'turn', 6);
    const turnText = turn.lines.join(' ');
    const exactText = exact.lines.join(' ');
    return (none === prompt && exact.lines.length === prompt.lines.length && exact.lines[0] === prompt.lines[0] && !exactText.includes('lost unless you save first') && exactText.includes('Resume match on the main menu')
      && exact.leaveLabel !== prompt.leaveLabel && exact.leaveLabel.includes('autosave') && exact.saveLabel === prompt.saveLabel && exactText.includes('chapter 2 of your campaign')
      && prompt.lines[2].includes('or load your save to carry on from here') && !exactText.includes('load your save') && exactText.includes('Resume match carries on from here instead') && earlier.lines[3] === prompt.lines[2]
      && earlier.lines.length === prompt.lines.length + 1 && earlier.lines[1] === prompt.lines[1] && earlier.lines[2].includes('day 5') && earlier.lines[2].includes('Resume match') && earlier.leaveLabel === prompt.leaveLabel
      && earlierUnknown.lines[2].includes('your last turn') && prompt.lines.length === 3
      && turn.lines.length === prompt.lines.length && !turnText.includes('lost unless you save first') && turnText.includes('your turn on day 6') && turnText.includes('rival plays its turn again') && turn.leaveLabel === exact.leaveLabel) || json({ exact, earlier, turn });
  });
  check('v99mr_25_save_load_line', 'The Save / Load dialog has one autosave line: off → "turn it on"; on → where the copy stands; paused → say so', () => {
    const t = 1700000000000;
    const off = describeAutosaveLine({ state: 'off', day: null, savedAt: null, generations: 0 }, true, t);
    const waiting = describeAutosaveLine({ state: 'waiting', day: null, savedAt: null, generations: 0 }, true, t);
    const saved = describeAutosaveLine({ state: 'saved', day: 4, savedAt: t - 120000, generations: 2 }, true, t);
    const menu = describeAutosaveLine({ state: 'waiting', day: null, savedAt: null, generations: 0 }, false, t);
    const paused = describeAutosaveLine({ state: 'paused', day: 3, savedAt: t, generations: 1 }, true, t);
    let enabled = 0;
    const offTree = V99AutosaveLine({ view: off, onEnable: () => { enabled += 1; } });
    const onTree = V99AutosaveLine({ view: saved, onEnable: () => { enabled += 1; } });
    const pressedOff = press(offTree, 'v99-autosave-enable');
    return (off.text === 'Autosave is off —' && off.actionLabel === 'turn it on' && off.tone === 'off' && pressedOff && enabled === 1 && v99ElementText(offTree).includes('Autosave is off') && v99ElementText(offTree).includes('turn it on')
      && byTestId(onTree, 'v99-autosave-enable').length === 0 && saved.text.includes('latest copy: day 4, 2 minutes ago') && saved.actionLabel === null && waiting.text.includes('start of each of your turns')
      && menu.text.includes('Resume match') && paused.tone === 'paused' && paused.text.includes('paused') && paused.text.includes('day 3')
      && describeMatchSavesNote(false) === 'Match saves remain a manual JSON download and load.' && describeMatchSavesNote(true).includes('Autosave & Resume') && describeMatchSavesNote(true).includes('manual JSON download')) || json({ off, saved, menu, paused });
  });
  check('v99mr_27_whose_turn_and_simulation', 'Whose turn a stored match is on is read from the match itself; the simulation is copied between two AI turns, once per day', () => {
    const rows: [RecoveryGameStateView, boolean][] = [
      [{ selectedMode: 'ai', currentTurn: 'player' }, true], [{ selectedMode: 'ai', currentTurn: 'ai' }, false], [{ selectedMode: 'ai', currentTurn: 'player', isAiThinking: true }, false],
      [{ selectedMode: 'single', currentTurn: 'player' }, true], [{ selectedMode: 'grand_tour', currentTurn: 'ai' }, false], [{}, true],
      [{ selectedMode: 'team_human_ai_vs_ai_ai', currentActorId: 'player', currentTurn: 'ai' }, true], [{ selectedMode: 'team_human_ai_vs_ai_ai', currentActorId: 'ally_ai', currentTurn: 'player' }, false],
      [{ selectedMode: 'team_ai_vs_ai', currentActorId: 'player', currentTurn: 'player' }, false],
    ];
    const wrong = rows.filter(([gs, want]) => recoveryIsPlayersTurn(gs) !== want).map(([gs]) => json(gs));
    // The simulation: allowed between two AI turns, refused while one moves; the copy describes itself without a "rival's turn" remark.
    const c = counting();
    const session = createMatchRecoverySession();
    const sim = (over: Partial<RecoveryWriteView>) => view({ selectedMode: 'team_ai_vs_ai', currentActorId: 'ai', currentTurn: 'ai', ...over });
    const simBundle = withState(fx(3, { mode: 'team_ai_vs_ai' }), { currentActorId: 'ai', currentTurn: 'ai' });
    const moving = flushMatchRecovery(session, { view: sim({ isAiThinking: true }), epoch: 1, marker: 'd3-a', storage: () => c.storage, build: () => simBundle });
    const between = flushMatchRecovery(session, { view: sim({}), epoch: 1, marker: 'd3-b', storage: () => c.storage, build: () => simBundle });
    const card = describeRecoverySlots(c.storage);
    const text = card ? buildRecoveryCardView(card, 0) : null;
    return (wrong.length === 0 && !moving.wrote && !moving.covered && between.wrote && c.calls.set === 1 && card !== null && card.summary !== null && !card.summary.yourTurn
      && text !== null && text.headline.includes('Team: AI + AI vs AI + AI') && !text.detail.includes("rival's turn") && dayOf(loadRecoveryCopy(c.storage)) === 3
      && sanitizeRecoverySummary({ day: 3, totalDays: 30, cash: 5, mode: 'ai', playerName: 'A', region: 'NSW', yourTurn: true }) !== null && sanitizeRecoverySummary({ day: 3, totalDays: 30, cash: 5, mode: 'ai', playerName: 'A', region: 'NSW' }) === null) || json({ wrong, moving, between, text });
  });
  // ---- What the position marker cannot see ------------------------------------------------------------------------------
  /** The same day, cash, region, goods and actions as `bundle` — only a decision that costs nothing has been taken (regional standing moved). */
  const decided = (bundle: SaveGameData): SaveGameData => withState(bundle, { standingPerActor: { player: { TAS: 6 } } });
  const standingOf = (r: MatchRecoveryLoadResult): number => {
    const gsLoaded = r.data ? (r.data.gameState as unknown as { standingPerActor?: { player?: { TAS?: number } } }) : null;
    if (!gsLoaded) return -1;
    return gsLoaded.standingPerActor && gsLoaded.standingPerActor.player ? Number(gsLoaded.standingPerActor.player.TAS ?? 0) : 0;
  };
  check('v99mr_28_forced_flush_stores_unmoved_position', 'A decision that costs nothing moves no part of the position marker: page hidden, page closed and "Leave match" (force) store that moment all the same — and only then is it "covered"', () => {
    const c = counting();
    const session = createMatchRecoverySession();
    const before = fx(2);
    const after = decided(fx(2));
    const marker = recoveryPositionMarker(before.gameState, before.player);
    if (recoveryPositionMarker(after.gameState, after.player) !== marker) return 'fixture: the decision moved the marker';
    let builds = 0;
    const flush = (bundle: SaveGameData, over: Partial<RecoveryFlushInput> = {}) => flushMatchRecovery(session, { view: view(), epoch: 1, marker, storage: () => c.storage, build: () => { builds += 1; return bundle; }, ...over });
    const first = flush(before);
    const unforced = flush(after);                       // the marker did not move: by itself this writes nothing …
    const stale = standingOf(loadRecoveryCopy(c.storage)); // … and the stored copy does not hold the decision
    const forced = flush(after, { force: true });        // the page is hidden / closed, "Leave match" was opened
    const fresh = loadRecoveryCopy(c.storage);
    const setsAfterForced = c.calls.set;
    // Force never overrides "may a copy be written now": not during the rival's turn, not with the setting off.
    const rival = flush(after, { force: true, view: view({ currentTurn: 'ai', isAiThinking: true }) });
    const off = flush(after, { force: true, view: view({ enabled: false }) });
    return (first.wrote && !unforced.wrote && unforced.covered && stale === 0 && forced.wrote && forced.covered && standingOf(fresh) === 6 && fresh.generation === 'current' && forced.result !== null && forced.result.generations === 2
      && builds === 2 && setsAfterForced === 2 && !rival.wrote && rival.covered && !off.wrote && !off.covered && c.calls.set === 2 && builds === 2) || json({ first: first.wrote, unforced, stale, forced: forced.wrote, fresh: standingOf(fresh), builds, sets: c.calls.set, rival, off });
  });
  check('v99mr_29_unstored_change_is_not_covered', 'Match state that changed behind an unmoved position (dirty) is not "covered" until it is written: the turn copy writes it, and until then the browser warning and the honest "Leave match" wording stay', () => {
    const c = counting();
    const session = createMatchRecoverySession();
    const before = fx(2);
    const marker = recoveryPositionMarker(before.gameState, before.player);
    const mine = (bundle: SaveGameData | null) => flushMatchRecovery(session, { view: view(), epoch: 1, marker, storage: () => c.storage, build: () => bundle });
    const rivalTurn = () => flushMatchRecovery(session, { view: view({ currentTurn: 'ai', isAiThinking: true }), epoch: 1, marker: 'rival-acted', storage: () => c.storage, build: () => null });
    const first = mine(before);
    const cleanExact = recoveryCoverageOf(session, 1, session.lastMarker, false);
    const cleanRival = rivalTurn();
    session.dirty = true; // what the live hook notes when a match-state object changed on the player's turn
    const dirtyExact = recoveryCoverageOf(session, 1, session.lastMarker, false);
    const dirtyWritable = recoveryCoverageOf(session, 1, session.lastMarker, true); // on the player's turn it will be written before anything is lost
    const dirtyRival = rivalTurn();                                                  // the turn was handed over before the copy was made
    const notBuilt = mine(null);                                                     // a copy that could not be built clears nothing
    const stillDirty = session.dirty;
    const written = mine(decided(fx(2)));                                            // the turn copy, no force: dirty is reason enough
    const afterWrite = { dirty: session.dirty, sets: c.calls.set, standing: standingOf(loadRecoveryCopy(c.storage)), rival: rivalTurn().covered, coverage: recoveryCoverageOf(session, 1, 'rival-acted', false) };
    const again = mine(decided(fx(2)));                                              // … and once written it is not written again
    session.dirty = true;
    const adopted = createMatchRecoverySession();
    adopted.dirty = true;
    adoptRecoveryLineage(adopted, null, 1, before);
    forgetRecoveryCopy(session);
    const dirtyOf = (x: MatchRecoverySession): boolean => x.dirty; // read through a call: the assignments above are not what forget / adopt leave behind
    const a = { gameState: {}, player: {}, parts: [1, 'x'] as readonly unknown[] };
    const same = [sameRecoveryState(a, { ...a }), sameRecoveryState(a, { ...a, parts: [1, 'x'] }), sameRecoveryState(null, null)];
    const differs = [sameRecoveryState(a, { ...a, gameState: {} }), sameRecoveryState(a, { ...a, player: {} }), sameRecoveryState(a, { ...a, parts: [1, 'y'] }), sameRecoveryState(a, { ...a, parts: [1] }), sameRecoveryState(a, null), sameRecoveryState(null, a)];
    return (first.wrote && cleanExact === 'exact' && cleanRival.covered && dirtyExact === 'earlier' && dirtyWritable === 'exact' && !dirtyRival.covered && !dirtyRival.wrote && !notBuilt.wrote && !notBuilt.covered && stillDirty
      && written.wrote && written.covered && !afterWrite.dirty && afterWrite.sets === 2 && afterWrite.standing === 6 && afterWrite.rival && afterWrite.coverage === 'turn' && !again.wrote && again.covered && c.calls.set === 2
      && !dirtyOf(session) && !dirtyOf(adopted) && !dirtyOf(createMatchRecoverySession()) && same.every(Boolean) && !differs.some(Boolean)) || json({ cleanExact, dirtyExact, dirtyWritable, dirtyRival, notBuilt, stillDirty, written: written.wrote, afterWrite, again, same, differs });
  });
  check('v99mr_33_what_the_live_hook_decides', 'The live wiring: page hidden / closed / "Leave match" always store the moment unless the newest copy was built from this very state; a changed state object on the player\'s turn is "not stored yet", a rival\'s changes and the simulation\'s are not', () => {
    const builderA = () => fx(2);
    const builderB = () => fx(2);
    const reasons: RecoveryFlushReason[] = ['hidden', 'unload', 'leave'];
    const forcedFirst = reasons.every(reason => recoveryFlushIsForced(reason, null, builderA));         // no copy from this session yet
    const forcedChanged = reasons.every(reason => recoveryFlushIsForced(reason, builderA, builderB));   // something a save holds changed since the copy
    const notTwice = reasons.every(reason => !recoveryFlushIsForced(reason, builderA, builderA));       // the copy was built from exactly this
    const turnNever = !recoveryFlushIsForced('turn', null, builderA) && !recoveryFlushIsForced('turn', builderA, builderB);
    const gs1 = {}; const gs2 = {}; const p1 = {}; const rival1 = {}; const rival2 = {};
    const copied: RecoveryStateParts = { gameState: gs1, player: p1, parts: [rival1] };
    const unstored = (over: Partial<RecoveryWriteView>, live: RecoveryStateParts, from: RecoveryStateParts | null = copied) => recoveryStateIsUnstored(view(over), from, live);
    const same = unstored({}, { gameState: gs1, player: p1, parts: [rival1] });
    const decided = unstored({}, { gameState: gs2, player: p1, parts: [rival1] });                        // a decision that costs nothing: a new gameState, the same marker
    const part = unstored({}, { gameState: gs1, player: p1, parts: [rival2] });
    const noCopyYet = unstored({}, { gameState: gs1, player: p1, parts: [rival1] }, null);
    const rivalMoving = unstored({ currentTurn: 'ai', isAiThinking: true }, { gameState: gs2, player: p1, parts: [rival2] });
    const teammate = unstored({ selectedMode: 'team_human_ai_vs_ai_ai', currentActorId: 'ally_ai' }, { gameState: gs2, player: p1, parts: [rival1] });
    const simulation = unstored({ selectedMode: 'team_ai_vs_ai' }, { gameState: gs2, player: p1, parts: [rival1] });
    const off = unstored({ enabled: false }, { gameState: gs2, player: p1, parts: [rival1] });
    const ended = unstored({ matchEnded: true }, { gameState: gs2, player: p1, parts: [rival1] });
    return (forcedFirst && forcedChanged && notTwice && turnNever && !same && decided && part && noCopyYet && !rivalMoving && !teammate && !simulation && !off && !ended)
      || json({ forcedFirst, forcedChanged, notTwice, turnNever, same, decided, part, noCopyYet, rivalMoving, teammate, simulation, off, ended });
  });
  check('v99mr_30_damaged_newest_copy_is_not_the_protected_one', 'After the newest copy went bad, the next write replaces IT and keeps the good copy before it — also when the browser has no room; Resume removes the copy it could not use', () => {
    const make = (damage: (text: string) => string) => { const s = createV99MemoryStorage(); writeRecoveryCopy(s, fx(5), 'm1'); writeRecoveryCopy(s, fx(6), 'm1'); s.data[KEY_B] = damage(s.data[KEY_B]); return s; };
    const cutShort = (text: string) => text.slice(0, Math.floor(text.length / 2));
    const garbled = (text: string) => `${text.slice(0, text.indexOf('\n') + 1)}${'x'.repeat(text.length - text.indexOf('\n') - 1)}`;
    const show = (s: V99StorageLike) => readRecoverySlots(s).map(slot => `${slot.key === KEY_A ? 'a' : 'b'}${slot.header ? slot.header.summary.day : '?'}#${slot.header ? slot.header.seq : '?'}${slot.intact ? '' : '!'}`).join(',');
    // 1. Room for two: the damaged newest copy (b, #2) is replaced; the good one (a, day 5) stays as the previous generation.
    const store = make(cutShort);
    const startedAs = show(store);
    const next = writeRecoveryCopy(store, fx(7), 'm1');
    const afterNext = show(store);
    // 2. The browser refuses every write: the good copy is still there and still opens.
    const full = make(cutShort);
    const frozen: V99StorageLike = { getItem: key => full.getItem(key), setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: key => full.removeItem(key) };
    const refused = writeRecoveryCopy(frozen, fx(7), 'm1');
    const afterRefused = loadRecoveryCopy(full);
    // 3. Room for one only: the damaged copy is given up and the good one is replaced in place by the new copy.
    const one = buildRecoverySlotText(fx(5), 1, 'm1');
    if (!one) return 'fixture not buildable';
    const tight = limited(Math.floor(one.text.length * 1.8), make(cutShort).data);
    const squeezed = writeRecoveryCopy(tight.storage, fx(7), 'm1');
    const afterSqueezed = show(tight.storage);
    // 4. Damage the length check cannot see (right length, not a save): Resume finds out, opens the earlier copy, and
    //    the unusable one is removed — so the next write keeps the copy that opened.
    const sly = make(garbled);
    const opened = loadRecoveryCopy(sly);
    dropRecoveryCopiesExcept(sly, opened.key);
    const afterDrop = show(sly);
    const afterSly = writeRecoveryCopy(sly, fx(7), 'm1');
    const slyEnd = show(sly);
    const untouched = make(cutShort);
    dropRecoveryCopiesExcept(untouched, null);
    dropRecoveryCopiesExcept(null, KEY_A);
    return (startedAs === 'b6#2!,a5#1' && next.ok && next.generations === 2 && !next.retried && afterNext === 'b7#3,a5#1' && dayOf(loadRecoveryCopy(store)) === 7
      && !refused.ok && refused.reason === 'storage_full' && afterRefused.ok && dayOf(afterRefused) === 5
      && squeezed.ok && squeezed.retried && squeezed.generations === 1 && afterSqueezed === 'a7#3' && dayOf(loadRecoveryCopy(tight.storage)) === 7
      && opened.ok && opened.key === KEY_A && opened.generation === 'previous' && afterDrop === 'a5#1' && afterSly.ok && afterSly.generations === 2 && slyEnd === 'b7#2,a5#1'
      && Object.keys(untouched.data).length === 2 && loadRecoveryCopy(createV99MemoryStorage()).key === null) || json({ startedAs, afterNext, next: next.generations, refused: refused.reason, afterRefused: dayOf(afterRefused), squeezed: { ok: squeezed.ok, retried: squeezed.retried, g: squeezed.generations }, afterSqueezed, afterDrop, slyEnd });
  });
  check('v99mr_31_match_end_clears_only_its_own_copies', 'A match that ends removes its own copies, not those of another match (the game open in a second tab); Discard removes everything', () => {
    const mine = buildRecoverySlotText(fx(9), 4, 'mine');
    const other = buildRecoverySlotText(fx(3), 2, 'other-tab');
    if (!mine || !other) return 'fixture not buildable';
    const bare = JSON.stringify(fx(6));
    const left = (s: { data: Record<string, string> }) => Object.keys(s.data).sort().map(k => (k === KEY_A ? 'a' : k === KEY_B ? 'b' : k)).join(',');
    const two = createV99MemoryStorage({ [KEY_A]: mine.text, [KEY_B]: other.text, 'aussie-adventure.v99.profile-settings': '{}' });
    const okMine = clearRecoveryCopies(two, 'mine');
    const afterMine = left(two);
    const stillThere = loadRecoveryCopy(two);
    const nobody = createV99MemoryStorage({ [KEY_A]: mine.text, [KEY_B]: other.text });
    clearRecoveryCopies(nobody, 'somebody-else');
    // A match resumed from a save without a header has '' as its match id: only such saves are its copies.
    const withBare = createV99MemoryStorage({ [KEY_A]: bare, [KEY_B]: other.text });
    clearRecoveryCopies(withBare, '');
    const both = createV99MemoryStorage({ [KEY_A]: mine.text, [KEY_B]: mine.text.replace('"seq":4', '"seq":3') });
    clearRecoveryCopies(both, 'mine');
    const all = createV99MemoryStorage({ [KEY_A]: mine.text, [KEY_B]: other.text, 'aussie-adventure.v99.profile-settings': '{}' });
    const okAll = clearRecoveryCopies(all);
    return (okMine && afterMine === 'aussie-adventure.v99.profile-settings,b' && stillThere.ok && stillThere.header !== null && stillThere.header.matchId === 'other-tab' && left(nobody) === 'a,b'
      && left(withBare) === 'b' && left(both) === '' && okAll && left(all) === 'aussie-adventure.v99.profile-settings' && clearRecoveryCopies(null, 'mine') === false) || json({ afterMine, nobody: left(nobody), withBare: left(withBare), both: left(both), all: left(all) });
  });
  check('v99mr_32_switching_off_removes_the_copies', 'Switching the setting off removes the stored copies (a match finished afterwards cannot come back as "Resume match") and says so only when there was one', () => {
    const store = createV99MemoryStorage({ 'aussie-adventure.v99.profile-settings': '{"version":1,"settings":{}}' });
    const session = createMatchRecoverySession();
    flushMatchRecovery(session, { view: view(), epoch: 1, marker: 'a', storage: () => store, build: () => fx(9) });
    flushMatchRecovery(session, { view: view(), epoch: 1, marker: 'b', storage: () => store, build: () => fx(9) });
    session.dirty = true;
    const stored = Object.keys(store.data).length;
    const had = switchOffMatchRecovery(session, store);
    const again = switchOffMatchRecovery(session, store);
    // Switched on again later: nothing is offered, and nothing of the old match is known.
    const card = describeRecoverySlots(store);
    return (stored === 3 && had && !again && json(Object.keys(store.data)) === json(['aussie-adventure.v99.profile-settings']) && card === null && json(session) === json(createMatchRecoverySession())
      && switchOffMatchRecovery(createMatchRecoverySession(), null) === false && switchOffMatchRecovery(createMatchRecoverySession(), hostile) === false
      && describeRecoverySwitchedOff(true).includes('copy of this match was removed') && describeRecoverySwitchedOff(true).includes('Save / Load') && describeRecoverySwitchedOff(false).includes('autosaved match was removed') && !describeRecoverySwitchedOff(false).includes('Save / Load')) || json({ stored, had, again, keys: Object.keys(store.data), session });
  });
  check('v99mr_26_defaults_and_scope', 'The feature is on by default (since V11.3), profile-scoped (never in a save) and the flush a component starts with does nothing', () => {
    const defaults = DEFAULT_GAME_SETTINGS as unknown as { readonly [key: string]: unknown };
    const bundle = fx(5);
    const validated = prepareSaveLoadTransaction(JSON.stringify({ ...bundle, gameSettings: { ...bundle.gameSettings, matchRecoveryEnabled: true } }));
    const carried = validated.data ? (validated.data.gameSettings as unknown as { readonly [key: string]: unknown }).matchRecoveryEnabled : 'no data';
    return (defaults.matchRecoveryEnabled === true && V95_PROFILE_SCOPED_SETTING_KEYS.includes('matchRecoveryEnabled') && V99_PERSISTED_PROFILE_SETTING_KEYS.includes('matchRecoveryEnabled')
      && carried === undefined && matchRecoveryNoFlush('unload') === false && MATCH_RECOVERY_SPECTATOR_DELAY_MS < 180 && MATCH_RECOVERY_TURN_DELAY_MS >= 200) || json({ carried });
  });

  // ---- Package W4B1 (leftover 3) ---------------------------------------------------------------------------------------
  check('v99mr_x01_settings_in_the_save_are_watched', "A choice that changes only the settings held in the save, or a \"Don't ask me again\" choice, is state the newest copy does not hold: the turn is not answered as covered until it is written", () => {
    const base: { aiPlayer: unknown; actorsById: unknown; teamsById: unknown; humanAutomations: unknown; gameSettings: unknown; dontAskAgain: unknown } = { aiPlayer: {}, actorsById: {}, teamsById: {}, humanAutomations: {}, gameSettings: { smartSettingsProfile: 'guided' }, dontAskAgain: { travel: false } };
    const gameState = {}, player = {};
    const parts = (over: Partial<typeof base> = {}): RecoveryStateParts => ({ gameState, player, parts: recoveryMatchParts({ ...base, ...over }) });
    const view: RecoveryWriteView = { enabled: true, sessionDisabled: false, replayActive: false, firstRunActive: false, matchEnded: false, gameMode: 'game', selectedMode: 'ai', currentTurn: 'player', currentActorId: 'player', isAiThinking: false };
    const copied = parts();
    const got = [
      recoveryStateIsUnstored(view, copied, parts()), recoveryStateIsUnstored(view, copied, parts({ gameSettings: { smartSettingsProfile: 'teaching' } })), recoveryStateIsUnstored(view, copied, parts({ dontAskAgain: { travel: true } })),
      recoveryStateIsUnstored(view, copied, parts({ aiPlayer: {} })), recoveryStateIsUnstored({ ...view, currentTurn: 'ai', currentActorId: 'ai' }, copied, parts({ gameSettings: {} })), recoveryStateIsUnstored({ ...view, enabled: false }, copied, parts({ gameSettings: {} }))
    ];
    const session = createMatchRecoverySession();
    session.matchId = 'm1'; session.lineageEpoch = 3; session.day = 4; session.lastMarker = '3|same'; session.playerMarker = '3|same';
    // while the rival moves (no copy may be written): a copy that holds everything covers the turn; one that does not, does not
    const clean = recoveryCoverageOf(session, 3, '3|rival-acted', false);
    session.dirty = true;
    const dirty = recoveryCoverageOf(session, 3, '3|rival-acted', false);
    return (got.join() === 'false,true,true,true,false,false' && recoveryMatchParts(base).length === 6 && recoveryMatchParts(base)[4] === base.gameSettings && recoveryMatchParts(base)[5] === base.dontAskAgain && clean === 'turn' && dirty === 'earlier') || json({ got, clean, dirty });
  });
  check('v99mr_x02_choices_wait_for_the_turn', "A side-panel choice (the State Capacity delivery approach) is made on the player's turn: it waits while a rival moves in a match the player plays, and never in a match the player only watches or outside a match", () => {
    const got = [matchChoiceWaitsForTurn('game', 'ai', false), matchChoiceWaitsForTurn('game', 'ai', true), matchChoiceWaitsForTurn('game', 'team_human_ai_vs_ai_ai', false), matchChoiceWaitsForTurn('game', 'team_ai_vs_ai', false), matchChoiceWaitsForTurn('menu', 'ai', false), matchChoiceWaitsForTurn('end', 'ai', false), matchChoiceWaitsForTurn('game', 'single', true)];
    return got.join() === 'true,false,true,false,false,false,false' || got.join();
  });
  // ---- W4A (final review) ----------------------------------------------------------------------------------------------
  check('v99mr_z01_no_line_while_off', 'f2-02: with autosave off the Save / Load dialog has no autosave line; waiting, saved and paused show it', () => {
    const got = [autosaveLineShown({ state: 'off' }), autosaveLineShown(null), autosaveLineShown({ state: 'waiting' }), autosaveLineShown({ state: 'saved' }), autosaveLineShown({ state: 'paused' })];
    return got.join() === 'false,false,true,true,true' || got.join();
  });
  return results;
}

