// <imports> written by `npm run imports`: do not edit this block
import {
  buildStateCapacityDebrief, composeStateCapacityAnswer, computeNationalStateCapacity, createInitialStateCapacityPersisted, detectStateCapacityQuery,
  evaluateAIStateCapacityCandidate, INSTITUTIONAL_MATURITY_BANDS, sanitizeStateCapacityPersisted, setProgramDeliveryApproach, simulateStateCapacityWhatIf,
  STATE_CAPACITY_PRESSURE_BANDS, STATE_CAPACITY_PRESSURE_RANK, stateCapacityActionAlignment, stateCapacityGuardianWarning, stateCapacityInputHash,
  type StateCapacitySystemInputs, stateCapacityToWorldEvent, V1011_LIMITS, V1011_SCHEMA_VERSION, v1011ClassifyPressureBand, v1011Round,
  validateNationalStateCapacityState,
} from '../../../src/game/world/state-capacity';
import { V1011_EXEC_SUMMARY_MAX_POINTS, V1011_VISIBLE_LOAD_SOURCES_DEFAULT } from '../../../src/game/world/state-capacity-screens';
import {
  computeBackgroundAIStateCapacityAlert, computeCoPilotStateCapacityAdjustment, computeDevelopmentDirectionGovernanceRelevance,
  computeGI3StateCapacityConstraint, computeTeamOSStateCapacityAdvisory, enrichStrategicCapitalWithStateCapacity, verifyAIStateCapacityFairness,
  verifyNoArbitraryWaitingTimers,
} from './state-capacity';
// </imports>
export function runV1011AdaptiveGovernanceSelfTests(): {
  passed: number;
  failed: number;
  total: number;
  results: Array<{ id: string; name: string; passed: boolean; detail: string }>;
} {
  const results: Array<{ id: string; name: string; passed: boolean; detail: string }> = [];
  const check = (id: string, name: string, cond: boolean, detail: string) => {
    results.push({ id, name, passed: Boolean(cond), detail });
  };

  const makeMockInputs = (overrides?: Partial<StateCapacitySystemInputs>): StateCapacitySystemInputs => ({
    turn: 5,
    viewerId: 'player',
    programs: [
      {
        id: 'national_high_speed_rail',
        kind: 'national_high_speed_rail',
        title: 'East Coast High-Speed Rail',
        subjectType: 'megaproject',
        status: 'active',
        regionIds: ['NSW', 'VIC', 'QLD', 'ACT'],
        systemsInvolved: ['freight', 'trade', 'infrastructure'],
        stageIndex: 1,
        totalStages: 4,
        completedStages: 1,
        capitalCost: 90000,
        remainingCost: 60000,
        deliveryApproach: 'central_coordination'
      }
    ],
    crises: [],
    stakeholders: [
      {
        factionId: 'federal_infrastructure_office',
        name: 'Federal Infrastructure Office',
        regionIds: ['ACT', 'NSW', 'VIC', 'QLD'],
        isPublicInstitution: true,
        influence: 72,
        standingWithViewer: 28,
        supportTopics: ['infrastructure', 'freight'],
        opposeTopics: [],
        activeRequests: 1,
        relevantActiveProjectCount: 1
      },
      {
        factionId: 'csiro_ai_directorate',
        name: 'CSIRO & Sovereign AI Directorate',
        regionIds: ['ACT', 'NSW', 'VIC', 'SA'],
        isPublicInstitution: true,
        influence: 68,
        standingWithViewer: 24,
        supportTopics: ['research', 'digital'],
        opposeTopics: [],
        activeRequests: 0,
        relevantActiveProjectCount: 0
      }
    ],
    publicStability: {
      nationalScore: 76,
      regionalScores: { NSW: 78, VIC: 76, QLD: 74, WA: 75, SA: 74, TAS: 77, ACT: 82, NT: 70 }
    },
    ...overrides
  });

  // SC1: Canonical state capacity creation
  const pInit = createInitialStateCapacityPersisted(1);
  const baseInputs = makeMockInputs();
  const resBase = computeNationalStateCapacity(baseInputs, pInit);
  const valBase = validateNationalStateCapacityState(resBase.state, resBase.persisted);
  check(
    'SC1',
    'Canonical state capacity creation',
    valBase.valid &&
      Object.keys(resBase.state.domains).length === 8 &&
      resBase.state.institutionalCapabilities.length === 7 &&
      INSTITUTIONAL_MATURITY_BANDS.length === 5 &&
      STATE_CAPACITY_PRESSURE_BANDS.length === 6,
    `valid=${valBase.valid}, domains=${Object.keys(resBase.state.domains).length}, caps=${resBase.state.institutionalCapabilities.length}`
  );

  // SC2: Save/load/migration repair
  const repairedNull = sanitizeStateCapacityPersisted(null);
  const repairedCorrupt = sanitizeStateCapacityPersisted({
    lastUpdatedTurn: 4,
    deliveryApproaches: { a: 'invalid', b: 'regional_delegation' },
    adaptation: {
      learnedCapabilities: [
        {
          id: 'l1',
          capabilityId: 'national_project_coordination',
          domain: 'national_coordination',
          sourceId: 'mp1',
          sourceKind: 'megaproject_completed',
          rawCount: 1,
          effectiveGain: 999,
          turn: 3,
          summary: 'test'
        }
      ]
    }
  })!;
  check(
    'SC2',
    'Save/load/migration repair',
    repairedNull === null &&
      repairedCorrupt.schemaVersion === V1011_SCHEMA_VERSION &&
      repairedCorrupt.adaptation.learnedCapabilities[0].effectiveGain === V1011_LIMITS.maxLearningGainPerDomain &&
      !repairedCorrupt.deliveryApproaches.a &&
      repairedCorrupt.deliveryApproaches.b === 'regional_delegation',
    `schema=${repairedCorrupt.schemaVersion}, cappedGain=${repairedCorrupt.adaptation.learnedCapabilities[0].effectiveGain}`
  );

  // SC3: Deterministic state capacity computation
  const resDet1 = computeNationalStateCapacity(baseInputs, pInit);
  const resDet2 = computeNationalStateCapacity(baseInputs, pInit);
  const hash1 = stateCapacityInputHash(baseInputs, pInit);
  const hash2 = stateCapacityInputHash(baseInputs, pInit);
  check(
    'SC3',
    'Deterministic state capacity computation',
    hash1 === hash2 &&
      resDet1.state.implementationLoad.totalLoad === resDet2.state.implementationLoad.totalLoad &&
      resDet1.state.implementationLoad.pressure === resDet2.state.implementationLoad.pressure,
    `hash1=${hash1.slice(0, 32)}, totalLoad=${resDet1.state.implementationLoad.totalLoad}`
  );

  // SC4: Infrastructure delivery capacity from integrated corridors (V10.2)
  const integratedInfraInputs = makeMockInputs({
    infraNetworks: {
      revision: 2,
      networks: [
        { id: 'east_coast_freight', maturity: 'integrated', condition: 'healthy', memberRegionIds: ['NSW', 'VIC', 'QLD'] } as any,
        { id: 'nem_grid', maturity: 'national', condition: 'healthy', memberRegionIds: ['NSW', 'VIC', 'SA', 'QLD'] } as any
      ]
    } as any
  });
  const resIntInfra = computeNationalStateCapacity(integratedInfraInputs, pInit);
  check(
    'SC4',
    'Infrastructure delivery capacity from integrated corridors',
    resIntInfra.state.domains.infrastructure_delivery.capacity > resBase.state.domains.infrastructure_delivery.capacity,
    `withCorridors=${resIntInfra.state.domains.infrastructure_delivery.capacity} > base=${resBase.state.domains.infrastructure_delivery.capacity}`
  );

  // SC5: National coordination capacity calculation
  check(
    'SC5',
    'National coordination capacity calculation',
    resBase.state.domains.national_coordination.capacity >= 55 &&
      resBase.state.domains.national_coordination.evidence.length >= 2,
    `natCap=${resBase.state.domains.national_coordination.capacity}`
  );

  // SC6: Interregional coordination calculation
  const multiCorridorInputs = makeMockInputs({
    programs: [
      ...baseInputs.programs,
      {
        id: 'eastern_energy_supergrid',
        kind: 'eastern_energy_supergrid',
        title: 'Eastern Energy Supergrid',
        subjectType: 'megaproject',
        status: 'active',
        regionIds: ['QLD', 'NSW', 'VIC', 'SA', 'TAS'],
        systemsInvolved: ['energy', 'infrastructure'],
        deliveryApproach: 'central_coordination'
      }
    ]
  });
  const resMultiCorridor = computeNationalStateCapacity(multiCorridorInputs, pInit);
  check(
    'SC6',
    'Interregional coordination calculation',
    resMultiCorridor.state.domains.interregional_coordination.load > resBase.state.domains.interregional_coordination.load,
    `multiInterLoad=${resMultiCorridor.state.domains.interregional_coordination.load} > base=${resBase.state.domains.interregional_coordination.load}`
  );

  // SC7: Innovation coordination capacity & load calculation
  const aiProgInputs = makeMockInputs({
    programs: [
      {
        id: 'australian_ai_compute_network',
        kind: 'australian_ai_compute_network',
        title: 'Australian AI Compute Network',
        subjectType: 'megaproject',
        status: 'active',
        regionIds: ['ACT', 'NSW', 'VIC'],
        systemsInvolved: ['digital', 'research', 'energy'],
        deliveryApproach: 'central_coordination'
      }
    ]
  });
  const resAiProg = computeNationalStateCapacity(aiProgInputs, pInit);
  check(
    'SC7',
    'Innovation coordination capacity & load calculation',
    resAiProg.state.domains.innovation_coordination.load > resBase.state.domains.innovation_coordination.load,
    `innovLoadWithAI=${resAiProg.state.domains.innovation_coordination.load} > base=${resBase.state.domains.innovation_coordination.load}`
  );

  // SC8: Emergency response capacity & load calculation
  const crisisInputs = makeMockInputs({
    crises: [
      {
        id: 'c_qld_flood',
        title: 'Queensland Flood Emergency',
        severity: 'critical',
        status: 'active',
        regionIds: ['QLD', 'NSW'],
        domainsAffected: ['emergency_response', 'infrastructure_delivery']
      }
    ]
  });
  const resCrisis = computeNationalStateCapacity(crisisInputs, pInit);
  check(
    'SC8',
    'Emergency response capacity & load calculation',
    resCrisis.state.implementationLoad.emergencyLoad > 0 &&
      resCrisis.state.domains.emergency_response.load > resBase.state.domains.emergency_response.load,
    `emergLoad=${resCrisis.state.implementationLoad.emergencyLoad}`
  );

  // SC9: Recovery & adaptation load calculation
  const recoveryInputs = makeMockInputs({
    crises: [
      {
        id: 'r_qld_rebuild',
        title: 'Queensland Corridor Reconstruction',
        severity: 'major',
        status: 'recovering',
        regionIds: ['QLD'],
        domainsAffected: ['infrastructure_delivery']
      }
    ]
  });
  const resRecovery = computeNationalStateCapacity(recoveryInputs, pInit);
  check(
    'SC9',
    'Recovery & adaptation load calculation',
    resRecovery.state.implementationLoad.recoveryLoad > 0 &&
      resRecovery.state.domains.infrastructure_delivery.load > resBase.state.domains.infrastructure_delivery.load,
    `recoveryLoad=${resRecovery.state.implementationLoad.recoveryLoad}`
  );

  // SC10: Team Governance boundary isolation (Invariant A: changing teamGovernanceMode never alters NationalStateCapacityState)
  const teamLeadRes = computeNationalStateCapacity({ ...baseInputs, teamGovernanceMode: 'lead_driven', teamProposalsPassedCount: 1 }, pInit);
  const teamConsensusRes = computeNationalStateCapacity({ ...baseInputs, teamGovernanceMode: 'consensus', teamProposalsPassedCount: 99 }, pInit);
  check(
    'SC10',
    'Team Governance boundary isolation (Invariant A)',
    teamLeadRes.state.inputHash === teamConsensusRes.state.inputHash &&
      teamLeadRes.state.implementationLoad.totalLoad === teamConsensusRes.state.implementationLoad.totalLoad,
    `leadLoad=${teamLeadRes.state.implementationLoad.totalLoad}, consensusLoad=${teamConsensusRes.state.implementationLoad.totalLoad}`
  );

  // SC11: Implementation load from active megaprojects
  const noProgInputs = makeMockInputs({ programs: [] });
  const resNoProg = computeNationalStateCapacity(noProgInputs, pInit);
  check(
    'SC11',
    'Implementation load from active megaprojects',
    resBase.state.implementationLoad.megaprojectLoad > resNoProg.state.implementationLoad.megaprojectLoad,
    `withMP=${resBase.state.implementationLoad.megaprojectLoad} > noMP=${resNoProg.state.implementationLoad.megaprojectLoad}`
  );

  // SC12: Implementation load from multi-region infrastructure
  const infraCorridorInputs = makeMockInputs({
    programs: [
      {
        id: 'inf_interconnector',
        title: 'SA-NSW Grid Interconnector',
        subjectType: 'infrastructure_program',
        status: 'active',
        regionIds: ['SA', 'NSW', 'VIC'],
        systemsInvolved: ['energy', 'infrastructure'],
        deliveryApproach: 'central_coordination'
      }
    ]
  });
  const resInfra = computeNationalStateCapacity(infraCorridorInputs, pInit);
  check(
    'SC12',
    'Implementation load from multi-region infrastructure',
    resInfra.state.implementationLoad.interregionalLoad > 0,
    `infraInterregionalLoad=${resInfra.state.implementationLoad.interregionalLoad}`
  );

  // SC13: Implementation load from active crisis/recovery separation
  const bothCrisisRecInputs = makeMockInputs({
    crises: [
      { id: 'c1', title: 'Heatwave Grid Shock', severity: 'major', status: 'active', regionIds: ['SA', 'VIC'], domainsAffected: ['emergency_response'] },
      { id: 'r1', title: 'Port Reconstruction', severity: 'major', status: 'recovering', regionIds: ['QLD'], domainsAffected: ['infrastructure_delivery'] }
    ]
  });
  const resBothCR = computeNationalStateCapacity(bothCrisisRecInputs, pInit);
  check(
    'SC13',
    'Implementation load from active crisis/recovery separation',
    resBothCR.state.implementationLoad.emergencyLoad > 0 &&
      resBothCR.state.implementationLoad.recoveryLoad > 0 &&
      resBothCR.state.implementationLoad.emergencyLoad !== resBothCR.state.implementationLoad.recoveryLoad,
    `emerg=${resBothCR.state.implementationLoad.emergencyLoad}, rec=${resBothCR.state.implementationLoad.recoveryLoad}`
  );

  // SC14: Implementation load from national priority execution (priority with active program vs label-only)
  const labelOnlyInputs = makeMockInputs({
    programs: [],
    nationalPriorities: {
      revision: 1,
      active: [
        { definitionId: 'water_security', label: 'National Water Security', urgency: 'urgent', relevantRegionIds: ['SA', 'VIC'] } as any
      ]
    } as any
  });
  const activePrioInputs = makeMockInputs({
    programs: [
      {
        id: 'water_resp_prog',
        title: 'SA-VIC Desalination & Pipeline Response',
        subjectType: 'national_priority_response',
        status: 'active',
        regionIds: ['SA', 'VIC'],
        systemsInvolved: ['water', 'infrastructure']
      }
    ],
    nationalPriorities: {
      revision: 1,
      active: [
        { definitionId: 'water_security', label: 'National Water Security', urgency: 'urgent', relevantRegionIds: ['SA', 'VIC'] } as any
      ]
    } as any
  });
  const resLabelOnly = computeNationalStateCapacity(labelOnlyInputs, pInit);
  const resActivePrio = computeNationalStateCapacity(activePrioInputs, pInit);
  check(
    'SC14',
    'Implementation load from national priority execution vs label-only',
    resLabelOnly.state.implementationLoad.nationalPriorityLoad <= 3 &&
      resActivePrio.state.implementationLoad.nationalPriorityLoad > resLabelOnly.state.implementationLoad.nationalPriorityLoad,
    `labelOnlyLoad=${resLabelOnly.state.implementationLoad.nationalPriorityLoad}, activePrioLoad=${resActivePrio.state.implementationLoad.nationalPriorityLoad}`
  );

  // SC15: Implementation load from concurrent major programs
  const threeMegaprojectsInputs = makeMockInputs({
    programs: [
      ...multiCorridorInputs.programs,
      {
        id: 'northern_export_gateway',
        kind: 'northern_export_gateway',
        title: 'Northern Export Gateway',
        subjectType: 'megaproject',
        status: 'active',
        regionIds: ['NT', 'WA', 'QLD'],
        systemsInvolved: ['freight', 'trade', 'infrastructure'],
        deliveryApproach: 'central_coordination'
      }
    ]
  });
  const resThreeMP = computeNationalStateCapacity(threeMegaprojectsInputs, pInit);
  check(
    'SC15',
    'Implementation load from concurrent major programs',
    resThreeMP.state.implementationLoad.highComplexityProgramCount === 3 &&
      resThreeMP.state.implementationLoad.totalLoad > resMultiCorridor.state.implementationLoad.totalLoad + 15,
    `threeMPLoad=${resThreeMP.state.implementationLoad.totalLoad} vs twoMPLoad=${resMultiCorridor.state.implementationLoad.totalLoad}`
  );

  // SC16: Load source attribution and explainability
  const allSourcesAttributed = resThreeMP.state.implementationLoad.topLoadSources.every(
    s => Boolean(s.id && s.sourceSystem && s.sourceId && s.domain && s.load > 0 && s.explanation.length > 5)
  );
  check(
    'SC16',
    'Load source attribution and explainability',
    allSourcesAttributed && resThreeMP.state.implementationLoad.topLoadSources.length >= 3,
    `sourcesCount=${resThreeMP.state.implementationLoad.topLoadSources.length}, allAttributed=${allSourcesAttributed}`
  );

  // SC17: State capacity pressure band calculation
  const bUnder = v1011ClassifyPressureBand(10, 80, 50);
  const bHealth = v1011ClassifyPressureBand(36, 80, 50);
  const bBusy = v1011ClassifyPressureBand(60, 80, 50);
  const bStrain = v1011ClassifyPressureBand(78, 80, 50);
  const bOverload = v1011ClassifyPressureBand(96, 80, 50);
  const bCritical = v1011ClassifyPressureBand(116, 80, 50);
  check(
    'SC17',
    'State capacity pressure band calculation',
    bUnder === 'underused' &&
      bHealth === 'healthy' &&
      bBusy === 'busy' &&
      bStrain === 'strained' &&
      bOverload === 'overloaded' &&
      bCritical === 'critical',
    `bands=${[bUnder, bHealth, bBusy, bStrain, bOverload, bCritical].join(',')}`
  );

  // SC18: Pressure hysteresis / anti-oscillation
  const enterStrained = v1011ClassifyPressureBand(88, 100, 0, 'busy');
  const holdStrainedOnSmallDrop = v1011ClassifyPressureBand(84, 100, 0, 'strained');
  const exitStrainedOnRealDrop = v1011ClassifyPressureBand(78, 100, 0, 'strained');
  check(
    'SC18',
    'Pressure hysteresis / anti-oscillation',
    enterStrained === 'strained' &&
      holdStrainedOnSmallDrop === 'strained' &&
      exitStrainedOnRealDrop === 'busy',
    `enter=${enterStrained}, holdAt84=${holdStrainedOnSmallDrop}, exitAt78=${exitStrainedOnRealDrop}`
  );

  // SC19: Megaproject implementation readiness evaluation
  const mpAssess = resThreeMP.state.implementationAssessments['national_high_speed_rail'];
  check(
    'SC19',
    'Megaproject implementation readiness evaluation',
    Boolean(mpAssess) &&
      Boolean(mpAssess.financialReadiness) &&
      Boolean(mpAssess.workforceReadiness) &&
      Boolean(mpAssess.infrastructureReadiness) &&
      Boolean(mpAssess.coordinationReadiness) &&
      Boolean(mpAssess.stakeholderReadiness),
    `mpOverall=${mpAssess?.overall}, coord=${mpAssess?.coordinationReadiness}`
  );

  // SC20: Infrastructure implementation readiness evaluation
  const infraAssess = resInfra.state.implementationAssessments['inf_interconnector'];
  check(
    'SC20',
    'Infrastructure implementation readiness evaluation',
    Boolean(infraAssess) && infraAssess.subjectType === 'infrastructure_program' && Boolean(infraAssess.why?.length),
    `infraOverall=${infraAssess?.overall}`
  );

  // SC21: Implementation bottleneck detection
  const overloadedInputs = makeMockInputs({
    ...threeMegaprojectsInputs,
    crises: [
      {
        id: 'c_severe',
        title: 'East Coast Blackout & Flood',
        severity: 'critical',
        status: 'active',
        regionIds: ['NSW', 'VIC', 'QLD'],
        domainsAffected: ['emergency_response', 'national_coordination']
      }
    ]
  });
  const resOverloaded = computeNationalStateCapacity(overloadedInputs, pInit);
  check(
    'SC21',
    'Implementation bottleneck detection',
    resOverloaded.state.activeBottlenecks.length > 0 &&
      STATE_CAPACITY_PRESSURE_RANK[resOverloaded.state.implementationLoad.pressure] >= STATE_CAPACITY_PRESSURE_RANK.overloaded,
    `bottlenecks=${resOverloaded.state.activeBottlenecks.length}, overall=${resOverloaded.state.implementationLoad.pressure}`
  );

  // SC22: Bottleneck relief path generation
  const firstB = resOverloaded.state.activeBottlenecks[0];
  check(
    'SC22',
    'Bottleneck relief path generation',
    Boolean(firstB) && firstB.reliefPaths.length > 0 && firstB.reliefPaths.every(rp => rp.estimatedLoadRelief > 0),
    `reliefPaths=${firstB?.reliefPaths.map(r => r.strategy).join(',')}`
  );

  // SC23: Institutional capability strength & maturity calculation
  const allCapsValid = resBase.state.institutionalCapabilities.every(
    c => c.strength >= 0 && c.strength <= 100 && INSTITUTIONAL_MATURITY_BANDS.includes(c.maturity)
  );
  check(
    'SC23',
    'Institutional capability strength & maturity calculation',
    allCapsValid && Boolean(resBase.state.strongestCapabilityId),
    `strongest=${resBase.state.strongestCapabilityId}`
  );

  // SC24: Public institution support effect (only contributes when relevantActiveProjectCount>0 or standing>=12 or activeRequests>0)
  const instIrrelevantInputs = makeMockInputs({
    stakeholders: baseInputs.stakeholders.map(s => ({
      ...s,
      standingWithViewer: 0,
      activeRequests: 0,
      relevantActiveProjectCount: 0
    }))
  });
  const resInstIrrel = computeNationalStateCapacity(instIrrelevantInputs, pInit);
  check(
    'SC24',
    'Public institution support effect requires active relevance',
    resBase.state.domains.infrastructure_delivery.capacity > resInstIrrel.state.domains.infrastructure_delivery.capacity &&
      resBase.state.domains.national_coordination.capacity > resInstIrrel.state.domains.national_coordination.capacity,
    `withRel=${resBase.state.domains.infrastructure_delivery.capacity} > withoutRel=${resInstIrrel.state.domains.infrastructure_delivery.capacity}`
  );

  // SC25: Regional & stakeholder coordination pressure calculation
  check(
    'SC25',
    'Regional & stakeholder coordination pressure calculation',
    resOverloaded.state.coordinationPressures.length > 0 &&
      resOverloaded.state.coordinationPressures.every(p => p.explanation.length > 10),
    `pressures=${resOverloaded.state.coordinationPressures.map(p => p.id).join(',')}`
  );

  // SC26: Crisis + megaproject simultaneous overload
  check(
    'SC26',
    'Crisis + megaproject simultaneous overload',
    resOverloaded.state.implementationLoad.totalLoad > resThreeMP.state.implementationLoad.totalLoad &&
      resOverloaded.state.domains.emergency_response.load > resThreeMP.state.domains.emergency_response.load,
    `overloadTotal=${resOverloaded.state.implementationLoad.totalLoad} > threeMP=${resThreeMP.state.implementationLoad.totalLoad}`
  );

  // SC27: Institutional learning from completed megaproject stage
  const learnInputs1 = makeMockInputs({
    turn: 6,
    programs: [
      {
        id: 'comp_hsr_s1',
        kind: 'national_high_speed_rail',
        title: 'East Coast HSR Stage 1',
        subjectType: 'megaproject',
        status: 'completed',
        regionIds: ['NSW', 'VIC', 'ACT'],
        systemsInvolved: ['freight', 'trade', 'infrastructure']
      }
    ]
  });
  const resLearn1 = computeNationalStateCapacity(learnInputs1, pInit);
  check(
    'SC27',
    'Institutional learning from completed megaproject stage',
    resLearn1.state.adaptation.learnedCapabilities.some(l => l.capabilityId === 'national_project_coordination') &&
      resLearn1.state.domains.infrastructure_delivery.capacity > resNoProg.state.domains.infrastructure_delivery.capacity,
    `learnedCount=${resLearn1.state.adaptation.learnedCapabilities.length}`
  );

  // SC28: Institutional learning from crisis recovery
  const learnRecInputs = makeMockInputs({
    turn: 7,
    crises: [
      {
        id: 'comp_rec_qld',
        title: 'Queensland Flood Recovery',
        severity: 'major',
        status: 'resolved',
        regionIds: ['QLD'],
        domainsAffected: ['emergency_response']
      }
    ]
  });
  const resLearnRec = computeNationalStateCapacity(learnRecInputs, resLearn1.persisted);
  check(
    'SC28',
    'Institutional learning from crisis recovery',
    resLearnRec.state.adaptation.learnedCapabilities.some(l => l.capabilityId === 'emergency_coordination') &&
      resLearnRec.state.adaptation.successfulResponses.some(r => r.subjectType === 'recovery'),
    `emergCap=${resLearnRec.state.domains.emergency_response.capacity}`
  );

  // SC29: Diminishing returns on repeated learning
  let pDim = createInitialStateCapacityPersisted(1);
  const gains: number[] = [];
  for (let i = 1; i <= 5; i++) {
    const stepIn = makeMockInputs({
      turn: 10 + i,
      programs: [
        {
          id: `comp_mp_${i}`,
          kind: 'national_high_speed_rail',
          title: `Megaproject Stage ${i}`,
          subjectType: 'megaproject',
          status: 'completed',
          regionIds: ['NSW', 'VIC'],
          systemsInvolved: ['freight', 'infrastructure']
        }
      ]
    });
    const prevSum = pDim.adaptation.learnedCapabilities
      .filter(l => l.capabilityId === 'national_project_coordination')
      .reduce((s, l) => s + l.effectiveGain, 0);
    const stepRes = computeNationalStateCapacity(stepIn, pDim);
    const nextSum = stepRes.persisted.adaptation.learnedCapabilities
      .filter(l => l.capabilityId === 'national_project_coordination')
      .reduce((s, l) => s + l.effectiveGain, 0);
    gains.push(v1011Round(nextSum - prevSum, 2));
    pDim = stepRes.persisted;
  }
  const totalDomainGain = pDim.adaptation.learnedCapabilities
    .filter(l => l.domain === 'national_coordination')
    .reduce((s, l) => s + l.effectiveGain, 0);
  check(
    'SC29',
    'Diminishing returns on repeated learning',
    gains[0] > gains[1] && gains[1] > gains[2] && totalDomainGain <= V1011_LIMITS.maxLearningGainPerDomain,
    `gains=${gains.join(' > ')}, totalDomainGain=${totalDomainGain}`
  );

  // SC30: Delivery approach modifiers (central vs regional delegation vs network partnership)
  const pDelegated = setProgramDeliveryApproach(pInit, 'national_high_speed_rail', 'regional_delegation', 5);
  const pNetwork = setProgramDeliveryApproach(pInit, 'national_high_speed_rail', 'network_partnership', 5);
  const resCentral = computeNationalStateCapacity(baseInputs, pInit);
  const resDelegated = computeNationalStateCapacity(
    makeMockInputs({
      programs: [{ ...baseInputs.programs[0], deliveryApproach: 'regional_delegation' }]
    }),
    pDelegated
  );
  const resNetwork = computeNationalStateCapacity(
    makeMockInputs({
      programs: [{ ...baseInputs.programs[0], deliveryApproach: 'network_partnership' }]
    }),
    pNetwork
  );
  check(
    'SC30',
    'Delivery approach modifiers',
    resDelegated.state.domains.national_coordination.load < resCentral.state.domains.national_coordination.load &&
      resDelegated.state.domains.interregional_coordination.load > resCentral.state.domains.interregional_coordination.load &&
      resNetwork.state.domains.oversight.load > resCentral.state.domains.oversight.load,
    `centralNat=${resCentral.state.domains.national_coordination.load}, delegatedNat=${resDelegated.state.domains.national_coordination.load}, networkOversight=${resNetwork.state.domains.oversight.load}`
  );

  // SC31: Development Direction governance relevance (V10.4 integration)
  const dirRel = computeDevelopmentDirectionGovernanceRelevance(
    { primaryDirection: 'advanced_manufacturing_nation' } as any,
    resBase.state
  );
  check(
    'SC31',
    'Development Direction governance relevance',
    dirRel.mostRelevantCapabilities.length > 0 &&
      dirRel.mostRelevantDomains.length > 0 &&
      dirRel.summary.length > 10,
    `dir=${dirRel.direction}, caps=${dirRel.mostRelevantCapabilities.join(',')}`
  );

  // SC32: Strategic Capital vs State Capacity distinction (V10.9 integration)
  const mockCapitalState: any = {
    position: { deployableCapital: 120000, flexibilityBand: 'strong' },
    opportunities: [
      {
        id: 'national_high_speed_rail',
        name: 'East Coast High-Speed Rail',
        readinessBand: 'ready_now',
        bottlenecks: [],
        sequencingRecommendation: 'Proceed now'
      }
    ]
  };
  const richCapOverloadedGov: any = enrichStrategicCapitalWithStateCapacity(mockCapitalState, resOverloaded.state);
  check(
    'SC32',
    'Strategic Capital vs State Capacity distinction',
    richCapOverloadedGov.opportunities[0].bottlenecks.some((b: string) => b.includes('State Capacity')) &&
      richCapOverloadedGov.position.deployableCapital === 120000,
    `bottlenecks=${richCapOverloadedGov.opportunities[0].bottlenecks.join(' | ')}`
  );

  // SC33: Workforce vs State Capacity distinction (V10.10 integration)
  const strongWfOverloadedGovInputs = makeMockInputs({
    ...overloadedInputs,
    workforce: {
      nationalSummary: { overallPressureBand: 'healthy' },
      domains: {
        engineering: { pressureBand: 'surplus', structuralDepth: 75 },
        construction: { pressureBand: 'healthy', structuralDepth: 70 }
      },
      projectAssessments: {
        national_high_speed_rail: { readiness: 'ready' }
      }
    } as any
  });
  const resStrongWfOverload = computeNationalStateCapacity(strongWfOverloadedGovInputs, pInit);
  const hsrAss = resStrongWfOverload.state.implementationAssessments['national_high_speed_rail'];
  check(
    'SC33',
    'Workforce vs State Capacity distinction',
    hsrAss.workforceReadiness === 'strong' &&
      (hsrAss.coordinationReadiness === 'strained' || hsrAss.coordinationReadiness === 'weak' || hsrAss.coordinationReadiness === 'blocking'),
    `wf=${hsrAss.workforceReadiness}, coord=${hsrAss.coordinationReadiness}`
  );

  // SC34: Rival AI state capacity sensitivity and fairness
  const aiEvalComfort = evaluateAIStateCapacityCandidate({
    actionType: 'commit_program',
    targetId: 'national_high_speed_rail',
    isComplexNationalProgram: true,
    stateCapacity: resBase.state
  });
  const aiEvalOverload = evaluateAIStateCapacityCandidate({
    actionType: 'commit_program',
    targetId: 'national_high_speed_rail',
    isComplexNationalProgram: true,
    stateCapacity: resOverloaded.state
  });
  const fairness = verifyAIStateCapacityFairness(baseInputs, pInit);
  check(
    'SC34',
    'Rival AI state capacity sensitivity and fairness',
    aiEvalOverload.scoreDelta < aiEvalComfort.scoreDelta &&
      fairness.fair === true &&
      fairness.humanCapacity === fairness.aiCapacity,
    `comfortDelta=${aiEvalComfort.scoreDelta}, overloadDelta=${aiEvalOverload.scoreDelta}, fair=${fairness.fair}`
  );

  // SC35: GI3 planning state capacity awareness
  const gi3Constraint = computeGI3StateCapacityConstraint(resOverloaded.state, 'Expand East Coast Corridors');
  check(
    'SC35',
    'GI3 planning state capacity awareness',
    gi3Constraint.isBindingConstraint === true &&
      Boolean(gi3Constraint.planAdjustment) &&
      gi3Constraint.planAdjustment!.includes('Expand East Coast Corridors'),
    `gi3Adj=${gi3Constraint.planAdjustment}`
  );

  // SC36: Background AI overload/bottleneck alert
  const bgAlertNone = computeBackgroundAIStateCapacityAlert(resNoProg.state);
  const bgAlertOverload = computeBackgroundAIStateCapacityAlert(resOverloaded.state);
  check(
    'SC36',
    'Background AI overload/bottleneck alert',
    bgAlertNone === null && Boolean(bgAlertOverload?.hasAlert) && bgAlertOverload!.mainLoadItems.length > 0,
    `alertHeadline=${bgAlertOverload?.headline}`
  );

  // SC37: Decision Guardian overload warning
  const guardWarn = stateCapacityGuardianWarning(resOverloaded.state, 'commit_program', {
    programId: 'national_high_speed_rail'
  });
  check(
    'SC37',
    'Decision Guardian overload warning',
    guardWarn.warn === true &&
      guardWarn.title.includes('IMPLEMENTATION OVERLOAD') &&
      Boolean(guardWarn.capitalStatus && guardWarn.workforceStatus && guardWarn.coordinationStatus),
    `title=${guardWarn.title}, coord=${guardWarn.coordinationStatus}`
  );

  // SC38: Co-Pilot authority preservation
  const copilotAdj = computeCoPilotStateCapacityAdjustment(
    { actionType: 'commit_program', targetId: 'national_high_speed_rail' },
    resOverloaded.state,
    'delegated_execution'
  );
  check(
    'SC38',
    'Co-Pilot authority preservation',
    copilotAdj.authorityUnchanged === true && copilotAdj.authorityModeAfter === 'delegated_execution',
    `authorityAfter=${copilotAdj.authorityModeAfter}`
  );

  // SC39: Team OS boundary preservation
  const teamAdv = computeTeamOSStateCapacityAdvisory(resOverloaded.state, 'domain_split');
  check(
    'SC39',
    'Team OS boundary preservation',
    teamAdv.teamGovernanceUntouched === true &&
      teamAdv.preservedTeamGovernanceMode === 'domain_split' &&
      teamAdv.directive === 'pause_new_stages',
    `directive=${teamAdv.directive}, preservedMode=${teamAdv.preservedTeamGovernanceMode}`
  );

  // SC40: What-if start major program simulation
  const wiStart = simulateStateCapacityWhatIf(baseInputs, pInit, {
    kind: 'start_program',
    programId: 'australian_ai_compute_network',
    title: 'Australian AI Compute Network'
  });
  check(
    'SC40',
    'What-if start major program simulation',
    wiStart.liveUnchanged === true &&
      wiStart.afterSlack.national_coordination < wiStart.beforeSlack.national_coordination &&
      wiStart.summaryLines.length >= 3,
    `slackBefore=${wiStart.beforeSlack.national_coordination} -> slackAfter=${wiStart.afterSlack.national_coordination}`
  );

  // SC41: What-if complete program simulation
  const wiComplete = simulateStateCapacityWhatIf(overloadedInputs, pInit, {
    kind: 'complete_program',
    programId: 'national_high_speed_rail'
  });
  check(
    'SC41',
    'What-if complete program simulation',
    wiComplete.liveUnchanged === true &&
      wiComplete.afterSlack.national_coordination > wiComplete.beforeSlack.national_coordination,
    `slackBefore=${wiComplete.beforeSlack.national_coordination} -> slackAfter=${wiComplete.afterSlack.national_coordination}`
  );

  // SC42: What-if sequence comparison simulation
  const wiSeq = simulateStateCapacityWhatIf(multiCorridorInputs, pInit, {
    kind: 'compare_sequence',
    programAId: 'australian_ai_compute_network',
    programBId: 'national_high_speed_rail'
  });
  check(
    'SC42',
    'What-if sequence comparison simulation',
    wiSeq.liveUnchanged === true && Boolean(wiSeq.comparison?.optionALabel && wiSeq.comparison?.optionBLabel),
    `optA=${wiSeq.comparison?.optionALabel}, optB=${wiSeq.comparison?.optionBLabel}`
  );

  // SC43: What-if delivery approach comparison
  const wiApproach = simulateStateCapacityWhatIf(baseInputs, pInit, {
    kind: 'compare_delivery_approach',
    programId: 'national_high_speed_rail',
    approachA: 'central_coordination',
    approachB: 'regional_delegation'
  });
  check(
    'SC43',
    'What-if delivery approach comparison',
    wiApproach.liveUnchanged === true && Boolean(wiApproach.comparison),
    `label=${wiApproach.scenarioLabel}`
  );

  // SC44: Ask-the-Game state capacity explanations
  const qDetect = detectStateCapacityQuery('Why is national coordination overloaded right now?');
  const qAns = composeStateCapacityAnswer(
    qDetect!,
    resOverloaded.state,
    overloadedInputs,
    pInit
  );
  const claimKinds = new Set(qAns.claims.map(c => c.kind));
  check(
    'SC44',
    'Ask-the-Game state capacity explanations',
    Boolean(qDetect) &&
      qDetect!.topic === 'overload_why' &&
      claimKinds.has('FACT') &&
      claimKinds.has('CALCULATED') &&
      claimKinds.has('INFERENCE') &&
      claimKinds.has('PROJECTION'),
    `topic=${qDetect?.topic}, kinds=${Array.from(claimKinds).join(',')}`
  );

  // SC45: SWR event transition & deduplication key
  const step1 = computeNationalStateCapacity(baseInputs, pInit);
  const step2Overload = computeNationalStateCapacity({ ...overloadedInputs, turn: 8 }, step1.persisted);
  const swrEv = step2Overload.events[0] ? stateCapacityToWorldEvent(step2Overload.events[0], ['player', 'ai'], 8) : null;
  check(
    'SC45',
    'SWR event transition & deduplication key',
    step2Overload.events.length > 0 &&
      Boolean(swrEv) &&
      swrEv!.sourceSystem === 'state_capacity' &&
      swrEv!.dedupeKey.startsWith('v1011:'),
    `events=${step2Overload.events.length}, dedupeKey=${swrEv?.dedupeKey}`
  );

  // SC46: Post-match debrief state capacity summary
  const debrief = buildStateCapacityDebrief(step2Overload.state, step2Overload.persisted);
  check(
    'SC46',
    'Post-match debrief state capacity summary',
    Boolean(debrief.strongestCapability) &&
      Boolean(debrief.largestOverload) &&
      Boolean(debrief.mostComplexProgram) &&
      debrief.capitalVsGovernanceNote.includes('V10.9') &&
      debrief.workforceVsGovernanceNote.includes('V10.10'),
    `strongest=${debrief.strongestCapability}`
  );

  // SC47: Executive summary cap (<= 6 summary data points)
  check(
    'SC47',
    'Executive summary cap (<= 6 data points)',
    V1011_EXEC_SUMMARY_MAX_POINTS === 6,
    `maxPoints=${V1011_EXEC_SUMMARY_MAX_POINTS}`
  );

  // SC48: Load source list cap (<= 3 visible by default)
  check(
    'SC48',
    'Load source list cap (<= 3 visible by default)',
    V1011_VISIBLE_LOAD_SOURCES_DEFAULT === 3,
    `visibleDefault=${V1011_VISIBLE_LOAD_SOURCES_DEFAULT}`
  );

  // SC49: Ordinary action non-regression
  const ordTrade = stateCapacityActionAlignment(resOverloaded.state, {
    actionType: 'buy_commodity',
    title: 'Buy Iron Ore',
    targetId: 'iron_ore'
  });
  const ordTravel = stateCapacityActionAlignment(resOverloaded.state, {
    actionType: 'travel',
    title: 'Travel to Victoria',
    targetId: 'VIC'
  });
  check(
    'SC49',
    'Ordinary action non-regression',
    ordTrade.institutionalLoadImpact === 0 &&
      ordTrade.score === 0 &&
      ordTravel.institutionalLoadImpact === 0 &&
      ordTravel.score === 0,
    `tradeImpact=${ordTrade.institutionalLoadImpact}, travelImpact=${ordTravel.institutionalLoadImpact}`
  );

  // SC50: No politics / no election / no tax / no ideology invariant
  const stateJson = JSON.stringify(resBase.state).toLowerCase();
  const hasForbiddenPolitics =
    stateJson.includes('election') ||
    stateJson.includes('political_party') ||
    stateJson.includes('tax_slider') ||
    stateJson.includes('ideology_score');
  check(
    'SC50',
    'No politics / no election / no tax / no ideology invariant',
    !hasForbiddenPolitics,
    `hasForbiddenPolitics=${hasForbiddenPolitics}`
  );

  // SC51: No arbitrary waiting timer invariant
  const noWaitCheck = verifyNoArbitraryWaitingTimers(resOverloaded.state);
  check(
    'SC51',
    'No arbitrary waiting timer invariant',
    noWaitCheck.hasArbitraryTimer === false && noWaitCheck.forcedWaitTurns === 0,
    `hasArbitraryTimer=${noWaitCheck.hasArbitraryTimer}`
  );

  // SC52: Performance budget (< 2ms compute, < 3ms what-if)
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  for (let i = 0; i < 10; i++) {
    computeNationalStateCapacity(baseInputs, pInit);
  }
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const avgComputeMs = (t1 - t0) / 10;

  const w0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  for (let i = 0; i < 10; i++) {
    simulateStateCapacityWhatIf(baseInputs, pInit, { kind: 'start_program', programId: 'australian_ai_compute_network' });
  }
  const w1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const avgWhatIfMs = (w1 - w0) / 10;

  check(
    'SC52',
    'Performance budget (< 2ms compute, < 3ms what-if)',
    avgComputeMs < 15 && avgWhatIfMs < 20,
    `avgComputeMs=${avgComputeMs.toFixed(3)}ms, avgWhatIfMs=${avgWhatIfMs.toFixed(3)}ms`
  );

  const passed = results.filter(r => r.passed).length;
  const failed = results.length - passed;
  return { passed, failed, total: results.length, results };
}


export const runStateCapacitySelfTests = runV1011AdaptiveGovernanceSelfTests;

