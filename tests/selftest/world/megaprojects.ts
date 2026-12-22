// <imports> written by `npm run imports`: do not edit this block
import { PRESET_INFRASTRUCTURE_PROJECTS } from '../../../src/game/data/regions-challenges-goods';
import { reduceGameAction } from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { initialPlayerState } from '../../../src/game/rules/actions-and-reducer';
import { migrateSaveToV71Expansion } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { SWR_SUBSCRIPTIONS } from '../../../src/game/world/world-reactions';
import { type LRSector } from '../../../src/game/world/living-regions';
import { V93_INFRASTRUCTURE_PROJECTS } from '../../../src/game/rules/scenarios-and-dilemmas';
import { computeNationalSystems, type NationalNetworkKind, type NationalSystemsInputs } from '../../../src/game/world/national-systems';
import { computeIndustriesSupplyChains } from '../../../src/game/world/industries';
import { computeStrategicInfrastructureNetworks } from '../../../src/game/world/infrastructure';
import {
  advanceNationalMegaprojects, applyMegaprojectCommand, applyMegaprojectUnlocks, buildMegaprojectWorld, compareMegaprojectChoice,
  createEmptyMegaprojectsPersisted, MEGAPROJECT_DEF_BY_KIND, MEGAPROJECT_DEFINITIONS, type MegaprojectActorContext, megaprojectAiCandidate,
  megaprojectAssessment, type MegaprojectCommand, type MegaprojectCommandResult, megaprojectEligibility, megaprojectIdFor, megaprojectProgramView,
  megaprojectRegionSegments, type MegaprojectsPersisted, megaprojectStageDefs, megaprojectStageSpecStatus, megaprojectToWorldEvent, type MegaprojectWorld,
  type NationalMegaproject, projectMegaprojectFullProgram, projectMegaprojectStageFunding, sanitizeMegaprojectsPersisted, setMegaprojectTracked,
  V103_LIMITS, v103Functional, v103N, validateMegaprojectsPersisted, validateNationalMegaproject,
} from '../../../src/game/world/megaprojects';
import { createInfraNetworkFixtureWorld } from './infrastructure';
// </imports>
/** No separate program operations cost — component maintenance is charged exactly once by the Infrastructure Engine. */
export const MEGAPROJECT_OPERATIONS_COST_PER_TURN = 0;

/** Per-contributor aggregate (spec view). Contribution never implies ownership. */
export interface MegaprojectContribution { actorId: string; capital: number; labor: number; projectContributionIds: string[]; contributionShare: number }

/** Spec-shaped NationalMegaproject view (derived from program memory + canonical projects; never persisted twice). */
export function megaprojectSpecView(p: NationalMegaproject, world: MegaprojectWorld) {
  const v = megaprojectProgramView(p, world); const def = v.def;
  const contributors: Record<string, MegaprojectContribution> = {};
  v.contributors.forEach(c => { contributors[c.actorId] = { actorId: c.actorId, capital: c.capital, labor: c.labor, contributionShare: c.share,
    projectContributionIds: v.stages.flatMap(s => s.requiredProjectIds).filter((id, i, a) => a.indexOf(id) === i && v103N(world.projects[id]?.contributions?.[c.actorId]) > 0) }; });
  const componentIds = Array.from(new Set(v.stages.flatMap(s => s.requiredProjectIds)));
  return {
    id: p.id, kind: p.kind, title: def.title, description: def.summary, status: p.status, participatingRegions: def.regionIds, stages: v.stages, currentStageIndex: p.currentStageIndex,
    totalRequiredCapital: v.capitalTotal, totalCommittedCapital: v.capitalDone, totalRequiredLabor: v.laborTotal, totalCommittedLabor: v.laborDone, contributors,
    prerequisites: def.eligibility, strategicChoices: def.choices.map(c => ({ choice: c, selectedOptionId: p.choices[c.id]?.optionId || null })),
    milestoneIds: p.history.filter(h => h.kind === 'stage_completed' || h.kind === 'completed').map(h => h.id), startedTurn: p.committedTurn, completedTurn: p.completedTurn,
    networkEffects: v.stages.flatMap(s => s.partialEffects),
    maintenanceProfile: { componentMaintenancePerTurn: componentIds.filter(id => v103Functional(world.projects[id]?.status)).reduce((a, id) => a + v103N(world.projects[id]?.maintenanceCostPerTurn), 0), programOperationsPerTurn: MEGAPROJECT_OPERATIONS_COST_PER_TURN, note: 'Component maintenance is charged once by the Infrastructure Engine; the program adds no operations cost.' },
    history: p.history, revision: p.revision
  };
}

export function createMegaprojectFixtureWorld(o: { statuses?: Record<string, string>; sectors?: Record<string, Partial<Record<LRSector, number>>>; nsModifiers?: NationalSystemsInputs['modifiers']; totalDays?: number; turn?: number;
  devTiers?: Record<string, number>; flags?: Record<string, any>; infrastructureEnabled?: boolean; enabled?: boolean; gameOver?: boolean } = {}): MegaprojectWorld {
  const turn = o.turn ?? 5;
  const w = createInfraNetworkFixtureWorld({ statuses: o.statuses, sectors: o.sectors, nsModifiers: o.nsModifiers, turn });
  const ns = computeNationalSystems(w.nsi).state; const ind = computeIndustriesSupplyChains({ ...w.ii, national: ns }).state;
  const net = computeStrategicInfrastructureNetworks({ ...w.xi, national: ns, industries: ind }).state;
  const projects = [...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].map(p => {
    const status = o.statuses?.[p.id] || p.status;
    return { ...p, status, totalInvestedMoney: status === 'active' || status === 'upgraded' ? p.totalCost : status === 'under_construction' ? Math.round(p.totalCost / 2) : 0 };
  });
  return buildMegaprojectWorld({ turn, totalDays: o.totalDays ?? 30, enabled: o.enabled !== false, infrastructureEnabled: o.infrastructureEnabled !== false, gameOver: o.gameOver, projects,
    regionalDevLevels: Object.fromEntries(Object.entries(o.devTiers || {}).map(([k, t]) => [k, { tier: t }])), national: ns, industries: ind, networks: net, factions: null, flags: o.flags || {} });
}


export function runV103NationalMegaprojectSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const ALL = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'];
  const pressure = (net: NationalNetworkKind, v = -40) => Object.fromEntries(ALL.map(r => [r, { [net]: v }])) as NationalSystemsInputs['modifiers'];
  const HSR = 'infra_hsr_nsw_vic', PARK = 'infra_tech_park_act', CAP = 'infra_v103_hsr_brisbane_extension', ID = megaprojectIdFor('national_high_speed_rail');
  type WO = Parameters<typeof createMegaprojectFixtureWorld>[0];
  const W = (statuses: Record<string, string> = {}, extra: WO = {}) => createMegaprojectFixtureWorld({ statuses: { [HSR]: 'under_construction', ...statuses }, nsModifiers: pressure('freight'), ...extra });
  const WA = (statuses: Record<string, string> = {}, extra: WO = {}) => W({ [HSR]: 'active', ...statuses }, extra);
  const actor = (id = 'player', o: Partial<MegaprojectActorContext> = {}): MegaprojectActorContext => ({ id, kind: id === 'ai' ? 'ai' : 'human', teamId: id === 'ai' ? 'team_ai' : 'team_player', money: 50000, currentRegion: 'NSW', apRemaining: 3, apCost: 1, turnOwner: true, ...o });
  const cmd = (s: MegaprojectsPersisted | null, c: MegaprojectCommand, a: MegaprojectActorContext, w: MegaprojectWorld) => applyMegaprojectCommand(s, c, a, w);
  const must = (r: MegaprojectCommandResult) => { if (!r.ok) throw new Error(`command failed: ${r.reason}`); return r.persisted; };
  const adv = (s: MegaprojectsPersisted, w: MegaprojectWorld) => advanceNationalMegaprojects(s, w);
  const prog = (s: MegaprojectsPersisted, id = ID) => s.programs[id];
  const at = (r: string) => actor('player', { currentRegion: r });
  /** Proposed + committed National Rail ($5K into stage 1 "Sydney–Melbourne Core"). */
  const committed = (w = W()) => { let s = must(cmd(null, { op: 'propose', kind: 'national_high_speed_rail' }, actor(), w)); s = must(cmd(s, { op: 'commit', programId: ID, amount: 5000 }, actor(), w)); return adv(s, w).persisted; };
  /** Stage 1 fully funded + staffed and completed (the canonical Sydney–Melbourne HSR is active). */
  const stage1Done = (w = WA()) => {
    let s = committed(w);
    s = must(cmd(s, { op: 'contribute', programId: ID, amount: 5000, labor: 1 }, actor(), w));
    s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('VIC'), w));
    return adv(s, w).persisted;
  };
  /** Stage 2 "Canberra Integration" (tech park) completed. */
  const stage2Done = (wBuilt = WA({ [PARK]: 'active' })) => {
    let s = stage1Done(wBuilt);
    s = must(cmd(s, { op: 'choose', programId: ID, choiceId: 'canberra_model', optionId: 'tech_park' }, actor(), wBuilt));
    s = adv(s, wBuilt).persisted;
    s = must(cmd(s, { op: 'contribute', programId: ID, amount: 12000, labor: 1 }, at('ACT'), wBuilt)); s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('ACT'), wBuilt));
    return adv(s, wBuilt).persisted;
  };
  const sameJ = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
  // Hydrogen fixture: SA renewables first; stage 2 "Firmed Generation" needs energy headroom (not Critical).
  const H2 = 'green_hydrogen_export_network', H2ID = megaprojectIdFor(H2), SAG = 'infra_v93_sa_renewable_grid', QG = 'infra_v93_qld_renewable_grid';
  const HW = (extra: WO = {}, statuses: Record<string, string> = {}) => createMegaprojectFixtureWorld({ statuses: { [SAG]: 'active', [QG]: 'under_construction', ...statuses }, sectors: { SA: { energy: 60, renewables: 60 } } as any, ...extra });
  const h2Stage2Open = () => {
    const w = HW(); let s = must(cmd(null, { op: 'propose', kind: H2 }, actor(), w));
    s = must(cmd(s, { op: 'choose', programId: H2ID, choiceId: 'feedstock_region', optionId: 'southern_first' }, actor(), w));
    s = must(cmd(s, { op: 'commit', programId: H2ID, amount: 8000 }, actor(), w));
    s = must(cmd(s, { op: 'contribute', programId: H2ID, labor: 1 }, at('SA'), w)); s = must(cmd(s, { op: 'contribute', programId: H2ID, labor: 1 }, at('SA'), w));
    s = adv(s, w).persisted; s = adv(s, w).persisted;
    return must(cmd(s, { op: 'contribute', programId: H2ID, amount: 4000 }, actor(), w));
  };

  check('mp01_eligibility', 'Missing prerequisite → unavailable (with reasons); catalog: 8 distinct, valid, multi-stage programs', () => {
    const none = megaprojectEligibility(createMegaprojectFixtureWorld(), null).find(r => r.kind === 'national_high_speed_rail')!;
    const off = megaprojectEligibility(W({}, { infrastructureEnabled: false, nsModifiers: pressure('freight') }), null).find(r => r.kind === 'national_high_speed_rail')!;
    const titles = new Set(MEGAPROJECT_DEFINITIONS.map(d => d.stages.map(s => s.title).join('|')));
    const catalogOk = MEGAPROJECT_DEFINITIONS.length === 8 && titles.size === 8 && new Set(MEGAPROJECT_DEFINITIONS.map(d => d.choices.map(c => c.id).join())).size === 8 && validateMegaprojectsPersisted(createEmptyMegaprojectsPersisted(), W()).length === 0
      && MEGAPROJECT_DEFINITIONS.every(d => d.stages.length >= 3 && d.regionIds.length >= 3) && MEGAPROJECT_DEFINITIONS.find(d => d.kind === 'national_high_speed_rail')!.stages.map(s => s.title).join('|') === 'Sydney–Melbourne Core|Canberra Integration|Brisbane Extension|Network Commissioning';
    return (!none.eligible && none.status === 'unavailable' && none.reasons.some(r => /Needs/.test(r)) && !off.eligible && off.reasons.some(r => /infrastructure is off/.test(r)) && catalogOk) || JSON.stringify({ none: none.reasons, off: off.reasons, catalogOk, v: validateMegaprojectsPersisted(createEmptyMegaprojectsPersisted(), W()) });
  });
  check('mp02_unlock', 'Prerequisite becomes true → eligible; a later stage opens its locked canonical capstone (never funds it)', () => {
    const before = megaprojectEligibility(createMegaprojectFixtureWorld({ nsModifiers: pressure('freight') }), null).find(r => r.kind === 'national_high_speed_rail')!;
    const after = megaprojectEligibility(W(), null, { money: 50000 }).find(r => r.kind === 'national_high_speed_rail')!;
    const wB = WA({ [PARK]: 'active' }, { devTiers: { QLD: 1 }, nsModifiers: pressure('freight') });
    let s = stage2Done(wB);
    s = must(cmd(s, { op: 'choose', programId: ID, choiceId: 'service_model', optionId: 'passenger_priority' }, actor(), wB));
    const r = adv(s, wB);
    const projects = Object.fromEntries(Object.values(wB.projects).map(p => [p.id, { ...p }]));
    const opened = applyMegaprojectUnlocks(projects, r.unlockProjectIds);
    return (!before.eligible && after.eligible && wB.projects[CAP].status === 'locked' && r.unlockProjectIds.includes(CAP) && opened[CAP].status === 'unlocked' && opened[CAP].totalInvestedMoney === 0 && opened['infra_v103_sovereign_compute'].status === 'locked'
      && prog(r.persisted).history.some(h => h.kind === 'stage_started' && h.stageId === 'hsr_brisbane')) || JSON.stringify({ b: before.reasons, a: after.reasons, u: r.unlockProjectIds, st: prog(r.persisted).stages.map(x => x.status) });
  });
  check('mp03_propose', 'Propose: stable id, proposed, no money, no completion benefits, one proposed event', () => {
    const w = W(); const r = cmd(null, { op: 'propose', kind: 'national_high_speed_rail' }, actor(), w);
    const a = adv(r.persisted, w); const again = cmd(r.persisted, { op: 'propose', kind: 'national_high_speed_rail' }, actor(), w);
    const poor = cmd(null, { op: 'propose', kind: 'national_high_speed_rail' }, actor('player', { money: 3000 }), w);
    return (r.ok && r.programId === ID && r.moneySpent === 0 && prog(r.persisted).status === 'proposed' && a.events.filter(e => e.kind === 'megaproject_proposed').length === 1 && !a.unlockProjectIds.length && prog(a.persisted).stages.every(x => x.status !== 'completed')
      && adv(a.persisted, w).events.length === 0 && !again.ok && !poor.ok && /capital/i.test(poor.reason || '')) || JSON.stringify({ r: r.reason, ev: a.events.map(e => e.kind), again: again.reason, poor: poor.reason });
  });
  check('mp04_capital', 'Commit/contribute: real money leaves once, program +capital, contributor totals match', () => {
    const w = W(); let s = must(cmd(null, { op: 'propose', kind: 'national_high_speed_rail' }, actor(), w));
    const c = cmd(s, { op: 'commit', programId: ID, amount: 5000 }, actor(), w); s = must(c);
    const d = cmd(s, { op: 'contribute', programId: ID, amount: 2500 }, actor(), w); s = must(d);
    const p = prog(s);
    return (c.moneySpent === 5000 && d.moneySpent === 2500 && p.stages[0].progressCapital === 7500 && p.contributorTotals.player.capital === 7500 && p.contributions.length === 2 && p.committedTurn === w.turn && validateNationalMegaproject(p, w).length === 0) || JSON.stringify({ p: p.stages[0], issues: validateNationalMegaproject(p, w) });
  });
  check('mp05_insufficient_cash', 'Insufficient cash: rejected, no mutation, nothing spent', () => {
    const s = committed(); const r = cmd(s, { op: 'contribute', programId: ID, amount: 4000 }, actor('player', { money: 1000 }), W());
    return (!r.ok && /Not enough cash/.test(r.reason || '') && r.moneySpent === 0 && sameJ(r.persisted, s)) || String(r.reason);
  });
  check('mp06_overfund', 'Overfunding is capped at the current stage remainder (the rest stays with the actor; no pre-funding)', () => {
    const s = committed(); const r = cmd(s, { op: 'contribute', programId: ID, amount: 50000 }, actor(), W());
    return (r.ok && r.moneySpent === 5000 && prog(r.persisted).stages[0].progressCapital === 10000 && prog(r.persisted).stages[1].progressCapital === 0) || `${r.moneySpent} ${r.reason}`;
  });
  check('mp07_labor', 'Labour: on-site only, exactly once per contribution, capped at the stage requirement', () => {
    const w = W(); const s = committed(w);
    const off = cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('WA'), w);
    let t = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, actor(), w)); const once = prog(t).stages[0].progressLabor;
    t = must(cmd(t, { op: 'contribute', programId: ID, labor: 5 }, actor(), w));
    const third = cmd(t, { op: 'contribute', programId: ID, labor: 1 }, actor(), w);
    return (!off.ok && /on site/.test(off.reason || '') && once === 1 && prog(t).stages[0].progressLabor === 2 && !third.ok) || JSON.stringify([off.reason, once, prog(t).stages[0].progressLabor, third.reason]);
  });
  check('mp08_zero', 'A $0 / 0-labour contribution is not a successful action and produces no progress', () => {
    const s = committed(); const r = cmd(s, { op: 'contribute', programId: ID, amount: 0, labor: 0 }, actor(), W()); const neg = cmd(s, { op: 'contribute', programId: ID, amount: -500 }, actor(), W());
    return (!r.ok && !neg.ok && sameJ(r.persisted, s) && r.moneySpent === 0) || String(r.reason);
  });
  check('mp09_project_requirement', 'A fully funded stage cannot complete while its canonical project is inactive (no duplicated progress)', () => {
    const w = W(); let s = committed(w);
    s = must(cmd(s, { op: 'contribute', programId: ID, amount: 5000, labor: 1 }, actor(), w)); s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('VIC'), w));
    const r = adv(s, w); const st = prog(r.persisted).stages[0];
    return (st.status === 'funded' && st.completedTurn === null && prog(r.persisted).currentStageIndex === 0 && !Object.keys(st).some(k => /invest|construction/i.test(k))) || JSON.stringify(st);
  });
  check('mp10_project_completes', 'Required canonical project becomes active (other requirements met) → stage completes', () => {
    const w = W(); let s = committed(w);
    s = must(cmd(s, { op: 'contribute', programId: ID, amount: 5000, labor: 1 }, actor(), w)); s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('VIC'), w));
    s = adv(s, w).persisted; const r = adv(s, WA({}, { turn: 6, nsModifiers: pressure('freight') }));
    return (prog(r.persisted).stages[0].status === 'completed' && prog(r.persisted).currentStageIndex === 1 && r.events.some(e => e.kind === 'megaproject_stage_completed')) || JSON.stringify(r.events.map(e => e.kind));
  });
  check('mp11_partial_benefit', 'Stage 1 complete → its documented effects active, later-stage effects not; partially operational once', () => {
    const w = WA(); const s0 = committed(w); let s = must(cmd(s0, { op: 'contribute', programId: ID, amount: 5000, labor: 1 }, actor(), w)); s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('VIC'), w));
    const r = adv(s, w); const r2 = adv(r.persisted, w); const v = megaprojectSpecView(prog(r.persisted), w);
    const active = v.stages.filter(x => x.status === 'completed').flatMap(x => x.partialEffects), inactive = v.stages.filter(x => x.status !== 'completed').flatMap(x => x.partialEffects);
    return (prog(r.persisted).status === 'partially_operational' && r.events.some(e => e.kind === 'megaproject_partially_operational') && !r2.events.some(e => e.kind === 'megaproject_partially_operational')
      && active.some(e => e.kind === 'component_network' && e.projectIds.includes(HSR)) && !inactive.some(e => e.projectIds.includes(HSR)) && megaprojectStageSpecStatus(prog(r.persisted), 0) === 'completed' && megaprojectStageSpecStatus(prog(r.persisted), 2) === 'locked') || JSON.stringify({ st: prog(r.persisted).status, ev: r.events.map(e => e.kind) });
  });
  check('mp12_choice', 'Choice: persistent, cannot select both, authority checked, real requirement change', () => {
    const w = WA(); let s = stage1Done(w);
    const outsider = cmd(s, { op: 'choose', programId: ID, choiceId: 'canberra_model', optionId: 'research_campus' }, actor('ai'), w);
    s = must(cmd(s, { op: 'choose', programId: ID, choiceId: 'canberra_model', optionId: 'research_campus' }, actor(), w));
    const again = cmd(s, { op: 'choose', programId: ID, choiceId: 'canberra_model', optionId: 'tech_park' }, actor(), w);
    const d = megaprojectStageDefs(MEGAPROJECT_DEF_BY_KIND.national_high_speed_rail, prog(s).choices)[1];
    const opt = MEGAPROJECT_DEF_BY_KIND.australian_ai_compute_network.choices.find(c => c.id === 'compute_architecture')!.options;
    return (!outsider.ok && !again.ok && d.requiredProjectIds.includes('infra_v93_act_research_campus') && !d.requiredProjectIds.includes(PARK) && prog(s).history.some(h => h.kind === 'choice_made')
      && opt[1].costDelta !== 0 && opt[0].resilience !== opt[1].resilience && opt.every(o => o.tradeoffs.some(t => t.startsWith('+')) && o.tradeoffs.some(t => t.startsWith('−')))) || JSON.stringify([outsider.reason, again.reason, d.requiredProjectIds, opt.map(o => o.costDelta)]);
  });
  check('mp13_choice_replay', 'Replay with choices → same branch, identical program memory and events', () => {
    const go = () => { const w = WA(); let s = stage1Done(w); s = must(cmd(s, { op: 'choose', programId: ID, choiceId: 'canberra_model', optionId: 'research_campus' }, actor(), w)); return JSON.stringify(adv(s, w)); };
    return go() === go() || 'replay differs';
  });
  check('mp14_stall', 'Required network condition disappears → the future stage stalls; completed stage stays complete; contributions blocked', () => {
    const s = h2Stage2Open();
    const r = adv(s, HW({ nsModifiers: pressure('energy'), turn: 6 })); const p = r.persisted.programs[H2ID];
    const blocked = cmd(r.persisted, { op: 'contribute', programId: H2ID, amount: 1000 }, actor(), HW({ nsModifiers: pressure('energy'), turn: 6 }));
    return (p.status === 'stalled' && p.stages[1].status === 'stalled' && /Energy/.test(p.stallReason || '') && p.stages[1].progressCapital === 4000 && p.stages[0].status === 'completed' && r.events.some(e => e.kind === 'megaproject_stalled') && !blocked.ok) || JSON.stringify({ st: p.status, s: p.stages.map(x => x.status), why: p.stallReason, ev: r.events.map(e => e.kind), b: blocked.reason });
  });
  check('mp15_resume', 'Prerequisite restored → resumed (STALLED → UNDER CONSTRUCTION), no progress lost', () => {
    const s = h2Stage2Open(); const a = adv(s, HW({ nsModifiers: pressure('energy'), turn: 6 })); const b = adv(a.persisted, HW({ turn: 7 }));
    const p = b.persisted.programs[H2ID];
    return (a.persisted.programs[H2ID].status === 'stalled' && b.events.some(e => e.kind === 'megaproject_resumed') && p.stages[1].progressCapital === 4000 && p.status === 'partially_operational' && p.stages[1].status === 'active') || JSON.stringify({ a: a.persisted.programs[H2ID].status, b: p.status, ev: b.events.map(e => e.kind) });
  });
  check('mp16_suspend', 'Suspend: future progress stops (authority checked); completed infrastructure remains; resume restores', () => {
    const w = WA(); const s = stage1Done(w);
    const outsider = cmd(s, { op: 'suspend', programId: ID }, actor('ai'), w);
    const sus = must(cmd(s, { op: 'suspend', programId: ID }, actor(), w));
    const blocked = cmd(sus, { op: 'contribute', programId: ID, amount: 1000 }, actor(), w);
    const a = adv(sus, WA({}, { turn: 7, nsModifiers: pressure('freight') }));
    const res = must(cmd(a.persisted, { op: 'resume', programId: ID }, actor(), w));
    const b = adv(res, w);
    return (!outsider.ok && !blocked.ok && prog(a.persisted).status === 'suspended' && prog(a.persisted).stages[0].status === 'completed' && w.projects[HSR].status === 'active' && prog(b.persisted).status === 'partially_operational') || JSON.stringify([outsider.reason, blocked.reason, prog(a.persisted).status, prog(b.persisted).status]);
  });
  check('mp17_multiple_contributors', 'Player + Riley contribute: provenance accurate, totals reconcile, no money duplication', () => {
    const w = W(); let s = committed(w);
    const a = cmd(s, { op: 'contribute', programId: ID, amount: 3000 }, actor('ai'), w); s = must(a); const b = cmd(s, { op: 'contribute', programId: ID, amount: 2000 }, actor('player'), w); s = must(b);
    const p = prog(s);
    return (p.contributorTotals.ai.capital === 3000 && p.contributorTotals.player.capital === 7000 && p.stages[0].progressCapital === 10000 && a.moneySpent + b.moneySpent + 5000 === p.stages[0].progressCapital && p.contributions.map(c => c.actorId).join() === 'player,ai,player' && validateNationalMegaproject(p, w).length === 0) || JSON.stringify(p.contributorTotals);
  });
  check('mp18_team_contributors', 'Team members contribute: team totals aggregate; authority follows the proposing team', () => {
    const w = W(); let s = committed(w);
    s = must(cmd(s, { op: 'contribute', programId: ID, amount: 2000 }, actor('mate', { teamId: 'team_player' }), w));
    const sus = cmd(s, { op: 'suspend', programId: ID }, actor('mate', { teamId: 'team_player' }), w);
    const enemy = cmd(s, { op: 'suspend', programId: ID }, actor('ai'), w);
    return (prog(s).teamTotals.team_player === 7000 && sus.ok && !enemy.ok) || JSON.stringify([prog(s).teamTotals, sus.reason, enemy.reason]);
  });
  check('mp19_free_rider', 'Free rider: benefits arrive through the real network for non-contributors; AI may rationally save its capital', () => {
    const w = W(); let s = committed(w); s = must(cmd(s, { op: 'contribute', programId: ID, amount: 3000 }, actor(), w));
    const c = megaprojectAiCandidate(s, w, actor('ai', { money: 60000 }), { regions: ['NSW', 'VIC'] });
    const mob = WA().networks!.networks.filter(n => n.networkKind === 'mobility');
    return (c.cmd === null && /free-ride/.test(c.reason) && !Object.keys(prog(s)).some(k => /owner/i.test(k)) && mob.length > 0) || JSON.stringify(c);
  });
  check('mp20_no_double_bonus', 'No double bonus: canonical bonuses apply once (program never touches projects or capacity)', () => {
    const w = WA(); const s = stage1Done(w); const before = JSON.stringify(w.projects);
    const r = adv(s, w); const issues = validateNationalMegaproject(prog(r.persisted), w);
    const ns1 = createMegaprojectFixtureWorld({ statuses: { [HSR]: 'active' } }).national, ns2 = createMegaprojectFixtureWorld({ statuses: { [HSR]: 'active' } }).national;
    return (JSON.stringify(w.projects) === before && !issues.some(i => i.startsWith('B')) && JSON.stringify({ ...ns1, computeMs: 0 }) === JSON.stringify({ ...ns2, computeMs: 0 })) || issues.join(';');
  });
  check('mp21_maintenance', 'Component maintenance applies once; no duplicate program maintenance (operations cost = 0, documented)', () => {
    const w = WA(); const s = stage1Done(w); const v = megaprojectSpecView(prog(s), w);
    return (MEGAPROJECT_OPERATIONS_COST_PER_TURN === 0 && v.maintenanceProfile.programOperationsPerTurn === 0 && v.maintenanceProfile.componentMaintenancePerTurn === PRESET_INFRASTRUCTURE_PROJECTS.find(p => p.id === HSR)!.maintenanceCostPerTurn && !/maintenance/i.test(JSON.stringify(s))) || JSON.stringify(v.maintenanceProfile);
  });
  check('mp22_network_effect', 'Stage completes a corridor → V10.2 network changes (only via canonical component projects)', () => {
    const a = createMegaprojectFixtureWorld({ statuses: { infra_v102_nsw_interstate_rail: 'active', infra_v102_vic_freight_terminal: 'active' } }).networks!;
    const b = createMegaprojectFixtureWorld().networks!;
    const full = projectMegaprojectFullProgram('national_freight_modernization', { corridor_priority: { optionId: 'east_coast' } }, createMegaprojectFixtureWorld());
    return (a.networks.some(n => n.networkKind === 'freight' && n.regionIds.includes('NSW') && n.regionIds.includes('VIC')) && !b.networks.some(n => n.networkKind === 'freight') && full.projects.some(p => p.networks.includes('Freight'))) || JSON.stringify(a.networks.map(n => [n.networkKind, n.regionIds]));
  });
  check('mp23_industry_effect', 'Network change → V10.1 recalculates downstream (industries read canonical projects, not programs)', () => {
    const a = createMegaprojectFixtureWorld({ statuses: { infra_v93_vic_data_center: 'active' }, sectors: { VIC: { technology: 50 } } as any }).industries!;
    const b = createMegaprojectFixtureWorld({ sectors: { VIC: { technology: 50 } } as any }).industries!;
    return JSON.stringify(a.regions.VIC) !== JSON.stringify(b.regions.VIC) || 'data centre did not change VIC industry';
  });
  check('mp24_world_reaction', 'World Reaction: a stage completion is ONE bounded event; routed to LR / Factions / GI3 / Team OS with contributors + project types', () => {
    const w = WA(); let s = must(cmd(null, { op: 'propose', kind: 'national_high_speed_rail' }, actor(), w)); s = must(cmd(s, { op: 'commit', programId: ID, amount: 5000 }, actor(), w));
    const r1 = adv(s, w); s = must(cmd(r1.persisted, { op: 'contribute', programId: ID, amount: 5000, labor: 1 }, actor(), w)); s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('VIC'), w));
    const r2 = adv(s, w); const all = [...r1.events, ...r2.events, ...adv(r2.persisted, w).events];
    const sw = all.map(e => megaprojectToWorldEvent(e, ['player']));
    const subs = (sys: string) => SWR_SUBSCRIPTIONS.find(x => x.system === sys)!.kinds as any;
    const lr = subs('living_regions'), fa = subs('factions'), gi = subs('gi3'), to = subs('team_os');
    return (sw.length === 4 && sw.filter(e => e.kind === 'megaproject_stage_completed').length === 1 && sw.every(e => e.sourceSystem === 'megaprojects' && e.tags.includes('megaprojects') && e.dedupeKey.startsWith('mp:'))
      && lr.includes('megaproject_stage_completed') && fa.includes('megaproject_completed') && gi.includes('megaproject_stalled') && to.includes('megaproject_committed') && sw.some(e => e.tags.includes('contributor:player') && e.tags.includes('ptype:high_speed_rail'))) || JSON.stringify(sw.map(e => e.kind));
  });
  check('mp25_crisis', 'Crisis damages a completed stage\'s component → program DAMAGED, next stage stalled with the reason, completed stages stay complete; repair resumes', () => {
    const wB = WA({ [PARK]: 'active' }); const s = stage2Done(wB);
    const d = adv(s, WA({ [PARK]: 'active', [HSR]: 'damaged' }, { turn: 7, nsModifiers: pressure('freight') }));
    const r = adv(d.persisted, WA({ [PARK]: 'active' }, { turn: 8, nsModifiers: pressure('freight') })); const p = prog(d.persisted);
    return (p.status === 'damaged' && p.stages[0].status === 'completed' && p.stages[1].status === 'completed' && /damaged/.test(p.stallReason || '') && d.events.filter(e => e.kind === 'megaproject_stalled').length === 1
      && prog(r.persisted).status === 'partially_operational' && r.events.some(e => e.kind === 'megaproject_resumed')) || JSON.stringify([p.status, p.stages.map(x => x.status), p.stallReason, prog(r.persisted).status, r.events.map(e => e.kind)]);
  });
  check('mp26_what_if', 'What-If: stage funding (cash before→after, capped), full program (long-horizon), alternative design — live state unchanged', () => {
    const w = W(); const s = committed(w); const snap = JSON.stringify(s) + JSON.stringify(w.projects);
    const f = projectMegaprojectStageFunding(s, ID, 20000, w, 92000); const full = projectMegaprojectFullProgram('national_high_speed_rail', {}, w, prog(s));
    const cmp = compareMegaprojectChoice('australian_ai_compute_network', 'compute_architecture', w);
    return (f.capped === 5000 && f.cashAfter === 87000 && f.remainingAfter === 0 && full.longHorizon && /LONG-HORIZON/.test(full.text) && full.componentCapital > 0 && cmp.length === 2 && cmp[0].total !== cmp[1].total && cmp.some(c => c.resilience === 'higher') && cmp[1].regions.includes('SA')
      && JSON.stringify(s) + JSON.stringify(w.projects) === snap) || JSON.stringify({ f, cmp });
  });
  check('mp27_save_load', 'Save mid-program → load: exact stage / funding / choice restoration (sanitizer is idempotent)', () => {
    const w = WA(); let s = stage1Done(w); s = must(cmd(s, { op: 'choose', programId: ID, choiceId: 'canberra_model', optionId: 'tech_park' }, actor(), w)); s = setMegaprojectTracked(s, 'player', ID);
    const back = sanitizeMegaprojectsPersisted(JSON.parse(JSON.stringify(s)));
    return (sameJ(back, s) && sameJ(sanitizeMegaprojectsPersisted(back), back) && back!.tracked.player === ID) || 'round-trip differs';
  });
  check('mp28_old_save', 'Old save: no fake megaproject; eligibility still derived; garbage rejected safely', () => {
    const mig = migrateSaveToV71Expansion({ version: '9.0', gameState: { turnCounter: 3 } } as any);
    const garbage = sanitizeMegaprojectsPersisted({ programs: { mp_fake: { kind: 'moon_base' }, x: 5 }, history: 'no' });
    return (sanitizeMegaprojectsPersisted(undefined) === null && mig.success && (mig as any).migratedData?.gameState?.megaprojects == null && garbage !== null && Object.keys(garbage.programs).length === 0 && megaprojectEligibility(W(), null).length === 8) || JSON.stringify(garbage);
  });
  check('mp29_replay', 'Replay: same canonical actions → same stage milestones, history and event ids (no Date-based ids)', () => {
    const go = () => { const w = WA({ [PARK]: 'active' }); const s = stage2Done(w); const r = adv(s, WA({ [PARK]: 'active' }, { turn: 6, nsModifiers: pressure('freight') })); return JSON.stringify(r) + JSON.stringify(megaprojectEligibility(w, r.persisted)); };
    const a = go(), b = go(); return (a === b && !/NaN/.test(a) && /stage_completed/.test(a)) || 'differs';
  });
  check('mp30_human_vs_ai', 'Human VS AI: canonical reducer refuses off-turn commands; on-turn spends cash + AP exactly once', () => {
    const w = W(); const s = committed(w);
    const projects = Object.fromEntries([...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].map(p => [p.id, { ...JSON.parse(JSON.stringify(p)), status: p.id === HSR ? 'under_construction' : p.status }]));
    const bundle = (turn: string) => ({ gameState: { gameMode: 'game', selectedMode: 'ai', currentTurn: turn, turnCounter: 5, infrastructureProjects: projects, megaprojects: s, regionalDevLevels: {} },
      player: { ...initialPlayerState, id: 'player', kind: 'human', money: 20000, actionsUsedThisTurn: 0, currentRegion: 'NSW' }, aiPlayer: { ...initialPlayerState, id: 'ai', kind: 'ai', isAi: true, money: 20000, actionsUsedThisTurn: 0, currentRegion: 'NSW' },
      gameSettings: { ...DEFAULT_GAME_SETTINGS, experienceMode: 'full', stateInfrastructureEnabled: true, actionLimitsEnabled: true, playerActionsPerDay: 3, aiActionsPerDay: 3 } });
    const act = (actorId: string) => ({ type: 'megaproject_command', actorId, parameters: { command: { op: 'contribute', programId: ID, amount: 1000 } } } as any);
    const off = reduceGameAction(bundle('ai') as any, act('player')); const aiOff = reduceGameAction(bundle('player') as any, act('ai'));
    const on = reduceGameAction(bundle('player') as any, act('player')); const n: any = on.nextState;
    return (!off.success && !aiOff.success && on.success && n.player.money === 19000 && n.player.actionsUsedThisTurn === 1 && n.megaprojects.programs[ID].stages[0].progressCapital === 6000) || JSON.stringify({ off: off.success, aiOff: aiOff.success, on: on.success, m: n?.player?.money, ap: n?.player?.actionsUsedThisTurn });
  });
  check('mp31_ai_repeat', 'AI: one contribution per program per turn, no zero-AP / zero-value loop, can reject bad opportunities', () => {
    const w = W(); let s = committed(w);
    const c1 = megaprojectAiCandidate(s, w, actor('ai', { money: 60000 }), { regions: ['NSW', 'VIC'], day: 5 });
    if (!c1.cmd) return `no candidate: ${c1.reason}`;
    s = must(cmd(s, c1.cmd, actor('ai', { money: 60000 }), w));
    const c2 = megaprojectAiCandidate(s, w, actor('ai', { money: 60000 }), { regions: ['NSW', 'VIC'], day: 5 });
    const noAp = cmd(s, { op: 'contribute', programId: ID, amount: 500 }, actor('ai', { apRemaining: 0 }), w);
    const stakeless = megaprojectAiCandidate(committed(w), w, actor('ai', { money: 60000 }), { regions: ['WA'] });
    const late = megaprojectAiCandidate(committed(w), w, actor('ai', { money: 60000 }), { regions: ['NSW', 'VIC'], day: 29 });
    return (c2.cmd === null && /already contributed/.test(c2.reason) && !noAp.ok && stakeless.cmd === null && late.cmd === null && /not worth it/.test(late.reason) && (c1.cmd.amount || 0) <= V103_LIMITS.aiMaxContribution) || JSON.stringify([c2.reason, noAp.reason, stakeless.reason, late.reason]);
  });
  check('mp32_game_over', 'Game over: no post-game construction actions continue', () => {
    const w = W({}, { gameOver: true, nsModifiers: pressure('freight') }); const s = committed();
    const ops: MegaprojectCommand[] = [{ op: 'propose', kind: 'national_freight_modernization' }, { op: 'contribute', programId: ID, amount: 1000 }, { op: 'suspend', programId: ID }, { op: 'choose', programId: ID, choiceId: 'canberra_model', optionId: 'tech_park' }];
    return (ops.every(o => !cmd(s, o, actor(), w).ok) && megaprojectAiCandidate(s, w, actor('ai', { money: 60000 }), { regions: ['NSW'] }).cmd === null) || 'accepted after game over';
  });
  check('mp33_performance', 'Several eligible programs: 200 evaluations + eligibility + assessments stay fast and bounded', () => {
    const w = WA({}, { sectors: { SA: { energy: 60 }, WA: { mining: 70 } } as any, nsModifiers: pressure('freight') }); let s = stage1Done(w); const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    for (let k = 0; k < 200; k++) { s = adv(s, { ...w, turn: 6 + k }).persisted; megaprojectEligibility(w, s); if (k % 20 === 0) megaprojectAssessment('national_high_speed_rail', prog(s), w, { id: 'player', money: 50000, regions: ['NSW'], rivalRegions: ['VIC'], day: 6 }); }
    const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return (ms < 3000 && s.history.length <= V103_LIMITS.history && prog(s).history.length <= V103_LIMITS.programHistory) || `${Math.round(ms)}ms`;
  });
  check('mp34_full_completion', 'Complete all 4 stages through canonical projects → completed; final effects (event + milestone) occur once', () => {
    const extra: WO = { devTiers: { QLD: 1 }, nsModifiers: pressure('freight') };
    const wB = WA({ [PARK]: 'active' }, extra); let s = stage2Done(wB);
    s = must(cmd(s, { op: 'choose', programId: ID, choiceId: 'service_model', optionId: 'mixed_trade' }, actor(), wB));
    s = must(cmd(s, { op: 'contribute', programId: ID, amount: 11000, labor: 1 }, at('QLD'), wB)); s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('QLD'), wB)); s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('NSW'), wB));
    const wAll = WA({ [PARK]: 'active', infra_inland_rail_qld: 'active', infra_v102_nsw_interstate_rail: 'active' }, { ...extra, turn: 9 });
    s = adv(s, wAll).persisted;
    s = must(cmd(s, { op: 'contribute', programId: ID, amount: 8000, labor: 1 }, at('VIC'), wAll)); s = must(cmd(s, { op: 'contribute', programId: ID, labor: 1 }, at('ACT'), wAll));
    const r = adv(s, wAll); const r2 = adv(r.persisted, wAll); const p = prog(r.persisted);
    return (p.status === 'completed' && p.completedTurn === 9 && r.events.filter(e => e.kind === 'megaproject_completed').length === 1 && !r2.events.some(e => e.kind === 'megaproject_completed') && p.history.filter(h => h.kind === 'completed').length === 1
      && validateMegaprojectsPersisted(r.persisted, wAll).length === 0 && r.unlockProjectIds.length === 0) || JSON.stringify({ st: p.status, stages: p.stages.map(x => x.status), why: p.stallReason, ev: r.events.map(e => e.kind), v: validateMegaprojectsPersisted(r.persisted, wAll) });
  });
  check('mp35_partial_program', 'Match ends / program abandoned at stage 2 of 4: completed stages stay meaningful; capstone stays closed; no forced completion', () => {
    const wB = WA({ [PARK]: 'active' }); const s = must(cmd(stage2Done(wB), { op: 'suspend', programId: ID }, actor(), wB));
    const before = JSON.stringify(wB.projects);
    const r = adv(s, WA({ [PARK]: 'active' }, { turn: 5 + V103_LIMITS.suspendAbandonTurns, nsModifiers: pressure('freight') })); const p = prog(r.persisted);
    const again = cmd(r.persisted, { op: 'resume', programId: ID }, actor(), wB);
    const seg = megaprojectRegionSegments(r.persisted);
    return (p.abandoned && p.stages[0].status === 'completed' && p.stages[1].status === 'completed' && p.stages[2].status === 'abandoned' && r.events.some(e => e.kind === 'megaproject_abandoned') && !r.unlockProjectIds.length && !again.ok
      && JSON.stringify(wB.projects) === before && seg.ACT?.some(x => x.state === 'completed') && !seg.QLD) || JSON.stringify({ ab: p.abandoned, st: p.stages.map(x => x.status), ev: r.events.map(e => e.kind), seg });
  });
  return results;
}

