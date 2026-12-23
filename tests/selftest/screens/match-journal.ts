// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { AI_DIFFICULTY_PROFILES, CHARACTERS } from '../../../src/game/data/regions-challenges-goods';
import { RNG_STREAM_NAMES } from '../../../src/game/data/types';
import { createDefaultGameSettings } from '../../../src/game/data/default-settings';
import { globalRngRegistry, sanitizeGameSettings, WIN_METRIC_LABELS } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, V95_EXISTING_SUITES, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import { v99StableStringify, type V99StorageLike } from '../../../src/game/data/foundations-v99';
import {
  buildMatchEndRecord, MATCH_SEED_MAX, MATCH_SERIAL_STORAGE_KEY, type MatchEndCause, type MatchEndNames, type MatchEndWinner, type MetricOutcomeLike,
  readScenarioRecords, resolveMatchEndOutcome, sanitizeMatchSeed, SCENARIO_RECORD_STORAGE_KEY,
} from '../../../src/game/rival/match-flow';
import { PROFILE_SETTINGS_STORAGE_KEY, V99_PERSISTED_PROFILE_SETTING_KEYS } from '../../../src/game/saves/session-safety';
import {
  buildMatchJournalDraft, buildMatchJournalEndView, buildMatchJournalMenuView, clearMatchJournal, dailySeedForDateKey, describeMatchJournalRecord,
  describeMatchJournalStanding, emptyMatchJournal, fileFinishedMatch, formatMatchJournalScore, isMatchJournalDateKey, MATCH_JOURNAL_DAILY_DIFFICULTY,
  MATCH_JOURNAL_DAILY_MODE, MATCH_JOURNAL_MAX_ENTRIES, MATCH_JOURNAL_STORAGE_KEY, MATCH_JOURNAL_VERSION, matchJournalBestKey, matchJournalBests,
  matchJournalChipClasses, matchJournalDailyStart, matchJournalDailySummary, matchJournalDateKey, matchJournalDateKeyOf, matchJournalDifficultyLabel,
  type MatchJournalDraft, type MatchJournalDraftInput, matchJournalEndCauseLabel, matchJournalEndViewFor, type MatchJournalFiledMark,
  matchJournalFilingDue, type MatchJournalFilingInput, matchJournalIsReadOnly, type MatchJournalMenuCardViewProps, type MatchJournalMenuView,
  type MatchJournalMetric, matchJournalOutcomeLabel, type MatchJournalRecord, matchJournalReplayStart, matchJournalRowScoreLine, matchJournalScoreLine,
  matchJournalSetupLabel, matchJournalStanding, type MatchJournalStanding, type MatchJournalStart, parseMatchJournalSeedInput, readMatchJournal,
  recentMatchJournalDateKeys, recordMatchInJournal, recordScenarioCompletionForJournal, resolveMatchJournalDailyKey, resolveMatchJournalStart,
  sanitizeMatchJournal, scenarioRecordsForJournal, shiftMatchJournalDateKey, summariseMatchJournal, trimMatchJournalEntries, upsertMatchJournalEntry,
  V99MatchJournalEndBlock, V99MatchJournalMenuCardView, writeMatchJournal,
} from '../../../src/game/screens/match-journal';
import { createV99MemoryStorage } from '../data/foundations-v99';
// </imports>

export function runV99MatchJournalSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  check('v99mj_00_registered', 'Suite v99mj is registered in V95_EXISTING_SUITES', () => V95_EXISTING_SUITES.some(s => s.id === 'v99mj') || 'v99mj is not registered');
  /** JSON text with sorted keys, so two values compare equal whatever order their keys were written in. */
  const json = (v: unknown) => v99StableStringify(v);
  /** A finished match as the journal files it; `o` overrides single facts. */
  const draft = (o: Partial<MatchJournalDraft> = {}): MatchJournalDraft => ({
    mode: 'ai', experienceMode: 'explorer', difficulty: 'medium', character: 'Tourist', seed: 111, winMetric: 'money', playerScore: 1000, rivalScore: 800,
    outcome: 'win', endCause: 'day_limit', daysPlayed: 29, matchLength: 29, scenarioId: null, scenarioTitle: null, dailyKey: null, campaign: false, ...o
  });
  /** Files the drafts in order into a journal (timestamps 1000, 1001, …). */
  const fileAll = (drafts: MatchJournalDraft[], start: MatchJournalRecord = emptyMatchJournal()): MatchJournalRecord =>
    drafts.reduce((record, d, i) => upsertMatchJournalEntry(record, d, 1000 + i, null).record, start);
  const ids = (record: MatchJournalRecord) => record.entries.map(e => e.id);
  /** A storage that counts every call (to prove that nothing touched it). */
  const countingStorage = () => {
    const inner = createV99MemoryStorage();
    const calls = { n: 0 };
    const storage: V99StorageLike = { getItem: k => { calls.n += 1; return inner.getItem(k); }, setItem: (k, v) => { calls.n += 1; inner.setItem(k, v); }, removeItem: k => { calls.n += 1; inner.removeItem(k); } };
    return { storage, calls, inner };
  };
  const hostile: V99StorageLike = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); }, removeItem: () => { throw new Error('SecurityError'); } };
  const full = (seed: Record<string, string> = {}): V99StorageLike => { const inner = createV99MemoryStorage(seed); return { getItem: k => inner.getItem(k), setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: k => inner.removeItem(k) }; };
  /** All text a React node would show (function components without hooks are called). */
  const nodeText = (node: unknown): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(nodeText).join('');
    if (React.isValidElement(node)) {
      const el = node as React.ReactElement<{ children?: unknown }>;
      if (typeof el.type === 'function') { try { return nodeText((el.type as (p: unknown) => unknown)(el.props)); } catch { return ''; } }
      return nodeText(el.props.children);
    }
    return '';
  };
  /** The data-testid values in a React node, in order (":disabled" marks a disabled control). */
  const nodeTestIds = (node: unknown): string[] => {
    if (Array.isArray(node)) return node.flatMap(nodeTestIds);
    if (!React.isValidElement(node)) return [];
    const el = node as React.ReactElement<{ children?: unknown; 'data-testid'?: string; disabled?: boolean }>;
    if (typeof el.type === 'function') { try { return nodeTestIds((el.type as (p: unknown) => unknown)(el.props)); } catch { return []; } }
    return [...(typeof el.props['data-testid'] === 'string' ? [`${el.props['data-testid']}${el.props.disabled ? ':disabled' : ''}`] : []), ...nodeTestIds(el.props.children)];
  };
  const liveDrawCounts = () => json(RNG_STREAM_NAMES.map(name => globalRngRegistry.streams[name]?.drawCount ?? -1));
  /** One pass of the journal effect against a storage, with a fixed clock. */
  const pass = (storage: V99StorageLike | null, o: Partial<MatchJournalFilingInput>) => fileFinishedMatch({
    enabled: true, gameMode: 'end', epoch: 4, liveEpoch: 4, draft: draft(), filed: null, sessionJournal: null, storage: () => storage, now: () => 5000, ...o
  });

  // ---- The store ----------------------------------------------------------------------------------------------------------
  check('v99mj_01_empty_journal', 'With nothing stored (or no storage at all) the journal is empty and writable', () => {
    const got = [readMatchJournal(null), readMatchJournal(createV99MemoryStorage()), emptyMatchJournal()];
    return (got.every(j => json(j) === json({ version: 1, nextId: 1, entries: [] })) && !matchJournalIsReadOnly(got[0]) && MATCH_JOURNAL_VERSION === 1) || json(got);
  });
  check('v99mj_02_append_round_trip', 'A filed match is read back from storage exactly as it was filed, with the next id and its timestamp', () => {
    const store = createV99MemoryStorage();
    const first = recordMatchInJournal(store, draft(), 1234, null);
    const second = recordMatchInJournal(store, draft({ outcome: 'loss', playerScore: 500, rivalScore: 900, seed: 222 }), 5678, null);
    const read = readMatchJournal(createV99MemoryStorage({ ...store.data }));
    return (first.saved && second.saved && first.added && first.id === 1 && second.id === 2 && read.nextId === 3 && json(read) === json(second.record)
      && json(read.entries[0]) === json({ ...draft(), id: 1, at: 1234 }) && read.entries[1].at === 5678 && Object.keys(store.data).join() === MATCH_JOURNAL_STORAGE_KEY) || json(read);
  });
  check('v99mj_03_cap', `The journal never holds more than ${MATCH_JOURNAL_MAX_ENTRIES} entries: the oldest goes, the newest stays, ids keep growing`, () => {
    // The scores fall, so only the first entry holds the personal best and the rest are ordinary results.
    const record = fileAll(Array.from({ length: MATCH_JOURNAL_MAX_ENTRIES + 25 }, (_, i) => draft({ playerScore: 5000 - i })));
    const kept = ids(record);
    return (kept.length === MATCH_JOURNAL_MAX_ENTRIES && record.nextId === MATCH_JOURNAL_MAX_ENTRIES + 26 && kept[kept.length - 1] === MATCH_JOURNAL_MAX_ENTRIES + 25
      && kept[0] === 1 && kept[1] === 27 && kept.every((id, i) => i === 0 || id > kept[i - 1])) || json({ n: kept.length, head: kept.slice(0, 3), next: record.nextId });
  });
  check('v99mj_04_cap_keeps_bests', 'Filling the journal never forgets a personal best or a daily best: ordinary results go first', () => {
    const old = [draft({ character: 'Scientist', playerScore: 9999 }), draft({ dailyKey: '2026-01-05', seed: dailySeedForDateKey('2026-01-05'), playerScore: 50 }), draft({ playerScore: 7000 })];
    const record = fileAll([...old, ...Array.from({ length: MATCH_JOURNAL_MAX_ENTRIES + 10 }, (_, i) => draft({ playerScore: 100 + (i % 7) }))]);
    const kept = ids(record);
    const bests = matchJournalBests(record.entries);
    const allBests = Array.from({ length: 6 }, (_, i) => draft({ character: `C${i}` }));
    const tiny = trimMatchJournalEntries(fileAll(allBests).entries, 4);
    return (kept.length === MATCH_JOURNAL_MAX_ENTRIES && kept.slice(0, 3).join() === '1,2,3' && bests.some(b => b.best.id === 1 && b.best.playerScore === 9999) && bests.some(b => b.best.id === 3 && b.best.playerScore === 7000)
      && matchJournalDailySummary(record.entries, '2026-01-05', 'money')?.best?.id === 2
      // When every entry holds a best, the oldest go and the newest stays.
      && tiny.map(e => e.id).join() === '3,4,5,6') || json({ head: kept.slice(0, 5), tiny: tiny.map(e => e.id) });
  });
  check('v99mj_05_sanitise_garbage', 'Anything that is not a journal reads as an empty journal', () => {
    const garbage: unknown[] = [null, undefined, 7, 'journal', [], [1, 2], {}, { version: 0, entries: [] }, { version: '1', entries: [] }, { version: 1.5, entries: [] }, { version: NaN }, { entries: [{ id: 1 }] }];
    const bad = garbage.filter(g => json(sanitizeMatchJournal(g)) !== json(emptyMatchJournal())).map(g => json(g));
    const noList = sanitizeMatchJournal({ version: 1, nextId: 9, entries: 'x' });
    return (bad.length === 0 && json(noList) === json({ version: 1, nextId: 9, entries: [] })) || json({ bad, noList });
  });
  check('v99mj_06_sanitise_entries', 'Damaged entries are dropped, good ones kept; damaged optional facts read as unknown; duplicate ids and a wrong nextId are repaired', () => {
    const good = { ...draft(), id: 3, at: 10 };
    const raw = { version: 1, nextId: 2, entries: [
      good, null, 'x', { ...good, id: 0 }, { ...good, id: 4, mode: 'chess' }, { ...good, id: 5, outcome: 'draw' }, { ...good, id: 6, playerScore: 'lots' }, { ...good, id: 7, winMetric: 'fame' }, { ...good, id: 3, playerScore: 1 },
      { id: 8, mode: 'single', outcome: 'completed', winMetric: 'netWorth', playerScore: 42.5, at: -5, experienceMode: 'turbo', difficulty: 'hard', character: 9, seed: 0.5, rivalScore: 77, endCause: 'rage_quit', daysPlayed: 'many', matchLength: -3, scenarioId: '', scenarioTitle: 'Orphan title', dailyKey: '2026-02-30', campaign: 'yes' }
    ] };
    const clean = sanitizeMatchJournal(raw);
    const repaired = clean.entries[1];
    return (ids(clean).join() === '3,8' && clean.nextId === 9 && json(clean.entries[0]) === json(good)
      && json(repaired) === json({ id: 8, at: null, mode: 'single', experienceMode: null, difficulty: '', character: '', seed: null, winMetric: 'netWorth', playerScore: 42.5, rivalScore: null, outcome: 'completed', endCause: null, daysPlayed: 1, matchLength: 0, scenarioId: null, scenarioTitle: null, dailyKey: null, campaign: false })) || json(clean);
  });
  check('v99mj_07_sanitise_idempotent', 'Sanitising a journal twice gives the same journal, and a stored journal survives a read–write–read cycle unchanged', () => {
    const record = fileAll([draft(), draft({ mode: 'single', outcome: 'completed', rivalScore: null, difficulty: '' }), draft({ mode: 'grand_tour', winMetric: 'stamps', playerScore: 6, rivalScore: 8, outcome: 'loss', endCause: 'grand_tour_finale' })]);
    const once = sanitizeMatchJournal(JSON.parse(json(record))), twice = sanitizeMatchJournal(JSON.parse(json(once)));
    const store = createV99MemoryStorage();
    const wrote = writeMatchJournal(store, readMatchJournal(createV99MemoryStorage({ [MATCH_JOURNAL_STORAGE_KEY]: json(record) })));
    return (json(once) === json(record) && json(twice) === json(once) && wrote && json(JSON.parse(store.data[MATCH_JOURNAL_STORAGE_KEY])) === json(record)) || json(once);
  });
  check('v99mj_08_corrupt_storage', 'Corrupt text, a throwing storage and a full storage never throw: reads are empty, a failed write says so', () => {
    const texts = ['', '{', 'null', '"x"', '[1,2]', '{"version":1,"entries":"x"}', 'undefined'];
    const reads = texts.map(t => readMatchJournal(createV99MemoryStorage({ [MATCH_JOURNAL_STORAGE_KEY]: t })).entries.length);
    const thrown = readMatchJournal(hostile);
    const blocked = recordMatchInJournal(hostile, draft(), 1, null), quota = recordMatchInJournal(full(), draft(), 1, null), none = recordMatchInJournal(null, draft(), 1, null);
    return (reads.every(n => n === 0) && thrown.entries.length === 0 && [blocked, quota, none].every(r => r.saved === false && r.id === 1 && r.record.entries.length === 1)
      && clearMatchJournal(hostile) === false && clearMatchJournal(null) === false) || json({ reads, blocked: blocked.saved, quota: quota.saved });
  });
  check('v99mj_09_future_version', 'A journal written by a newer version is shown and left alone: its entries are read, nothing is added, the stored text is not rewritten', () => {
    const future = { version: 3, nextId: 9, schemaNote: 'v3', entries: [{ ...draft(), id: 7, at: 5, medal: 'gold', splits: [1, 2, 3] }, { ...draft({ outcome: 'loss' }), id: 8, at: 6, mode: 'ai' }, { id: 9, kind: 'tournament' }] };
    const text = json(future);
    const store = createV99MemoryStorage({ [MATCH_JOURNAL_STORAGE_KEY]: text });
    const read = readMatchJournal(store);
    const filing = recordMatchInJournal(store, draft(), 1, null);
    const passed = pass(store, {});
    const view = buildMatchJournalMenuView(read, { todayKey: '2026-03-01', winMetric: 'money', scenarioCompletions: 0 });
    return (read.version === 3 && matchJournalIsReadOnly(read) && ids(read).join() === '7,8' && read.nextId === 9 && filing.id === null && !filing.saved && !filing.added && passed === null
      && writeMatchJournal(store, read) === false && store.data[MATCH_JOURNAL_STORAGE_KEY] === text && view.readOnly && view.rows.length === 2 && view.recordLine === '1 win · 1 loss') || json({ read, filing: filing.id });
  });
  check('v99mj_10_unknown_fields', 'Facts this version does not know (added by a later one without a new version number) do not cost the entry', () => {
    const clean = sanitizeMatchJournal({ version: 1, nextId: 2, extra: { a: 1 }, entries: [{ ...draft(), id: 1, at: 9, weatherAtStart: 'storm', rivals: ['a', 'b'] }] });
    return (clean.entries.length === 1 && json(clean.entries[0]) === json({ ...draft(), id: 1, at: 9 })) || json(clean);
  });
  check('v99mj_11_clear', 'Clearing removes the journal (with its scenario ticks — W4A, f2-05) from the device and nothing else', () => {
    const store = createV99MemoryStorage({ 'aussie-adventure.v99.profile-settings': '{"x":1}', [SCENARIO_RECORD_STORAGE_KEY]: '{"version":1,"scenarios":{}}' });
    recordMatchInJournal(store, draft(), 1, null);
    const had = Object.keys(store.data).length;
    const cleared = clearMatchJournal(store);
    return (had === 3 && cleared && Object.keys(store.data).join() === 'aussie-adventure.v99.profile-settings' && readMatchJournal(store).entries.length === 0) || json(store.data);
  });
  check('v99mj_12_storage_key', 'The journal has its own namespaced key, apart from every other thing the game stores', () => {
    const others = [MATCH_SERIAL_STORAGE_KEY, SCENARIO_RECORD_STORAGE_KEY, PROFILE_SETTINGS_STORAGE_KEY];
    return (MATCH_JOURNAL_STORAGE_KEY.startsWith('aussie-adventure.v99.') && !others.includes(MATCH_JOURNAL_STORAGE_KEY)) || MATCH_JOURNAL_STORAGE_KEY;
  });

  // ---- Filing: once per match -------------------------------------------------------------------------------------------------
  check('v99mj_13_upsert_in_place', 'Filing the same match again corrects its entry in place: one entry, same id, same timestamp', () => {
    const first = upsertMatchJournalEntry(emptyMatchJournal(), draft({ playerScore: 1000 }), 111, null);
    const again = upsertMatchJournalEntry(first.record, draft({ playerScore: 1250 }), 999, first.id);
    const gone = upsertMatchJournalEntry(emptyMatchJournal(), draft(), 5, 42);
    return (again.record.entries.length === 1 && again.id === first.id && !again.added && again.record.entries[0].playerScore === 1250 && again.record.entries[0].at === 111 && again.record.nextId === 2
      // An id the journal no longer holds (cleared meanwhile) is filed as a new entry instead of being lost.
      && gone.added && gone.id === 1 && gone.record.entries.length === 1) || json(again.record);
  });
  check('v99mj_14_filed_once_per_match', 'The journal effect files a finished match exactly once, however often it runs, and a new match gets its own entry', () => {
    const store = createV99MemoryStorage();
    const first = pass(store, {});
    if (!first) return 'the first pass filed nothing';
    const repeats = [pass(store, { filed: first.mark }), pass(store, { filed: first.mark }), pass(store, { filed: first.mark, sessionJournal: first.record })];
    const next = pass(store, { epoch: 6, liveEpoch: 6, filed: first.mark, draft: draft({ outcome: 'loss', playerScore: 10 }) });
    const read = readMatchJournal(store);
    return (first.mark.id === 1 && first.mark.epoch === 4 && first.mark.saved && repeats.every(r => r === null) && next !== null && next.mark.id === 2 && next.mark.epoch === 6
      && read.entries.length === 2 && read.entries[0].at === 5000) || json(read);
  });
  check('v99mj_15_corrected_not_duplicated', 'When the end screen\'s result changes after it was filed, the same entry is corrected — never a second one', () => {
    const store = createV99MemoryStorage();
    const first = pass(store, {});
    const fixed = first ? pass(store, { filed: first.mark, draft: draft({ playerScore: 1500 }), now: () => 9000 }) : null;
    const read = readMatchJournal(store);
    return (first !== null && fixed !== null && fixed.mark.id === first.mark.id && fixed.mark.text !== first.mark.text && read.entries.length === 1 && read.entries[0].playerScore === 1500 && read.entries[0].at === 5000) || json(read);
  });
  check('v99mj_16_not_filed', 'Nothing is filed for a running match, on the menu, for an end screen that was loaded from a save, or without a result', () => {
    const { storage, calls } = countingStorage();
    const got = [pass(storage, { gameMode: 'game' }), pass(storage, { gameMode: 'menu' }), pass(storage, { liveEpoch: 3 }), pass(storage, { liveEpoch: -1 }), pass(storage, { draft: null })];
    const due = (o: Partial<Parameters<typeof matchJournalFilingDue>[0]>) => matchJournalFilingDue({ enabled: true, gameMode: 'end', epoch: 2, liveEpoch: 2, draftText: 'a', filed: null, ...o });
    const mark: MatchJournalFiledMark = { epoch: 2, id: 1, text: 'a', saved: true };
    return (got.every(r => r === null) && calls.n === 0 && due({}) === 'add' && due({ filed: mark }) === 'no' && due({ filed: mark, draftText: 'b' }) === 'update' && due({ filed: { ...mark, epoch: 1 } }) === 'add'
      && due({ gameMode: 'menu' }) === 'no' && due({ liveEpoch: 1 }) === 'no' && due({ draftText: '' }) === 'no') || json({ got, calls: calls.n });
  });
  check('v99mj_17_off_untouched_storage', 'With the journal off, the effect never asks for storage or the clock — whatever the match does', () => {
    const { storage, calls } = countingStorage();
    let asked = 0;
    const off = (o: Partial<MatchJournalFilingInput>) => fileFinishedMatch({ enabled: false, gameMode: 'end', epoch: 4, liveEpoch: 4, draft: draft(), filed: null, sessionJournal: null, storage: () => { asked += 1; return storage; }, now: () => { asked += 1; return 1; }, ...o });
    const got = [off({}), off({ gameMode: 'game' }), off({ gameMode: 'menu' }), off({ filed: { epoch: 4, id: 1, text: 'x', saved: true } })];
    const view = matchJournalEndViewFor(false, fileAll([draft()]), { epoch: 4, id: 1, text: 'x', saved: true }, 4);
    return (got.every(r => r === null) && asked === 0 && calls.n === 0 && view.view === null) || json({ asked, calls: calls.n });
  });
  check('v99mj_18_blocked_storage_session', 'With storage blocked or full the result is still shown for the session, marked as not stored, and the session journal keeps growing', () => {
    const first = pass(null, {});
    if (!first) return 'nothing filed without storage';
    const second = pass(full(), { epoch: 5, liveEpoch: 5, filed: first.mark, sessionJournal: first.record, draft: draft({ playerScore: 2000 }) });
    const node = V99MatchJournalEndBlock({ view: buildMatchJournalEndView(first.record, first.mark.id), saved: first.mark.saved, canReplaySeed: true, onReplaySeed: () => undefined });
    return (first.mark.saved === false && first.record.entries.length === 1 && second !== null && second.mark.saved === false && ids(second.record).join() === '1,2'
      && nodeTestIds(node).includes('v99-journal-unsaved')) || json({ first: first.mark, second: second?.mark });
  });
  check('v99mj_19_same_seed_separate_entries', 'Matches that share a seed (Deterministic mode, a seed played again) are separate entries and both count', () => {
    const record = fileAll([draft({ seed: 1337 }), draft({ seed: 1337, outcome: 'loss', playerScore: 400 }), draft({ seed: 1337, playerScore: 1200 })]);
    const summary = summariseMatchJournal(record);
    return (record.entries.length === 3 && new Set(ids(record)).size === 3 && summary.wins === 2 && summary.losses === 1 && summary.bests.length === 1 && summary.bests[0].best.playerScore === 1200 && summary.bests[0].plays === 3) || json(summary);
  });

  // ---- Building the entry from a finished match ------------------------------------------------------------------------------
  const outcomeOf = (playerWon: boolean, playerValue: number, aiValue: number, endCause: MatchEndCause | null = 'day_limit') => ({ playerWon, playerValue, aiValue, endCause });
  const draftInput = (o: Partial<MatchJournalDraftInput> = {}): MatchJournalDraftInput => ({
    selectedMode: 'ai', scenarioActive: false, scenarioId: null, scenarioVictory: null, experienceMode: 'nation', difficulty: 'hard', characterName: 'Explorer', seed: 9001, winCondition: 'netWorth',
    outcome: outcomeOf(true, 5200, 3100), matchEnd: buildMatchEndRecord('day_limit', null, 29), day: 30, totalDays: 30, dailyCandidateKeys: [], campaignChapter: false, ...o
  });
  check('v99mj_20_draft_ai_match', 'A finished match against the rival is filed with its mode, experience mode, difficulty, character, seed, metric, both scores, outcome, ending and days', () => {
    const got = buildMatchJournalDraft(draftInput());
    return json(got) === json({ mode: 'ai', experienceMode: 'nation', difficulty: 'hard', character: 'Explorer', seed: 9001, winMetric: 'netWorth', playerScore: 5200, rivalScore: 3100, outcome: 'win', endCause: 'day_limit', daysPlayed: 29, matchLength: 29, scenarioId: null, scenarioTitle: null, dailyKey: null, campaign: false }) || json(got);
  });
  check('v99mj_21_draft_endings', 'The entry reports how the match really ended (Wave 1\'s end record): bankruptcy and the mercy rule decide the outcome and the days played', () => {
    const names: MatchEndNames & { solo: boolean } = { rivalSide: 'Scientist AI', metricLabel: 'Most Money', regionsGoal: false, teamMode: false, solo: false };
    const metricSaysWin: MetricOutcomeLike = { playerWon: true, reason: 'x', playerValue: 900, aiValue: 100, decidingMetric: 'money' };
    const from = (cause: MatchEndCause, winner: MatchEndWinner | null, lastDay: number) => {
      const record = buildMatchEndRecord(cause, winner, lastDay);
      return buildMatchJournalDraft(draftInput({ outcome: resolveMatchEndOutcome(record, metricSaysWin, names), matchEnd: record, day: lastDay + 1, winCondition: 'money' }));
    };
    const broke = from('player_bankrupt', 'opponent', 6), mercy = from('mercy_player', 'player', 11), rivalBroke = from('rival_bankrupt', 'player', 8), fullLength = from('day_limit', null, 29);
    const got = [broke, mercy, rivalBroke, fullLength].map(d => d ? `${d.outcome}:${d.endCause}:${d.daysPlayed}` : 'null');
    return json(got) === json(['loss:player_bankrupt:6', 'win:mercy_player:11', 'win:rival_bankrupt:8', 'win:day_limit:29']) || json(got);
  });
  check('v99mj_22_draft_modes', 'Single Player is a completed run (or a loss when bankrupt) with no rival score; a simulation is "watched"; Grand Tour is scored in stamps', () => {
    const solo = buildMatchJournalDraft(draftInput({ selectedMode: 'single', outcome: outcomeOf(true, 4000, 0) }));
    const soloBroke = buildMatchJournalDraft(draftInput({ selectedMode: 'single', outcome: outcomeOf(false, 12, 0, 'player_bankrupt'), matchEnd: buildMatchEndRecord('player_bankrupt', 'opponent', 5), day: 6 }));
    const sim = buildMatchJournalDraft(draftInput({ selectedMode: 'team_ai_vs_ai' }));
    const tour = buildMatchJournalDraft(draftInput({ selectedMode: 'grand_tour', outcome: outcomeOf(false, 5, 8, 'grand_tour_finale'), winCondition: 'money' }));
    const team = buildMatchJournalDraft(draftInput({ selectedMode: 'team_human_ai_vs_ai_ai', outcome: outcomeOf(false, 100, 900) }));
    const unknown = buildMatchJournalDraft(draftInput({ selectedMode: 'hotseat' }));
    return (solo?.outcome === 'completed' && solo.rivalScore === null && solo.difficulty === '' && soloBroke?.outcome === 'loss' && soloBroke.daysPlayed === 5 && sim?.outcome === 'watched'
      && tour?.winMetric === 'stamps' && tour.playerScore === 5 && tour.rivalScore === 8 && tour.outcome === 'loss' && team?.outcome === 'loss' && team.mode === 'team_human_ai_vs_ai_ai' && unknown === null) || json({ solo, soloBroke, sim, tour });
  });
  check('v99mj_23_draft_scenario', 'A scenario is filed as a scenario with its id and the scenario\'s own verdict; outside a scenario no id is kept', () => {
    const won = buildMatchJournalDraft(draftInput({ selectedMode: 'scenario', scenarioActive: true, scenarioId: 'outback_siege', scenarioTitle: 'Outback Siege', scenarioVictory: true, outcome: outcomeOf(false, 10, 20, 'scenario') }));
    const lost = buildMatchJournalDraft(draftInput({ selectedMode: 'ai', scenarioActive: true, scenarioId: 'outback_siege', scenarioVictory: false, outcome: outcomeOf(true, 30, 20, 'day_limit') }));
    const plain = buildMatchJournalDraft(draftInput({ scenarioId: 'outback_siege', scenarioTitle: 'Outback Siege' }));
    const rows = buildMatchJournalMenuView(fileAll(won && lost ? [{ ...draft(), ...won }, { ...draft(), ...lost }] : []), { todayKey: null, winMetric: 'money', scenarioCompletions: 0 }).rows.map(r => r.title.split(' · ')[0]);
    return (json(rows) === json(['Scenario: outback_siege', 'Scenario: Outback Siege']) && won?.scenarioTitle === 'Outback Siege' && lost?.scenarioTitle === null && plain?.scenarioTitle === null
      && won?.mode === 'scenario' && won.scenarioId === 'outback_siege' && won.outcome === 'win' && won.endCause === 'scenario' && lost?.mode === 'scenario' && lost.outcome === 'loss' && plain?.scenarioId === null
      && matchJournalBestKey({ ...draft(), ...won }) === null && matchJournalReplayStart({ mode: 'scenario', difficulty: 'hard', seed: 5, character: 'Tourist' }) === null) || json({ won, lost });
  });
  check('v99mj_24_draft_legacy_and_length', 'A match from an old save (no seed, no end record) is still filed — without a seed to replay — and the match length is the days that are played', () => {
    const legacy = buildMatchJournalDraft(draftInput({ seed: null, matchEnd: null, day: 30, totalDays: 30, outcome: outcomeOf(true, 1, 0, null) }));
    const short = buildMatchJournalDraft(draftInput({ totalDays: 8, day: 8, matchEnd: buildMatchEndRecord('day_limit', null, 7) }));
    const odd = buildMatchJournalDraft(draftInput({ totalDays: NaN, experienceMode: 'turbo', campaignChapter: true, characterName: undefined }));
    return (legacy?.seed === null && legacy.endCause === null && legacy.daysPlayed === 29 && matchJournalReplayStart({ ...draft(), ...legacy }) === null && short?.matchLength === 7 && short.daysPlayed === 7
      && odd?.matchLength === 0 && odd.experienceMode === null && odd.campaign === true && odd.character === '') || json({ legacy, short, odd });
  });

  // ---- Record, streaks, bests, standing --------------------------------------------------------------------------------------
  const W = draft(), L = draft({ outcome: 'loss', playerScore: 300, rivalScore: 900 });
  check('v99mj_25_record_and_streak', 'The win–loss record and the current streak follow a constructed history', () => {
    const table: Array<[MatchJournalDraft[], number, number, 'win' | 'loss' | null, number, number]> = [
      [[], 0, 0, null, 0, 0],
      [[W], 1, 0, 'win', 1, 1],
      [[W, W, L, W, W, W], 5, 1, 'win', 3, 3],
      [[W, W, W, L, L], 3, 2, 'loss', 2, 3],
      [[L, W, L, W, L], 2, 3, 'loss', 1, 1]
    ];
    const wrong = table.filter(([history, wins, losses, kind, length, longest]) => {
      const s = summariseMatchJournal(fileAll(history));
      return s.wins !== wins || s.losses !== losses || s.streak.kind !== kind || s.streak.length !== length || s.longestWinStreak !== longest || s.matches !== history.length;
    }).map(([history]) => history.map(h => h.outcome[0]).join(''));
    return wrong.length === 0 || json(wrong);
  });
  check('v99mj_26_record_only_rated', 'Single Player runs and watched simulations are counted apart: they neither add to the record nor break a streak', () => {
    const solo = draft({ mode: 'single', outcome: 'completed', rivalScore: null, difficulty: '' }), soloBroke = draft({ mode: 'single', outcome: 'loss', rivalScore: null, difficulty: '', endCause: 'player_bankrupt' });
    const sim = draft({ mode: 'team_ai_vs_ai', outcome: 'watched' });
    const s = summariseMatchJournal(fileAll([W, solo, W, sim, soloBroke, W]));
    const onlySolo = summariseMatchJournal(fileAll([solo, solo]));
    return (s.wins === 3 && s.losses === 0 && s.streak.kind === 'win' && s.streak.length === 3 && s.soloRuns === 2 && s.watched === 1 && s.matches === 6
      && describeMatchJournalRecord(s) === '3 wins · 0 losses · 3 wins in a row · 2 solo runs · 1 simulation watched' && describeMatchJournalRecord(onlySolo) === '2 solo runs'
      && describeMatchJournalRecord(summariseMatchJournal(emptyMatchJournal())) === 'No finished matches yet' && describeMatchJournalRecord(summariseMatchJournal(fileAll([W, L]))) === '1 win · 1 loss') || describeMatchJournalRecord(s);
  });
  check('v99mj_27_last_five', 'The last five results are the five newest, newest first', () => {
    const record = fileAll(Array.from({ length: 8 }, (_, i) => draft({ playerScore: i })));
    const s = summariseMatchJournal(record);
    return s.lastFive.map(e => e.id).join() === '8,7,6,5,4' || s.lastFive.map(e => e.id).join();
  });
  check('v99mj_28_bests_per_setup', 'A personal best is kept per mode, difficulty, character, win metric and match length — the highest score, and the earlier match on a tie', () => {
    const record = fileAll([
      draft({ playerScore: 1000 }), draft({ playerScore: 3000, outcome: 'loss' }), draft({ playerScore: 3000 }), draft({ playerScore: 2000 }),
      draft({ difficulty: 'hard', playerScore: 50 }), draft({ character: 'Scientist', playerScore: 60 }), draft({ winMetric: 'regions', playerScore: 5 }), draft({ matchLength: 9, playerScore: 70 }),
      draft({ mode: 'single', difficulty: '', rivalScore: null, outcome: 'completed', playerScore: 80 }), draft({ mode: 'grand_tour', winMetric: 'stamps', playerScore: 7 })
    ]);
    const bests = matchJournalBests(record.entries);
    const main = bests.find(b => b.key === matchJournalBestKey(draft()));
    const keys = new Set(bests.map(b => b.key));
    return (bests.length === 7 && keys.size === 7 && main?.best.id === 2 && main.best.playerScore === 3000 && main.plays === 4 && main.lastId === 4
      // Most recently played setup first.
      && bests[0].best.mode === 'grand_tour' && bests[bests.length - 1].key === main.key) || json(bests.map(b => [b.key, b.best.id, b.plays]));
  });
  check('v99mj_29_bests_exclusions', 'Scenarios and watched simulations hold no personal best (scenarios have their own records)', () => {
    const record = fileAll([draft({ mode: 'scenario', scenarioId: 's1', playerScore: 99999 }), draft({ mode: 'team_ai_vs_ai', outcome: 'watched', playerScore: 88888 }), draft({ playerScore: 10 })]);
    const bests = matchJournalBests(record.entries);
    return (bests.length === 1 && bests[0].best.playerScore === 10 && matchJournalStanding(record.entries, 1).kind === 'none' && matchJournalStanding(record.entries, 2).kind === 'none'
      && matchJournalStanding(record.entries, 99).kind === 'none' && matchJournalStanding(record.entries, null).kind === 'none') || json(bests);
  });
  check('v99mj_30_standing', 'A just-finished match is ranked among the results for the same setup: first, new best, matched, or N short', () => {
    const history = fileAll([draft({ playerScore: 1000 }), draft({ playerScore: 4000 }), draft({ playerScore: 2500 }), draft({ character: 'Scientist', playerScore: 99999 })]);
    const after = (score: number, o: Partial<MatchJournalDraft> = {}) => { const f = upsertMatchJournalEntry(history, draft({ playerScore: score, ...o }), 1, null); return matchJournalStanding(f.record.entries, f.id); };
    const first = after(5, { character: 'Explorer' }), best = after(4600), equal = after(4000), short = after(2800), last = after(10);
    return (json(first) === json({ kind: 'first', score: 5, best: 0, shortBy: 0, rank: 1, of: 1 }) && json(best) === json({ kind: 'new_best', score: 4600, best: 4000, shortBy: -600, rank: 1, of: 4 })
      && json(equal) === json({ kind: 'equals_best', score: 4000, best: 4000, shortBy: 0, rank: 1, of: 4 }) && json(short) === json({ kind: 'short', score: 2800, best: 4000, shortBy: 1200, rank: 2, of: 4 })
      && last.rank === 4 && last.shortBy === 3990) || json({ first, best, equal, short, last });
  });
  check('v99mj_31_standing_wording', 'The end screen says "New personal best" or how far short the match was, in the match\'s own unit', () => {
    const line = (s: MatchJournalStanding, m: MatchJournalMetric = 'money') => describeMatchJournalStanding(s, m);
    const got = [
      line({ kind: 'new_best', score: 4600, best: 4000, shortBy: -600, rank: 1, of: 4 }),
      line({ kind: 'short', score: 2800, best: 4000, shortBy: 1200, rank: 2, of: 4 }),
      line({ kind: 'short', score: 3, best: 6, shortBy: 3, rank: 13, of: 21 }, 'stamps'),
      line({ kind: 'equals_best', score: 12, best: 12, shortBy: 0, rank: 1, of: 2 }, 'challenges'),
      line({ kind: 'first', score: 5, best: 0, shortBy: 0, rank: 1, of: 1 }, 'regions'),
      line({ kind: 'none', score: 0, best: 0, shortBy: 0, rank: 0, of: 0 })
    ];
    const want = [
      'New personal best! $4,600 beats your previous best of $4,000 by $600.',
      '$1,200 short of your personal best of $4,000 — your 2nd best of 4 results for this setup.',
      '3 stamps short of your personal best of 6 stamps — your 13th best of 21 results for this setup.',
      'You matched your personal best of 12 pts.',
      'First result for this setup — 5 regions is now the score to beat.',
      null
    ];
    return json(got) === json(want) || json(got);
  });
  check('v99mj_32_score_and_labels', 'Scores, modes, endings and setups are worded the same on every machine', () => {
    const got = [
      formatMatchJournalScore('money', 1234567.4), formatMatchJournalScore('netWorth', -1250), formatMatchJournalScore('regions', 1), formatMatchJournalScore('regions', 4), formatMatchJournalScore('challenges', 18),
      formatMatchJournalScore('stamps', 1), formatMatchJournalScore('money', NaN), matchJournalScoreLine(draft({ playerScore: 5200, rivalScore: 3100 })), matchJournalScoreLine(draft({ rivalScore: null, playerScore: 40 })),
      matchJournalSetupLabel(draft()), matchJournalSetupLabel(draft({ mode: 'single', difficulty: '', matchLength: 0, winMetric: 'netWorth' })), matchJournalEndCauseLabel('mercy_rival'), matchJournalEndCauseLabel(null),
      matchJournalOutcomeLabel('completed'), matchJournalDifficultyLabel('expert'), matchJournalDifficultyLabel('mystery')
    ];
    const want = ['$1,234,567', '-$1,250', '1 region', '4 regions', '18 pts', '1 stamp', '$0', '$5,200 vs $3,100', '$40',
      `AI Opponent · ${AI_DIFFICULTY_PROFILES.medium.name} · Tourist · ${WIN_METRIC_LABELS.money} · 29-day match`, `Single Player · Tourist · ${WIN_METRIC_LABELS.netWorth}`, "mercy rule (rival's lead)", '',
      'Completed', String(AI_DIFFICULTY_PROFILES.expert.name), 'mystery'];
    return json(got) === json(want) || json(got);
  });

  // ---- The daily seed ------------------------------------------------------------------------------------------------------------
  check('v99mj_33_daily_seed_stable', 'The daily seed of a date is the same every time it is asked for, and a usable seed', () => {
    const keys = ['2026-11-15', '2026-01-01', '2028-02-29', '2031-12-31'];
    const a = keys.map(k => dailySeedForDateKey(k)), b = keys.map(k => dailySeedForDateKey(k));
    return (json(a) === json(b) && a.every(s => s !== null && Number.isInteger(s) && s >= 1 && s <= MATCH_SEED_MAX && sanitizeMatchSeed(s) === s)) || json(a);
  });
  check('v99mj_34_daily_seed_differs', 'Different dates have different daily seeds: two years of consecutive days never repeat a seed', () => {
    const seeds: number[] = [];
    let key: string | null = '2026-01-01';
    for (let i = 0; i < 730 && key; i++) { const s = dailySeedForDateKey(key); if (s !== null) seeds.push(s); key = shiftMatchJournalDateKey(key, 1); }
    return (seeds.length === 730 && new Set(seeds).size === 730 && key === '2028-01-01') || `${new Set(seeds).size} distinct of ${seeds.length}, ended on ${key}`;
  });
  check('v99mj_35_daily_seed_private_rng', 'Working out a daily seed never draws from the live game\'s random streams', () => {
    const before = liveDrawCounts(), master = globalRngRegistry.masterSeed;
    dailySeedForDateKey('2026-11-15'); matchJournalDailyStart('2026-11-16'); buildMatchJournalMenuView(emptyMatchJournal(), { todayKey: '2026-11-17', winMetric: 'money', scenarioCompletions: 0 });
    resolveMatchJournalDailyKey({ seed: 5, mode: 'ai', difficulty: 'medium' }, recentMatchJournalDateKeys('2026-11-17'));
    return (liveDrawCounts() === before && globalRngRegistry.masterSeed === master) || 'the live registry moved';
  });
  check('v99mj_36_date_keys', 'Date keys are real calendar dates; shifting crosses months, years and leap days; a Date gives the key of the player\'s own calendar day', () => {
    const valid = ['2026-11-15', '2028-02-29', '1970-01-01'].filter(k => !isMatchJournalDateKey(k));
    const invalid: unknown[] = ['2026-02-30', '2027-02-29', '2026-13-01', '2026-00-10', '2026-1-5', '20261115', '', null, 20261115, '2026-11-15T00:00', '1969-12-31'];
    const accepted = invalid.filter(k => isMatchJournalDateKey(k) || dailySeedForDateKey(k) !== null);
    const shifts = [shiftMatchJournalDateKey('2026-12-31', 1), shiftMatchJournalDateKey('2026-03-01', -1), shiftMatchJournalDateKey('2028-03-01', -1), shiftMatchJournalDateKey('2026-11-15', 0), shiftMatchJournalDateKey('nope', 1)];
    const ofDate = [matchJournalDateKeyOf(new Date(2026, 10, 15, 23, 59, 59)), matchJournalDateKeyOf(new Date(2026, 10, 16, 0, 0, 1)), matchJournalDateKeyOf(new Date(NaN)), matchJournalDateKeyOf(null)];
    return (valid.length === 0 && accepted.length === 0 && json(shifts) === json(['2027-01-01', '2026-02-28', '2028-02-29', '2026-11-15', null])
      && json(ofDate) === json(['2026-11-15', '2026-11-16', null, null]) && matchJournalDateKey(2026, 2, 30) === null && matchJournalDateKey(2026, 2.5, 1) === null
      && json(recentMatchJournalDateKeys('2026-03-01')) === json(['2026-03-01', '2026-02-28', '2026-02-27']) && recentMatchJournalDateKeys(null).length === 0) || json({ valid, accepted, shifts, ofDate });
  });
  check('v99mj_37_daily_detection', 'A finished match is the daily match only when it ran the daily mode and rival on that date\'s seed', () => {
    const today = '2026-11-15', yesterday = '2026-11-14';
    const seedToday = dailySeedForDateKey(today), seedYesterday = dailySeedForDateKey(yesterday);
    const keys = recentMatchJournalDateKeys(today);
    const got = [
      resolveMatchJournalDailyKey({ seed: seedToday, mode: 'ai', difficulty: 'medium' }, keys), resolveMatchJournalDailyKey({ seed: seedYesterday, mode: 'ai', difficulty: 'medium' }, keys),
      resolveMatchJournalDailyKey({ seed: seedToday, mode: 'ai', difficulty: 'hard' }, keys), resolveMatchJournalDailyKey({ seed: seedToday, mode: 'single', difficulty: 'medium' }, keys),
      resolveMatchJournalDailyKey({ seed: 12345, mode: 'ai', difficulty: 'medium' }, keys), resolveMatchJournalDailyKey({ seed: null, mode: 'ai', difficulty: 'medium' }, keys),
      resolveMatchJournalDailyKey({ seed: dailySeedForDateKey('2026-11-01'), mode: 'ai', difficulty: 'medium' }, keys)
    ];
    const filed = buildMatchJournalDraft(draftInput({ seed: seedToday, difficulty: 'medium', dailyCandidateKeys: keys }));
    const start = matchJournalDailyStart(today);
    return (json(got) === json([today, yesterday, null, null, null, null, null]) && filed?.dailyKey === today
      && json(start) === json({ mode: MATCH_JOURNAL_DAILY_MODE, difficulty: MATCH_JOURNAL_DAILY_DIFFICULTY, seed: seedToday, character: null }) && matchJournalDailyStart('soon') === null) || json(got);
  });
  check('v99mj_38_daily_best_per_day', 'Each day\'s daily match has its own best score, counted on the win condition it was played for', () => {
    const d1 = '2026-11-14', d2 = '2026-11-15';
    const run = (key: string, score: number, o: Partial<MatchJournalDraft> = {}) => draft({ dailyKey: key, seed: dailySeedForDateKey(key), playerScore: score, ...o });
    const record = fileAll([run(d1, 900), run(d1, 1500), run(d2, 700), run(d1, 1500), draft({ playerScore: 99999 }), run(d2, 12, { winMetric: 'regions' })]);
    const a = matchJournalDailySummary(record.entries, d1, 'money'), b = matchJournalDailySummary(record.entries, d2, 'money'), c = matchJournalDailySummary(record.entries, d2, 'regions'), none = matchJournalDailySummary(record.entries, '2026-11-16', 'money');
    return (a?.runs === 3 && a.best?.id === 2 && a.seed === dailySeedForDateKey(d1) && b?.runs === 2 && b.best?.playerScore === 700 && c?.best?.playerScore === 12 && none?.runs === 0 && none.best === null
      && matchJournalDailySummary(record.entries, 'x', 'money') === null) || json({ a, b, c });
  });

  // ---- Starting a seed ----------------------------------------------------------------------------------------------------------
  check('v99mj_39_seed_input', 'A typed seed is a whole number from 1 to the largest seed; anything else is refused', () => {
    const ok: Array<[unknown, number]> = [['12345', 12345], [' #777 ', 777], ['1,234,567', 1234567], [String(MATCH_SEED_MAX), MATCH_SEED_MAX], ['0042', 42], [9, 9]];
    const bad: unknown[] = ['', ' ', '0', '-5', '1.5', 'abc', '12e3', String(MATCH_SEED_MAX + 1), '99999999999', null, undefined, {}, NaN];
    const wrongOk = ok.filter(([text, want]) => parseMatchJournalSeedInput(text) !== want).map(([text]) => String(text));
    const wrongBad = bad.filter(text => parseMatchJournalSeedInput(text) !== null).map(text => String(text));
    return (wrongOk.length === 0 && wrongBad.length === 0) || json({ wrongOk, wrongBad });
  });
  check('v99mj_40_replay_start', '"Play this seed again" starts the same mode, rival, character and seed; a start is checked before the match is created', () => {
    const start = matchJournalReplayStart(draft({ mode: 'grand_tour', difficulty: 'expert', seed: 4242, character: 'Scientist' }));
    const names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'], levels = ['easy', 'medium', 'hard', 'expert'];
    const got = [
      resolveMatchJournalStart(start, names, levels), resolveMatchJournalStart({ mode: 'ai', difficulty: 'godlike', seed: 5, character: 'Pirate' }, names, levels),
      resolveMatchJournalStart({ mode: 'scenario', difficulty: 'easy', seed: 5, character: null }, names, levels), resolveMatchJournalStart({ mode: 'ai', difficulty: 'easy', seed: 0, character: null }, names, levels),
      resolveMatchJournalStart(null, names, levels), resolveMatchJournalStart(matchJournalReplayStart(draft({ mode: 'single', difficulty: '' })), names, levels)
    ];
    const live = resolveMatchJournalStart({ mode: 'ai', difficulty: 'hard', seed: 7, character: CHARACTERS[2].name });
    return (json(got) === json([{ mode: 'grand_tour', difficulty: 'expert', seed: 4242, characterIndex: 3 }, { mode: 'ai', difficulty: 'medium', seed: 5, characterIndex: null }, null, null, null, { mode: 'single', difficulty: 'medium', seed: 111, characterIndex: 0 }])
      && matchJournalReplayStart(draft({ seed: null })) === null && live?.characterIndex === 2 && live.difficulty === 'hard') || json(got);
  });

  // ---- The menu card and the end screen block ---------------------------------------------------------------------------------
  const menuInput = { todayKey: '2026-11-15', winMetric: 'money' as MatchJournalMetric, scenarioCompletions: 0 };
  const cardProps = (view: MatchJournalMenuView, o: Partial<MatchJournalMenuCardViewProps> = {}): MatchJournalMenuCardViewProps => ({
    view, isDark: true, selectedCharacter: 'Tourist', seedText: '', seedMode: 'ai', seedDifficulty: 'medium', difficultyKeys: ['easy', 'medium', 'hard', 'expert'], showAllBests: false,
    onSeedText: () => undefined, onSeedMode: () => undefined, onSeedDifficulty: () => undefined, onToggleBests: () => undefined, onStart: () => undefined, onClear: () => undefined, ...o
  });
  check('v99mj_41_menu_view_empty', 'An empty journal still offers the daily seed and "Enter a seed"; "Play again with the last seed" waits for a first match', () => {
    const view = buildMatchJournalMenuView(emptyMatchJournal(), menuInput);
    const testIds = nodeTestIds(V99MatchJournalMenuCardView(cardProps(view)));
    return (view.empty && view.replay === null && view.rows.length === 0 && view.bests.length === 0 && view.recordLine === 'No finished matches yet' && view.daily?.dateKey === '2026-11-15'
      && view.daily.start.seed === dailySeedForDateKey('2026-11-15') && view.daily.status === 'Not played yet today.' && view.scenarioLine === null
      && testIds.includes('v99-journal-empty') && testIds.includes('v99-journal-replay-last:disabled') && testIds.includes('v99-journal-daily') && testIds.includes('v99-journal-seed-start:disabled') && !testIds.includes('v99-journal-clear')) || json({ view, testIds });
  });
  check('v99mj_42_menu_view_history', 'The menu card shows the record, the last results with outcome and scores, the bests, and what the three starts will start', () => {
    const today = '2026-11-15';
    const record = fileAll([
      draft({ playerScore: 5200, rivalScore: 3100, seed: 111 }), draft({ outcome: 'loss', playerScore: 900, rivalScore: 4000, endCause: 'mercy_rival', daysPlayed: 12, seed: 222 }),
      draft({ dailyKey: today, seed: dailySeedForDateKey(today), playerScore: 2600, rivalScore: 2000 }), draft({ mode: 'scenario', scenarioId: 's1', scenarioTitle: 'Reef Rescue', seed: 77, playerScore: 1, rivalScore: 2 })
    ]);
    const view = buildMatchJournalMenuView(record, { ...menuInput, scenarioCompletions: 2 });
    const node = V99MatchJournalMenuCardView(cardProps(view));
    const text = nodeText(node), testIds = nodeTestIds(node);
    return (!view.empty && view.recordLine === '3 wins · 1 loss · 2 wins in a row' && view.rows.length === 4 && view.rows[0].title.startsWith('Scenario: Reef Rescue · ') && view.rows[2].scoreLine === '$900 vs $4,000' && view.rows[2].outcomeLabel === 'Lost'
      && view.rows[2].detail.includes('12 days') && view.rows[2].detail.includes("mercy rule (rival's lead)") && view.rows[2].detail.includes('seed #222') && view.rows[3].scoreLine === '$5,200 vs $3,100'
      && view.rows[1].title.includes(`daily ${today}`) && view.bests.length === 1 && view.bests[0].score === '$5,200' && view.bests[0].plays === 3
      // The newest entry with a replayable seed is the daily run (the scenario after it starts from Scenario Mode).
      && view.replay?.start.seed === dailySeedForDateKey(today) && view.replay.label.includes('as Tourist') && view.daily?.status === 'Your best today: $2,600 (1 run).' && view.scenarioLine !== null
      && text.includes('$5,200 vs $3,100') && text.includes('Play again with the last seed') && text.includes('Daily seed') && text.includes('Enter a seed') && text.includes('Clear journal')
      && testIds.filter(t => t === 'v99-journal-row').length === 4 && testIds.includes('v99-journal-replay-last') && testIds.includes('v99-journal-clear') && testIds.includes('v99-journal-scenarios')) || json({ view, testIds });
  });
  check('v99mj_43_menu_card_seed_form', 'The seed form starts only a valid seed, in the chosen mode and difficulty, and says what a seed is when the text is not one', () => {
    const view = buildMatchJournalMenuView(emptyMatchJournal(), menuInput);
    const started: MatchJournalStart[] = [];
    const click = (node: unknown, testId: string): void => {
      if (Array.isArray(node)) { node.forEach(n => click(n, testId)); return; }
      if (!React.isValidElement(node)) return;
      const el = node as React.ReactElement<{ children?: unknown; 'data-testid'?: string; onClick?: () => void; disabled?: boolean }>;
      if (el.props['data-testid'] === testId && !el.props.disabled && el.props.onClick) el.props.onClick();
      click(el.props.children, testId);
    };
    const bad = V99MatchJournalMenuCardView(cardProps(view, { seedText: 'abc', onStart: s => started.push(s) }));
    click(bad, 'v99-journal-seed-start');
    const good = V99MatchJournalMenuCardView(cardProps(view, { seedText: ' #4242 ', seedMode: 'grand_tour', seedDifficulty: 'hard', onStart: s => started.push(s) }));
    click(good, 'v99-journal-seed-start'); click(good, 'v99-journal-daily'); click(good, 'v99-journal-replay-last');
    const solo = nodeTestIds(V99MatchJournalMenuCardView(cardProps(view, { seedMode: 'single' })));
    return (nodeTestIds(bad).includes('v99-journal-seed-error') && nodeTestIds(bad).includes('v99-journal-seed-start:disabled') && !nodeTestIds(good).includes('v99-journal-seed-error')
      && json(started) === json([{ mode: 'grand_tour', difficulty: 'hard', seed: 4242, character: null, asChosen: true /* V11.5: by the rules chosen at the setup */ }, view.daily?.start]) && !solo.includes('v99-journal-seed-difficulty') && nodeTestIds(good).includes('v99-journal-seed-difficulty')) || json(started);
  });
  check('v99mj_44_menu_bests_toggle', 'More than three bests are folded behind "Show all"', () => {
    const record = fileAll(['Tourist', 'Businessman', 'Explorer', 'Scientist'].flatMap(c => [draft({ character: c }), draft({ character: c, difficulty: 'hard' })]));
    const view = buildMatchJournalMenuView(record, menuInput);
    const folded = nodeTestIds(V99MatchJournalMenuCardView(cardProps(view))), open = nodeTestIds(V99MatchJournalMenuCardView(cardProps(view, { showAllBests: true })));
    return (view.bests.length === 8 && folded.filter(t => t === 'v99-journal-best').length === 3 && open.filter(t => t === 'v99-journal-best').length === 8 && folded.includes('v99-journal-bests-toggle')) || json(folded);
  });
  check('v99mj_45_end_view', 'The end screen block states where the match ranks, the record and the daily result — and only for the match that was filed', () => {
    const today = '2026-11-15';
    const history = fileAll([draft({ playerScore: 4000 }), draft({ dailyKey: today, seed: dailySeedForDateKey(today), playerScore: 3000 })]);
    const filed = upsertMatchJournalEntry(history, draft({ dailyKey: today, seed: dailySeedForDateKey(today), playerScore: 4600 }), 9, null);
    const view = buildMatchJournalEndView(filed.record, filed.id);
    const mark: MatchJournalFiledMark = { epoch: 7, id: filed.id ?? 0, text: 't', saved: true };
    const scenario = buildMatchJournalEndView(fileAll([draft({ mode: 'scenario', scenarioId: 's1', seed: 5 })]), 1);
    return (view !== null && view.newBest && view.standingLine === 'New personal best! $4,600 beats your previous best of $4,000 by $600.' && view.recordLine === '3 wins · 0 losses · 3 wins in a row'
      && view.dailyLine === `Daily seed ${today}: your best run of the day (2 runs).` && view.replay?.seed === dailySeedForDateKey(today) && view.setupLine === matchJournalSetupLabel(draft())
      && buildMatchJournalEndView(filed.record, 99) === null && buildMatchJournalEndView(null, 1) === null && buildMatchJournalEndView(filed.record, null) === null
      && matchJournalEndViewFor(true, filed.record, mark, 7).view !== null && matchJournalEndViewFor(true, filed.record, mark, 8).view === null && matchJournalEndViewFor(true, filed.record, null, 7).view === null
      && scenario !== null && scenario.standingLine === null && scenario.replay === null && scenario.setupLine === null) || json(view);
  });
  check('v99mj_46_end_block', 'The end block renders nothing until the match is filed, offers "Play this seed again" only when the end screen offers a rematch and the match has a seed', () => {
    const record = fileAll([draft({ seed: 4242 })]);
    const view = buildMatchJournalEndView(record, 1);
    const started: MatchJournalStart[] = [];
    const shown = V99MatchJournalEndBlock({ view, saved: true, canReplaySeed: true, onReplaySeed: s => started.push(s) });
    const chapter = V99MatchJournalEndBlock({ view, saved: true, canReplaySeed: false, onReplaySeed: () => undefined });
    const legacy = V99MatchJournalEndBlock({ view: buildMatchJournalEndView(fileAll([draft({ seed: null })]), 1), saved: true, canReplaySeed: true, onReplaySeed: () => undefined });
    const nothing = V99MatchJournalEndBlock({ view: null, saved: true, canReplaySeed: true, onReplaySeed: () => undefined });
    const button = (node: unknown): (() => void) | null => {
      if (Array.isArray(node)) return node.map(button).find(Boolean) ?? null;
      if (!React.isValidElement(node)) return null;
      const el = node as React.ReactElement<{ children?: unknown; 'data-testid'?: string; onClick?: () => void }>;
      return el.props['data-testid'] === 'v99-journal-replay-seed' && el.props.onClick ? el.props.onClick : button(el.props.children);
    };
    button(shown)?.();
    return (nothing === null && json(nodeTestIds(shown)) === json(['v99-journal-end', 'v99-journal-standing', 'v99-journal-setup', 'v99-journal-end-record', 'v99-journal-replay-seed']) && nodeText(shown).includes('Play this seed again (#4242)')
      && nodeText(shown).includes('First result for this setup') && !nodeTestIds(chapter).includes('v99-journal-replay-seed') && !nodeTestIds(legacy).includes('v99-journal-replay-seed') && nodeTestIds(legacy).includes('v99-journal-end')
      && json(started) === json([{ mode: 'ai', difficulty: 'medium', seed: 4242, character: 'Tourist' }])) || json({ ids: nodeTestIds(shown), started });
  });

  // ---- Off by default, and never part of a save ------------------------------------------------------------------------------
  check('v99mj_47_off_by_default', 'The journal is off by default, read strictly, and remembered with the profile (never restored from a save)', () => {
    const defaults = createDefaultGameSettings() as GameSettingsState & { matchJournalEnabled?: unknown };
    const sanitized = [sanitizeGameSettings({}), sanitizeGameSettings({ matchJournalEnabled: 'yes' }), sanitizeGameSettings({ matchJournalEnabled: 1 })].map(s => (s as { matchJournalEnabled?: unknown }).matchJournalEnabled);
    const on = (sanitizeGameSettings({ matchJournalEnabled: true }) as { matchJournalEnabled?: unknown }).matchJournalEnabled;
    return (defaults.matchJournalEnabled === false && sanitized.every(v => v === false) && on === true && V99_PERSISTED_PROFILE_SETTING_KEYS.includes('matchJournalEnabled')
      && V95_PROFILE_SCOPED_SETTING_KEYS.includes('matchJournalEnabled') && !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('matchJournalEnabled')) || json({ sanitized, on });
  });
  check('v99mj_48_not_in_saves', 'The journal lives in its own storage key only: a save bundle carries no journal, with the setting on or off', () => {
    const fixture = createV95SaveFixture();
    const withFlag = validateSaveDataCore({ ...fixture, gameSettings: { ...fixture.gameSettings, matchJournalEnabled: true } });
    const bundles: SaveGameData[] = [fixture, validateSaveDataCore(fixture), withFlag];
    const journalKeys = bundles.flatMap(b => [...Object.keys(b), ...Object.keys(b.gameState || {}), ...Object.keys(b.player || {})]).filter(k => /journal/i.test(k));
    return (journalKeys.length === 0 && bundles.every(b => !JSON.stringify(b).includes(MATCH_JOURNAL_STORAGE_KEY))) || json(journalKeys);
  });
  // ---- W4A (final review) ----------------------------------------------------------------------------------------------
  check('v99mj_z01_scenario_records_belong_to_the_journal', 'f2-05: scenario ticks are written, read and shown only with the journal on, and Clear removes them with the journal', () => {
    const store = createV99MemoryStorage({});
    const skipped = recordScenarioCompletionForJournal(store, { matchJournalEnabled: false }, 'outback_siege', 12);
    const emptyAfterOff = Object.keys(store.data).length === 0;
    const written = recordScenarioCompletionForJournal(store, { matchJournalEnabled: true }, 'outback_siege', 12);
    const seenOn = Object.keys(scenarioRecordsForJournal(store, { matchJournalEnabled: true })), seenOff = Object.keys(scenarioRecordsForJournal(store, {})), seenBad = Object.keys(scenarioRecordsForJournal(store, { matchJournalEnabled: 'yes' }));
    recordMatchInJournal(store, draft(), 1, null);
    const cleared = clearMatchJournal(store);
    return (skipped === null && emptyAfterOff && written !== null && written.firstCompletion && seenOn.join() === 'outback_siege' && seenOff.length === 0 && seenBad.length === 0
      && cleared && Object.keys(store.data).length === 0 && Object.keys(readScenarioRecords(store).scenarios).length === 0) || json({ skipped, written, seenOn, seenOff, data: store.data });
  });
  check('v99mj_z02_scenario_row_and_pills', 'f3-07 / f1-11: a scenario\'s journal row says whether its objectives were met (no money scores); other rows keep "$X vs $Y"; Light pills use dark text', () => {
    const lostScenario = matchJournalRowScoreLine({ winMetric: 'money', playerScore: 17251, rivalScore: 1948, scenarioId: 'outback_siege', outcome: 'loss', daysPlayed: 9 });
    const wonScenario = matchJournalRowScoreLine({ winMetric: 'money', playerScore: 20000, rivalScore: 1948, scenarioId: 'outback_siege', outcome: 'win', daysPlayed: 15 });
    const plain = matchJournalRowScoreLine({ winMetric: 'money', playerScore: 5200, rivalScore: 3100, scenarioId: null, outcome: 'win', daysPlayed: 9 });
    const journal = upsertMatchJournalEntry(emptyMatchJournal(), draft({ mode: 'scenario', scenarioId: 'outback_siege', scenarioTitle: 'Outback Siege', outcome: 'loss', playerScore: 17251, rivalScore: 1948, daysPlayed: 9 }), 5, null).record;
    const row = buildMatchJournalMenuView(journal, { todayKey: null, winMetric: 'money', scenarioCompletions: 0 }).rows[0];
    return (lostScenario === 'Objectives not met (9 days)' && wonScenario === 'Objectives met on day 15' && plain === '$5,200 vs $3,100' && row !== undefined && row.scoreLine === 'Objectives not met (9 days)' && !row.scoreLine.includes('$')
      && matchJournalChipClasses(false).loss === 'bg-rose-100 text-rose-800' && matchJournalChipClasses(true).loss === 'bg-rose-500/20 text-rose-400') || json({ lostScenario, wonScenario, plain, row });
  });
  return results;
}

