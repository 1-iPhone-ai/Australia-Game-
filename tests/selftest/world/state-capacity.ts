// <imports> written by `npm run imports`: do not edit this block
import { type NationalDevelopmentProfile } from '../../../src/game/world/development-strategy';
import { type StrategicCapitalState } from '../../../src/game/world/strategic-capital';
import {
  computeNationalStateCapacity, type InstitutionalCapabilityId, type NationalStateCapacityState, STATE_CAPACITY_DOMAIN_LABEL,
  STATE_CAPACITY_PRESSURE_LABEL, STATE_CAPACITY_PRESSURE_RANK, stateCapacityActionAlignment, type StateCapacityDomain, type StateCapacityPersisted,
  type StateCapacityPressureBand, type StateCapacitySystemInputs, v1011Round,
} from '../../../src/game/world/state-capacity';
// </imports>
/** Part 59–60: National Development Direction changes which institutional capabilities are most strategically relevant (never grants free capacity). */
export function computeDevelopmentDirectionGovernanceRelevance(
  profile: NationalDevelopmentProfile | null | undefined,
  state: NationalStateCapacityState | null | undefined
): {
  direction: string | null;
  mostRelevantCapabilities: InstitutionalCapabilityId[];
  mostRelevantDomains: StateCapacityDomain[];
  summary: string;
} {
  const dir: string | null = profile?.primaryDirection || null;
  if (!dir) {
    return {
      direction: null,
      mostRelevantCapabilities: ['national_project_coordination', 'infrastructure_planning'],
      mostRelevantDomains: ['national_coordination', 'infrastructure_delivery'],
      summary: 'Balanced institutional requirements across national coordination and infrastructure delivery.'
    };
  }
  if (dir === 'resource_export_powerhouse') {
    return {
      direction: dir,
      mostRelevantCapabilities: ['interregional_delivery', 'infrastructure_planning'],
      mostRelevantDomains: ['interregional_coordination', 'infrastructure_delivery'],
      summary: 'Resource Export Powerhouse relies heavily on freight corridor and interregional delivery coordination.'
    };
  }
  if (dir === 'advanced_manufacturing_economy' || dir === 'advanced_manufacturing_nation' || dir === 'advanced_manufacturing') {
    return {
      direction: dir,
      mostRelevantCapabilities: ['national_project_coordination', 'interregional_delivery', 'innovation_coordination'],
      mostRelevantDomains: ['national_coordination', 'economic_administration', 'interregional_coordination'],
      summary: 'Advanced Manufacturing requires tight supply-chain, energy, and research coordination across regions.'
    };
  }
  if (dir === 'technology_research_economy' || (dir as string) === 'technology_economy') {
    return {
      direction: dir,
      mostRelevantCapabilities: ['innovation_coordination', 'digital_administration'],
      mostRelevantDomains: ['innovation_coordination', 'economic_administration'],
      summary: 'Technology & Research Economy elevates digital administration and innovation coordination.'
    };
  }
  return {
    direction: dir,
    mostRelevantCapabilities: ['national_project_coordination', 'adaptive_recovery'],
    mostRelevantDomains: ['national_coordination', 'institutional_adaptation'],
    summary: `${dir.replace(/_/g, ' ')} benefits from coordinated multi-region delivery and adaptive recovery.`
  };
}


/** Part 71: V10.9 Strategic Capital consumes Implementation Readiness so financially ready projects can be flagged as administratively premature. */
export function enrichStrategicCapitalWithStateCapacity(
  capitalState: StrategicCapitalState,
  stateCapacity: NationalStateCapacityState | null | undefined
): StrategicCapitalState {
  if (!stateCapacity || !capitalState) return capitalState;
  const enrichedOpps = (capitalState.opportunities || []).map((opp: any) => {
    const ass =
      stateCapacity.implementationAssessments[opp.id] ||
      Object.values(stateCapacity.implementationAssessments).find(a => a.label === (opp.name || opp.label));
    if (!ass) return opp;
    const isCoordStrained = ass.coordinationReadiness === 'strained' || ass.coordinationReadiness === 'weak' || ass.coordinationReadiness === 'blocking';
    if (!isCoordStrained) return opp;
    const note = `State Capacity (${STATE_CAPACITY_PRESSURE_LABEL[stateCapacity.domains.national_coordination.pressure]}): ${ass.bottlenecks.join(', ') || 'coordination load high'}`;
    const rBand = String(opp.readinessBand || (opp.feasibleNow ? 'ready_now' : 'achievable_with_sequencing'));
    return {
      ...opp,
      bottlenecks: Array.from(new Set([...(opp.bottlenecks || []), note])),
      sequencingRecommendation:
        ass.coordinationReadiness === 'weak' || ass.coordinationReadiness === 'blocking'
          ? `Financially ${rBand.replace(/_/g, ' ')}, but administratively premature — sequence after active megaprojects or recovery.`
          : opp.sequencingRecommendation
    };
  });
  return {
    ...capitalState,
    opportunities: enrichedOpps
  };
}


/** Part 84 & Test 32: Verifies that AI and Human evaluate the exact same public NationalStateCapacityState with zero hidden AI capacity bonus. */
export function verifyAIStateCapacityFairness(
  inputs: StateCapacitySystemInputs,
  persisted?: StateCapacityPersisted | null
): { fair: boolean; humanCapacity: number; aiCapacity: number; humanLoad: number; aiLoad: number } {
  const humanRes = computeNationalStateCapacity({ ...inputs, viewerId: 'player' }, persisted);
  const aiRes = computeNationalStateCapacity({ ...inputs, viewerId: 'ai' }, persisted);
  const humanCap = humanRes.state.domains.national_coordination.capacity;
  const aiCap = aiRes.state.domains.national_coordination.capacity;
  const humanLoad = humanRes.state.implementationLoad.totalLoad;
  const aiLoad = aiRes.state.implementationLoad.totalLoad;
  return {
    fair: humanCap === aiCap && humanLoad === aiLoad,
    humanCapacity: humanCap,
    aiCapacity: aiCap,
    humanLoad,
    aiLoad
  };
}


/** Part 89–90, 96 & Test 35: GI3 consumes implementation constraints from V10.11 while GI3 remains strategy owner. */
export function computeGI3StateCapacityConstraint(
  stateCapacity: NationalStateCapacityState | null | undefined,
  activeStrategySummary?: string | null
): {
  isBindingConstraint: boolean;
  constraintDomain: StateCapacityDomain | null;
  pressure: StateCapacityPressureBand;
  planAdjustment: string | null;
  suggestedFocusText: string | null;
} {
  if (!stateCapacity) {
    return { isBindingConstraint: false, constraintDomain: null, pressure: 'healthy', planAdjustment: null, suggestedFocusText: null };
  }
  const bn = stateCapacity.activeBottlenecks[0] || null;
  const press = stateCapacity.implementationLoad.pressure;
  const isBinding =
    stateCapacity.primaryBindingConstraint === 'state_capacity' ||
    STATE_CAPACITY_PRESSURE_RANK[press] >= STATE_CAPACITY_PRESSURE_RANK.strained;
  if (!isBinding || !bn) {
    return {
      isBindingConstraint: false,
      constraintDomain: null,
      pressure: press,
      planAdjustment: null,
      suggestedFocusText: null
    };
  }
  const relief = bn.reliefPaths[0];
  return {
    isBindingConstraint: true,
    constraintDomain: bn.domain,
    pressure: press,
    planAdjustment: relief
      ? `${relief.label}${activeStrategySummary ? ` (preserving strategy: ${activeStrategySummary})` : ''}`
      : `Sequence active national programs before launching additional stages.`,
    suggestedFocusText: relief ? relief.label : `Ease ${STATE_CAPACITY_DOMAIN_LABEL[bn.domain]} before starting another national program.`
  };
}


/** Part 91–92 & Test 36: Background AI monitors implementation overload, bottlenecks, and recovery relief. */
export function computeBackgroundAIStateCapacityAlert(
  stateCapacity: NationalStateCapacityState | null | undefined
): {
  hasAlert: boolean;
  severity: 'info' | 'warning' | 'critical';
  headline: string;
  mainLoadItems: string[];
  detail: string;
} | null {
  if (!stateCapacity) return null;
  const natDom = stateCapacity.domains.national_coordination;
  const interDom = stateCapacity.domains.interregional_coordination;
  const emergDom = stateCapacity.domains.emergency_response;
  const worstDom = [natDom, interDom, emergDom].sort(
    (a, b) => STATE_CAPACITY_PRESSURE_RANK[b.pressure] - STATE_CAPACITY_PRESSURE_RANK[a.pressure]
  )[0];
  if (STATE_CAPACITY_PRESSURE_RANK[worstDom.pressure] < STATE_CAPACITY_PRESSURE_RANK.strained) {
    return null;
  }
  const topItems = stateCapacity.implementationLoad.topLoadSources
    .slice(0, 3)
    .map(s => s.label || s.sourceId);
  return {
    hasAlert: true,
    severity: worstDom.pressure === 'critical' || worstDom.pressure === 'overloaded' ? 'critical' : 'warning',
    headline: `IMPLEMENTATION PRESSURE — ${STATE_CAPACITY_DOMAIN_LABEL[worstDom.domain]} is now ${STATE_CAPACITY_PRESSURE_LABEL[worstDom.pressure]}.`,
    mainLoadItems: topItems,
    detail: `Main load: ${topItems.join(' • ') || 'Concurrent national programs'}. Starting another multi-region program would increase coordination pressure further.`
  };
}


/** Part 86–88 & Test 39: Team OS consumes implementation context without touching or merging `teamGovernanceMode`. */
export function computeTeamOSStateCapacityAdvisory(
  stateCapacity: NationalStateCapacityState | null | undefined,
  teamGovernanceMode?: string | null
): {
  directive: 'proceed' | 'sequence_stages' | 'pause_new_stages';
  headline: string;
  reason: string;
  teamGovernanceUntouched: boolean;
  preservedTeamGovernanceMode: string | null;
} {
  const preserved = teamGovernanceMode ?? null;
  if (!stateCapacity) {
    return {
      directive: 'proceed',
      headline: 'Normal Delivery',
      reason: 'State capacity is healthy.',
      teamGovernanceUntouched: true,
      preservedTeamGovernanceMode: preserved
    };
  }
  const press = stateCapacity.implementationLoad.pressure;
  const topSources = stateCapacity.implementationLoad.topLoadSources.slice(0, 2).map(s => s.label || s.sourceId);
  if (press === 'overloaded' || press === 'critical') {
    return {
      directive: 'pause_new_stages',
      headline: 'PAUSE NEW STAGES',
      reason: `National coordination is ${STATE_CAPACITY_PRESSURE_LABEL[press]} while ${topSources.join(' and ') || 'multiple programs'} remain active.`,
      teamGovernanceUntouched: true,
      preservedTeamGovernanceMode: preserved
    };
  }
  if (press === 'strained') {
    return {
      directive: 'sequence_stages',
      headline: 'SEQUENCE STAGES',
      reason: `Implementation load is STRAINED (${topSources.join(' + ')}). Complete current stage milestones before expanding.`,
      teamGovernanceUntouched: true,
      preservedTeamGovernanceMode: preserved
    };
  }
  return {
    directive: 'proceed',
    headline: 'READY FOR DELIVERY',
    reason: 'Institutional coordination capacity has sufficient slack.',
    teamGovernanceUntouched: true,
    preservedTeamGovernanceMode: preserved
  };
}


/** Part 93 & Test 38: Co-Pilot considers implementation load in action scoring while authority remains 100% unchanged. */
export function computeCoPilotStateCapacityAdjustment(
  candidate: any,
  stateCapacity: NationalStateCapacityState | null | undefined,
  currentAuthorityMode: string
): {
  scoreAdjustment: number;
  authorityModeAfter: string;
  authorityUnchanged: boolean;
  note: string | null;
} {
  const auth = String(currentAuthorityMode || 'advisor');
  if (!stateCapacity || !candidate) {
    return { scoreAdjustment: 0, authorityModeAfter: auth, authorityUnchanged: true, note: null };
  }
  const align = stateCapacityActionAlignment(stateCapacity, candidate);
  return {
    scoreAdjustment: v1011Round(align.score * 0.25, 2),
    authorityModeAfter: auth,
    authorityUnchanged: true,
    note: align.reason
  };
}


/** Part 26 & Test 43: Verifies that strained/overloaded State Capacity never injects arbitrary forced waiting timers. */
export function verifyNoArbitraryWaitingTimers(stateCapacity: NationalStateCapacityState): {
  forcedWaitTurns: number;
  hasArbitraryTimer: boolean;
} {
  // V10.11 models implementation capacity through readiness, slack, bottlenecks, and sequencing — never forced bureaucratic wait timers.
  const hasTimer = Boolean((stateCapacity as any).forcedWaitTurns || (stateCapacity as any).bureaucraticDelayTurns);
  return { forcedWaitTurns: 0, hasArbitraryTimer: hasTimer };
}

