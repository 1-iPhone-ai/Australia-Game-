// <imports> written by `npm run imports`: do not edit this block
import {
  AI_MEMORY_EVENT_CAP, type AiSuggestedAction, applyAiMemoryInfluence, applyCommittedActionToAiMemories, applyPersistencePolicyToSettings,
  applyProactiveResults, applyTurnDecayToAiMemories, buildAuthorizedSnapshotFromGame, commitMatchToStore, computeNegotiationThresholdShift,
  confirmEnableAndVerifyPersistentMemory, consolidateProfile, createEmptyCommunicationState, createFreshAiMemories, disablePersistentMemory,
  emptyPersistentStore, evaluateProactiveIntelligence, evaluateSuggestedActionGate, exportPersistentMemoryBackup, getFilteredAiMemoryInspectionView,
  getPersistenceGeneration, HUMAN_PROFILE_ID, importPersistentMemoryBackup, isPersistenceConsentActive, loadPersistencePolicy, loadPersistentStore,
  markSuggestedAction, type MemoryActorRef, migrateAiMemoriesFromSave, parseTeamPlanInstruction, type PersistentMatchSummary,
  previewPersistentMemoryBackup, profileToPriorSeed, resolveActorIdentity, sanitizeTeamStrategicPlansByTeam, savePersistentStore,
  shouldEmitLiveCommunication,
} from '../../../src/game/rival/memory';
// </imports>

type MemTestResult = { id: string; name: string; passed: boolean; detail?: string };

const memTests = (cases: Array<[string, string, () => boolean | string]>): { results: MemTestResult[] } => ({
  results: cases.map(([id, name, fn]) => { try { const r = fn(); return { id, name, passed: r === true, detail: r === true ? undefined : String(r) }; } catch (e) { return { id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }; } })
});

const MEM_OBS: MemoryActorRef[] = [{ id: 'player', kind: 'human', teamId: 'team_player' }, { id: 'ai', kind: 'ai', teamId: 'team_opponent' }, { id: 'ally_ai', kind: 'ai', teamId: 'team_player' }];


export function runAiMemoryPhase1SelfTests() {
  return memTests([
    ['p1_fresh', 'Fresh memories are empty and keyed by actor', () => { const m = createFreshAiMemories(['ai', 'ally_ai']); return Object.keys(m).join(',') === 'ai,ally_ai' && m.ai.events.length === 0 || JSON.stringify(Object.keys(m)); }],
    ['p1_record', 'A committed action is remembered by AI observers only', () => { const m = applyCommittedActionToAiMemories(createFreshAiMemories(['ai', 'ally_ai']), { actionType: 'sabotage', actorId: 'player', targetId: 'ai', turn: 3, summary: 'player sabotaged ai', stableKey: 'k1' }, MEM_OBS); return m.ai.events.length === 1 && !m.player || 'not recorded'; }],
    ['p1_idempotent', 'The same action is never remembered twice', () => { let m = createFreshAiMemories(['ai']); const a = { actionType: 'sabotage', actorId: 'player', targetId: 'ai', turn: 3, summary: 's', stableKey: 'dup' }; m = applyCommittedActionToAiMemories(m, a, MEM_OBS); m = applyCommittedActionToAiMemories(m, a, MEM_OBS); return m.ai.events.length === 1 || `${m.ai.events.length} events`; }],
    ['p1_cap', 'Event history is bounded', () => { let m = createFreshAiMemories(['ai']); for (let i = 0; i < AI_MEMORY_EVENT_CAP + 10; i++) m = applyCommittedActionToAiMemories(m, { actionType: 'sell', actorId: 'player', turn: i, summary: 's', stableKey: `c${i}` }, MEM_OBS); return m.ai.events.length === AI_MEMORY_EVENT_CAP || `${m.ai.events.length}`; }]
  ]);
}


export function runAiMemoryPhase2SelfTests() {
  return memTests([
    ['p2_hostile', 'Hostility lowers trust and raises grievance', () => { const m = applyCommittedActionToAiMemories(createFreshAiMemories(['ai']), { actionType: 'sabotage', actorId: 'player', targetId: 'ai', turn: 1, summary: 's', stableKey: 'h' }, MEM_OBS); const r = m.ai.relationships.player; return r.trust < 50 && r.grievance > 0 || JSON.stringify(r); }],
    ['p2_support', 'Support raises trust and gratitude', () => { const m = applyCommittedActionToAiMemories(createFreshAiMemories(['ally_ai']), { actionType: 'support', actorId: 'player', targetId: 'ally_ai', turn: 1, summary: 's', stableKey: 's' }, MEM_OBS, { actorTeamId: 'team_player' }); const r = m.ally_ai.relationships.player; return r.trust > 50 && r.gratitude > 0 || JSON.stringify(r); }],
    ['p2_decay', 'Grievance decays over turns and decay is idempotent per turn', () => { let m = applyCommittedActionToAiMemories(createFreshAiMemories(['ai']), { actionType: 'sabotage', actorId: 'player', targetId: 'ai', turn: 1, summary: 's', stableKey: 'd' }, MEM_OBS); const g0 = m.ai.relationships.player.grievance; m = applyTurnDecayToAiMemories(m, 10); const g1 = m.ai.relationships.player.grievance; m = applyTurnDecayToAiMemories(m, 10); return g1 < g0 && m.ai.relationships.player.grievance === g1 || `${g0} → ${g1}`; }],
    ['p2_negotiation', 'Negotiation shift is bounded and follows trust', () => { const hi = computeNegotiationThresholdShift({ trust: 90 }, {}); const lo = computeNegotiationThresholdShift({ trust: 10, grievance: 50 }, {}); return hi.shift < 0 && lo.shift > 0 && Math.abs(lo.shift) <= 0.2 || JSON.stringify({ hi, lo }); }]
  ]);
}


export function runAiMemoryPhase3SelfTests() {
  return memTests([
    ['p3_model', 'Opponent models learn tendencies from observed actions', () => { let m = createFreshAiMemories(['ai']); for (let i = 0; i < 5; i++) m = applyCommittedActionToAiMemories(m, { actionType: 'region_deposit', actorId: 'player', regionId: 'NSW', turn: i, summary: 'd', stableKey: `m${i}` }, MEM_OBS); const om = m.ai.opponentModels.player; return om.beliefs.expansion.value > om.beliefs.economic.value && om.regionalInterest.NSW === 5 || JSON.stringify(om.beliefs); }],
    ['p3_redaction', 'Rival memory inspection hides private beliefs without Full Inspection', () => { let m = createFreshAiMemories(['ai']); m = applyCommittedActionToAiMemories(m, { actionType: 'region_deposit', actorId: 'player', regionId: 'NSW', turn: 1, summary: 'd', stableKey: 'r' }, MEM_OBS); const v = getFilteredAiMemoryInspectionView(m.ai, { viewerId: 'player', viewerTeamId: 'team_player', ownerTeamId: 'team_opponent' }); const f = getFilteredAiMemoryInspectionView(m.ai, { viewerId: 'player', viewerTeamId: 'team_player', ownerTeamId: 'team_opponent', fullInspection: true }); return v.isRedacted && v.strategicProfiles.length === 0 && !f.isRedacted && f.strategicProfiles.length === 1 || 'redaction failed'; }],
    ['p3_influence', 'Memory influence is bounded and never removes options', () => { let m = createFreshAiMemories(['ai']); m = applyCommittedActionToAiMemories(m, { actionType: 'sabotage', actorId: 'player', targetId: 'ai', turn: 1, summary: 's', stableKey: 'i' }, MEM_OBS); const out = applyAiMemoryInfluence([{ type: 'sabotage', score: 10, data: { targetActorId: 'player' } }, { type: 'sell', score: 10 }], { actorId: 'ai', memory: m.ai }); return out.length === 2 && (out[0].score || 0) > 10 && out[1].score === 10 || JSON.stringify(out); }],
    ['p3_migrate', 'Save migration tolerates garbage', () => { const m = migrateAiMemoriesFromSave({ ai: { events: [null, { summary: 'x' }], relationships: { player: { trust: 'bad' } } }, bad: 5 }); return m.ai.events.length === 1 && m.ai.relationships.player.trust === 50 && !m.bad || JSON.stringify(m); }]
  ]);
}


/** In-memory Storage stand-in used by the self-tests (never touches the real browser storage). */
function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() { return data.size; },
    clear: () => data.clear(),
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    key: (i: number) => Array.from(data.keys())[i] ?? null,
    removeItem: (k: string) => { data.delete(k); },
    setItem: (k: string, v: string) => { data.set(k, String(v)); }
  } as Storage;
}


export function runAiMemoryPhase4SelfTests() {
  return memTests([
    ['p4_default_off', 'Persistence is off without explicit verified consent', () => { const s = createMemoryStorage(); const p = loadPersistencePolicy(s); return !isPersistenceConsentActive(p) && applyPersistencePolicyToSettings({ aiPersistentMemoryEnabled: true } as { aiPersistentMemoryEnabled?: boolean }, p).aiPersistentMemoryEnabled === false || 'persisted without consent'; }],
    ['p4_enable', 'Enabling verifies a storage round-trip', () => { const s = createMemoryStorage(); const r = confirmEnableAndVerifyPersistentMemory(s); return r.verification.ok && isPersistenceConsentActive(loadPersistencePolicy(s)) || JSON.stringify(r); }],
    ['p4_disable', 'Disabling stops writes immediately (stale commits cannot write)', () => { const s = createMemoryStorage(); confirmEnableAndVerifyPersistentMemory(s); const gen = getPersistenceGeneration(); disablePersistentMemory(s); return !savePersistentStore(emptyPersistentStore(), s, { purpose: 'commit', generation: gen }) || 'stale write allowed'; }]
  ]);
}


export function runAiMemoryPhase6SelfTests() {
  return memTests([
    ['p6_consolidate', 'A match summary consolidates into a profile once per match', () => { const sum: PersistentMatchSummary = { subjectProfileId: HUMAN_PROFILE_ID, rivalIdentityId: 'rival:x', profileKey: 'rival:x|human_player', actorId: 'ai', outcome: 'win', beliefs: { aggressive: { value: 0.8, confidence: 0.5, observations: 4 } }, relationship: { trust: 40, respect: 50, rivalry: 30, reliability: 50, cooperation: 50 }, notable: [], observations: 4 }; const a = consolidateProfile(null, sum, { matchId: 'm1' }); const b = consolidateProfile(a, sum, { matchId: 'm1' }); return a.matchesObserved === 1 && b.matchesObserved === 1 && a.wins === 1 || JSON.stringify({ a: a.matchesObserved, b: b.matchesObserved }); }],
    ['p6_prior_cap', 'Priors are capped (a past match only nudges)', () => { const p = consolidateProfile(null, { subjectProfileId: HUMAN_PROFILE_ID, rivalIdentityId: 'r', profileKey: 'r|h', actorId: 'ai', outcome: 'loss', beliefs: {}, relationship: { trust: 50, respect: 50, rivalry: 0, reliability: 50, cooperation: 50 }, notable: [], observations: 0 }, { matchId: 'm' }); const seed = profileToPriorSeed({ ...p, confidence: 0.9 }, 'player'); return Object.values(seed.beliefs).every(b => b.confidence <= 0.5) || 'cap exceeded'; }],
    ['p6_identity', 'Anonymous identities never persist', () => resolveActorIdentity({ actorId: 'ai', matchId: 'm', identityMode: 'anonymous' }).rivalIdentityId.startsWith('anon:') || 'not anonymous']
  ]);
}


export function runAiMemoryPhase61SelfTests() {
  return memTests([
    ['p61_backup', 'Export → preview → import round-trips profiles', () => { const s = createMemoryStorage(); confirmEnableAndVerifyPersistentMemory(s); const prof = consolidateProfile(null, { subjectProfileId: HUMAN_PROFILE_ID, rivalIdentityId: 'rival:y', profileKey: 'rival:y|human_player', actorId: 'ai', outcome: 'draw', beliefs: {}, relationship: { trust: 50, respect: 50, rivalry: 0, reliability: 50, cooperation: 50 }, notable: [], observations: 0 }, { matchId: 'm2' }); savePersistentStore(commitMatchToStore(emptyPersistentStore(), prof, 'm2'), s, { generation: getPersistenceGeneration() }); const raw = JSON.stringify(exportPersistentMemoryBackup(s)); const t = createMemoryStorage(); const r = importPersistentMemoryBackup(raw, t, { confirmed: true, mode: 'replace' }); return r.ok && previewPersistentMemoryBackup(raw).profileCount === 1 && Object.keys(loadPersistentStore(t).profiles).length === 1 || JSON.stringify(r); }],
    ['p61_bad_backup', 'A corrupt backup is rejected without changes', () => !previewPersistentMemoryBackup('{not json').ok && !importPersistentMemoryBackup('{"profiles":{}}', createMemoryStorage(), { confirmed: true }).ok || 'accepted a bad backup'],
    ['p61_no_storage', 'No storage (sandboxed browser) never throws', () => { const r = confirmEnableAndVerifyPersistentMemory(null); return !r.verification.ok && loadPersistentStore(null).version === 1 || 'threw or enabled'; }]
  ]);
}


export function runAiMemoryPhase5SelfTests() {
  return memTests([
    ['p5_plan_parse', 'A player instruction becomes a structured team plan', () => { const p = parseTeamPlanInstruction('Hold NSW and take Victoria. Keep $5K in reserve, no loans.', { teamId: 'team_player', createdByActorId: 'player', turn: 3, assigneeId: 'ally_ai' }); return p.regions.includes('NSW') && p.regions.includes('VIC') && p.constraints.includes('No new loans') && p.constraints.some(c => /5,000/.test(c)) || JSON.stringify(p); }],
    ['p5_plan_sanitize', 'Plans survive save/load and junk is dropped', () => { const p = parseTeamPlanInstruction('Hold NSW', { teamId: 't', createdByActorId: 'player', turn: 1 }); const s = sanitizeTeamStrategicPlansByTeam(JSON.parse(JSON.stringify({ t: p, bad: 7 }))); return Boolean(s.t) && !s.bad && s.t.regions[0] === 'NSW' || JSON.stringify(s); }],
    ['p5_advisory', 'Advisory autonomy never executes a suggestion', () => { const g = evaluateSuggestedActionGate({ autonomy: 'advisory', copilotEnabled: true, action: { id: 'a', type: 'reserve_region', label: 'x', status: 'proposed' }, alreadyCommittedIds: [] }); return !g.allowed || 'advisory allowed execution'; }],
    ['p5_once', 'A suggested action executes at most once', () => { const a: AiSuggestedAction = { id: 'a', type: 'reserve_region', label: 'x', status: 'proposed' }; const first = markSuggestedAction(a, 'executed', []); const second = markSuggestedAction(first.action, 'executed', first.committedIds); return first.executed && !second.executed || 'executed twice'; }],
    ['p5_proactive_dedupe', 'Proactive warnings respect their cooldown', () => { const snap = buildAuthorizedSnapshotFromGame({}, { turn: 5, rivalVictoryProgress: 0.9, victoryThreshold: 0.8 }); const comms = createEmptyCommunicationState(); const m1 = evaluateProactiveIntelligence({ speakerActorId: 'ally_ai', recipientActorId: 'player', turn: 5, snapshot: snap, comms, isLiveIntentMatch: true }); const next = applyProactiveResults(comms, m1, 5); const m2 = evaluateProactiveIntelligence({ speakerActorId: 'ally_ai', recipientActorId: 'player', turn: 6, snapshot: snap, comms: next, isLiveIntentMatch: true }); return m1.length === 1 && m2.length === 0 || `${m1.length} then ${m2.length}`; }],
    ['p5_replay_silent', 'Isolated replays never emit live communication', () => !shouldEmitLiveCommunication({ isLiveIntentMatch: true, isolatedReplayRuntime: true }) || 'emitted in replay']
  ]);
}

