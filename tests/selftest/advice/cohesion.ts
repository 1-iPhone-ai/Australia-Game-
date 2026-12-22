// <imports> written by `npm run imports`: do not edit this block
import { type ContextualActionCandidate, type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { type LivingRegionsWorldView } from '../../../src/game/world/living-regions';
import { initializeRegionalFactions, type RegionalFactionsWorldView, rfFactionsInRegion } from '../../../src/game/world/factions';
import {
  buildV9RegionContext, resolveV9GameplayCohesion, type V9CohesionEvent, type V9CohesionInputs, v9CohesionSignature, v9DedupeNotifications, v9MergeEvents,
  v9NotificationClass,
} from '../../../src/game/advice/cohesion';
import { createRFFixtureInputs } from '../world/factions';
// </imports>
export function createV9CohesionFixture(o: Partial<V9CohesionInputs> = {}): V9CohesionInputs {
  return {
    turn: 6, day: 6, totalDays: 30, teamMode: false, isHumanTurn: true, currentActorName: 'You', actorStatus: null,
    control: { owner: 'human', headline: "You're playing", copilotHoldsControl: false, rescue: false, actionProgress: null, currentActionLabel: null },
    ap: { finite: true, remaining: 2 }, cash: 12000,
    win: { label: 'Net worth', value: '$12,000', target: '$50,000', opponent: null }, transit: null, presentation: 'advanced', critical: null,
    objective: { id: 'obj1', title: 'Secure Queensland Logistics', completed: 1, total: 3, next: 'Complete Port Expansion', blocked: false },
    strategy: null, actions: { recommendedId: null, ranked: [] }, background: null, events: [], diplomacy: [],
    factions: { requests: [], commitments: [], dilemma: null, regionNotes: {} }, contracts: [], crises: [], team: null,
    regions: { QLD: { name: 'Queensland', momentum: 'Growing', identity: 'Logistics hub', risk: null, need: null, heldByYou: true, rivalPressure: false }, NSW: { name: 'New South Wales', momentum: 'Stable', identity: 'Finance centre', risk: null, need: null, heldByYou: false, rivalPressure: true } },
    focusRegion: 'QLD', pendingApprovals: 0, lastBriefTurn: null, ...o
  };
}


export function createV9Candidate(id: string, label: string, x: Partial<ContextualActionCandidate> = {}): ContextualActionCandidate {
  return { id, actionType: id, label, description: `${label} description`, category: 'economy', icon: '•', navigation: null, execution: { kind: 'copilot_candidate', candidateId: id } as any, legal: true, blockReason: null, relevance: 50, urgency: 'normal', benefit: null, risk: null, costEstimate: null, apCost: 1, objectiveRelation: null, reasons: [`${label} reason`], evidence: [], sourceSystem: 'test', confidence: 0.7, requiresConfirmation: false, scoreBreakdown: [], strategyAlignment: null, backgroundRank: null, backgroundReason: null, ...x };
}


export function runV9GameplayCohesionSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const J = (v: unknown) => JSON.stringify(v);
  const fx = createV9CohesionFixture;
  const cand = createV9Candidate;
  const strategy = (x: Partial<NonNullable<V9CohesionInputs['strategy']>> = {}): NonNullable<V9CohesionInputs['strategy']> => ({ phases: ['Build cash reserve', 'Secure Queensland Logistics', 'Expand into NSW'], phaseIndex: 1, locked: false, onTrack: 'on_track', nextMove: { label: 'Complete Port Expansion', reason: 'Unlocks the export route your plan depends on.' }, cashTarget: null, regions: ['QLD'], notices: [], ...x });
  const ev = (id: string, x: Partial<V9CohesionEvent> = {}): V9CohesionEvent => ({ id, turn: 6, source: 'world', significance: 'major', text: `Event ${id}`, subjectId: null, actorId: null, claim: 'fact', why: true, ...x });

  check('vc_one_rec_agree', 'GI3, Background AI and contextual actions agree → ONE recommendation with merged provenance', () => {
    const ranked = [cand('port', 'Complete Port Expansion', { strategyAlignment: { score: 0.9, label: 'high', reason: '', dimensions: { goalProgress: 1, constraintCompliance: 1, phaseAlignment: 1 } }, backgroundRank: 1 }), cand('shop', 'Visit Shop'), cand('sell', 'Sell Resources')];
    const c = resolveV9GameplayCohesion(fx({ strategy: strategy(), actions: { recommendedId: 'port', ranked }, background: { nextMove: { label: 'Complete Port Expansion', reason: 'x', actionId: 'port' }, intervention: null } }));
    const r = c.recommended;
    return (r?.candidateId === 'port' && r.strength === 'Strong recommendation' && ['Your strategy', 'Current objective', 'Situation analysis', 'Action ranking'].every(p => r.provenance.includes(p)) && !r.alternativeNote && !c.useful.some(u => u.candidateId === 'port') && c.useful.length === 2) || J(r);
  });

  check('vc_locked_strategy_wins', 'Disagreement: locked strategy wins and the alternative is surfaced, not hidden', () => {
    const ranked = [cand('defend', 'Defend NSW', { relevance: 70, backgroundRank: 1 }), cand('port', 'Complete Port Expansion', { relevance: 55, strategyAlignment: { score: 0.9, label: 'high', reason: '', dimensions: { goalProgress: 1, constraintCompliance: 1, phaseAlignment: 1 } } })];
    const c = resolveV9GameplayCohesion(fx({ strategy: strategy({ locked: true }), actions: { recommendedId: 'defend', ranked }, background: { nextMove: { label: 'Defend NSW', reason: 'Riley is pressuring NSW', actionId: 'defend' }, intervention: { level: 'warning', message: 'Riley is pressuring NSW.', subjectKind: 'threat', query: null, key: 'k1', actionId: 'defend' } } }));
    return (c.recommended?.candidateId === 'port' && /Alternative: Defend NSW/.test(c.recommended.alternativeNote || '') && /locked strategy/.test(c.recommended.alternativeNote || '')) || J(c.recommended);
  });

  check('vc_alt_note_matches_subject', 'Alternative note never pairs an action with an unrelated background message', () => {
    const ranked = [cand('port', 'Complete Port Expansion', { relevance: 60, strategyAlignment: { score: 0.9, label: 'high', reason: '', dimensions: { goalProgress: 1, constraintCompliance: 1, phaseAlignment: 1 } } }), cand('wages', 'Work for Wages', { relevance: 50, backgroundRank: 1, backgroundReason: 'Rebuilds your cash reserve' })];
    const c = resolveV9GameplayCohesion(fx({ strategy: strategy(), actions: { recommendedId: 'port', ranked }, background: { nextMove: null, intervention: { level: 'warning', message: 'Opportunity: NSW can be taken cheaply.', subjectKind: 'opportunity', query: null, key: 'k2', actionId: 'take_nsw' } } }));
    const note = c.recommended?.alternativeNote || '';
    return (/Work for Wages — Rebuilds your cash reserve/.test(note) && !/NSW/.test(note)) || note;
  });

  check('vc_decision_dilemma', 'Faction dilemma takes Current Focus as a Decision with a return-to base focus', () => {
    const dilemma = { id: 'dl1', title: 'Mining Consortium vs Clean Energy Council', regionId: 'QLD', need: 'Both want your support in Queensland.', options: [{ id: 'a', label: 'Back mining', summary: 's' }, { id: 'b', label: 'Back clean energy', summary: 's' }] };
    const c = resolveV9GameplayCohesion(fx({ strategy: strategy(), factions: { requests: [], commitments: [], dilemma, regionNotes: {} } }));
    return (c.decision?.kind === 'faction_dilemma' && c.decision.options.length === 2 && c.focus.source === 'decision' && c.focus.temporary && c.focus.returnTo === 'Secure Queensland Logistics' && c.attention[0].id === 'decision' && c.endTurnWarnings.some(w => /Unresolved/.test(w))) || J({ d: c.decision, f: c.focus });
  });

  check('vc_decision_proposal_first', 'Incoming diplomatic proposal outranks dilemma and governance', () => {
    const dilemma = { id: 'dl1', title: 'D', regionId: 'QLD', need: 'n', options: [] };
    const c = resolveV9GameplayCohesion(fx({ diplomacy: [{ id: 'p1', kind: 'proposal', text: 'Riley sent a counteroffer for WA.', dealId: 'deal1', turnsLeft: 2 }], factions: { requests: [], commitments: [], dilemma, regionNotes: {} }, pendingApprovals: 2 }));
    return (c.decision?.kind === 'diplomatic_response' && c.decision.title === 'Respond to the counteroffer' && c.decision.refId === 'deal1') || J(c.decision);
  });

  check('vc_no_decision_when_waiting', 'Decisions never take focus on another actor\'s turn; waiting view is shown', () => {
    const c = resolveV9GameplayCohesion(fx({ isHumanTurn: false, currentActorName: 'Riley', actorStatus: 'Reviewing trade options', diplomacy: [{ id: 'p1', kind: 'proposal', text: 'x', dealId: null, turnsLeft: 1 }] }));
    return (!c.decision && c.header.controlLabel === 'WAITING FOR RILEY' && c.header.turnLabel === "RILEY'S TURN" && c.waiting?.actor === 'Riley' && !c.turnBrief && c.endTurnWarnings.length === 0) || J({ h: c.header, w: c.waiting });
  });

  check('vc_quiet_situation', 'Quiet match shows Situation, never an empty What Changed', () => {
    const c = resolveV9GameplayCohesion(fx({ strategy: strategy({ cashTarget: 20000 }), events: [ev('m1', { significance: 'minor', text: 'Minor price wobble' })] }));
    return (c.change === null && Array.isArray(c.situation) && c.situation.length >= 2 && c.situation.some(s => /liquidity/.test(s)) && c.situation.some(s => /Rival pressure is concentrated on New South Wales/.test(s))) || J({ ch: c.change, s: c.situation });
  });

  check('vc_world_dedupe', 'One world story across SWR + Living Regions + Factions merges into ONE What Changed', () => {
    const events = [ev('w1', { text: 'Queensland port expansion completed', subjectId: 'QLD' }), ev('r1', { source: 'regions', significance: 'meaningful', text: 'Queensland momentum rising — logistics capacity up', subjectId: 'QLD' }), ev('f1', { source: 'factions', significance: 'meaningful', text: 'Port Authority influence increased', subjectId: 'QLD' }), ev('w2', { text: 'Queensland port expansion has been completed', subjectId: null })];
    const merged = v9MergeEvents(events);
    const c = resolveV9GameplayCohesion(fx({ events }));
    return (merged.length === 1 && c.change?.eventId === 'w1' && c.change.extra.length === 2 && c.change.why === 'w1' && c.surfacedKeys.some(k => /port expansion/.test(k))) || J({ merged: merged.map(m => [m.id, m.extra]), ch: c.change });
  });

  check('vc_national_override', 'Major national event outranks a meaningful local one', () => {
    const c = resolveV9GameplayCohesion(fx({ events: [ev('loc', { significance: 'meaningful', text: 'Queensland retail steady', subjectId: 'QLD' }), ev('nat', { text: 'Interest rates rise nationally', national: true })] }));
    return c.change?.eventId === 'nat' || J(c.change);
  });

  check('vc_crisis_temporary', 'Crisis in a held region becomes temporary focus with return to strategy', () => {
    const c = resolveV9GameplayCohesion(fx({ strategy: strategy(), crises: [{ id: 'cy', name: 'Cyclone', regions: ['QLD'], stage: 1 }] }));
    const quiet = resolveV9GameplayCohesion(fx({ strategy: strategy(), crises: [{ id: 'cy', name: 'Cyclone', regions: ['TAS'], stage: 1 }] }));
    return (c.focus.source === 'crisis' && c.focus.temporary && c.focus.returnTo === 'Secure Queensland Logistics' && quiet.focus.source === 'strategy' && !quiet.focus.temporary) || J([c.focus, quiet.focus]);
  });

  check('vc_focus_unified', 'Objective and strategy unify into one focus with breadcrumb', () => {
    const c = resolveV9GameplayCohesion(fx({ strategy: strategy() }));
    const noStrat = resolveV9GameplayCohesion(fx());
    return (c.focus.title === 'Secure Queensland Logistics' && c.focus.progress === '1 / 3 requirements complete' && c.focus.next === 'Complete Port Expansion' && c.focus.breadcrumb.length === 3 && c.focus.breadcrumb[1].current && noStrat.focus.source === 'objective' && noStrat.focus.breadcrumb.length === 0) || J(c.focus);
  });

  check('vc_region_context', 'Region context integrates Living Regions + stakeholders and is fog-safe', () => {
    const mk = (fog: boolean) => {
      const s = createRFFixtureInputs({ fog });
      let st = initializeRegionalFactions(s);
      const fid = rfFactionsInRegion(st, 'QLD', 3).filter(x => x.influence >= 30)[0]?.def.id;
      if (fid) st = { ...st, factions: { ...st.factions, [fid]: { ...st.factions[fid], relationshipsByActor: { ...st.factions[fid].relationshipsByActor, ai: { value: 83, reliability: 60, history: [{ turn: 4, actorId: 'ai', delta: 20, text: 'secret deal', sourceEventId: null, public: false }] } } } } };
      const lrv: LivingRegionsWorldView = { state: s.regions, inputs: s.lr, viewerId: 'player', viewerKeys: ['player'], names: { player: 'You', ai: 'Riley' } };
      const rfv: RegionalFactionsWorldView = { state: st, inputs: s, viewerId: 'player', viewerKeys: ['player'], names: { player: 'You', ai: 'Riley' } };
      return { ctx: buildV9RegionContext('QLD', lrv, rfv, 30), fid };
    };
    const open = mk(false); const fog = mk(true);
    const labels = open.ctx?.lines.map(l => l.label) || [];
    const fogText = J(fog.ctx);
    return (Boolean(open.ctx) && labels.includes('Identity') && labels.includes('You') && labels.includes('Rival pressure') && open.ctx!.stakeholders.length >= 1 && open.ctx!.whyQuestions.length >= 2 && !/secret deal|83/.test(fogText) && !/leans Riley/.test(fogText) && buildV9RegionContext('ZZZ', null, null, null) === null) || J({ open: open.ctx, fog: fog.ctx?.stakeholders, fid: open.fid });
  });

  check('vc_copilot_label', 'Co-Pilot control and rescue labels come from control state (authority unchanged)', () => {
    const cp = resolveV9GameplayCohesion(fx({ control: { owner: 'copilot', headline: 'x', copilotHoldsControl: true, rescue: false, actionProgress: { current: 2, total: 5 }, currentActionLabel: 'Buying iron' } }));
    const rs = resolveV9GameplayCohesion(fx({ control: { owner: 'copilot', headline: 'x', copilotHoldsControl: true, rescue: true, actionProgress: null, currentActionLabel: null } }));
    const me = resolveV9GameplayCohesion(fx());
    return (cp.header.controlLabel === 'CO-PILOT CONTROLLING' && cp.header.controlTone === 'copilot' && rs.header.controlLabel === 'CO-PILOT RESCUE' && me.header.controlLabel === "YOU'RE PLAYING") || J([cp.header, rs.header]);
  });

  check('vc_transit_header', 'Transit is part of the match header', () => {
    const c = resolveV9GameplayCohesion(fx({ transit: { destination: 'Perth', day: 2, total: 4 } }));
    return (c.header.transitLabel === '🚢 En route to Perth · Day 2/4' && resolveV9GameplayCohesion(fx()).header.transitLabel === null) || J(c.header);
  });

  check('vc_team_compact', 'Team summary is compact (mission, you, mates) and respects simple mode', () => {
    const team = { mission: 'Control 5 regions', you: 'Queensland logistics', mates: [{ name: 'Alex', focus: 'Victoria finance' }, { name: 'Sam', focus: 'WA mining' }], issue: 'WA transport blocked' };
    const adv = resolveV9GameplayCohesion(fx({ teamMode: true, team }));
    const sim = resolveV9GameplayCohesion(fx({ teamMode: true, team, presentation: 'simple' }));
    return (adv.team?.lines.length === 3 && adv.team.issue === 'WA transport blocked' && sim.team?.lines.length === 2 && adv.header.dayLabel === 'Day 6 / 30 · Round 6') || J([adv.team, sim.team]);
  });

  check('vc_simple_limits', 'Simple mode limits alternatives, status and upcoming', () => {
    const ranked = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, k) => cand(id, `Action ${id.toUpperCase()} unique${k}`, { relevance: 60 - k }));
    const reqs = ['Fund harbour dredging', 'Hire regional workers', 'Build community school', 'Upgrade freight rail', 'Clean polluted river'].map((t, j) => ({ k: j + 1, t })).map(({ k, t }) => ({ id: `rq${k}`, faction: `F${k}`, title: t, deadline: 7 + k, regionId: 'QLD', urgent: true, committed: false }));
    const base = { actions: { recommendedId: null, ranked }, factions: { requests: reqs, commitments: [], dilemma: null, regionNotes: {} }, strategy: strategy({ regions: ['QLD', 'NSW'], cashTarget: 50000 }) };
    const adv = resolveV9GameplayCohesion(fx(base));
    const sim = resolveV9GameplayCohesion(fx({ ...base, presentation: 'simple' }));
    return (sim.useful.length === 2 && adv.useful.length === 4 && sim.upcoming.length === 2 && adv.upcoming.length === 4 && sim.status.length <= 2 && adv.status.length <= 4 && adv.attention.length <= 3) || J({ su: sim.useful.length, au: adv.useful.length, sup: sim.upcoming.length, aup: adv.upcoming.length, ss: sim.status.length });
  });

  check('vc_empty_states', 'Empty inputs yield honest empty states, never crashes', () => {
    const c = resolveV9GameplayCohesion(fx({ objective: null, focusRegion: null, regions: {}, ap: { finite: false, remaining: null } }));
    return (c.recommended === null && c.useful.length === 0 && c.focus.source === 'win' && c.situation?.length === 1 && /no major changes/.test(c.situation[0]) && c.upcoming.length === 0 && c.header.apLabel === 'Unlimited actions' && c.endTurnWarnings.length === 0) || J(c);
  });

  check('vc_illegal_excluded', 'Illegal and end-turn candidates are never recommended', () => {
    const c = resolveV9GameplayCohesion(fx({ actions: { recommendedId: 'bad', ranked: [cand('bad', 'Buy Port', { legal: false, relevance: 99 }), cand('end', 'End Turn', { execution: { kind: 'end_turn' } as any, relevance: 90 }), cand('ok', 'Sell Iron')] } }));
    return (c.recommended?.candidateId === 'ok' && c.useful.length === 0) || J(c.recommended);
  });

  check('vc_notification_dedupe', 'Notifications repeating PLAY content are suppressed; critical always kept; near-dupes collapse', () => {
    const keys = ['queensland port expansion completed'];
    const list = [{ message: 'Queensland port expansion completed!', type: 'info' }, { message: 'Bankruptcy danger: cash critical', type: 'error' }, { message: 'Bankruptcy danger: cash critical', type: 'error' }, { message: 'Riley bought a hotel in Sydney', type: 'info' }, { message: 'Riley bought a hotel in Sydney today', type: 'info' }];
    const out = v9DedupeNotifications(list, keys, n => n.type === 'error');
    const cls = [v9NotificationClass({ message: 'Riley is waiting for your answer' }), v9NotificationClass({ type: 'error', message: 'x' }), v9NotificationClass({ message: 'Deal expires next turn' }), v9NotificationClass({ type: 'success', message: 'Contract fulfilled' }), v9NotificationClass({ message: 'hello' })];
    return (out.length === 2 && out[0].type === 'error' && J(cls) === J(['decision_required', 'critical_warning', 'deadline', 'completion', 'information'])) || J({ out, cls });
  });

  check('vc_end_turn_warnings', 'End-turn warnings are contextual (unused actions, expiring items) and never block', () => {
    const c = resolveV9GameplayCohesion(fx({ actions: { recommendedId: null, ranked: [cand('ok', 'Sell Iron')] }, diplomacy: [{ id: 'x1', kind: 'expiring', text: 'Trade deal with Riley expires', dealId: 'd', turnsLeft: 1 }] }));
    const none = resolveV9GameplayCohesion(fx({ ap: { finite: true, remaining: 0 } }));
    return (c.endTurnWarnings.length === 2 && /2 actions unused/.test(c.endTurnWarnings[0]) && /due next turn/.test(c.endTurnWarnings[1]) && none.endTurnWarnings.length === 0) || J(c.endTurnWarnings);
  });

  check('vc_turn_brief_once', 'Turn brief appears once per turn and not after dismissal', () => {
    const a = resolveV9GameplayCohesion(fx());
    const b = resolveV9GameplayCohesion(fx({ lastBriefTurn: 6 }));
    return (a.turnBrief?.focus === 'Secure Queensland Logistics' && b.turnBrief === null) || J([a.turnBrief, b.turnBrief]);
  });

  check('vc_upcoming_filter', 'Upcoming shows only imminent/important items; distant contracts omitted', () => {
    const c = resolveV9GameplayCohesion(fx({ contracts: [{ id: 'c1', title: 'Iron supply', regionId: 'QLD', turnsLeft: 2, reward: 5000, active: true }, { id: 'c2', title: 'Wool supply', regionId: 'NSW', turnsLeft: 9, reward: 5000, active: true }], factions: { requests: [{ id: 'r1', faction: 'Port Authority', title: 'Fund dredging', deadline: 9, regionId: 'TAS', urgent: false, committed: false }], commitments: [{ id: 'm1', faction: 'Port Authority', promise: 'Fund dredging', due: 7 }], dilemma: null, regionNotes: {} } }));
    const ids = c.upcoming.map(u => u.id);
    return (ids.includes('c1') && !ids.includes('c2') && !ids.includes('r1') && ids.includes('m1') && c.commitments[0].due === 'due in 1 turn') || J(c.upcoming);
  });

  check('vc_deterministic', 'Identical inputs → identical output and hash; derived only (survives save/load round-trip)', () => {
    const i = fx({ strategy: strategy(), events: [ev('w1', { subjectId: 'QLD' })], actions: { recommendedId: 'a', ranked: [cand('a', 'Alpha'), cand('b', 'Beta')] } });
    const a = resolveV9GameplayCohesion(i); const b = resolveV9GameplayCohesion(JSON.parse(J(i)));
    const changed = resolveV9GameplayCohesion({ ...i, cash: 99999 });
    return (J(a) === J(b) && a.hash === v9CohesionSignature(i) && changed.hash !== a.hash) || 'non-deterministic';
  });

  check('vc_fog_waiting', 'Waiting view shows only observable events about the acting rival', () => {
    const c = resolveV9GameplayCohesion(fx({ isHumanTurn: false, currentActorName: 'Riley', events: [ev('e1', { text: 'Riley bought a mine in WA', actorId: 'ai' }), ev('e2', { text: 'Sam expanded in VIC', actorId: 'sam' })] }));
    return (J(c.waiting?.recent) === J(['Riley bought a mine in WA'])) || J(c.waiting);
  });

  return results;
}

