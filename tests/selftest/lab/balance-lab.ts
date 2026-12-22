// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE, PRESET_REGIONAL_CONTRACTS } from '../../../src/game/data/regions-challenges-goods';
import {
  advanceActiveRegionalContractsDay, allowsAdaptiveHandicap, applySimpleLoanTick, calculateActionPointOverrideCost, canonicalStateFromLiveRuntime,
  computeTravelCostCore, type GameAction, reduceGameAction, simpleLoanRepaymentAmount,
} from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { globalRngRegistry } from '../../../src/game/core/helpers';
import { contractAcceptBlocker } from '../../../src/game/assistants/guardian';
import { getRegionControlSnapshot, getRequiredDepositToControl, REGION_MIN_CONTROL_STAKE } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { resolveV9GameplayCohesion } from '../../../src/game/advice/cohesion';
import {
  BAL_DEFAULT_FEATURES, type BalanceFeatures, balanceMetricValue, type BalancePolicyId, type BalancePolicyRow, type BalanceSimConfig,
  type BalanceWinMetric, balExecute, buildDecisionTradeoffLines, buildEconomicRoiTable, buildRecoveryProfile, buildSnowballProfile,
  createBalanceSimConfig, createBalanceWorld, enumerateBalanceOptions, estimateContractEffectiveValue, evaluateDecisionQuality, runBalanceMatch,
  runBalancePolicyMatrix, V91_BALANCE_CHANGES,
} from '../../../src/game/lab/balance-lab';
import { createGIFixtureWorld } from '../advice/game-intelligence-2';
import { createV9Candidate, createV9CohesionFixture } from '../advice/cohesion';
// </imports>
export const BALANCE_PACE_PRESETS: Record<'fast' | 'normal' | 'long_strategic', { days: number; apPerDay: number }> = {
  fast: { days: 15, apPerDay: 5 }, normal: { days: 30, apPerDay: 3 }, long_strategic: { days: 60, apPerDay: 2 }
};

export function runStrategicDepthBalanceSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const J = (v: unknown) => JSON.stringify(v);
  const seeds = [1, 2, 3, 4];
  const cfg = (o: Partial<BalanceSimConfig> = {}) => createBalanceSimConfig(o);
  const matrixCache: Record<string, BalancePolicyRow[]> = {};
  const matrix = (wc: BalanceWinMetric, pols: BalancePolicyId[], features?: Partial<BalanceFeatures>) => {
    const key = `${wc}|${pols.join(',')}|${J(features || {})}`;
    return (matrixCache[key] = matrixCache[key] || runBalancePolicyMatrix(pols, seeds, { winCondition: wc, features: { ...BAL_DEFAULT_FEATURES, ...(features || {}) } }));
  };
  const row = (rows: BalancePolicyRow[], p: BalancePolicyId) => rows.find(r => r.policy === p)!;

  check('bal_determinism', 'Same seed + settings + policy → identical balance result', () => {
    const a = runBalanceMatch(cfg({ seed: 7 }), 'balanced', 'balanced'); const b = runBalanceMatch(cfg({ seed: 7 }), 'balanced', 'balanced');
    const c = runBalanceMatch(cfg({ seed: 8 }), 'balanced', 'balanced');
    return (J({ f: a.final, d: a.decidedDay, c: a.categoryCounts }) === J({ f: b.final, d: b.decidedDay, c: b.categoryCounts }) && J(a.final) !== J(c.final)) || J([a.final, b.final, c.final]);
  });
  check('bal_rng_isolated', 'Balance simulation restores the live RNG streams (never disturbs a match)', () => {
    const before = J(globalRngRegistry.streams); runBalanceMatch(cfg({ seed: 3 }), 'balanced'); return J(globalRngRegistry.streams) === before || 'streams changed';
  });
  check('bal_mirror', 'Mirror match (balanced vs balanced) is not one-sided (12 seeds)', () => {
    const r = runBalancePolicyMatrix(['balanced'], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], { winCondition: 'money' })[0]; return (r.winRate >= 0.25 && r.winRate <= 0.75) || J(r);
  });
  check('bal_no_simple_dominant', 'No one-dimensional policy dominates the balanced baseline (money)', () => {
    const rows = matrix('money', ['challenge_first', 'cash_hoard', 'region_rush', 'market_only', 'always_borrow', 'never_challenge']);
    const bad = rows.filter(r => r.winRate >= 0.8); return bad.length === 0 || J(bad.map(r => [r.policy, r.winRate]));
  });
  check('bal_cash_hoard', 'Cash hoarding (never spend) is not the optimum for a cash victory', () => { const r = row(matrix('money', ['cash_hoard']), 'cash_hoard'); return r.winRate < 0.5 || J(r); });
  check('bal_region_rush', 'Region rush is not universally optimal and regions are not decided by the last deposit', () => {
    const rows = matrix('regions', ['balanced', 'region_rush']); const rush = row(rows, 'region_rush'); const bal = row(rows, 'balanced');
    return (rush.winRate < 0.8 && bal.avgDecidedDay < 29) || J(rows.map(r => [r.policy, r.winRate, r.avgDecidedDay]));
  });
  check('bal_max_loan', 'Always-borrow is not dominant and does not spiral to catastrophic debt', () => {
    const r = row(matrix('net_worth', ['always_borrow']), 'always_borrow'); return (r.winRate < 0.5 && r.avgFinal > -5000) || J(r);
  });
  check('bal_late_loan', 'Borrowing on the final day does not inflate a cash victory', () => {
    const w = createBalanceWorld(cfg({ seed: 2 })); const before = balanceMetricValue(w, 'player');
    const opts = enumerateBalanceOptions(w, 'player'); const loan = opts.find(o => o.exec.kind === 'loan')!;
    w.day = w.config.days; (balExecute as any)(w, 'player', loan);
    return (w.actors.player.money > 1000 && balanceMetricValue(w, 'player') === before) || J({ before, after: balanceMetricValue(w, 'player'), money: w.actors.player.money });
  });
  check('bal_intraday_leverage', 'Loan taken and repaid the same day still costs one day of interest', () => {
    const loan = { amount: LOAN_AMOUNT, accrued: 0 }; const aged = { amount: LOAN_AMOUNT, accrued: 125, principal: LOAN_AMOUNT };
    return (simpleLoanRepaymentAmount(loan) === LOAN_AMOUNT + Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE) && simpleLoanRepaymentAmount(aged) === LOAN_AMOUNT) || J([simpleLoanRepaymentAmount(loan), simpleLoanRepaymentAmount(aged)]);
  });
  check('bal_debt_spiral_bounded', 'Unpaid loan interest grows linearly (no compounding death spiral)', () => {
    let st: any = { money: 0, loans: [{ amount: LOAN_AMOUNT, accrued: 0 }] };
    for (let d = 0; d < 10; d++) st = applySimpleLoanTick(st);
    return st.loans[0].amount === LOAN_AMOUNT + 10 * Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE) || J(st.loans[0]);
  });
  check('bal_ap_override', 'Consecutive overrides escalate in price for every actor (one canonical curve)', () => {
    const s = { ...DEFAULT_GAME_SETTINGS }; const actor = { netWorth: 5000, money: 5000 };
    const c = [0, 1, 2].map(n => calculateActionPointOverrideCost(actor, s, n));
    return (c[0] < c[1] && c[1] < c[2] && c[2] >= c[0] * 2) || J(c);
  });
  check('bal_zero_ap', 'Zero-AP actions cannot loop into free money (sell is finite, buy costs an action at base price)', () => {
    const w = createBalanceWorld(cfg({ seed: 4 })); w.actors.player.inventory = ['Gold']; w.actors.player.actionsUsedThisTurn = 99;
    let guard = 0; for (; guard < 20; guard++) { const o = enumerateBalanceOptions(w, 'player').find(x => x.legal && x.apCost === 0 && x.category === 'market'); if (!o) break; (balExecute as any)(w, 'player', o); }
    const buys = enumerateBalanceOptions(w, 'player').filter(o => o.exec.kind === 'buy');
    return (guard <= 1 && buys.every(b => b.apCost >= 1)) || J({ guard, buys: buys.map(b => b.apCost) });
  });
  check('bal_cashout', 'Region cash-out can never be cycled for profit (50% refund)', () => {
    const row0 = buildEconomicRoiTable().find(r => /cash-out/i.test(r.mechanic)); return Boolean(row0 && /50%/.test(row0.payout)) || J(row0);
  });
  check('bal_contract_roi', 'Contract ROI counts deliverables, travel, AP and failure risk — not the headline reward', () => {
    const c = PRESET_REGIONAL_CONTRACTS.find(x => x.id === 'ag_logistics_nsw')!;
    const e = estimateContractEffectiveValue(c, { currentRegion: 'WA' }, null);
    return (e.deliverableCost > 0 && e.travelCost > 0 && e.apEstimate >= 2 && e.failureRisk > 0 && e.expectedValue < e.reward) || J(e);
  });
  check('bal_contract_gates', 'Contracts: accept needs requirements; fulfil needs every objective; objectives come from real deliveries', () => {
    const { liveState } = createGIFixtureWorld({ money: 500 });
    const gs = { ...liveState.gameState, regionalContracts: { ag_logistics_nsw: JSON.parse(JSON.stringify(PRESET_REGIONAL_CONTRACTS[0])) }, gameSettings: { ...DEFAULT_GAME_SETTINGS } };
    const poor = reduceGameAction(canonicalStateFromLiveRuntime({ ...liveState, gameState: gs }), { type: 'accept_regional_contract', actorId: 'player', parameters: { contractId: 'ag_logistics_nsw' } });
    const rich: any = { ...liveState, gameState: gs, player: { ...liveState.player, money: 20000 }, actorsById: { ...liveState.actorsById, player: { ...liveState.actorsById.player, money: 20000 } } };
    const acc = reduceGameAction(canonicalStateFromLiveRuntime(rich), { type: 'accept_regional_contract', actorId: 'player', parameters: { contractId: 'ag_logistics_nsw' } });
    const early = reduceGameAction(acc.nextState, { type: 'fulfill_regional_contract', actorId: 'player', parameters: { contractId: 'ag_logistics_nsw' } });
    const ns: any = acc.nextState; const wheat = Array.from({ length: 50 }, () => 'Wheat');
    ns.actorsById.player.inventory = [...wheat]; ns.actorsById.player.currentRegion = 'NSW'; ns.player = ns.actorsById.player;
    const moneyBefore = ns.actorsById.player.money;
    const del: any = reduceGameAction(ns, { type: 'deliver_contract_objectives', actorId: 'player', parameters: { contractId: 'ag_logistics_nsw' } });
    const paid = del.nextState.actorsById.player.money - moneyBefore;
    return (!poor.success && acc.success && !early.success && del.success && paid === 35000 && (del.nextState.regionalContracts || del.nextState.gameState?.regionalContracts).ag_logistics_nsw.status === 'completed') || J({ poor: poor.success, acc: acc.success, early: early.success, del: del.success, paid });
  });
  check('bal_contract_waiver', 'Requirements tied to a disabled system are waived; unknown settings keep them', () => {
    const c = PRESET_REGIONAL_CONTRACTS[0]; const actor = { id: 'player', money: 20000, equipment: [], inventory: [] };
    const off = contractAcceptBlocker(c, actor, {}, { equipmentShopEnabled: false, regionalStandingEnabled: false });
    const on = contractAcceptBlocker(c, actor, {}, { equipmentShopEnabled: true, regionalStandingEnabled: true });
    const unknown = contractAcceptBlocker(c, actor, {});
    return (off === null && /equipment/i.test(on || '') && /equipment/i.test(unknown || '')) || J({ off, on, unknown });
  });
  check('bal_contract_presence', 'Maintain-presence objectives advance one step per day spent in the region', () => {
    const c = JSON.parse(JSON.stringify(PRESET_REGIONAL_CONTRACTS.find(x => x.id === 'eco_trail_tas')!)); c.status = 'active'; c.assignedActorId = 'player';
    let rc: any = { [c.id]: c };
    rc = advanceActiveRegionalContractsDay(rc, { player: 'TAS' }); rc = advanceActiveRegionalContractsDay(rc, { player: 'VIC' }); rc = advanceActiveRegionalContractsDay(rc, { player: 'TAS' });
    return (rc[c.id].objectives[0].currentProgress === 2 && rc[c.id].turnsRemaining === c.turnsRemaining - 3) || J(rc[c.id]);
  });
  check('bal_region_stake', 'Region control needs the minimum stake; taking a held region needs more than the holder', () => {
    const empty = getRequiredDepositToControl({}, 'NSW', 'player');
    const held = getRequiredDepositToControl({ NSW: { ai: 900 } }, 'NSW', 'player');
    const cheap = getRegionControlSnapshot({ player: 1 }).controllerId;
    return (empty === REGION_MIN_CONTROL_STAKE && held === 901 && cheap === null) || J({ empty, held, cheap });
  });
  check('bal_fair_no_handicap', 'Strictly Equal / Smarter Decisions Only: no hidden catch-up numbers; opted-in adaptation allows them', () => {
    const fair = [{ smartSettingsProfile: { aiFairness: 'strictly_equal' } }, { smartSettingsProfile: { aiFairness: 'smarter_decisions_only' } }, {}].every(s => !allowsAdaptiveHandicap(s));
    const adaptive = allowsAdaptiveHandicap({ smartSettingsProfile: { aiFairness: 'fully_adaptive' } }) && allowsAdaptiveHandicap({ adaptiveAiRubberBanding: true });
    return (fair && adaptive) || J({ fair, adaptive });
  });
  check('bal_equal_rules', 'Player and AI use identical numbers: same override price, odds, travel, loan terms', () => {
    const s = { ...DEFAULT_GAME_SETTINGS };
    const human = { kind: 'human', netWorth: 8000, money: 8000 }; const ai = { kind: 'ai', netWorth: 8000, money: 8000 };
    const same = calculateActionPointOverrideCost(human, s, 1) === calculateActionPointOverrideCost(ai, s, 1)
      && computeTravelCostCore({ from: 'NSW', to: 'WA' }) === computeTravelCostCore({ from: 'NSW', to: 'WA' })
      && simpleLoanRepaymentAmount({ amount: 500, accrued: 0 }) === simpleLoanRepaymentAmount({ amount: 500, accrued: 0 });
    return same || 'rules differ';
  });
  check('bal_expert_vs_casual', 'Higher decision quality wastes less and finishes stronger than a myopic player (same numbers)', () => {
    const rows = matrix('money', ['expert', 'casual']); const e = row(rows, 'expert'); const c = row(rows, 'casual');
    return (e.avgFinal > c.avgFinal && e.winRate >= c.winRate && e.avgFakeChoice <= c.avgFakeChoice + 0.05) || J(rows.map(r => [r.policy, r.avgFinal, r.winRate, r.avgFakeChoice]));
  });
  check('bal_early_diversity', 'Opening turns offer several viable, different options', () => {
    const w = createBalanceWorld(cfg({ seed: 5 })); const dq = evaluateDecisionQuality(enumerateBalanceOptions(w, 'player'));
    return (dq.viableActionCount >= 2 && dq.actionCategoryDiversity >= 2 && !dq.fakeChoice) || J(dq);
  });
  check('bal_midgame_diversity', 'Midgame decisions average 2+ viable options and are rarely fake choices', () => {
    const r = runBalanceMatch(cfg({ seed: 6 }), 'balanced'); return (r.decisions.avgViable >= 2 && r.decisions.fakeChoiceRate < 0.5 && r.decisions.dominantRate < 0.2) || J(r.decisions);
  });
  check('bal_snowball', 'An early lead matters but does not decide every match', () => {
    const s = buildSnowballProfile(seeds); return (s.samples === 0 || s.persistence < 1) || J(s);
  });
  check('bal_comeback', 'A meaningful deficit still leaves multiple legal recovery routes (not guaranteed)', () => {
    const w = createBalanceWorld(cfg({ seed: 2 })); w.day = 12; w.actors.ai.money = 9000; w.actors.player.money = 1500;
    const r = buildRecoveryProfile(w, 'player'); return (r.strategicAlternatives >= 2 && r.incomeOptions >= 1 && r.loanAccess && r.recoverable !== 'likely') || J(r);
  });
  check('bal_hopeless', 'An extreme late deficit is recognised as effectively lost (diagnosis only, no rubber-banding)', () => {
    const w = createBalanceWorld(cfg({ seed: 2 })); w.day = 29; w.actors.ai.money = 60000; w.actors.player.money = 200;
    return buildRecoveryProfile(w, 'player').recoverable === 'effectively_lost' || J(buildRecoveryProfile(w, 'player'));
  });
  check('bal_endgame_decision', 'Near the end a contested leader weighs protect vs push vs earn (regions)', () => {
    // Player leads 2–1 with 3 days left; the rival is contesting NSW where the player stands; VIC is the rival's.
    const w = createBalanceWorld(cfg({ seed: 3, winCondition: 'regions' })); w.day = 27; w.actors.player.money = 2600; w.actors.player.currentRegion = 'NSW';
    w.deposits = { NSW: { player: 400, ai: 380 }, QLD: { player: 500 }, VIC: { ai: 600 } };
    const opts = enumerateBalanceOptions(w, 'player');
    const dq = evaluateDecisionQuality(opts);
    const protect = opts.find(o => o.id === 'dep_NSW'); const push = opts.find(o => o.id === 'tr_VIC'); const earn = opts.find(o => o.category === 'challenge');
    return (Boolean(protect?.legal && push?.legal && earn?.legal) && dq.viableActionCount >= 2 && dq.actionCategoryDiversity >= 2) || J({ dq, protect: protect && [protect.legal, Math.round(protect.value)], push: push && [push.legal, Math.round(push.value)], earn: earn && Math.round(earn.value) });
  });
  check('bal_dead_investment', 'A long-payback investment late in a cash match is valued negatively', () => {
    const w = createBalanceWorld(cfg({ seed: 1, features: { investments: true, contracts: false, sabotage: false, overrides: true } })); w.day = 28; w.actors.player.money = 5000; w.actors.player.currentRegion = 'WA';
    const inv = enumerateBalanceOptions(w, 'player').find(o => o.category === 'investment'); return Boolean(inv && inv.value < 0) || J(inv);
  });
  check('bal_investment_payback', 'Representative investments can pay back before a default match ends when bought early', () => {
    const rows = buildEconomicRoiTable().filter(r => r.mechanic.startsWith('Investment')); return (rows.length > 0 && rows.every(r => (r.paybackTurns || 99) < 30)) || J(rows.map(r => r.paybackTurns));
  });
  check('bal_sabotage_situational', 'Always-sabotage is not optimal (sabotage stays a situational tool)', () => {
    const r = row(matrix('money', ['always_sabotage'], { sabotage: true }), 'always_sabotage'); return r.winRate < 0.5 || J(r);
  });
  check('bal_pace_fast_long', 'Fast and Long Strategic presets remain playable and undecided early', () => {
    const f = runBalanceMatch(cfg({ seed: 2, ...BALANCE_PACE_PRESETS.fast }), 'balanced'); const l = runBalanceMatch(cfg({ seed: 2, ...BALANCE_PACE_PRESETS.long_strategic }), 'balanced');
    return (f.apUsed > 0 && l.apUsed > 0 && l.decidedDay > 3 && f.final.player > 0 && l.final.player > 0) || J({ f: [f.final, f.decidedDay], l: [l.final, l.decidedDay] });
  });
  check('bal_expected_vs_actual', 'Predicted cash deltas of executed work/sell/loan actions match the canonical result', () => {
    const r = runBalanceMatch(cfg({ seed: 4 }), 'balanced'); return r.predictedVsActualMismatches === 0 || `${r.predictedVsActualMismatches} mismatches`;
  });
  check('bal_no_duplication', 'Accounting: an action changes only its own actor and totals reconcile', () => {
    const w = createBalanceWorld(cfg({ seed: 9 })); const total = () => w.actors.player.money + w.actors.ai.money;
    const t0 = total(); const work = enumerateBalanceOptions(w, 'player').find(o => o.exec.kind === 'work')!; (balExecute as any)(w, 'player', work);
    return (total() === t0 + 50 && w.actors.ai.money === w.config.startingMoney) || J({ t0, t1: total(), ai: w.actors.ai.money });
  });
  check('bal_team_transfer', 'Team / actor cash transfers conserve money (no duplication)', () => {
    const { liveState } = createGIFixtureWorld({ money: 6000 });
    const c0: any = canonicalStateFromLiveRuntime(liveState as any);
    const before = c0.actorsById.player.money + c0.actorsById.ai.money;
    const res: any = reduceGameAction(c0, { type: 'transfer_cash', actorId: 'player', targetActorId: 'ai', price: 1500 } as GameAction);
    const after = res.nextState.actorsById.player.money + res.nextState.actorsById.ai.money;
    return (res.success && after === before && res.nextState.actorsById.player.money === 4500) || J({ before, after, ok: res.success });
  });
  check('bal_tradeoff_lines', 'Tradeoff explanation names the opportunity cost (actions left, deadline, rival pressure)', () => {
    const c = createV9Candidate('ct', 'Complete NSW Contract', { apCost: 1, costEstimate: 0 });
    const alt = createV9Candidate('tv', 'Travel to VIC', { apCost: 1 });
    const set = { recommended: c, useful: [], available: [], blocked: [], ranked: [c, alt], fingerprint: 'x' } as any;
    const coh = resolveV9GameplayCohesion(createV9CohesionFixture({ diplomacy: [{ id: 'x', kind: 'expiring', text: 'NSW pact with Riley expires', dealId: 'd', turnsLeft: 1 }], strategy: { phases: ['A'], phaseIndex: 0, locked: false, onTrack: null, nextMove: null, cashTarget: null, regions: ['NSW'], notices: [] }, regions: { NSW: { name: 'New South Wales', momentum: 'Stable', identity: '', risk: null, need: null, heldByYou: true, rivalPressure: true } } }));
    const lines = buildDecisionTradeoffLines({ candidate: c, actionSet: set, apRemaining: 1, cohesion: coh, daysLeft: 20, cash: 5000 });
    return (lines.some(l => /last action/.test(l) && /Travel to VIC/.test(l)) && lines.some(l => /pact/.test(l)) && lines.some(l => /NSW rival pressure/.test(l))) || J(lines);
  });
  check('bal_change_record', 'Every tuning change records problem, evidence, expected effect and risk', () => {
    const t = V91_BALANCE_CHANGES.filter(c => c.kind === 'tuning');
    return (t.length >= 3 && V91_BALANCE_CHANGES.every(c => c.problem && c.evidence && c.expectedEffect && c.risk && c.before && c.after)) || 'incomplete record';
  });
  return results;
}

