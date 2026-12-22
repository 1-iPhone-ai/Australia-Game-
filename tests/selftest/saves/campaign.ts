// <imports> written by `npm run imports`: do not edit this block
import { AI_PERSONALITY_PROFILES_V63, VERSION_CONSTANTS } from '../../../src/game/data/regions-challenges-goods';
import { deriveDomainSeed, RNG_STREAM_NAMES, type WinMetric } from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { drawGameRandom, GameplayRngRegistry, globalRngRegistry, sanitizeGameSettings, setRngMasterSeed, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { migrateSaveToV71Expansion } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import {
  createV95SaveFixture, prepareSaveLoadTransaction, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS, v95MigrateSaveForLoad,
  v95WithIsolatedGlobals,
} from '../../../src/game/saves/stability-and-release-checks';
import { V108_REGIONS } from '../../../src/game/world/economic-geography';
import {
  advanceChapter, applyBranchChoice, assertNeverCampaign, attachCampaignToSave, beginChapter, buildCampaignMatchSummary, buildCampaignMenuView,
  CAMPAIGN_ARC_MAX, CAMPAIGN_ARC_MIN, CAMPAIGN_CHAPTER_COUNT, CAMPAIGN_CHAPTER_STATUSES, CAMPAIGN_LAST_CHAPTER_INDEX, CAMPAIGN_RIVAL_NAMES,
  CAMPAIGN_RIVAL_STAT_MAX, CAMPAIGN_RIVAL_STAT_MIN, CAMPAIGN_STORAGE_KEY, type CampaignBranchOffer, type CampaignChapterOutcome, type CampaignChoice,
  type CampaignEvent, campaignIdForSeed, type CampaignMatchSummary, campaignMenuEntries, campaignNextStep, campaignNonEmpty, type CampaignSaveBundle,
  campaignSeedForSerial, type CampaignState, type CampaignStorage, campaignSummaryProblem, campaignTransitionError, completeChapter,
  createCampaignRivalProfile, createDefaultCampaignCarryOver, extractCampaignFromSave, finishCampaign, normalizeCampaignSeed, provisionalCampaignEndingId,
  readCampaignSlot, reduceCampaign, sanitizeCampaignState, startCampaign, writeCampaignSlot,
} from '../../../src/game/saves/campaign';
// </imports>

/** Every broken invariant of a campaign state (empty when it is coherent). */
export function checkCampaignInvariants(state: CampaignState): string[] {
  const out: string[] = [];
  const k = state.chapterResults.length;
  if (!Number.isInteger(state.chapterIndex) || state.chapterIndex < 0 || state.chapterIndex > CAMPAIGN_LAST_CHAPTER_INDEX) out.push('chapterIndex out of range');
  if (!CAMPAIGN_CHAPTER_STATUSES.includes(state.chapterStatus)) out.push('unknown chapterStatus');
  if (normalizeCampaignSeed(state.seed) !== state.seed) out.push('seed not normalised');
  state.chapterResults.forEach((r, i) => { if (r.chapterIndex !== i) out.push(`result ${i} has chapterIndex ${r.chapterIndex}`); if (campaignSummaryProblem(r)) out.push(`result ${i}: ${campaignSummaryProblem(r)}`); });
  const before = state.chapterStatus === 'briefing' || state.chapterStatus === 'playing';
  if (before && k !== state.chapterIndex) out.push(`${state.chapterStatus} needs ${state.chapterIndex} results, has ${k}`);
  if (!before && k !== state.chapterIndex + 1) out.push(`${state.chapterStatus} needs ${state.chapterIndex + 1} results, has ${k}`);
  const seen = new Set<number>();
  state.choiceLedger.forEach(c => {
    const r = state.chapterResults[c.chapterIndex];
    if (seen.has(c.chapterIndex)) out.push(`two choices for chapter ${c.chapterIndex}`);
    seen.add(c.chapterIndex);
    if (!r || r.branch.kind !== 'offer' || r.branch.choiceId !== c.choiceId || !r.branch.optionIds.includes(c.optionId)) out.push(`choice for chapter ${c.chapterIndex} matches no offer`);
  });
  state.chapterResults.forEach(r => {
    if (r.branch.kind === 'offer' && r.chapterIndex < state.chapterIndex && !seen.has(r.chapterIndex)) out.push(`chapter ${r.chapterIndex} moved on without its choice`);
  });
  if (state.chapterStatus === 'branching' && !seen.has(state.chapterIndex)) out.push('branching without a choice');
  if (state.chapterStatus === 'debrief' && seen.has(state.chapterIndex)) out.push('debrief after the choice was made');
  if (state.chapterStatus === 'complete' && (state.chapterIndex !== CAMPAIGN_LAST_CHAPTER_INDEX || !campaignNonEmpty(state.endingId))) out.push('complete needs chapter 8 and an ending');
  if (state.chapterStatus !== 'complete' && state.endingId !== null) out.push('endingId before completion');
  if (state.rivalProfile.arc < CAMPAIGN_ARC_MIN || state.rivalProfile.arc > CAMPAIGN_ARC_MAX) out.push('arc out of range');
  return out;
}

export function isCampaignSaveBundle(data: SaveGameData | null | undefined): data is CampaignSaveBundle {
  return Boolean(data && data.campaign && sanitizeCampaignState(data.campaign));
}

export type CampaignFixtureKind = 'empty' | 'mid_chapter_4' | 'complete';

const CAMPAIGN_FIXTURE_SEED = 4242;

function fixtureSummary(chapterIndex: number, won: boolean, branch: CampaignBranchOffer): CampaignMatchSummary {
  return { chapterIndex, outcome: won ? 'won' : 'lost', scoreMetric: 'money', playerScore: 1000 + chapterIndex * 250 + (won ? 400 : 0), rivalScore: 1200 + chapterIndex * 200, daysPlayed: 10 + chapterIndex, finalRegion: V108_REGIONS[chapterIndex % V108_REGIONS.length], branch };
}

/** Plays chapters through the real state machine: odd chapters offer a two-way branch and pick option b. */
function playCampaignChapters(start: CampaignState, chapters: number): CampaignState {
  let s = start;
  for (let i = 0; i < chapters; i++) {
    const offer: CampaignBranchOffer = i % 2 === 1 ? { kind: 'offer', choiceId: `ch${i + 1}_fork`, optionIds: [`ch${i + 1}_a`, `ch${i + 1}_b`] } : { kind: 'none' };
    s = completeChapter(beginChapter(s), fixtureSummary(i, i % 3 !== 1, offer));
    if (offer.kind === 'offer') s = applyBranchChoice(s, { chapterIndex: i, choiceId: offer.choiceId, optionId: offer.optionIds[1] });
    if (i < CAMPAIGN_LAST_CHAPTER_INDEX) s = advanceChapter(s);
  }
  return s;
}

/** The fixtures the brief asks for: an empty campaign, a mid-chapter-4 campaign (and a finished one). */
export function createCampaignFixture(kind: CampaignFixtureKind): CampaignState {
  const start = startCampaign(CAMPAIGN_FIXTURE_SEED, { rivalryCampaignEnabled: true });
  if (!start) throw new Error('campaign fixture: startCampaign returned null');
  switch (kind) {
    case 'empty': return start;
    case 'mid_chapter_4': return beginChapter(playCampaignChapters(start, 3));
    case 'complete': {
      const done = playCampaignChapters(start, CAMPAIGN_CHAPTER_COUNT);
      return finishCampaign(done, { endingId: provisionalCampaignEndingId(done) });
    }
    default: return assertNeverCampaign(kind);
  }
}

export function createCampaignSaveFixture(kind: CampaignFixtureKind): CampaignSaveBundle {
  const bundle = attachCampaignToSave(createV95SaveFixture(), createCampaignFixture(kind), { rivalryCampaignEnabled: true });
  if (!isCampaignSaveBundle(bundle)) throw new Error('campaign save fixture lost its campaign');
  return bundle;
}

/** The V9.7 stream list, in order: the Campaign stream is appended after it so no existing stream moves. */
const V97_RNG_STREAM_NAMES: readonly string[] = ['World', 'AIReasoning', 'AICandidates', 'AITieBreaking', 'AIFallbacks', 'Challenges', 'Markets', 'RandomEvents', 'Weather', 'Sabotage', 'Opponent', 'Team', 'Emergency', 'HumanAutomation', 'BalanceLab', 'TeamDraft', 'Mastery', 'Mining', 'Combat', 'Crafting', 'RegionalStanding', 'Expedition', 'Replay', 'System', 'Guardian'];


export function runV98CampaignStateSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const ON = { rivalryCampaignEnabled: true };
  const OFF = { rivalryCampaignEnabled: false };
  const fresh = (seed = 777): CampaignState => { const s = startCampaign(seed, ON); if (!s) throw new Error('startCampaign returned null'); return s; };
  const summary = (state: CampaignState, over: Partial<CampaignMatchSummary> = {}): CampaignMatchSummary => ({ ...fixtureSummary(state.chapterIndex, true, { kind: 'none' }), ...over });
  const json = (v: unknown) => JSON.stringify(v);
  const memStore = (): CampaignStorage & { data: Record<string, string> } => {
    const data: Record<string, string> = {};
    return { data, getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; }, removeItem: k => { delete data[k]; } };
  };
  const offerOf = (choiceId: string, ...optionIds: string[]): CampaignBranchOffer => ({ kind: 'offer', choiceId, optionIds });

  // ---- The 'Campaign' RNG stream ---------------------------------------------------------------------------------------
  // V11.3: 'RivalLuck' (the dice of the rival's own tries) follows 'Campaign'; both are left out of a save while unused.
  check('v98c1_01_stream_registered', "'Campaign' follows the V9.7 streams, which keep their places; only V11.3's 'RivalLuck' comes after it", () => {
    const names: readonly string[] = RNG_STREAM_NAMES;
    return (names[V97_RNG_STREAM_NAMES.length] === 'Campaign' && names.slice(V97_RNG_STREAM_NAMES.length + 1).join() === 'RivalLuck' && V97_RNG_STREAM_NAMES.every((n, i) => names[i] === n)) || names.join(',');
  });
  check('v98c1_02_stream_audited', 'Campaign draws are counted and hashed exactly like every other stream', () => {
    const a = new GameplayRngRegistry(99), b = new GameplayRngRegistry(99);
    const va = [a.draw('Campaign'), a.draw('Campaign')];
    const vb = [b.draw('Challenges'), b.draw('Challenges')];
    const sa = a.streams.Campaign, sb = b.streams.Challenges;
    const sameMechanics = sa.drawCount === 2 && sb.drawCount === 2 && sa.rollingHash !== 0 && sb.rollingHash !== 0 && va.every(v => v >= 0 && v < 1) && vb.every(v => v >= 0 && v < 1);
    return (sameMechanics && sa.streamSeed === deriveDomainSeed(99, 'Campaign') && sa.streamSeed !== sb.streamSeed) || json({ sa, sb });
  });
  check('v98c1_03_stream_export_untouched', 'An untouched Campaign stream is left out of exports (V9.7 shape); a drawn one is exported', () => {
    const r = new GameplayRngRegistry(5);
    const before = Object.keys(r.exportStreamStates());
    r.draw('Campaign');
    const after = r.exportStreamStates();
    return (!before.includes('Campaign') && !before.includes('campaign') && after.Campaign?.drawCount === 1 && after.campaign === after.Campaign) || before.join(',');
  });
  check('v98c1_04_stream_import_roundtrip', 'An exported Campaign stream imports back exactly; absent means untouched', () => {
    const a = new GameplayRngRegistry(11); a.draw('Campaign'); a.draw('Campaign');
    const b = new GameplayRngRegistry(11); b.importStreamStates(a.exportStreamStates());
    const same = a.draw('Campaign') === b.draw('Campaign');
    const c = new GameplayRngRegistry(11); c.draw('Campaign');
    c.importStreamStates(new GameplayRngRegistry(11).exportStreamStates());
    return (same && c.streams.Campaign.drawCount === 0 && c.streams.Campaign.currentState === deriveDomainSeed(11, 'Campaign')) || json(c.streams.Campaign);
  });
  check('v98c1_05_stream_global_audit', 'The global registry audits a Campaign draw like every other stream (scoped, counted, deterministic)', () => {
    const run = () => v95WithIsolatedGlobals(() => { setRngMasterSeed(31, true); const v = drawGameRandom('Campaign'); return { v, n: globalRngRegistry.streams.Campaign.drawCount }; });
    const x = run(), y = run();
    return (x.n === 1 && x.v === y.v && x.v >= 0 && x.v < 1) || json([x, y]);
  });
  check('v98c1_06_no_math_random', 'Starting and playing a campaign never calls Math.random', () => {
    const original = Math.random;
    let calls = 0;
    Math.random = () => { calls += 1; return 0.5; };
    try { createCampaignFixture('complete'); campaignSeedForSerial(1337, 3); sanitizeCampaignState(json(createCampaignFixture('mid_chapter_4'))); }
    finally { Math.random = original; }
    return calls === 0 || `${calls} Math.random calls`;
  });

  // ---- Seeds and the rival -------------------------------------------------------------------------------------------
  check('v98c1_07_same_seed_same_rival', 'The same seed gives the same campaign id and rival profile', () => {
    const a = fresh(123456), b = fresh(123456);
    return (json(a.rivalProfile) === json(b.rivalProfile) && a.campaignId === b.campaignId && json(createCampaignRivalProfile(123456)) === json(a.rivalProfile)) || json([a.rivalProfile, b.rivalProfile]);
  });
  check('v98c1_08_rivals_vary', 'Different seeds give a spread of rivals (names, personalities, stats)', () => {
    const rivals = Array.from({ length: 60 }, (_, i) => createCampaignRivalProfile(1000 + i * 7919));
    const names = new Set(rivals.map(r => r.name)).size, kinds = new Set(rivals.map(r => r.personality)).size, stats = new Set(rivals.map(r => json(r.stats))).size;
    return (names >= 8 && kinds >= 5 && stats >= 20) || json({ names, kinds, stats });
  });
  check('v98c1_09_rival_valid', 'Rival personalities come from the existing V6.3 set; stats, voice seed and arc are in range', () => {
    const bad = Array.from({ length: 40 }, (_, i) => createCampaignRivalProfile(i + 1)).filter(r => !(r.personality in AI_PERSONALITY_PROFILES_V63) || (r.personality as string) === 'support_teammate'
      || Object.values(r.stats).some(v => !Number.isInteger(v) || v < CAMPAIGN_RIVAL_STAT_MIN || v > CAMPAIGN_RIVAL_STAT_MAX) || !(r.voiceSeed > 0 && r.voiceSeed <= 4294967295) || r.arc !== 0 || !CAMPAIGN_RIVAL_NAMES.includes(r.name));
    return bad.length === 0 || json(bad[0]);
  });
  check('v98c1_10_new_campaign_seeds', 'New-campaign seeds are reproducible per (world seed, serial) and differ between serials', () => {
    const a = [1, 2, 3, 4].map(n => campaignSeedForSerial(1337, n)), b = [1, 2, 3, 4].map(n => campaignSeedForSerial(1337, n));
    return (json(a) === json(b) && new Set(a).size === 4 && a.every(s => Number.isInteger(s) && s >= 1) && campaignSeedForSerial(1338, 1) !== a[0]) || json(a);
  });

  // ---- The state machine ---------------------------------------------------------------------------------------------
  check('v98c1_11_flag_off_no_state', 'With rivalryCampaignEnabled off, startCampaign creates nothing', () =>
    (startCampaign(5, OFF) === null && startCampaign(5, {}) === null) || 'state created');
  check('v98c1_12_start_shape', 'A new campaign starts at chapter 1 briefing with empty results, ledger and carry-over', () => {
    const s = fresh(42);
    return (s.chapterIndex === 0 && s.chapterStatus === 'briefing' && s.chapterResults.length === 0 && s.choiceLedger.length === 0 && s.endingId === null
      && s.createdAtGameVersion === VERSION_CONSTANTS.GAME_VERSION && json(s.carryOver) === json(createDefaultCampaignCarryOver()) && checkCampaignInvariants(s).length === 0) || json(s);
  });
  check('v98c1_13_begin_complete', 'beginChapter → playing; completeChapter records the summary verbatim → debrief', () => {
    const p = beginChapter(fresh());
    const sum = summary(p);
    const d = completeChapter(p, sum);
    return (p.chapterStatus === 'playing' && d.chapterStatus === 'debrief' && json(d.chapterResults[0]) === json(sum) && d.chapterIndex === 0) || json(d);
  });
  check('v98c1_14_advance', 'With no branch offered, advanceChapter moves to the next briefing', () => {
    const n = advanceChapter(completeChapter(beginChapter(fresh()), summary(beginChapter(fresh()))));
    return (n.chapterIndex === 1 && n.chapterStatus === 'briefing' && n.chapterResults.length === 1) || json(n);
  });
  check('v98c1_15_branch_then_advance', 'An offered branch must be chosen (→ branching, ledgered) before the next chapter', () => {
    const p = beginChapter(fresh());
    const d = completeChapter(p, summary(p, { branch: offerOf('fork', 'left', 'right') }));
    const blocked = advanceChapter(d);
    const b = applyBranchChoice(d, { chapterIndex: 0, choiceId: 'fork', optionId: 'right' });
    const n = advanceChapter(b);
    return (blocked === d && campaignTransitionError(d, { type: 'advanceChapter' })?.code === 'branch_choice_pending' && b.chapterStatus === 'branching'
      && json(b.choiceLedger) === json([{ chapterIndex: 0, choiceId: 'fork', optionId: 'right' }]) && n.chapterIndex === 1 && n.chapterStatus === 'briefing') || json(n);
  });
  check('v98c1_16_finish', 'Only chapter 8, settled, finishes — with an ending', () => {
    const done = createCampaignFixture('complete');
    return (done.chapterStatus === 'complete' && done.chapterIndex === CAMPAIGN_LAST_CHAPTER_INDEX && done.endingId === provisionalCampaignEndingId(done) && done.chapterResults.length === CAMPAIGN_CHAPTER_COUNT) || json(done);
  });
  check('v98c1_17_full_path', 'A full eight-chapter run keeps every invariant at every step and ledgers each offered branch', () => {
    let s = fresh(2024);
    const problems: string[] = [];
    const step = (next: CampaignState, label: string) => { if (next === s) problems.push(`${label} rejected at ${s.chapterIndex}`); s = next; problems.push(...checkCampaignInvariants(s).map(p => `${label}: ${p}`)); };
    for (let i = 0; i < CAMPAIGN_CHAPTER_COUNT; i++) {
      step(beginChapter(s), 'begin');
      const offer = i % 3 === 0 ? offerOf(`c${i}`, 'x', 'y', 'z') : ({ kind: 'none' } as CampaignBranchOffer);
      step(completeChapter(s, summary(s, { branch: offer })), 'complete');
      if (offer.kind === 'offer') step(applyBranchChoice(s, { chapterIndex: i, choiceId: offer.choiceId, optionId: 'z' }), 'choose');
      if (i < CAMPAIGN_LAST_CHAPTER_INDEX) step(advanceChapter(s), 'advance'); else step(finishCampaign(s, { endingId: 'provisional_level' }), 'finish');
    }
    return (problems.length === 0 && s.chapterStatus === 'complete' && s.choiceLedger.length === 3) || problems.slice(0, 4).join('; ');
  });
  check('v98c1_18_illegal_begin', 'beginChapter outside a briefing is rejected (same object, wrong_status)', () => {
    const p = beginChapter(fresh());
    return (beginChapter(p) === p && campaignTransitionError(p, { type: 'beginChapter' })?.code === 'wrong_status') || 'accepted';
  });
  check('v98c1_19_illegal_complete', 'completeChapter rejects wrong status, wrong chapter and malformed summaries', () => {
    const b = fresh(), p = beginChapter(b);
    const cases: Array<[CampaignState, CampaignMatchSummary, string]> = [
      [b, summary(b), 'wrong_status'],
      [p, summary(p, { chapterIndex: 1 }), 'wrong_chapter'],
      [p, summary(p, { playerScore: NaN }), 'invalid_summary'],
      [p, summary(p, { outcome: 'draw' as unknown as CampaignChapterOutcome }), 'invalid_summary'],
      [p, summary(p, { scoreMetric: 'gold' as unknown as WinMetric }), 'invalid_summary'],
      [p, summary(p, { daysPlayed: -2 }), 'invalid_summary'],
      [p, summary(p, { finalRegion: ' ' }), 'invalid_summary'],
      [p, summary(p, { branch: offerOf('f', 'only-one') }), 'invalid_summary'],
      [p, summary(p, { branch: offerOf('f', 'a', 'a') }), 'invalid_summary']
    ];
    const bad = cases.filter(([s, sum, code]) => completeChapter(s, sum) !== s || campaignTransitionError(s, { type: 'completeChapter', summary: sum })?.code !== code);
    return bad.length === 0 || `${bad.length} accepted: ${json(bad[0][1])}`;
  });
  check('v98c1_20_illegal_branch', 'applyBranchChoice rejects a missing offer, a wrong choice, an unknown option and a second choice', () => {
    const p = beginChapter(fresh());
    const none = completeChapter(p, summary(p));
    const off = completeChapter(p, summary(p, { branch: offerOf('fork', 'a', 'b') }));
    const chosen = applyBranchChoice(off, { chapterIndex: 0, choiceId: 'fork', optionId: 'a' });
    const cases: Array<[CampaignState, CampaignChoice, string]> = [
      [none, { chapterIndex: 0, choiceId: 'fork', optionId: 'a' }, 'no_branch_offered'],
      [off, { chapterIndex: 0, choiceId: 'other', optionId: 'a' }, 'unknown_choice'],
      [off, { chapterIndex: 0, choiceId: 'fork', optionId: 'c' }, 'unknown_option'],
      [off, { chapterIndex: 3, choiceId: 'fork', optionId: 'a' }, 'wrong_chapter'],
      [chosen, { chapterIndex: 0, choiceId: 'fork', optionId: 'b' }, 'branch_already_chosen'],
      [p, { chapterIndex: 0, choiceId: 'fork', optionId: 'a' }, 'wrong_status']
    ];
    const bad = cases.filter(([s, c, code]) => applyBranchChoice(s, c) !== s || campaignTransitionError(s, { type: 'applyBranchChoice', choice: c })?.code !== code);
    return bad.length === 0 || `${bad.length} accepted: ${json(bad[0][1])}`;
  });
  check('v98c1_21_illegal_advance_finish', 'advanceChapter / finishCampaign reject the wrong status, the last / not-last chapter and empty endings', () => {
    const mid = createCampaignFixture('mid_chapter_4');
    const p = beginChapter(fresh());
    const d0 = completeChapter(p, summary(p));
    const last = playCampaignChapters(fresh(9), CAMPAIGN_CHAPTER_COUNT);
    const errs = [
      campaignTransitionError(mid, { type: 'advanceChapter' })?.code,
      campaignTransitionError(last, { type: 'advanceChapter' })?.code,
      campaignTransitionError(d0, { type: 'finishCampaign', input: { endingId: 'x' } })?.code,
      campaignTransitionError(last, { type: 'finishCampaign', input: { endingId: '  ' } })?.code,
      campaignTransitionError(createCampaignFixture('complete'), { type: 'finishCampaign', input: { endingId: 'x' } })?.code
    ];
    const rejected = advanceChapter(mid) === mid && advanceChapter(last) === last && finishCampaign(d0, { endingId: 'x' }) === d0 && finishCampaign(last, { endingId: '' }) === last;
    return (rejected && json(errs) === json(['wrong_status', 'last_chapter', 'not_last_chapter', 'invalid_ending', 'wrong_status'])) || json(errs);
  });
  check('v98c1_22_total', 'Every event in every status either transitions to a coherent state or is rejected with a reason — never throws', () => {
    const states: CampaignState[] = [fresh(), beginChapter(fresh()), createCampaignFixture('mid_chapter_4'), createCampaignFixture('complete'), playCampaignChapters(fresh(3), CAMPAIGN_CHAPTER_COUNT)];
    const p = beginChapter(fresh());
    states.push(completeChapter(p, summary(p, { branch: offerOf('f', 'a', 'b') })));
    states.push(applyBranchChoice(states[states.length - 1], { chapterIndex: 0, choiceId: 'f', optionId: 'b' }));
    const problems: string[] = [];
    states.forEach((s, si) => {
      const events: CampaignEvent[] = [
        { type: 'beginChapter' },
        { type: 'completeChapter', summary: summary(s) },
        { type: 'completeChapter', summary: summary(s, { chapterIndex: s.chapterIndex + 1 }) },
        { type: 'applyBranchChoice', choice: { chapterIndex: s.chapterIndex, choiceId: 'f', optionId: 'a' } },
        { type: 'advanceChapter' },
        { type: 'finishCampaign', input: { endingId: 'provisional_ahead' } }
      ];
      events.forEach(e => {
        const err = campaignTransitionError(s, e);
        const next = reduceCampaign(s, e);
        if (err && next !== s) problems.push(`${si}/${e.type}: error but changed`);
        if (!err && next === s) problems.push(`${si}/${e.type}: allowed but unchanged`);
        if (!err) problems.push(...checkCampaignInvariants(next).map(x => `${si}/${e.type}: ${x}`));
      });
    });
    return problems.length === 0 || problems.slice(0, 3).join('; ');
  });
  check('v98c1_23_pure', 'Transitions never mutate their input', () => {
    const p = beginChapter(fresh());
    const before = json(p);
    const d = completeChapter(p, summary(p, { branch: offerOf('f', 'a', 'b') }));
    const d2 = json(d);
    applyBranchChoice(d, { chapterIndex: 0, choiceId: 'f', optionId: 'a' });
    advanceChapter(d);
    return (json(p) === before && json(d) === d2) || 'input mutated';
  });

  // ---- Persistence ---------------------------------------------------------------------------------------------------
  check('v98c1_24_sanitize_roundtrip', 'sanitizeCampaignState(JSON(state)) returns the same state for every fixture', () => {
    const kinds: CampaignFixtureKind[] = ['empty', 'mid_chapter_4', 'complete'];
    const bad = kinds.filter(k => { const s = createCampaignFixture(k); return json(sanitizeCampaignState(JSON.parse(json(s)))) !== json(s); });
    return bad.length === 0 || bad.join(',');
  });
  check('v98c1_25_missing_defaults', 'Missing fields take their defaults; a missing rival is re-derived from the seed', () => {
    const s = sanitizeCampaignState({ seed: 314159 });
    return (s !== null && s.chapterIndex === 0 && s.chapterStatus === 'briefing' && s.choiceLedger.length === 0 && json(s.carryOver) === json(createDefaultCampaignCarryOver())
      && json(s.rivalProfile) === json(createCampaignRivalProfile(314159)) && s.campaignId === campaignIdForSeed(314159) && s.createdAtGameVersion === '0.0.0') || json(s);
  });
  check('v98c1_26_garbage_and_repair', 'Garbage is rejected; incoherent progress is repaired into a coherent state', () => {
    const rejected = [null, 7, 'x', [], {}, { seed: 'a' }, { seed: NaN }].every(v => sanitizeCampaignState(v) === null);
    const mid = createCampaignFixture('mid_chapter_4');
    const broken = { ...JSON.parse(json(mid)), chapterIndex: 6, chapterStatus: 'complete', endingId: 'x' };
    const repaired = sanitizeCampaignState(broken);
    const noChoice = { ...JSON.parse(json(mid)), choiceLedger: [] };
    const stuck = sanitizeCampaignState(noChoice);
    return (rejected && repaired !== null && checkCampaignInvariants(repaired).length === 0 && repaired.chapterResults.length === 3 && repaired.endingId === null
      && stuck !== null && stuck.chapterIndex === 1 && stuck.chapterStatus === 'debrief' && checkCampaignInvariants(stuck).length === 0) || json({ repaired, stuck });
  });
  check('v98c1_27_fixtures', 'Fixtures: an empty campaign and a mid-chapter-4 campaign, both coherent', () => {
    const e = createCampaignFixture('empty'), m = createCampaignFixture('mid_chapter_4');
    return (checkCampaignInvariants(e).length === 0 && checkCampaignInvariants(m).length === 0 && e.chapterIndex === 0 && e.chapterStatus === 'briefing'
      && m.chapterIndex === 3 && m.chapterStatus === 'playing' && m.chapterResults.length === 3 && m.choiceLedger.length === 1) || json(m);
  });
  check('v98c1_28_bundle_fixed_point', 'save → load → save is a fixed point for campaign bundles (through the real load transaction)', () => {
    const save1 = createCampaignSaveFixture('mid_chapter_4');
    const tx1 = prepareSaveLoadTransaction(json(save1));
    if (!tx1.ok || !tx1.data) return `first load failed: ${tx1.report.fatalErrors.join('; ')}`;
    const loaded = extractCampaignFromSave(tx1.data, ON);
    const save2 = attachCampaignToSave(tx1.data, loaded, ON);
    const tx2 = prepareSaveLoadTransaction(json(save2));
    if (!tx2.ok || !tx2.data) return 'second load failed';
    const save3 = attachCampaignToSave(tx2.data, extractCampaignFromSave(tx2.data, ON), ON);
    return (json(loaded) === json(save1.campaign) && json(save3) === json(save2)) || 'not a fixed point';
  });
  check('v98c1_29_plain_bundle_loads', 'A plain match bundle (V9.5/V9.6/V9.7 shape) still loads, with no campaign', () => {
    const tx = prepareSaveLoadTransaction(json(createV95SaveFixture()));
    return (tx.ok && tx.data !== null && tx.data.campaign === undefined && extractCampaignFromSave(tx.data, ON) === null && !isCampaignSaveBundle(tx.data)) || tx.report.fatalErrors.join('; ');
  });
  check('v98c1_30_migration_path', 'The campaign survives the load migrations, and migrateSaveToV71Expansion still works on a campaign bundle', () => {
    const b = createCampaignSaveFixture('mid_chapter_4');
    const m1 = v95MigrateSaveForLoad(JSON.parse(json(b)));
    const v71 = migrateSaveToV71Expansion(JSON.parse(json(b)));
    const v71Campaign = v71.migratedData && typeof v71.migratedData === 'object' ? (v71.migratedData as { campaign?: unknown }).campaign : undefined;
    return (json(sanitizeCampaignState(m1.data.campaign)) === json(b.campaign) && v71.success && json(sanitizeCampaignState(v71Campaign)) === json(b.campaign)) || json({ m1: Boolean(m1.data.campaign), v71: v71.success });
  });
  check('v98c1_31_slot', 'The local Continue slot round-trips, keeps the serial, and reads corrupt data as an empty slot', () => {
    const store = memStore();
    const mid = createCampaignFixture('mid_chapter_4');
    const empty = readCampaignSlot(store);
    writeCampaignSlot(store, { version: 1, serial: 3, campaign: mid });
    const back = readCampaignSlot(store);
    store.data[CAMPAIGN_STORAGE_KEY] = '{not json';
    const corrupt = readCampaignSlot(store);
    return (empty.campaign === null && empty.serial === 0 && back.serial === 3 && json(back.campaign) === json(mid) && corrupt.campaign === null && readCampaignSlot(null).serial === 0) || json(back);
  });

  // ---- Flag off and the menu ----------------------------------------------------------------------------------------
  check('v98c1_32_flag_off_menu', 'Flag off: no campaign menu entries and no campaign card, whatever is stored', () => {
    const v = buildCampaignMenuView(OFF, createCampaignFixture('mid_chapter_4'));
    return (campaignMenuEntries(OFF).length === 0 && campaignMenuEntries({}).length === 0 && v.entries.length === 0 && v.card === null && !v.canContinue
      && json(campaignMenuEntries(ON)) === json(['new', 'continue'])) || json(v);
  });
  check('v98c1_33_flag_off_save', 'Flag off: a save carries no campaign — byte-for-byte the plain bundle', () => {
    const plain = createV95SaveFixture();
    const out = attachCampaignToSave(plain, createCampaignFixture('mid_chapter_4'), OFF);
    const stripped = attachCampaignToSave({ ...plain, campaign: createCampaignFixture('empty') }, null, OFF);
    return (out === plain && json(out) === json(plain) && !('campaign' in out) && !('campaign' in stripped)) || 'campaign leaked into the save';
  });
  check('v98c1_34_flag_off_load', 'Flag off: a loaded campaign bundle reads as a plain match', () => {
    const tx = prepareSaveLoadTransaction(json(createCampaignSaveFixture('mid_chapter_4')));
    return (tx.ok && extractCampaignFromSave(tx.data, OFF) === null && extractCampaignFromSave(tx.data, ON) !== null) || 'campaign reachable while off';
  });
  const v7CampaignOnly: GameSettingsState = { ...DEFAULT_GAME_SETTINGS, campaignModeEnabled: true, campaignEngineEnabled: true };
  check('v98c1_35_settings', 'rivalryCampaignEnabled defaults OFF, is registered, profile-scoped, indexed and sanitized; the V7 campaignModeEnabled is untouched', () =>
    (DEFAULT_GAME_SETTINGS.rivalryCampaignEnabled === false && SMART_CONTROLLABLE_SETTINGS_REGISTRY.some(s => s.key === 'rivalryCampaignEnabled' && s.defaultValue === false && s.valueType === 'boolean')
      && V95_PROFILE_SCOPED_SETTING_KEYS.includes('rivalryCampaignEnabled') && !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('rivalryCampaignEnabled')
      && SETTINGS_HUB_SECTION_INDEX.some(s => s.id === 'gameplay.rivalryCampaign' && (s.fieldKeys as readonly string[]).includes('rivalryCampaignEnabled'))
      && sanitizeGameSettings({ rivalryCampaignEnabled: 'yes' }).rivalryCampaignEnabled === false && sanitizeGameSettings({ rivalryCampaignEnabled: true }).rivalryCampaignEnabled === true
      && startCampaign(1, v7CampaignOnly) === null) || 'settings wiring');
  check('v98c1_36_menu_steps', 'Continue Campaign names the right next step in every status', () => {
    const b = fresh(), p = beginChapter(b);
    const d = completeChapter(p, summary(p));
    const o = completeChapter(p, summary(p, { branch: offerOf('f', 'a', 'b') }));
    const last = playCampaignChapters(fresh(5), CAMPAIGN_CHAPTER_COUNT);
    const steps = [b, p, d, o, applyBranchChoice(o, { chapterIndex: 0, choiceId: 'f', optionId: 'a' }), last, createCampaignFixture('complete')].map(campaignNextStep);
    const view = buildCampaignMenuView(ON, o);
    return (json(steps) === json(['begin', 'restart', 'advance', 'choose', 'advance', 'finish', 'none']) && view.card !== null && view.card.choices.length === 2 && !view.canContinue
      && buildCampaignMenuView(ON, null).canContinue === false) || json(steps);
  });
  check('v98c1_37_match_summary', 'The match-end summary builder maps the outcome and guards every field', () => {
    const s = buildCampaignMatchSummary({ chapterIndex: 2, playerWon: false, playerValue: 4100, aiValue: 5200, metric: 'netWorth', day: 14.7, finalRegion: 'TAS', branch: { kind: 'none' } });
    const g = buildCampaignMatchSummary({ chapterIndex: 0, playerWon: true, playerValue: NaN, aiValue: Infinity, metric: 'gold', day: -1, finalRegion: '', branch: { kind: 'none' } });
    return (s.outcome === 'lost' && s.scoreMetric === 'netWorth' && s.daysPlayed === 14 && s.finalRegion === 'TAS' && campaignSummaryProblem(s) === null
      && g.playerScore === 0 && g.rivalScore === 0 && g.scoreMetric === 'money' && g.daysPlayed === 0 && g.finalRegion === 'NSW' && campaignSummaryProblem(g) === null) || json([s, g]);
  });
  return results;
}

