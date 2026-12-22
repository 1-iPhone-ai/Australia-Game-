// <imports> written by `npm run imports`: do not edit this block
import { createDefaultGameSettings, createDefaultSmartSettingsProfile } from '../../../src/game/data/default-settings';
import { type GameSettingsState } from '../../../src/game/saves/save-load-replay';
import { applySmartSettingsPlan, undoSmartSettingsTransaction } from '../../../src/game/screens/automation-and-advanced';
import { inspectSettingsDependencies } from '../../../src/game/assistants/guardian';
import { type SmartSettingsProfile } from '../../../src/game/assistants/strategy-planner';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, type GIWorld, runGameIntelligenceCore } from '../../../src/game/advice/game-intelligence-2';
import { BACKGROUND_AI_CAN_EXECUTE, createEmptyBackgroundAIState, evaluateBackgroundAI } from '../../../src/game/advice/background-ai';
import {
  acknowledgeSettingsIssue, buildSettingsIntelligenceContext, buildSettingsIntelligenceFixRecommendation, buildSettingsIntelligenceHealth,
  buildSettingsIntelligenceRecommendation, compileSettingsIntelligencePlan, composeSettingsIntelligenceAnswer, computeSettingsMetric,
  createEmptySettingsIntelligenceState, diagnoseSettingsSymptom, evaluateSettingsObservation, interpretSettingValue, recordSettingsRecommendationApplied,
  resolveSettingsIntelligenceSnapshot, sanitizeSettingsIntelligenceState, type SettingsIntelligenceRecommendation, type SettingsIntelligenceState,
  settingsRecommendationSections, type SIChange, type SIEvidence, siLabel, siLiveTiming, type SIMatchPhase, simulateSettingsChange,
  understandSettingsIntent,
} from '../../../src/game/advice/settings-intelligence';
import { createGIFixtureWorld } from './game-intelligence-2';
// </imports>
export function runSettingsIntelligence2SelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const TEAM = 'team_human_ai_vs_ai_ai';
  const base = (o: Record<string, any> = {}): GameSettingsState => ({ ...createDefaultGameSettings(), selectedMode: TEAM, ...o } as GameSettingsState);
  const ctxOf = (s: GameSettingsState, phase: SIMatchPhase = 'live', mode = TEAM) => buildSettingsIntelligenceContext(s, { mode, phase });
  const withProfile = (s: GameSettingsState, p: Partial<SmartSettingsProfile>): GameSettingsState => ({ ...s, smartSettingsProfile: { ...(s.smartSettingsProfile || createDefaultSmartSettingsProfile()), ...p } as SmartSettingsProfile });
  const RESTRICTIVE = { teamCompetitiveAiEnabled: true, gameActivityLedgerEnabled: true, teamEconomyGovernorEnabled: true, economySpendingApprovalStrictness: 'strict', economyReserveStrength: 'high', teamCashVaultEnabled: true, vaultLockPercentage: 65, teamTreasuryEnabled: true };
  const intent = (q: string) => understandSettingsIntent(q, ['Riley'])!;
  const rec = (s: GameSettingsState, q: string, ev: SIEvidence = {}, st: SettingsIntelligenceState | null = null) => buildSettingsIntelligenceRecommendation(intent(q), s, ctxOf(s), ev, st);
  const mateRich: SIEvidence = { mate: { id: 'mate', name: 'Riley', money: 18000, protectedCash: 0, inRecovery: false, tasks: ['Take VIC'], taskTypes: ['take_region'], reserveFloor: null } };
  const mateSaving: SIEvidence = { mate: { id: 'mate', name: 'Riley', money: 300, protectedCash: 0, inRecovery: false, tasks: ['Generate $1,000'], taskTypes: ['generate_cash'], reserveFloor: 1000 } };
  const canon = (v: unknown) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x));

  check('si_value_semantics', 'Value semantics: low / recommended / high / extreme bands, contextual to the AI profile', () => {
    const c = ctxOf(base());
    const lo = interpretSettingValue('aiPlanningDepth', 1, c);
    const mid = interpretSettingValue('aiPlanningDepth', 2, c);
    const hi = interpretSettingValue('aiPlanningDepth', 5, c);
    const max = interpretSettingValue('aiPlanningDepth', 5, ctxOf(withProfile(base(), { aiIntelligence: 'maximum' })));
    if (lo.level !== 'Fast' || lo.zoneStatus !== 'below') return `low ${lo.level}/${lo.zoneStatus}`;
    if (mid.zoneStatus !== 'within') return `mid ${mid.zoneStatus}`;
    if (hi.level !== 'Maximum' || hi.extreme !== 'high' || hi.zoneStatus !== 'above') return `high ${hi.level}/${hi.extreme}/${hi.zoneStatus}`;
    return (max.zoneStatus === 'within' && Boolean(max.zone?.contextNote)) || `maximum profile ${max.zoneStatus}`;
  });
  check('si_boolean_meaning', 'Boolean meaning: ON and OFF each explain what they do, why use them and when they hurt', () => {
    const c = ctxOf(base());
    const on = interpretSettingValue('teamTreasuryEnabled', true, c);
    const off = interpretSettingValue('teamTreasuryEnabled', false, c);
    const b = on.booleanMeaning;
    return (Boolean(b && b.on && b.off && b.whyOff && b.hurtsOff && b.hurtsOn) && on.likelyEffect !== off.likelyEffect) || JSON.stringify(b);
  });
  check('si_effective_vs_configured', 'Effective vs configured: Treasury ON with Competitive Team AI OFF is inactive (dependency), with fixes', () => {
    const s = base({ teamTreasuryEnabled: true, teamCompetitiveAiEnabled: false });
    const { snapshot, report } = buildSettingsIntelligenceHealth(s, ctxOf(s));
    const t = snapshot.byKey.teamTreasuryEnabled;
    if (t.configuredValue !== true || t.effectiveValue !== false || t.active || t.dependencyState !== 'dependency_violation') return JSON.stringify({ c: t.configuredValue, e: t.effectiveValue, a: t.active, d: t.dependencyState });
    const issue = report.issues.find(i => i.id === 'dep_teamTreasuryEnabled');
    return (Boolean(issue) && issue!.strategies.map(x => x.id).join(',') === 'enable_parent,disable_child' && /not a gameplay bug/.test(issue!.explanation)) || JSON.stringify(issue);
  });
  check('si_inert_mode', 'Inert settings: team-only settings are inactive outside Team Mode', () => {
    const s = base({ selectedMode: 'ai', ...RESTRICTIVE });
    const snap = resolveSettingsIntelligenceSnapshot(s, ctxOf(s, 'live', 'ai'));
    return (snap.byKey.vaultLockPercentage.inertReason === 'Only applies in Team Mode.' && !buildSettingsIntelligenceHealth(s, ctxOf(s, 'live', 'ai')).report.issues.some(i => i.ruleId === 'over_restrictive_spending')) || String(snap.byKey.vaultLockPercentage.inertReason);
  });
  check('si_interaction', 'Interaction: a valid but over-restrictive combination is detected; the fix changes the minimum', () => {
    const s = base(RESTRICTIVE);
    const dep = inspectSettingsDependencies(s);
    const { report } = buildSettingsIntelligenceHealth(s, ctxOf(s));
    if (!dep.isValid) return 'fixture not dependency-valid';
    const issue = report.issues.find(i => i.ruleId === 'over_restrictive_spending');
    if (!issue) return `no behavioural issue: ${report.issues.map(i => i.id)}`;
    const r = rec(s, 'Riley barely spends any money.', mateRich);
    return (r.changes.length === 1 && r.changes[0].key === 'vaultLockPercentage' && r.changes[0].to === 50) || JSON.stringify(r.changes.map(c => [c.key, c.to]));
  });
  check('si_no_false_positive', 'No false positive: default and conservative-but-healthy configurations are not labelled broken', () => {
    const d = base();
    const cons = base({ teamCompetitiveAiEnabled: true, gameActivityLedgerEnabled: true, teamEconomyGovernorEnabled: true, economyReserveStrength: 'high' });
    const a = buildSettingsIntelligenceHealth(d, ctxOf(d)).report;
    const b = buildSettingsIntelligenceHealth(cons, ctxOf(cons)).report;
    return (['healthy', 'healthy_custom'].includes(a.overallStatus) && ['healthy', 'healthy_custom'].includes(b.overallStatus) && !b.issues.some(i => i.severity !== 'info')) || `${a.overallStatus} / ${b.overallStatus}: ${b.issues.map(i => i.id)}`;
  });
  check('si_intentional_extreme', 'Intentional extreme: acknowledged maximum planning is reported as intentional, not re-flagged', () => {
    const s = base({ aiPlanningDepth: 5 });
    const before = buildSettingsIntelligenceHealth(s, ctxOf(s)).report;
    if (!before.issues.some(i => i.id === 'extreme_aiPlanningDepth' && i.type === 'extreme_value')) return 'extreme not detected';
    const st = acknowledgeSettingsIssue(createEmptySettingsIntelligenceState(), 'extreme_aiPlanningDepth', 'intentional', 3, 'aiPlanningDepth');
    const { report, snapshot } = buildSettingsIntelligenceHealth(s, ctxOf(s), st);
    return (snapshot.byKey.aiPlanningDepth.status === 'extreme_intentional' && !report.issues.some(i => i.id === 'extreme_aiPlanningDepth')) || `${snapshot.byKey.aiPlanningDepth.status} ${report.issues.map(i => i.id)}`;
  });
  check('si_riley_config', "“Riley doesn't spend” — restrictive configuration: settings recommendation", () => {
    const r = rec(base(RESTRICTIVE), 'Riley barely spends any money.', mateRich);
    return (r.diagnosis?.classification === 'configuration' && r.changes.length === 1 && r.unchangedProtections.some(u => /Economy Governor stays enabled/.test(u))) || `${r.diagnosis?.classification} ${r.changes.length}`;
  });
  check('si_riley_gameplay', "“Riley doesn't spend” — healthy settings but Team OS says save: no settings change, Team OS cause explained", () => {
    const r = rec(base(), "Why isn't Riley spending?", mateSaving);
    return (r.noChangeNeeded && r.diagnosis?.classification === 'gameplay' && /Team OS task/.test(r.diagnosis.summary)) || `${r.diagnosis?.classification} ${r.changes.length} ${r.diagnosis?.summary}`;
  });
  check('si_harder_but_fair', 'Harder but fair: decision intelligence up, fairness protected, no cheats or hidden information, tradeoff explained', () => {
    const s = base();
    const r = rec(s, 'Make the opponents harder but fair.');
    if (!r.intent.protections.includes('fairness')) return 'fairness protection missing';
    if (!r.changes.some(c => c.key === 'aiPlanningDepth' && c.to > c.from)) return 'no intelligence increase';
    if (r.changes.some(c => ['allowNumericalModifiers', 'aiFairnessLevel', 'fogOfWarEnabled'].includes(c.key))) return 'fairness setting changed';
    const { plan } = compileSettingsIntelligencePlan(r, s, false);
    const applied = applySmartSettingsPlan(plan, s, false).updatedSettings;
    return (applied.allowNumericalModifiers === s.allowNumericalModifiers && applied.aiFairnessLevel === s.aiFairnessLevel && r.tradeoffs.length > 0 && /No change to fairness/.test(r.fairnessImpact)) || 'fairness not preserved';
  });
  check('si_smarter_no_takeover', "Smarter but no takeover: intelligence may change; Co-Pilot / Auto Mode / Team OS authority unchanged and recorded", () => {
    const s = base({ coPilotSettings: { ...(createDefaultGameSettings().coPilotSettings as any), coPilotEnabled: true, authorityMode: 'recommendations' } });
    const r = rec(s, "Make Riley smarter but don't let him take over.");
    const auth = ['coPilotEnabled', 'coPilotAuthorityMode', 'permissionMode', 'autoModeEnabled', 'humanAutomationEnabled', 'teamOsAuthorityLevel'];
    if (!r.intent.protections.includes('authority')) return 'authority protection missing';
    if (!r.changes.length || r.changes.some(c => auth.includes(c.key))) return JSON.stringify(r.changes.map(c => c.key));
    return (r.unchangedProtections.some(u => /Co-Pilot stays Advisor/.test(u)) && r.unchangedProtections.includes('Player control unchanged') && !r.authorityIncrease) || r.unchangedProtections.join(' | ');
  });
  check('si_ai_too_passive', 'AI too passive: diagnoses temperament/risk/planning and legal opportunity; never blindly maxes aggression', () => {
    const noOpp = rec(base(), 'The opponents are too passive.', { rivalCanContest: false });
    if (!noOpp.noChangeNeeded || noOpp.diagnosis?.classification !== 'gameplay') return `no-opportunity case: ${noOpp.diagnosis?.classification} ${noOpp.changes.length}`;
    const defensive = rec(base({ aiStrategyLabPreset: 'defensive' }), 'The opponents are too passive.', { rivalCanContest: true });
    const c = defensive.changes.find(x => x.key === 'aiStrategyLabPreset');
    return (Boolean(c) && c!.to === 'balanced' && defensive.changes.length <= 2) || JSON.stringify(defensive.changes.map(x => [x.key, x.to]));
  });
  check('si_ai_too_slow', 'AI too slow: reduces the most expensive dimensions first and keeps planning depth when possible', () => {
    const s = base({ aiPlanningDepth: 3, teamAiCandidateEvaluationWidth: 14, projectedOutcomeHorizon: 10 });
    const r = rec(s, 'AI turns are taking too long.');
    if (!r.changes.length) return 'no change';
    if (r.changes.some(c => c.key === 'aiPlanningDepth')) return 'reduced difficulty although cheaper levers existed';
    return (r.changes[0].key === 'teamAiCandidateEvaluationWidth' && /lower/.test(r.performanceImpact)) || `${r.changes.map(c => c.key)} ${r.performanceImpact}`;
  });
  check('si_locks', 'Locks: a locked contributor is diagnosed but never changed; the next safe option is used', () => {
    const s = withProfile(base(RESTRICTIVE), { lockedSettingKeys: ['vaultLockPercentage'] });
    const r = rec(s, 'Riley barely spends any money.', mateRich);
    if (r.changes.some(c => c.key === 'vaultLockPercentage')) return 'changed a locked setting';
    if (!r.lockedNotes.some(n => /locked/.test(n) && /Protected Cash/.test(n))) return 'lock not explained';
    return r.changes.length === 1 || `${r.changes.length} changes`;
  });
  check('si_live_safety', 'Live safety: apply now / deferred to turn end / deferred to next match, via the existing deferral engine', () => {
    const s = base();
    const c = ctxOf(s);
    const mk = (key: string, to: any): SIChange => ({ key, label: siLabel(key), from: (s as any)[key], to, fromLevel: '', toLevel: '', effect: '', tradeoff: '', timing: siLiveTiming(key, true), category: null });
    const changes = [mk('aiPlanningDepth', 3), mk('playerActionsPerDay', 4), mk('totalDays', 40)];
    const r0 = rec(s, 'Make the opponents harder but fair.');
    const r = { ...r0, changes, timing: { now: changes.filter(x => x.timing === 'now').length, turn_end: changes.filter(x => x.timing === 'turn_end').length, next_match: changes.filter(x => x.timing === 'next_match').length } };
    if (r.timing.now !== 1 || r.timing.turn_end !== 1 || r.timing.next_match !== 1) return JSON.stringify(r.timing);
    const { plan } = compileSettingsIntelligencePlan(r, s, true);
    const applied = applySmartSettingsPlan(plan, s, true).updatedSettings as any;
    const scopes = (applied.deferredTransactions || []).map((d: any) => `${d.settingKey}:${d.deferralScope}`).sort().join(',');
    void c;
    return (applied.aiPlanningDepth === 3 && applied.playerActionsPerDay === s.playerActionsPerDay && scopes === 'playerActionsPerDay:turn_end,totalDays:next_match') || `${applied.aiPlanningDepth} ${scopes}`;
  });
  check('si_transition_risk', 'Transition risk: raising Co-Pilot authority goes through the existing high-risk workflow (never silent)', () => {
    const s = base({ coPilotSettings: { ...(createDefaultGameSettings().coPilotSettings as any), coPilotEnabled: true, authorityMode: 'recommendations' } });
    const r = rec(s, 'Let Co-Pilot take over more');
    const { risk } = compileSettingsIntelligencePlan(r, s, false);
    return (r.authorityIncrease && risk.isHighRisk && r.risks.length > 0) || `${r.authorityIncrease} ${risk.isHighRisk}`;
  });
  check('si_fairness_guardrail', 'Fairness: a protected fairness profile survives plan generation and application', () => {
    const s = withProfile(base({ allowNumericalModifiers: false, aiFairnessLevel: 1 }), { aiFairness: 'strictly_equal' });
    const r = rec(s, 'Make opponents smarter but still fair');
    const { plan } = compileSettingsIntelligencePlan(r, s, false);
    const applied = applySmartSettingsPlan(plan, s, false).updatedSettings;
    return (applied.allowNumericalModifiers === false && applied.aiFairnessLevel === 1 && applied.smartSettingsProfile?.aiFairness === 'strictly_equal') || 'fairness changed';
  });
  check('si_privacy_consent', '“Turn everything smart on” never silently enables consent-protected persistent memory', () => {
    const s = base({ aiPersistentMemoryEnabled: false });
    const r = rec(s, 'Turn everything smart on');
    if (r.changes.some(c => c.key === 'aiPersistentMemoryEnabled')) return 'consent key in plan';
    const { plan } = compileSettingsIntelligencePlan(r, s, false);
    const applied = applySmartSettingsPlan(plan, s, false).updatedSettings;
    return (applied.aiPersistentMemoryEnabled === false && r.skipped.some(x => /consent/.test(x))) || 'consent not respected';
  });
  check('si_minimal_change', 'Minimal change: one setting solves it → one setting changes', () => {
    const r = rec(base(RESTRICTIVE), 'Riley barely spends any money.', mateRich);
    return r.changes.length === 1 || `${r.changes.length} changes`;
  });
  check('si_manual_overrides', 'Manual overrides: an unrelated override survives the recommendation', () => {
    const s = withProfile(base({ totalDays: 45 }), { manualOverrides: [{ settingKey: 'totalDays', presetValue: 30, overrideValue: 45 }] });
    const r = rec(s, 'Make the opponents harder but fair.');
    const { plan } = compileSettingsIntelligencePlan(r, s, false);
    const applied = applySmartSettingsPlan(plan, s, false).updatedSettings;
    return (applied.totalDays === 45 && (applied.smartSettingsProfile?.manualOverrides || []).some(o => o.settingKey === 'totalDays')) || 'override lost';
  });
  check('si_preview', 'Preview: changes, behavioural impact, tradeoffs, authority, fairness and timing are all present', () => {
    const r = rec(base(), 'Make the opponents harder but fair.');
    const sections = settingsRecommendationSections(r, 'guided');
    const ids = sections.map(x => x.id);
    return (r.changes.every(c => c.fromLevel && c.toLevel && c.effect) && r.expectedEffects.some(e => e.dim === 'ai_intelligence') && r.tradeoffs.length > 0 && Boolean(r.authorityImpact && r.fairnessImpact && r.performanceImpact && r.replayImpact) && ['changes', 'impact', 'unchanged', 'meta'].every(x => ids.includes(x))) || ids.join(',');
  });
  check('si_undo', 'Undo: the existing transaction machinery restores the exact prior settings and subsystem values', () => {
    const s = base({ coPilotSettings: { ...(createDefaultGameSettings().coPilotSettings as any), coPilotEnabled: true, authorityMode: 'recommendations' } });
    const r = rec(s, 'Let Co-Pilot take over more');
    const { plan } = compileSettingsIntelligencePlan(r, s, false);
    const res = applySmartSettingsPlan(plan, s, false);
    if (res.updatedSettings.coPilotSettings?.authorityMode === 'recommendations') return 'apply did nothing';
    const undone = undoSmartSettingsTransaction(res.transaction, res.updatedSettings);
    return (canon(undone.coPilotSettings) === canon(s.coPilotSettings) && canon(undone.smartSettingsProfile) === canon(s.smartSettingsProfile)) || 'not restored exactly';
  });
  check('si_monitoring', 'Monitoring: improved / worse / no change / inconclusive, from actual evidence', () => {
    const r = rec(base(RESTRICTIVE), 'Riley barely spends any money.', mateRich);
    const ev = (turn: number, summary: string, eventType = 'deposit') => ({ id: `${turn}_${summary}`, turn, actorId: 'mate', category: 'action', eventType, summary });
    const baseLedger = [ev(1, 'Deposit $500 into NSW'), ev(1, 'Governor rejected spend', 'economy_governor_rejected'), ev(2, 'Governor rejected spend', 'economy_governor_rejected'), ev(2, 'Governor rejected spend', 'economy_governor_rejected')];
    const baseline = computeSettingsMetric('mate_spend_rate', baseLedger, ['mate'], 0, 3);
    const st = recordSettingsRecommendationApplied(createEmptySettingsIntelligenceState(), r, null, 3, baseline);
    const mon = st.monitoring!;
    const better = computeSettingsMetric('mate_spend_rate', [ev(3, 'Deposit $500 into VIC'), ev(4, 'Invest in rail'), ev(5, 'Deposit $900'), ev(5, 'Governor rejected spend', 'economy_governor_rejected')], ['mate'], 3, 7);
    const improved = evaluateSettingsObservation(mon, better, 6, []);
    const worse = evaluateSettingsObservation({ ...mon, expected: 'decrease' }, better, 6, []);
    const same = evaluateSettingsObservation(mon, { value: baseline.value, samples: 5 }, 6, []);
    const conf = evaluateSettingsObservation(mon, better, 6, ['the team strategy also changed']);
    const thin = evaluateSettingsObservation(mon, { value: 1, samples: 1 }, 6, []);
    const early = evaluateSettingsObservation(mon, better, 4, []);
    return (improved.result === 'improved' && worse.result === 'worse' && same.result === 'no_change' && conf.result === 'inconclusive' && /team strategy also changed/.test(conf.note || '') && thin.result === 'inconclusive' && early.result === 'monitoring') || [improved, worse, same, conf, thin, early].map(x => x.result).join(',');
  });
  check('si_background_ai', 'Background AI provides evidence only: evaluating it never mutates settings', () => {
    const s = base(RESTRICTIVE);
    const before = canon(s);
    const w = { ...createGIFixtureWorld().world, settingsIntel: { settings: s, ctx: ctxOf(s), state: createEmptySettingsIntelligenceState(), evidence: { recentSpendRejections: 4 } } } as GIWorld;
    evaluateBackgroundAI(createEmptyBackgroundAIState('strategist'), w);
    const r = buildSettingsIntelligenceRecommendation(intent('Riley barely spends any money.'), s, ctxOf(s), { ...mateRich, recentSpendRejections: 4 });
    return (canon(s) === before && BACKGROUND_AI_CAN_EXECUTE === false && r.changes.length === 1) || 'settings mutated';
  });
  check('si_gi3_separation', 'GI3 separation: gameplay strategy language is not settings permission', () => {
    const s = base();
    const w = { ...createGIFixtureWorld().world, settingsIntel: { settings: s, ctx: ctxOf(s), state: createEmptySettingsIntelligenceState(), evidence: {} } } as GIWorld;
    const a = runGameIntelligenceCore('I want to play aggressively', w, createGIConversationContext()).understanding.primary;
    const b = runGameIntelligenceCore('Protect NSW, reach $15K, then go Victoria. No loans.', w, createGIConversationContext()).understanding.primary;
    return (a !== 'settings_intelligence' && b === 'strategy_preview' && understandSettingsIntent('I want to play aggressively') === null) || `${a} ${b}`;
  });
  check('si_gi_routing', 'Game Intelligence answers settings questions and experience requests', () => {
    const s = base(RESTRICTIVE);
    const w = { ...createGIFixtureWorld().world, settingsIntel: { settings: s, ctx: ctxOf(s), state: createEmptySettingsIntelligenceState(), evidence: mateRich } } as GIWorld;
    const qs = ['Are my settings good?', 'How healthy are my settings?', 'Analyze my settings', 'Is anything too high?', 'What settings are hurting Riley?', 'Why is the AI taking so long?', 'Which settings affect Team OS?', 'Why is Team Treasury inactive?', 'What happens if I turn Team Treasury off?', 'Is planning depth 5 too high?', 'Make the opponents harder but fair.', "Make Riley smarter but don't let him take over.", 'Make the game simpler without changing difficulty', 'Make the AI faster without making it stupid', 'Explain protected cash'];
    const bad = qs.filter(q => runGameIntelligenceCore(q, w, createGIConversationContext()).understanding.primary !== 'settings_intelligence');
    const sell = runGameIntelligenceCore('Should I sell Gold?', w, createGIConversationContext()).understanding.primary;
    return (!bad.length && sell !== 'settings_intelligence') || `not routed: ${bad.join(' | ')} / sell=${sell}`;
  });
  check('si_protected_intent', 'Protected intent: “don’t touch my Co-Pilot” / “don’t change randomness” are honoured', () => {
    const s = base({ coPilotSettings: { ...(createDefaultGameSettings().coPilotSettings as any), coPilotEnabled: true, authorityMode: 'ask_before_acting' } });
    const r = buildSettingsIntelligenceRecommendation(understandSettingsIntent("I want less AI help. Don't touch my Co-Pilot settings.")!, s, ctxOf(s));
    return (r.intent.protections.includes('copilot') && !r.changes.some(c => /coPilot/.test(c.key))) || JSON.stringify(r.changes.map(c => c.key));
  });
  check('si_no_second_mutation_path', 'No second settings mutation path: engine functions never write settings', () => {
    const fns: Array<(...a: any[]) => any> = [buildSettingsIntelligenceHealth, resolveSettingsIntelligenceSnapshot, buildSettingsIntelligenceRecommendation, buildSettingsIntelligenceFixRecommendation, compileSettingsIntelligencePlan, simulateSettingsChange, diagnoseSettingsSymptom, understandSettingsIntent, composeSettingsIntelligenceAnswer, evaluateSettingsObservation];
    const bad = fns.filter(f => /setGameSettings|trackedSetGameSettings|dispatchGameSettingsChange|dispatchGameState|Math\.random/.test(String(f)));
    const s = base(RESTRICTIVE); const before = canon(s);
    rec(s, 'Riley barely spends any money.', mateRich); simulateSettingsChange(rec(s, 'Riley barely spends any money.', mateRich), s, ctxOf(s));
    return (!bad.length && canon(s) === before) || `forbidden in ${bad.map(f => f.name)}`;
  });
  check('si_determinism', 'Determinism: same configuration, mode, intent and evidence → identical health, diagnosis, recommendation and preview', () => {
    const s = base(RESTRICTIVE);
    const a = [buildSettingsIntelligenceHealth(s, ctxOf(s)).report, rec(s, 'Riley barely spends any money.', mateRich)];
    const b = [buildSettingsIntelligenceHealth(s, ctxOf(s)).report, rec(s, 'Riley barely spends any money.', mateRich)];
    // Claim ids are session counters; compare the rendered content only.
    const sec = (r: SettingsIntelligenceRecommendation) => settingsRecommendationSections(r, 'expert').map((x: any) => ({ ...x, claims: (x.claims || []).map((c: any) => c.text) }));
    if (canon(a[0]) !== canon(b[0])) return 'health differs';
    if (canon(a[1]) !== canon(b[1])) return 'recommendation differs';
    return canon(sec(a[1] as SettingsIntelligenceRecommendation)) === canon(sec(b[1] as SettingsIntelligenceRecommendation)) || 'preview differs';
  });
  check('si_state_sanitize', 'Save/load: bounded state sanitised; previews never persisted; old saves load empty', () => {
    const r = rec(base(RESTRICTIVE), 'Riley barely spends any money.', mateRich);
    const st = recordSettingsRecommendationApplied(acknowledgeSettingsIssue(createEmptySettingsIntelligenceState(), 'x', 'intentional', 1, 'aiPlanningDepth'), r, null, 2, { value: 0.2, samples: 4 });
    const loaded = sanitizeSettingsIntelligenceState(JSON.parse(JSON.stringify({ ...st, activePreview: { huge: true } })));
    const empty = sanitizeSettingsIntelligenceState(undefined);
    return ((loaded as any).activePreview === undefined && loaded.intentionalKeys[0] === 'aiPlanningDepth' && loaded.monitoring?.metric === 'mate_spend_rate' && empty.monitoring === null && empty.acknowledgedIssues.length === 0) || 'sanitize mismatch';
  });
  return results;
}

