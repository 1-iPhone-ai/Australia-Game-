// <imports> written by `npm run imports`: do not edit this block
import { canonicalStateFromLiveRuntime, reduceGameAction } from '../../../src/game/data/types';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, type GIWorld, parseGILanguage, runGameIntelligenceCore } from '../../../src/game/advice/game-intelligence-2';
import { evaluateTeamOperatingSystem, type TeamStrategyContract } from '../../../src/game/advice/team-intelligence';
import { compileGI3StrategyIntent, createEmptyGI3StrategyState, type GI3StrategyState } from '../../../src/game/advice/game-intelligence-3';
import {
  advanceDiplomacyTurn, applyDiplomaticConsequenceToAiMemories, applyDiplomaticConstraintsToDecisions, applyDiplomaticResponse, applyDiplomaticViolation,
  beginDealActivation, buildCanonicalObligationAction, buildDiplomacyDebrief, buildDiplomaticDealFromBuilder, buildDiplomaticImpactPreview,
  buildDiplomaticLeverageSnapshot, checkDiplomaticActionCompliance, compileDiplomaticProposalFromText, confirmDealActivation, createDiplomaticDeal,
  createEmptyDiplomacyState, dealTermsSignature, deriveDiplomaticObservations, deriveDiplomaticPersonality, deriveDiplomaticWindows, detectDiplomacyQuery,
  type DiplomacyState, type DiplomacyWorld, type DiplomacyWorldView, type DiplomaticDeal, diplomaticRestrictionsFor, DN_DEFAULT_RELATIONSHIP,
  type DNActorInfo, type DNCompliance, type DNDealStatus, type DNEvent, type DNObligation, type DNPaymentTiming, type DNRegionInfo, type DNRelationship,
  type DNTermKind, estimateDiplomaticOutlook, evaluateAiDiplomaticBreach, evaluateDiplomaticDeal, generateAiDiplomaticProposals, gi3DiplomaticWindowNotes,
  makeDiplomaticTerm, modifyDiplomaticDraft, recordObligationResult, sanitizeDiplomacyState, sendDiplomaticProposal, terminateDiplomaticDeal,
  validateDiplomaticDeal, validateDiplomaticObligation,
} from '../../../src/game/world/diplomacy';
import { createGIFixtureWorld } from '../advice/game-intelligence-2';
import { createEnemyTeamOSFixtureInputs } from '../advice/team-intelligence';
// </imports>
/** Replay: rebuilds agreement statuses from the recorded event snapshots — negotiation is never re-run. */
export function reconstructDiplomacyFromEvents(events: DNEvent[]): { deals: Record<string, { status: DNDealStatus; compliance: DNCompliance; terms: string }>; relationshipDeltas: Record<string, number> } {
  const deals: Record<string, { status: DNDealStatus; compliance: DNCompliance; terms: string }> = {};
  const relationshipDeltas: Record<string, number> = {};
  events.forEach(e => {
    if (e.snapshot) deals[e.snapshot.id] = { status: e.snapshot.status, compliance: e.snapshot.compliance, terms: dealTermsSignature(e.snapshot) };
    if (e.delta && e.actorId) relationshipDeltas[e.actorId] = (relationshipDeltas[e.actorId] || 0) + (e.delta.trust || 0);
  });
  return { deals, relationshipDeltas };
}

export interface DNFixtureOptions {
  viewerId?: string;
  playerMoney?: number;
  rivalMoney?: number;
  fog?: boolean;
  rivalTargets?: string[];
  rivalProfile?: { risk?: number; money?: number; support?: number; sabotage?: number; control?: number } | null;
  rel?: Partial<DNRelationship>;
  hist?: { sabotage: number; regionPressure: number };
  playerRegions?: string[];
  rivalRegions?: string[];
  regionsTarget?: number | null;
  turnsLeft?: number;
  teamMode?: boolean;
  treasury?: number | null;
  canCommitTreasury?: boolean;
  requiresApproval?: boolean;
  emergency?: boolean;
  state?: DiplomacyState;
}


export function createDiplomacyFixture(o: DNFixtureOptions = {}): { world: DiplomacyWorld; view: DiplomacyWorldView; gw: GIWorld; state: DiplomacyState } {
  const { world: gw0 } = createGIFixtureWorld({ money: o.playerMoney ?? 18000 });
  const viewer = o.viewerId || 'player';
  const pRegions = o.playerRegions || ['NSW']; const rRegions = o.rivalRegions || ['VIC'];
  const regions: Record<string, DNRegionInfo> = {};
  Object.keys(gw0.regions).forEach(code => {
    const deposits: Record<string, number> = {};
    if (pRegions.includes(code)) { deposits.player = 3000; if (code === 'NSW') deposits.ai = 1500; }
    if (rRegions.includes(code)) deposits.ai = 2000;
    regions[code] = { code, name: gw0.regions[code].name, controllerId: pRegions.includes(code) ? 'player' : rRegions.includes(code) ? 'ai' : null, deposits, adjacent: gw0.regions[code].adjacent };
  });
  const hidden = (id: string) => Boolean(o.fog) && id !== viewer;
  const actors: Record<string, DNActorInfo> = {
    player: { id: 'player', name: 'Robin', isHuman: true, teamId: 'team_player', money: hidden('player') ? null : (o.playerMoney ?? 18000), inventory: hidden('player') ? null : { Gold: 2, 'Iron Ore': 3 }, regionsControlled: pRegions.length, personality: deriveDiplomaticPersonality(null) },
    ai: { id: 'ai', name: 'Riley', isHuman: false, teamId: 'team_opponent', money: hidden('ai') ? null : (o.rivalMoney ?? 9000), inventory: null, regionsControlled: rRegions.length, personality: deriveDiplomaticPersonality(o.rivalProfile ?? null) }
  };
  const rel: DNRelationship = { ...DN_DEFAULT_RELATIONSHIP, ...(o.rel || {}) };
  const world: DiplomacyWorld = {
    turn: 7, turnsLeft: o.turnsLeft ?? 20, viewerId: viewer, actors, regions,
    win: { metric: 'regions', regionsTarget: o.regionsTarget === undefined ? 5 : o.regionsTarget },
    strategy: { ai: { targets: o.rivalTargets || [], protectedRegions: rRegions, emergency: Boolean(o.emergency), source: 'fixture' }, player: { targets: [], protectedRegions: pRegions, emergency: false, source: 'fixture' } },
    relationship: (owner, other) => (owner === 'ai' && other === 'player' ? rel : DN_DEFAULT_RELATIONSHIP),
    hostileHistory: (owner, other) => (owner === 'ai' && other === 'player' ? (o.hist || { sabotage: 0, regionPressure: 0 }) : { sabotage: 0, regionPressure: 0 }),
    fogOfWar: Boolean(o.fog), teamMode: Boolean(o.teamMode),
    treasuryAvailable: { team_player: o.treasury === undefined ? null : o.treasury, team_opponent: null },
    authority: { player: { canSign: true, canCommitTreasury: o.canCommitTreasury !== false, requiresApproval: Boolean(o.requiresApproval), route: o.requiresApproval ? 'Governance' : 'leader', reason: o.canCommitTreasury === false ? 'Treasury spending needs Governance approval you do not have.' : '' } },
    resources: ['Gold', 'Iron Ore', 'Opals', 'Wool'], prices: { Gold: 500, 'Iron Ore': 120 }
  };
  const state = o.state || createEmptyDiplomacyState();
  const view: DiplomacyWorldView = { enabled: true, state, world, playerId: 'player', names: { player: 'Robin', ai: 'Riley' }, gi3: null, teamMode: Boolean(o.teamMode) };
  const gw: GIWorld = { ...gw0, diplomacy: view };
  return { world, view, gw, state };
}


export function runDiplomacyNegotiation2SelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const canon = (v: unknown) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x));
  const compile = (text: string, o: DNFixtureOptions = {}) => { const f = createDiplomacyFixture(o); return { ...f, r: compileDiplomaticProposalFromText(text, f.gw, f.view, createGIConversationContext()) }; };
  const aiView = (o: DNFixtureOptions = {}) => createDiplomacyFixture({ ...o, viewerId: 'ai' });
  const has = (d: DiplomaticDeal | null, actor: string, kind: DNTermKind, region?: string) => Boolean(d && d.terms.some(t => t.actorId === actor && t.kind === kind && (!region || t.regionId === region)));
  const hasRegional = (d: DiplomaticDeal | null, actor: string, region: string) => has(d, actor, 'avoid_region', region) || has(d, actor, 'do_not_challenge_region', region);
  const cashDeal = (amount: number, turns: number, region = 'NSW', timing: DNPaymentTiming = 'on_acceptance') => createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns }, terms: [makeDiplomaticTerm({ actorId: 'player', kind: 'pay_cash', targetActorId: 'ai', amount, timing }), makeDiplomaticTerm({ actorId: 'ai', kind: 'do_not_challenge_region', regionId: region })] });
  const activate = (state: DiplomacyState, deal: DiplomaticDeal, turn = 7) => {
    const sent = sendDiplomaticProposal(state, deal, turn);
    const accepted = { ...sent.deals.find(d => d.id === deal.id)!, status: 'accepted' as const };
    const s2 = { ...sent, deals: sent.deals.map(d => d.id === deal.id ? accepted : d) };
    const b = beginDealActivation(s2, deal.id, turn, { NSW: 'player', VIC: 'ai' });
    return confirmDealActivation(b.state, deal.id, b.obligations.map(ob => ({ termId: ob.termId, success: true })), turn).state;
  };

  check('dn_nl_deal', 'NL: “I’ll stay out of Victoria if Riley stays away from NSW until turn 12.”', () => {
    const { r } = compile("I'll stay out of Victoria if Riley stays away from NSW until turn 12.");
    return (hasRegional(r.deal, 'player', 'VIC') && hasRegional(r.deal, 'ai', 'NSW') && r.deal!.expirationTurn === 12) || canon({ terms: r.deal?.terms.map(t => [t.actorId, t.kind, t.regionId]), exp: r.deal?.expirationTurn, c: r.clarification });
  });
  check('dn_negation', 'Negation: “Don’t ask Riley to leave NSW.” never creates “Riley avoid NSW”', () => {
    const { r } = compile("Don't ask Riley to leave NSW.");
    return !hasRegional(r.deal, 'ai', 'NSW') || canon(r.deal?.terms);
  });
  check('dn_correction', 'Correction: “Make that $12K” changes only the payment', () => {
    const { r, view } = compile("I'll give Riley $8K if he stays out of NSW for three turns.");
    if (!r.deal) return `no deal: ${r.clarification}`;
    const m = modifyDiplomaticDraft(r.deal, 'Make that $12K.', view);
    const pay = (d: DiplomaticDeal) => d.terms.find(t => t.kind === 'pay_cash')?.amount;
    const rest = (d: DiplomaticDeal) => canon({ dur: d.duration, exp: d.expirationTurn, t: d.terms.filter(t => t.kind !== 'pay_cash').map(t => [t.actorId, t.kind, t.regionId]) });
    return (pay(r.deal) === 8000 && pay(m.deal) === 12000 && rest(r.deal) === rest(m.deal) && m.changed.length === 1) || canon({ a: pay(r.deal), b: pay(m.deal), changed: m.changed });
  });
  check('dn_preview_draft', 'Preview: natural-language deals stay drafts until an explicit send', () => {
    const { r, state } = compile("I'll give Riley $8K if he stays out of NSW for three turns.");
    return (r.deal?.status === 'preview' && state.deals.length === 0 && state.events.length === 0) || `${r.deal?.status}`;
  });
  check('dn_builder_equals_nl', 'Structured builder and natural language produce the same deal model', () => {
    const { r, view } = compile("I'll give Riley $8K if he stays out of NSW for three turns.");
    const b = buildDiplomaticDealFromBuilder({ counterpartId: 'ai', offer: [{ kind: 'cash', amount: 8000 }], request: [{ kind: 'avoid_region', regionId: 'NSW' }], duration: { kind: 'turns', turns: 3 } }, view);
    return (r.deal !== null && dealTermsSignature(r.deal) === dealTermsSignature(b)) || `${r.deal && dealTermsSignature(r.deal)} vs ${dealTermsSignature(b)}`;
  });
  check('dn_ai_accept', 'AI accepts a clearly favourable deal', () => {
    const { world, state } = aiView();
    const deal = cashDeal(6000, 2, 'TAS');
    const ev = evaluateDiplomaticDeal(deal, 'ai', world, state);
    return (ev.response === 'accept' && (ev.band === 'accept' || ev.band === 'strong_accept')) || `${ev.response}/${ev.band} r=${ev.ratio} t=${ev.threshold}`;
  });
  check('dn_ai_reject', 'AI rejects a clearly damaging deal', () => {
    const { world, state } = aiView();
    const deal = createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 5 }, terms: [makeDiplomaticTerm({ actorId: 'ai', kind: 'avoid_region', regionId: 'VIC' }), makeDiplomaticTerm({ actorId: 'ai', kind: 'pay_cash', targetActorId: 'player', amount: 5000 })] });
    const ev = evaluateDiplomaticDeal(deal, 'ai', world, state);
    return (ev.response === 'reject') || `${ev.response}/${ev.band}`;
  });
  check('dn_counter', 'Counter: near-acceptable → bounded counter on the same terms (not an unrelated proposal)', () => {
    const { world, state } = aiView({ rivalTargets: ['NSW'] });
    const deal = cashDeal(8000, 5, 'NSW');
    const ev = evaluateDiplomaticDeal(deal, 'ai', world, state);
    if (ev.response !== 'counter' || !ev.counter) return `${ev.response}/${ev.band} r=${ev.ratio} t=${ev.threshold}`;
    const c = ev.counter.deal;
    const same = c.terms.every(t => t.kind === 'pay_cash' || t.regionId === 'NSW' || t.actorId === 'player') && c.terms.some(t => t.actorId === 'ai' && t.regionId === 'NSW');
    const allowed = ev.counter.ops.every(op => ['require_upfront', 'increase_payment', 'reduce_duration', 'reduce_scope', 'add_reciprocal', 'remove_term', 'add_payment', 'add_termination_clause'].includes(op));
    const accepted = evaluateDiplomaticDeal({ ...c, initiatorActorId: 'player', recipientActorIds: ['ai'] }, 'ai', world, state, { allowCounter: false });
    return (same && allowed && ev.counter.ops.length <= 2 && (accepted.band === 'accept' || accepted.band === 'strong_accept')) || canon({ ops: ev.counter.ops, sum: ev.counter.summary, acc: accepted.band });
  });
  check('dn_price_counter', 'A pure ask (nothing offered) gets a price, not just a no — and a clearly damaging deal is still rejected', () => {
    const { world, state } = aiView();
    const ask = createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 3 }, terms: [makeDiplomaticTerm({ actorId: 'ai', kind: 'do_not_challenge_region', regionId: 'NSW' })] });
    const ev = evaluateDiplomaticDeal(ask, 'ai', world, state);
    const pay = ev.counter?.deal.terms.find(t => t.kind === 'pay_cash' && t.actorId === 'player');
    const poor = evaluateDiplomaticDeal(ask, 'ai', aiView({ playerMoney: 300 }).world, state);
    return (ev.response === 'counter' && Boolean(pay?.amount) && ev.counter!.ops[0] === 'add_payment' && poor.response === 'reject') || canon({ r: ev.response, pay: pay?.amount, poor: poor.response });
  });
  check('dn_trust_effect', 'Trust: the same deal is evaluated differently at high vs low trust', () => {
    const deal = cashDeal(4000, 3, 'NSW');
    const hi = evaluateDiplomaticDeal(deal, 'ai', aiView({ rel: { trust: 85, reliability: 70 } }).world, createEmptyDiplomacyState());
    const lo = evaluateDiplomaticDeal(deal, 'ai', aiView({ rel: { trust: 15, reliability: 30, grievance: 40 } }).world, createEmptyDiplomacyState());
    return (hi.threshold < lo.threshold && hi.betrayalRisk < lo.betrayalRisk) || canon({ hi: [hi.threshold, hi.betrayalRisk], lo: [lo.threshold, lo.betrayalRisk] });
  });
  check('dn_strategic_value', 'Strategic value: NSW costs more to give up when Riley targets it', () => {
    const deal = cashDeal(5000, 3, 'NSW');
    const targeted = evaluateDiplomaticDeal(deal, 'ai', aiView({ rivalTargets: ['NSW'] }).world, createEmptyDiplomacyState());
    const ignored = evaluateDiplomaticDeal(deal, 'ai', aiView({ rivalTargets: ['QLD'], rivalMoney: 500 }).world, createEmptyDiplomacyState());
    return (targeted.givenValue > ignored.givenValue * 1.5 && targeted.ratio < ignored.ratio) || canon({ t: targeted.givenValue, i: ignored.givenValue });
  });
  check('dn_contextual_economy', 'Economic value is contextual: cash matters more to a cash-short AI', () => {
    const deal = cashDeal(3000, 2, 'TAS');
    const poor = evaluateDiplomaticDeal(deal, 'ai', aiView({ rivalMoney: 1200 }).world, createEmptyDiplomacyState());
    const rich = evaluateDiplomaticDeal(deal, 'ai', aiView({ rivalMoney: 40000 }).world, createEmptyDiplomacyState());
    return poor.receivedValue > rich.receivedValue || canon([poor.receivedValue, rich.receivedValue]);
  });
  check('dn_memory', 'Memory: a previously broken pact raises betrayal risk and triggers a guarantee request', () => {
    let st = activate(createEmptyDiplomacyState(), cashDeal(1000, 3, 'TAS'));
    const id = st.deals[0].id;
    st = applyDiplomaticViolation(st, id, 'player', 'deposited in TAS', 8).state;
    const deferred = cashDeal(9000, 2, 'TAS', 'next_turn');
    const clean = evaluateDiplomaticDeal(deferred, 'ai', aiView().world, createEmptyDiplomacyState());
    const burned = evaluateDiplomaticDeal(deferred, 'ai', aiView({ rel: { trust: 30, grievance: 30 } }).world, st);
    return (burned.betrayalRisk > clean.betrayalRisk && burned.threshold > clean.threshold && (burned.response === 'request_guarantee' || burned.response === 'counter') && burned.reasons.some(r => /broke/.test(r))) || canon({ c: [clean.betrayalRisk, clean.threshold, clean.response], b: [burned.betrayalRisk, burned.threshold, burned.response, burned.reasons] });
  });
  check('dn_personality', 'Personality changes behaviour (cash valuation, horizon), not just dialogue', () => {
    const econ = deriveDiplomaticPersonality({ money: 1.3, risk: 0.8 }); const aggr = deriveDiplomaticPersonality({ risk: 1.35, sabotage: 1.2, control: 1.15 }); const coop = deriveDiplomaticPersonality({ support: 1.75, sabotage: 0.45 });
    const deal = cashDeal(4000, 3, 'TAS');
    const e = evaluateDiplomaticDeal(deal, 'ai', aiView({ rivalProfile: { money: 1.3, risk: 0.8 } }).world, createEmptyDiplomacyState());
    const a = evaluateDiplomaticDeal(deal, 'ai', aiView({ rivalProfile: { risk: 1.35, sabotage: 1.2, control: 1.15 } }).world, createEmptyDiplomacyState());
    return (econ.key === 'economic' && aggr.key === 'aggressive' && coop.key === 'cooperative' && econ.greed > aggr.greed && coop.horizon > aggr.horizon && e.receivedValue > a.receivedValue) || canon({ econ, aggr, e: e.receivedValue, a: a.receivedValue });
  });
  check('dn_honored', 'Honoured agreement → completed with a bounded positive relationship effect', () => {
    let st = activate(createEmptyDiplomacyState(), cashDeal(5000, 3, 'NSW'));
    const out = advanceDiplomacyTurn(st, { turn: 10, controllers: { NSW: 'player', VIC: 'ai' }, cash: { player: 10000 } });
    st = out.state;
    const done = st.history.find(d => d.status === 'completed');
    const c = out.consequences.find(x => x.kind === 'completion' && x.actorId === 'player');
    return (done && c && c.deltas.trust > 0 && c.deltas.trust <= 8 && c.observerIds.includes('ai')) || canon({ h: st.history.map(d => d.status), c });
  });
  check('dn_player_violation', 'Player violation: pre-action warning → action executes canonically → violated + consequences', () => {
    const deal = createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 3 }, terms: [makeDiplomaticTerm({ actorId: 'player', kind: 'avoid_region', regionId: 'VIC' }), makeDiplomaticTerm({ actorId: 'ai', kind: 'do_not_challenge_region', regionId: 'NSW' })] });
    let st = activate(createEmptyDiplomacyState(), deal);
    const warn = checkDiplomaticActionCompliance(st, { actorId: 'player', actionType: 'region_deposit', regionId: 'VIC', amount: 2500 }, { NSW: 'player', VIC: 'ai' }, 8);
    if (!warn.length) return 'no pre-action warning';
    const { liveState } = createGIFixtureWorld({ money: 18000 });
    const canonical = canonicalStateFromLiveRuntime(liveState as any);
    const res = reduceGameAction(canonical, { type: 'region_deposit', actorId: 'player', targetRegion: 'VIC', investmentAmount: 2500 });
    const executed = res.success !== false && (res.nextState.actorsById.player?.money ?? 0) === 18000 - 2500;
    const v = applyDiplomaticViolation(st, warn[0].deal.id, 'player', warn[0].text, 8, { player: 'Robin', ai: 'Riley' });
    st = v.state;
    const mem = applyDiplomaticConsequenceToAiMemories({}, v.consequence!, 8, ['ai']);
    return (executed && st.history.some(d => d.status === 'violated' && d.violatedBy === 'player') && v.consequence!.deltas.trust < 0 && mem.ai.relationships.player.trust < 50 && mem.ai.relationships.player.reliability < 50) || canon({ executed, money: res.nextState.actorsById.player?.money, h: st.history.map(d => d.status) });
  });
  check('dn_ai_violation', 'AI violation: only under an explicit bounded condition, visible and explained', () => {
    const deal = cashDeal(2000, 3, 'NSW');
    let st = activate(createEmptyDiplomacyState(), deal);
    const { world } = aiView();
    const calm = evaluateAiDiplomaticBreach(st.deals[0], 'ai', world, st);
    const other = activate(st, createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 3 }, terms: [makeDiplomaticTerm({ actorId: 'player', kind: 'avoid_region', regionId: 'VIC' })] }));
    const vid = other.deals.find(d => d.id !== st.deals[0].id)!.id;
    st = applyDiplomaticViolation(other, vid, 'player', 'deposit in VIC', 7).state;
    const w8 = { ...world, turn: 8 };
    const angry = evaluateAiDiplomaticBreach(st.deals[0], 'ai', w8, st);
    const v = applyDiplomaticViolation(st, st.deals[0].id, 'ai', 'contested NSW', 8, { player: 'Robin', ai: 'Riley' }, angry.reason);
    const ev = v.state.events[v.state.events.length - 1];
    return (!calm.breach && angry.breach && /after/.test(angry.reason || '') && ev.kind === 'violated' && /Riley broke the agreement/.test(ev.summary) && v.consequence!.actorId === 'ai') || canon({ calm, angry, ev: ev?.summary });
  });
  check('dn_expiration', 'Expiration: the agreement closes and stops constraining strategy', () => {
    const st = activate(createEmptyDiplomacyState(), cashDeal(3000, 2, 'NSW'));
    const before = diplomaticRestrictionsFor(st, ['ai'], 8).length;
    const after = advanceDiplomacyTurn(st, { turn: 9, controllers: {}, cash: {} }).state;
    return (before === 1 && diplomaticRestrictionsFor(after, ['ai'], 9).length === 0 && after.deals.length === 0 && after.history[0].status === 'completed') || canon({ before, deals: after.deals.length, h: after.history.map(d => d.status) });
  });
  check('dn_team_os', 'Team OS: an active “avoid NSW” pact removes ordinary NSW aggression (no second planner)', () => {
    const fx = createEnemyTeamOSFixtureInputs();
    // NSW is the enemy team's natural next target (the only region it can take).
    const inputs = { ...fx, regions: fx.regions.map(r => (r.controlledByTeam || r.code === 'NSW' ? r : { ...r, teamCostToTake: null })) };
    const base = evaluateTeamOperatingSystem(null, inputs).state.contract;
    const restricted = evaluateTeamOperatingSystem(null, { ...inputs, diplomaticRestrictions: [{ actorId: 'ai', regionId: 'NSW', untilTurn: 12, dealId: 'd1', kind: 'do_not_challenge_region', counterpartId: 'player' }] }).state.contract;
    const takesNsw = (c: TeamStrategyContract | null) => Boolean(c?.objectives.some(o => o.type === 'take_region' && o.regionId === 'NSW'));
    return (takesNsw(base) && !takesNsw(restricted)) || canon({ base: base?.objectives.map(o => `${o.type}:${o.regionId}`), r: restricted?.objectives.map(o => `${o.type}:${o.regionId}`) });
  });
  check('dn_gi3', 'GI3: reads the diplomatic window; explicit goals stay intact', () => {
    const f = createDiplomacyFixture();
    const ctx = createGIConversationContext();
    const contract = compileGI3StrategyIntent(parseGILanguage('Protect NSW, then reach $15K, then expand into VIC', f.gw, ctx), f.gw, ctx, null).contract;
    const gi3: GI3StrategyState = { ...createEmptyGI3StrategyState(), active: contract };
    const before = canon(gi3);
    const st = activate(createEmptyDiplomacyState(), cashDeal(4000, 3, 'NSW'));
    const notes = gi3DiplomaticWindowNotes(gi3, deriveDiplomaticWindows(st, 'player', 8, { ai: 'Riley' }));
    return (notes.length > 0 && /NSW|New South Wales/.test(notes[0]) && /window/i.test(notes[0]) && canon(gi3) === before) || canon({ notes, goals: contract.goals.map(g => [g.type, g.regionId]) });
  });
  check('dn_background_ai', 'Background AI: surfaces an expiring pact and never renegotiates by itself', () => {
    const f = createDiplomacyFixture();
    const st = activate(createEmptyDiplomacyState(), cashDeal(4000, 3, 'NSW'));
    const snap = canon(st);
    const obs = deriveDiplomaticObservations(st, { ...f.world, turn: 8 }, 'player', { ai: 'Riley' });
    return (obs.some(o => o.kind === 'expiring') && canon(st) === snap && st.deals.length === 1 && !st.events.some(e => e.kind === 'ai_proposal')) || canon(obs);
  });
  check('dn_canonical_payment', 'Payment: compiled into a canonical transfer action; the evaluator never touches balances', () => {
    const { world, state } = aiView();
    const frozen = JSON.stringify(world.actors);
    const deal = cashDeal(8000, 3, 'NSW');
    evaluateDiplomaticDeal(deal, 'ai', world, state); validateDiplomaticDeal(deal, world, []);
    const sent = sendDiplomaticProposal(state, deal, 7);
    const acc = { ...sent, deals: sent.deals.map(d => ({ ...d, status: 'accepted' as const })) };
    const b = beginDealActivation(acc, deal.id, 7, {});
    const ob = b.obligations[0];
    const { liveState } = createGIFixtureWorld({ money: 18000 });
    const res = reduceGameAction(canonicalStateFromLiveRuntime(liveState as any), ob.action);
    return (ob.action.type === 'transfer_cash' && ob.amount === 8000 && res.nextState.actorsById.player.money === 10000 && res.nextState.actorsById.ai.money === 17000 && JSON.stringify(world.actors) === frozen) || canon({ a: ob?.action, p: res.nextState.actorsById.player?.money, ai: res.nextState.actorsById.ai?.money });
  });
  check('dn_insufficient_funds', 'Insufficient funds: $20K upfront with $5K → preview error, never negative cash', () => {
    const f = createDiplomacyFixture({ playerMoney: 5000 });
    const deal = cashDeal(20000, 3, 'NSW');
    const v = validateDiplomaticDeal(deal, f.world, []);
    const ob: DNObligation = { dealId: deal.id, termId: deal.terms[0].id, payerId: 'player', payeeId: 'ai', kind: 'pay_cash', amount: 20000, resourceId: null, quantity: 0, source: 'self', dueTurn: 7, action: buildCanonicalObligationAction({ dealId: deal.id, termId: deal.terms[0].id, payerId: 'player', payeeId: 'ai', kind: 'pay_cash', amount: 20000, resourceId: null, quantity: 0, source: 'self', dueTurn: 7 }) };
    const ok = validateDiplomaticObligation(ob, { money: 5000 });
    const { liveState } = createGIFixtureWorld({ money: 5000 });
    const res = reduceGameAction(canonicalStateFromLiveRuntime(liveState as any), ob.action);
    const issue = v.issues.find(i => i.code === 'insufficient_funds');
    return (!v.ok && issue && issue.options?.includes('Conditional payment') && !ok.ok && res.nextState.actorsById.player.money === 5000) || canon({ v, ok, m: res.nextState.actorsById.player?.money });
  });
  check('dn_treasury', 'Treasury: team money goes through Treasury availability + Governance authority', () => {
    const mk = (amt: number) => createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 3 }, terms: [makeDiplomaticTerm({ actorId: 'player', kind: 'pay_cash', targetActorId: 'ai', amount: amt, source: 'treasury' }), makeDiplomaticTerm({ actorId: 'ai', kind: 'do_not_challenge_region', regionId: 'NSW' })] });
    const short = validateDiplomaticDeal(mk(10000), createDiplomacyFixture({ teamMode: true, treasury: 5000 }).world);
    const gov = validateDiplomaticDeal(mk(3000), createDiplomacyFixture({ teamMode: true, treasury: 5000, requiresApproval: true }).world);
    const noAuth = validateDiplomaticDeal(mk(3000), createDiplomacyFixture({ teamMode: true, treasury: 5000, canCommitTreasury: false }).world);
    const solo = validateDiplomaticDeal(mk(3000), createDiplomacyFixture({ teamMode: false }).world);
    return (short.issues.some(i => i.code === 'treasury_funds') && gov.ok && gov.issues.some(i => i.code === 'governance') && !noAuth.ok && !solo.ok) || canon({ short: short.issues, gov: gov.issues, noAuth: noAuth.issues, solo: solo.issues });
  });
  check('dn_fog', 'Fog of war: evaluation uses the evaluator’s knowledge; explanations never leak hidden numbers', () => {
    const fogPlayerView = createDiplomacyFixture({ fog: true, rivalMoney: 42000 });
    const deal = cashDeal(8000, 3, 'NSW');
    const out = estimateDiplomaticOutlook(deal, 'ai', fogPlayerView.world, fogPlayerView.state);
    const lev = buildDiplomaticLeverageSnapshot('player', 'ai', fogPlayerView.world, fogPlayerView.state);
    const ev = evaluateDiplomaticDeal(deal, 'ai', aiView({ fog: true, rivalMoney: 42000 }).world, createEmptyDiplomacyState());
    const text = [out.text, ...out.reasons, ...lev.factors.map(f => f.text), ...ev.reasons].join(' ');
    return (fogPlayerView.world.actors.ai.money === null && !/42,?000/.test(text) && lev.factors.some(f => /hidden/.test(f.text)) && aiView({ fog: true }).world.actors.player.money === null) || text;
  });
  check('dn_determinism', 'Determinism: same state + same deal → same evaluation and response', () => {
    const run = () => { const { world, state } = aiView({ rivalTargets: ['NSW'] }); const ev = evaluateDiplomaticDeal(cashDeal(8000, 5, 'NSW'), 'ai', world, state); return canon({ ...ev, counter: ev.counter ? { terms: dealTermsSignature(ev.counter.deal), ops: ev.counter.ops } : null }); };
    return run() === run() || 'differs';
  });
  check('dn_save_load', 'Save/load: pending counter, active pact, payment obligation and history survive intact', () => {
    let st = activate(createEmptyDiplomacyState(), cashDeal(3000, 4, 'NSW', 'next_turn'));
    const { world } = aiView({ rivalTargets: ['NSW'] });
    const deal = cashDeal(8000, 5, 'QLD');
    const sent = sendDiplomaticProposal(st, deal, 7);
    const ev = evaluateDiplomaticDeal(sent.deals.find(d => d.id === deal.id)!, 'ai', world, sent);
    st = applyDiplomaticResponse(sent, sent.deals.find(d => d.id === deal.id)!, ev, 7).state;
    const loaded = sanitizeDiplomacyState(JSON.parse(JSON.stringify(st)));
    const empty = sanitizeDiplomacyState(undefined);
    const junk = sanitizeDiplomacyState({ deals: [{ bogus: 1 }, null, 5], inbox: 'x', events: [{}] });
    const pay = loaded.deals.find(d => d.status === 'active')?.terms.find(t => t.kind === 'pay_cash');
    return (canon(loaded.deals.map(d => [d.id, d.status, dealTermsSignature(d)])) === canon(st.deals.map(d => [d.id, d.status, dealTermsSignature(d)])) && pay?.timing === 'next_turn' && empty.deals.length === 0 && junk.deals.length === 0) || canon({ a: st.deals.map(d => d.status), b: loaded.deals.map(d => d.status) });
  });
  check('dn_replay', 'Replay: proposal, response, agreement, violation and relationship change reconstruct from events', () => {
    let st = activate(createEmptyDiplomacyState(), cashDeal(3000, 3, 'NSW'));
    const id = st.deals[0].id;
    st = applyDiplomaticViolation(st, id, 'ai', 'deposit in NSW', 8).state;
    const rebuilt = reconstructDiplomacyFromEvents(st.events);
    return (rebuilt.deals[id]?.status === 'violated' && st.events.some(e => e.kind === 'proposal_sent') && st.events.some(e => e.kind === 'activated') && (rebuilt.relationshipDeltas.ai || 0) < 0) || canon(rebuilt);
  });
  check('dn_multiple_deals', 'Multiple deals: compatible ones coexist; contradictory ones are rejected explicitly', () => {
    const f = createDiplomacyFixture();
    let st = activate(createEmptyDiplomacyState(), cashDeal(3000, 3, 'NSW'));
    const compatible = createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 2 }, terms: [makeDiplomaticTerm({ actorId: 'player', kind: 'do_not_sabotage', targetActorId: 'ai' }), makeDiplomaticTerm({ actorId: 'ai', kind: 'do_not_sabotage', targetActorId: 'player' })] });
    const ok = validateDiplomaticDeal(compatible, f.world, st.deals);
    const selfConflict = createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 2 }, terms: [makeDiplomaticTerm({ actorId: 'player', kind: 'avoid_region', regionId: 'VIC' }), makeDiplomaticTerm({ actorId: 'player', kind: 'threat', targetActorId: 'ai', regionId: 'VIC' })] });
    const bad = validateDiplomaticDeal(selfConflict, f.world, st.deals);
    st = activate(st, compatible);
    const cross = createDiplomaticDeal({ initiatorActorId: 'ai', recipientActorIds: ['player'], turn: 7, duration: { kind: 'turns', turns: 2 }, terms: [makeDiplomaticTerm({ actorId: 'ai', kind: 'threat', targetActorId: 'player', regionId: 'NSW' })] });
    const crossV = validateDiplomaticDeal(cross, { ...f.world, viewerId: 'ai' }, st.deals);
    return (ok.ok && !bad.ok && bad.issues.some(i => i.code === 'contradiction') && st.deals.length === 2 && !crossV.ok && crossV.issues.some(i => i.code === 'conflicts_active')) || canon({ ok: ok.issues, bad: bad.issues, cross: crossV.issues });
  });
  check('dn_ai_proposal', 'AI-initiated: one strategy-grounded proposal, then cooldown (no spam)', () => {
    const { world } = aiView({ rivalMoney: 2500, rivalRegions: ['VIC', 'TAS'], playerRegions: ['NSW', 'QLD'] });
    world.regions.VIC.deposits.player = 1500; // the player pressures Riley's VIC
    world.regions.QLD.deposits.ai = 400;
    const first = generateAiDiplomaticProposals('ai', 'player', world, createEmptyDiplomacyState());
    if (!first.best) return canon({ blocked: first.blocked, c: first.candidates.map(c => [c.kind, c.utility, c.acceptance]) });
    const st = sendDiplomaticProposal(createEmptyDiplomacyState(), first.best.deal, 7);
    const tracked = { ...st, tracks: { ...st.tracks, player: { ...(st.tracks.player || { counterpartId: 'player', fatigue: 0, blockedUntilTurn: null, lastProposalTurn: null, dismissals: 0, unreasonableCount: 0 }), lastAiProposalTurn: 7 } } };
    const second = generateAiDiplomaticProposals('ai', 'player', { ...world, turn: 8 }, tracked);
    return (first.candidates.length <= 3 && first.best.deal.source === 'ai' && first.best.reason.length > 0 && !second.best && (second.blocked === 'cooldown' || second.blocked === 'proposal pending')) || canon({ second: second.blocked });
  });
  check('dn_offer_fatigue', 'Offer fatigue: repeated unreasonable offers pause negotiation temporarily, not permanently', () => {
    const { world } = aiView({ rivalTargets: ['NSW'] });
    let st = createEmptyDiplomacyState();
    for (let i = 0; i < 3; i++) {
      const d = cashDeal(1 + i, 5, 'NSW');
      st = sendDiplomaticProposal(st, d, 7);
      const ev = evaluateDiplomaticDeal(st.deals.find(x => x.id === d.id)!, 'ai', world, st);
      st = applyDiplomaticResponse(st, st.deals.find(x => x.id === d.id)!, ev, 7).state;
    }
    const blocked = evaluateDiplomaticDeal(cashDeal(20000, 1, 'TAS'), 'ai', world, st);
    let later = st;
    for (let t = 8; t <= 11; t++) later = advanceDiplomacyTurn(later, { turn: t, controllers: {}, cash: {} }).state;
    const again = evaluateDiplomaticDeal(cashDeal(20000, 1, 'TAS'), 'ai', { ...world, turn: 11 }, later);
    return (blocked.fatigueBlocked && blocked.response === 'reject' && !again.fatigueBlocked) || canon({ track: st.tracks.player, blocked: blocked.fatigueBlocked, again: again.fatigueBlocked });
  });
  check('dn_victory', 'Victory awareness: a pact that lets a near-winning player go uncontested is refused', () => {
    const { world, state } = aiView({ playerRegions: ['NSW', 'QLD', 'SA', 'WA'], regionsTarget: 5 });
    const deal = cashDeal(50000, 2, 'NSW');
    const ev = evaluateDiplomaticDeal(deal, 'ai', world, state);
    return (ev.victoryBlock && ev.band === 'strong_reject' && ev.response === 'reject') || `${ev.band}/${ev.response}`;
  });
  check('dn_threat', 'Threats are evaluated for credibility and never executed', () => {
    const mk = () => createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 2 }, terms: [makeDiplomaticTerm({ actorId: 'ai', kind: 'avoid_region', regionId: 'NSW' }), makeDiplomaticTerm({ actorId: 'player', kind: 'threat', targetActorId: 'ai' })] });
    const weak = evaluateDiplomaticDeal(mk(), 'ai', aiView({ playerMoney: 300 }).world, createEmptyDiplomacyState(), { allowCounter: false });
    const strong = evaluateDiplomaticDeal(mk(), 'ai', { ...aiView({ playerMoney: 40000 }).world, hostileHistory: () => ({ sabotage: 3, regionPressure: 0 }) }, createEmptyDiplomacyState(), { allowCounter: false });
    const st = activate(createEmptyDiplomacyState(), mk());
    const threatTerm = st.deals[0]?.terms.find(t => t.kind === 'threat');
    return (strong.receivedValue > weak.receivedValue && threatTerm?.status === 'inactive') || canon({ weak: weak.receivedValue, strong: strong.receivedValue, t: threatTerm?.status });
  });
  check('dn_conditional', 'Conditional deals: “if you gain Victoria, the pact ends” terminates automatically', () => {
    const { r } = compile("I'll leave Queensland alone if Riley stays out of NSW for 4 turns. If you gain Victoria, our pact ends.");
    if (!r.deal || !r.deal.terminationConditions.some(c => c.kind === 'region_control_gained')) return canon({ c: r.deal?.terminationConditions, u: r.understood });
    const cond = r.deal.terminationConditions[0];
    const deal = { ...r.deal, terminationConditions: [{ ...cond, actorId: 'player', regionId: 'VIC' }] };
    const st = activate(createEmptyDiplomacyState(), deal);
    const out = advanceDiplomacyTurn(st, { turn: 8, controllers: { NSW: 'player', VIC: 'player' }, cash: {} }).state;
    return (out.history.some(d => d.status === 'terminated' && /automatic/.test(d.closedReason || ''))) || canon(out.history.map(d => [d.status, d.closedReason]));
  });
  check('dn_deferred_payment', 'Deferred payment: tracked obligation; one cash-below deferral; missing it is a violation', () => {
    const f = createDiplomacyFixture();
    const b = buildDiplomaticDealFromBuilder({ counterpartId: 'ai', offer: [{ kind: 'cash', amount: 5000, timing: 'next_turn' }], request: [{ kind: 'do_not_challenge_region', regionId: 'NSW' }], duration: { kind: 'turns', turns: 4 }, paymentDeferIfCashBelow: 4000 }, f.view);
    let st = activate(createEmptyDiplomacyState(), b);
    const t8 = advanceDiplomacyTurn(st, { turn: 8, controllers: { NSW: 'player' }, cash: { player: 3000 } });
    const t9 = advanceDiplomacyTurn(t8.state, { turn: 9, controllers: { NSW: 'player' }, cash: { player: 3000 } });
    if (t8.obligations.length !== 0 || t9.obligations.length !== 1) return canon({ t8: t8.obligations.length, t9: t9.obligations.length });
    const failed = recordObligationResult(t9.state, t9.obligations[0], false, 9, 'Needs $5,000 but only $3,000 is available.');
    return (failed.state.history.some(d => d.status === 'violated' && d.violatedBy === 'player') && failed.consequence!.kind === 'violation') || canon(failed.state.history.map(d => d.status));
  });
  check('dn_renegotiation', 'Renegotiation: the original stays active until the amendment is accepted', () => {
    let st = activate(createEmptyDiplomacyState(), cashDeal(3000, 2, 'NSW'));
    const orig = st.deals[0];
    const amend = createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 8, duration: { kind: 'until_turn', turn: 12 }, terms: [makeDiplomaticTerm({ actorId: 'ai', kind: 'do_not_challenge_region', regionId: 'NSW' }), makeDiplomaticTerm({ actorId: 'player', kind: 'pay_cash', targetActorId: 'ai', amount: 5000 })], amendsDealId: orig.id, seq: 3 });
    const f = createDiplomacyFixture();
    const v = validateDiplomaticDeal(amend, { ...f.world, turn: 8 }, st.deals);
    const sent = sendDiplomaticProposal(st, amend, 8);
    const stillActive = sent.deals.find(d => d.id === orig.id)?.status === 'active';
    st = activate(st, amend, 8);
    return (v.ok && stillActive && st.history.some(d => d.id === orig.id && d.status === 'superseded') && st.deals.some(d => d.id === amend.id && d.status === 'active')) || canon({ v: v.issues, stillActive, h: st.history.map(d => [d.id === orig.id, d.status]) });
  });
  check('dn_termination', 'Termination: mutual has no trust cost; unilateral withdrawal does', () => {
    const st = activate(createEmptyDiplomacyState(), cashDeal(3000, 3, 'NSW'));
    const mutual = terminateDiplomaticDeal(st, st.deals[0].id, 'player', true, 8);
    const solo = terminateDiplomaticDeal(st, st.deals[0].id, 'player', false, 8);
    return (mutual.consequence === null && solo.consequence?.kind === 'withdrawal' && solo.consequence.deltas.trust < 0 && mutual.state.history[0].status === 'terminated') || canon({ m: mutual.consequence, s: solo.consequence });
  });
  check('dn_anti_exploit', 'Anti-exploit: trivial agreements earn nothing; repeated ones earn less', () => {
    const trivial = createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 1 }, terms: [makeDiplomaticTerm({ actorId: 'player', kind: 'do_not_sabotage', targetActorId: 'ai' })] });
    const t1 = advanceDiplomacyTurn(activate(createEmptyDiplomacyState(), trivial), { turn: 8, controllers: {}, cash: {} });
    const big = cashDeal(8000, 3, 'NSW');
    const g1 = advanceDiplomacyTurn(activate(createEmptyDiplomacyState(), big), { turn: 10, controllers: {}, cash: {} });
    const seeded = { ...createEmptyDiplomacyState(), recentCompletions: [{ turn: 8, counterpartId: 'ai', significance: 0.9 }, { turn: 9, counterpartId: 'ai', significance: 0.9 }] };
    const g2 = advanceDiplomacyTurn(activate(seeded, big), { turn: 10, controllers: {}, cash: {} });
    const gain = (x: typeof t1) => x.consequences.find(c => c.actorId === 'player')?.deltas.trust ?? -1;
    return (gain(t1) === 0 && gain(g1) > gain(g2) && gain(g2) >= 0) || canon({ trivial: gain(t1), fresh: gain(g1), repeated: gain(g2) });
  });
  check('dn_ai_constraints', 'AI compliance: options breaking an active promise are pushed below everything else', () => {
    const st = activate(createEmptyDiplomacyState(), cashDeal(3000, 3, 'NSW'));
    const ds = [{ type: 'region_deposit', score: 90, data: { region: 'NSW' } }, { type: 'work', score: 20, data: {} }];
    const out = applyDiplomaticConstraintsToDecisions(ds, 'ai', st, { NSW: 'player', VIC: 'ai' }, 8);
    const allowed = applyDiplomaticConstraintsToDecisions(ds, 'ai', st, { NSW: 'player', VIC: 'ai' }, 8, () => true);
    return (out[0].score! < out[1].score! && /promised/.test((out[0].data as any).diplomaticRestriction) && allowed[0].score === 90) || canon(out.map(d => [d.type, d.score]));
  });
  check('dn_legacy_migration', 'Migration: legacy pacts become structured agreements; trust/stance stay where they live', () => {
    const migrated = sanitizeDiplomacyState(undefined, { relationships: [{ actorId: 'player', targetActorId: 'ai', pacts: [{ expiresTurn: 12 }] }] }, 7);
    return (migrated.deals.length === 1 && migrated.deals[0].source === 'legacy' && migrated.deals[0].status === 'active' && migrated.deals[0].expirationTurn === 12) || canon(migrated.deals);
  });
  check('dn_gi_routing', 'Game Intelligence routes diplomacy questions (and keeps other questions elsewhere)', () => {
    const { gw } = createDiplomacyFixture();
    const qs = ["I'll give Riley $8K if he stays out of NSW for three turns.", 'What deals do I have?', 'Why did Riley reject?', 'What would make Riley accept?', 'Does Riley trust me?', 'What leverage do I have?', 'Make Riley more willing to negotiate', 'Let\'s stop sabotaging each other until turn 15.', 'When does the NSW pact expire?'];
    const bad = qs.filter(q => runGameIntelligenceCore(q, gw, createGIConversationContext()).understanding.primary !== 'diplomacy');
    const other = ['Should I sell Gold?', 'What if Riley attacks NSW?', 'Are my settings good?'].map(q => runGameIntelligenceCore(q, gw, createGIConversationContext()).understanding.primary);
    const multi = createDiplomacyFixture();
    multi.world.actors.ai = { ...multi.world.actors.ai, name: 'Scientist AI' };
    const multiTopic = detectDiplomacyQuery('Does Scientist AI trust me?', multi.gw, createGIConversationContext())?.topic;
    return (!bad.length && !other.includes('diplomacy') && multiTopic === 'trust') || `not routed: ${bad.join(' | ')} / other=${other.join(',')} / multi=${multiTopic}`;
  });
  check('dn_gi_preview_answer', 'GI answer: preview with Send / Modify / Explain / Cancel and a pending draft (nothing sent)', () => {
    const { gw, state } = createDiplomacyFixture();
    const out = runGameIntelligenceCore("I'll give Riley $8K if he stays out of NSW for three turns.", gw, createGIConversationContext());
    const kinds = out.answer.buttons.map(b => b.kind);
    const text = (out.answer.sections || []).flatMap(s => s.claims.map(c => c.text)).join(' ');
    return (kinds.includes('dn_send') && kinds.includes('dn_modify') && kinds.includes('dn_cancel') && Boolean(out.context.pendingDeal) && /\$18,000 → \$10,000/.test(text) && state.deals.length === 0) || canon({ kinds, text: text.slice(0, 300), pending: Boolean(out.context.pendingDeal) });
  });
  check('dn_claim_grounding', 'Claims separate facts, evaluations and projections', () => {
    const { gw } = createDiplomacyFixture();
    const out = runGameIntelligenceCore("I'll give Riley $8K if he stays out of NSW for three turns.", gw, createGIConversationContext());
    const claims = (out.answer.sections || []).flatMap(s => s.claims);
    return (claims.some(c => c.kind === 'fact') && claims.some(c => c.kind === 'projection') && claims.filter(c => /may reject|likely/.test(c.text)).every(c => c.kind !== 'fact')) || canon(claims.map(c => [c.kind, c.text.slice(0, 40)]));
  });
  check('dn_no_mutation', 'Pure core: evaluation, validation and previews never mutate their inputs', () => {
    const f = createDiplomacyFixture();
    const st = activate(createEmptyDiplomacyState(), cashDeal(3000, 3, 'NSW'));
    const deal = cashDeal(8000, 5, 'NSW');
    const snap = canon([st, deal, f.world.regions, f.world.actors]);
    evaluateDiplomaticDeal(deal, 'ai', { ...f.world, viewerId: 'ai' }, st); validateDiplomaticDeal(deal, f.world, st.deals); buildDiplomaticImpactPreview(deal, { ...f.view, state: st }); estimateDiplomaticOutlook(deal, 'ai', f.world, st); buildDiplomaticLeverageSnapshot('player', 'ai', f.world, st); checkDiplomaticActionCompliance(st, { actorId: 'player', actionType: 'region_deposit', regionId: 'VIC' }, {}, 8);
    return canon([st, deal, f.world.regions, f.world.actors]) === snap || 'mutated';
  });
  check('dn_debrief', 'Debrief: deals made / completed / broken / counters / windows', () => {
    let st = activate(createEmptyDiplomacyState(), cashDeal(8000, 3, 'NSW'));
    st = advanceDiplomacyTurn(st, { turn: 10, controllers: {}, cash: {} }).state;
    const lines = buildDiplomacyDebrief(st, { ai: 'Riley' });
    return (lines.some(l => /Deals made: 1/.test(l)) && lines.some(l => /Deals completed: 1/.test(l)) && lines.some(l => /Strategic windows created/.test(l))) || canon(lines);
  });
  check('dn_e2e_scenario', 'Full scenario: $8K → counter → “$10K and two turns” → accept → payment → window → violation → harder future deal', () => {
    const names = { player: 'Robin', ai: 'Riley' };
    const f = createDiplomacyFixture({ rivalTargets: ['NSW'] });
    const ai = createDiplomacyFixture({ viewerId: 'ai', rivalTargets: ['NSW'] }).world;
    const r = compileDiplomaticProposalFromText("I'll give Riley $8K if he stays out of NSW for five turns.", f.gw, f.view, createGIConversationContext());
    if (!r.deal) return `compile: ${r.clarification}`;
    let st = sendDiplomaticProposal(createEmptyDiplomacyState(), r.deal, 7, names);
    const ev1 = evaluateDiplomaticDeal(st.deals[0], 'ai', ai, st);
    if (ev1.response !== 'counter' || !ev1.counter) return `round1: ${ev1.response} r=${ev1.ratio} t=${ev1.threshold}`;
    const resp = applyDiplomaticResponse(st, st.deals[0], ev1, 7, names);
    st = resp.state;
    const mod = modifyDiplomaticDraft(resp.counter!, 'Make it $10K and two turns', { ...f.view, state: st });
    if (mod.deal.terms.find(t => t.kind === 'pay_cash')?.amount !== 10000 || mod.deal.duration.turns !== 2) return `modify: ${canon(mod.changed)}`;
    st = sendDiplomaticProposal(st, mod.deal, 7, names);
    const sentMod = st.deals.find(d => d.id === mod.deal.id)!;
    const ev2 = evaluateDiplomaticDeal(sentMod, 'ai', ai, st);
    if (ev2.response !== 'accept') return `round3: ${ev2.response} r=${ev2.ratio} t=${ev2.threshold}`;
    st = applyDiplomaticResponse(st, sentMod, ev2, 7, names).state;
    const b = beginDealActivation(st, sentMod.id, 7, { NSW: 'player', VIC: 'ai' });
    if (b.obligations[0]?.amount !== 10000 || b.obligations[0].action.type !== 'transfer_cash') return 'payment obligation';
    st = confirmDealActivation(b.state, sentMod.id, [{ termId: b.obligations[0].termId, success: true }], 7, names).state;
    const windows = deriveDiplomaticWindows(st, 'player', 7, names);
    if (!windows.some(w => w.regionId === 'NSW' && w.remaining === 2)) return `window: ${canon(windows)}`;
    const extra = activate(st, createDiplomaticDeal({ initiatorActorId: 'player', recipientActorIds: ['ai'], turn: 7, duration: { kind: 'turns', turns: 3 }, terms: [makeDiplomaticTerm({ actorId: 'player', kind: 'avoid_region', regionId: 'VIC' })], seq: 99 }));
    const warn = checkDiplomaticActionCompliance(extra, { actorId: 'player', actionType: 'region_deposit', regionId: 'VIC' }, { NSW: 'player', VIC: 'ai' }, 8, names);
    if (!warn.length) return 'no warning';
    const v = applyDiplomaticViolation(extra, warn[0].deal.id, 'player', warn[0].text, 8, names);
    const burnedRel: DNRelationship = { ...DN_DEFAULT_RELATIONSHIP, trust: 50 + v.consequence!.deltas.trust, reliability: 50 + v.consequence!.deltas.reliability, grievance: v.consequence!.deltas.grievance };
    const fresh = evaluateDiplomaticDeal(cashDeal(10000, 2, 'NSW', 'next_turn'), 'ai', { ...ai, turn: 9 }, createEmptyDiplomacyState());
    const later = evaluateDiplomaticDeal(cashDeal(10000, 2, 'NSW', 'next_turn'), 'ai', { ...ai, turn: 9, relationship: () => burnedRel }, v.state);
    return (later.threshold > fresh.threshold && later.response !== 'accept' && later.reasons.some(x => /broke/.test(x))) || canon({ fresh: [fresh.response, fresh.threshold], later: [later.response, later.threshold, later.reasons] });
  });
  return results;
}

