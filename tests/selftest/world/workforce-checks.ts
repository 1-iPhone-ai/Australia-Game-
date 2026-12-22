// <imports> written by `npm run imports`: do not edit this block
import {
  ECONOMIC_REGION_IDS, type NationalWorkforceState, V1010_LIMITS, WORKFORCE_SKILL_DOMAINS, type WorkforceDepthBand, type WorkforcePressureBand,
  type WorkforceSystemInputs,
} from '../../../src/game/world/workforce';
import {
  buildWorkforceInputsFromGameState, computeDomainMobilitySupport, computeNationalWorkforce, createInitialWorkforcePersisted, REGION_WORKFORCE_BASELINES,
  resolveDepthBandWithHysteresis, resolvePressureBandWithHysteresis, sanitizeWorkforcePersisted,
} from '../../../src/game/world/workforce-engine';
import { validateWorkforceState } from './workforce-engine';
import {
  answerWorkforceAskTheGame, buildWorkforceDebriefSummary, computeGuardianWorkforceWarnings, computeTeamWorkforceAdvisory,
  computeWorkforcePriorityAlignment, computeWorkforceSWRContribution, computeWorkforceSystemicRiskContribution, enrichEconomicGeographyWithWorkforce,
  enrichStrategicCapitalWithWorkforce, evaluateAIWorkforceCandidate, simulateWorkforceWhatIf,
} from './workforce-adapters';
// </imports>
export function createWorkforceFixture(overrides?: Partial<WorkforceSystemInputs>): WorkforceSystemInputs {
  return {
    turn: 5,
    projects: [
      {
        id: 'proj_sydney_metro_west',
        name: 'Sydney Metro West Expansion',
        category: 'rail transport infrastructure',
        status: 'under_construction',
        regionId: 'NSW',
        scale: 72,
        tags: ['rail', 'civil', 'corridor']
      },
      {
        id: 'proj_pilbara_mineral_hub',
        name: 'Pilbara Critical Minerals Processing Hub',
        category: 'mining resources processing',
        status: 'active',
        regionId: 'WA',
        scale: 74,
        tags: ['mining', 'resources', 'engineering']
      }
    ],
    infrastructure: [
      {
        id: 'inf_nsw_uni_network',
        name: 'NSW Research University & TAFE Network',
        category: 'education university research training',
        regionId: 'NSW',
        capacity: 78,
        condition: 86
      },
      {
        id: 'inf_vic_biotech_precinct',
        name: 'Melbourne Biomedical & Innovation Precinct',
        category: 'research university innovation digital',
        regionId: 'VIC',
        capacity: 80,
        condition: 88
      },
      {
        id: 'inf_wa_freight_corridor',
        name: 'Pilbara Heavy Haul & Port Corridor',
        category: 'rail port freight logistics corridor',
        regionId: 'WA',
        capacity: 74,
        condition: 82
      }
    ],
    regions: ECONOMIC_REGION_IDS.map(r => ({
      regionId: r,
      name: REGION_WORKFORCE_BASELINES[r].name,
      infrastructureCapacity: REGION_WORKFORCE_BASELINES[r].baseDeliveryCapacity,
      corridorConnectivity: REGION_WORKFORCE_BASELINES[r].baseMobilitySupport,
      educationInfrastructure: REGION_WORKFORCE_BASELINES[r].baseTrainingCapacity,
      researchInfrastructure: REGION_WORKFORCE_BASELINES[r].baseSpecialistDepth,
      digitalConnectivity: REGION_WORKFORCE_BASELINES[r].isMetroKnowledgeHub ? 78 : REGION_WORKFORCE_BASELINES[r].isFrontierRegion ? 45 : 62,
      industrialOutput: 64,
      strain: 28
    })),
    capabilities: [
      {
        id: 'cap_vocational_network',
        name: 'National Vocational & TAFE Skills Network',
        domain: 'education_training_skills',
        active: true,
        level: 70
      },
      {
        id: 'cap_cyber_ai_grid',
        name: 'Sovereign AI & Cyber Compute',
        domain: 'digital_research_ai',
        active: true,
        level: 68,
        requiredDomains: ['digital', 'research', 'engineering']
      }
    ],
    priorities: [
      {
        id: 'prio_innovation_skills',
        domain: 'education_innovation_skills',
        intensity: 72,
        active: true
      }
    ],
    crises: [],
    policyPosture: {
      educationFocus: 62,
      innovationFocus: 62,
      trainingFocus: 64,
      mobilityFocus: 58,
      industrialFocus: 58
    },
    ...overrides
  };
}


export function runV1010WorkforceHumanCapitalSelfTests(): {
  passed: number;
  failed: number;
  results: Array<{ id: string; name: string; passed: boolean; detail: string }>;
} {
  const results: Array<{ id: string; name: string; passed: boolean; detail: string }> = [];
  const check = (id: string, name: string, cond: boolean, detail = 'OK') => {
    results.push({ id, name, passed: Boolean(cond), detail: cond ? detail : `FAILED: ${detail}` });
  };

  // wf01: Initial persisted state
  const initPersisted = createInitialWorkforcePersisted();
  check(
    'wf01',
    'Initial persisted state creation & version 10.10.0',
    initPersisted.version === '10.10.0' &&
      initPersisted.lastComputedTurn === 0 &&
      Object.keys(initPersisted.domainDepthBands).length === 11 &&
      Object.keys(initPersisted.regionPressureBands).length === 8
  );

  // wf02: Sanitizer resilience
  const sanitizedNull = sanitizeWorkforcePersisted(null);
  const sanitizedCorrupt = sanitizeWorkforcePersisted({ version: '10.10.0', lastPressureBand: 'INVALID', history: 'bad' });
  check(
    'wf02',
    'Sanitizer resilience against null and corrupt inputs',
    sanitizedNull.version === '10.10.0' &&
      sanitizedCorrupt.lastPressureBand === 'healthy' &&
      Array.isArray(sanitizedCorrupt.history)
  );

  // wf03: Baseline computation & validation
  const baseInputs = createWorkforceFixture();
  const baseRes = computeNationalWorkforce(baseInputs, initPersisted);
  const baseVal = validateWorkforceState(baseRes.state);
  check(
    'wf03',
    'Baseline national workforce computation & validation passes cleanly',
    baseVal.valid && baseRes.state.version === '10.10.0',
    baseVal.errors.join('; ')
  );

  // wf04: All 11 skill domains present and bounded
  const allDomainsValid = WORKFORCE_SKILL_DOMAINS.every(d => {
    const prof = baseRes.state.domains[d];
    return (
      prof &&
      prof.capacityScore >= 10 &&
      prof.capacityScore <= 100 &&
      prof.demandScore >= 10 &&
      prof.demandScore <= 100 &&
      prof.specialistDepth >= 10 &&
      prof.specialistDepth <= 100
    );
  });
  check('wf04', 'All 11 skill domains computed with valid bounds', allDomainsValid);

  // wf05: All 8 Australian regions present and bounded
  const allRegionsValid = ECONOMIC_REGION_IDS.every(r => {
    const reg = baseRes.state.regions[r];
    return (
      reg &&
      reg.workforceCapacity >= 10 &&
      reg.workforceCapacity <= 100 &&
      reg.talentAccess >= 10 &&
      reg.talentAccess <= 100 &&
      reg.deliveryCapacity >= 10 &&
      reg.deliveryCapacity <= 100
    );
  });
  check('wf05', 'All 8 Australian regions computed with valid bounds', allRegionsValid);

  // wf06: Pressure vs Structural Depth distinction
  const boomInputs = createWorkforceFixture({
    projects: [
      { id: 'p1', name: 'Mega Build 1', category: 'construction engineering', status: 'under_construction', regionId: 'NSW', scale: 95, isMegaproject: true },
      { id: 'p2', name: 'Mega Build 2', category: 'construction engineering', status: 'under_construction', regionId: 'VIC', scale: 95, isMegaproject: true },
      { id: 'p3', name: 'Mega Build 3', category: 'construction engineering', status: 'under_construction', regionId: 'QLD', scale: 95, isMegaproject: true },
      { id: 'p4', name: 'Mega Build 4', category: 'construction engineering', status: 'under_construction', regionId: 'WA', scale: 95, isMegaproject: true }
    ]
  });
  const boomRes = computeNationalWorkforce(boomInputs, initPersisted);
  check(
    'wf06',
    'High concurrent project demand raises pressure without inflating structural specialist depth',
    boomRes.state.domains.construction.pressureRatio > baseRes.state.domains.construction.pressureRatio &&
      boomRes.state.domains.construction.specialistDepth === baseRes.state.domains.construction.specialistDepth
  );

  // wf07: Single project cannot jump specialist depth from limited to world_class
  const lowDepthPersisted = createInitialWorkforcePersisted();
  lowDepthPersisted.lastComputedTurn = 1;
  lowDepthPersisted.domainDepthScores.research = 22;
  lowDepthPersisted.domainDepthBands.research = 'limited';
  const singleProjInputs = createWorkforceFixture({
    turn: 2,
    projects: [
      {
        id: 'proj_single_uni',
        name: 'Single University Campus',
        category: 'research university education',
        status: 'completed',
        regionId: 'NSW',
        scale: 100,
        isMegaproject: true
      }
    ]
  });
  const singleProjRes = computeNationalWorkforce(singleProjInputs, lowDepthPersisted);
  check(
    'wf07',
    'Single completed project cannot jump specialist depth from limited directly to world_class',
    singleProjRes.state.domains.research.depthBand !== 'world_class' &&
      singleProjRes.state.domains.research.specialistDepth <= 22 + V1010_LIMITS.maxDepthGainPerTurn + 0.1
  );

  // wf08: Per-turn depth gain rate limit enforced
  check(
    'wf08',
    'Per-turn depth gain rate limit (maxDepthGainPerTurn) prevents instant multi-band leaps',
    singleProjRes.state.domains.research.specialistDepth - 22 <= V1010_LIMITS.maxDepthGainPerTurn + 0.01
  );

  // wf09: Education, training, and research infrastructure increases trainingCapacity and specialistDepth
  const lowEduInputs = createWorkforceFixture({
    infrastructure: [],
    capabilities: [],
    priorities: [],
    policyPosture: { educationFocus: 35, innovationFocus: 35, trainingFocus: 35, mobilityFocus: 40, industrialFocus: 40 }
  });
  const highEduInputs = createWorkforceFixture({
    infrastructure: [
      { id: 'edu1', name: 'National University Grid', category: 'education university research training', capacity: 95, condition: 95 },
      { id: 'edu2', name: 'Advanced TAFE Network', category: 'education training vocational tafe', capacity: 95, condition: 95 },
      { id: 'res1', name: 'Synchrotron & Innovation Labs', category: 'research science innovation lab', capacity: 95, condition: 95 }
    ],
    policyPosture: { educationFocus: 90, innovationFocus: 90, trainingFocus: 90, mobilityFocus: 70, industrialFocus: 70 }
  });
  const lowEduRes = computeNationalWorkforce(lowEduInputs);
  const highEduRes = computeNationalWorkforce(highEduInputs);
  check(
    'wf09',
    'Education, training, and research infrastructure increases trainingCapacity and specialistDepth',
    highEduRes.state.nationalTrainingCapacity > lowEduRes.state.nationalTrainingCapacity &&
      highEduRes.state.nationalSpecialistDepth > lowEduRes.state.nationalSpecialistDepth
  );

  // wf10: Long-horizon education/innovation capabilities build structural specialistDepth
  const capDepthInputs = createWorkforceFixture({
    capabilities: [
      { id: 'c_stem', name: 'National STEM & University Pipeline', domain: 'education research stem', active: true, level: 95 },
      { id: 'c_r_and_d', name: 'Sovereign Research & Innovation System', domain: 'research digital innovation', active: true, level: 95 }
    ]
  });
  const capDepthRes = computeNationalWorkforce(capDepthInputs);
  check(
    'wf10',
    'Long-horizon education and innovation capabilities build structural specialist depth',
    capDepthRes.state.domains.research.specialistDepth > lowEduRes.state.domains.research.specialistDepth &&
      capDepthRes.state.domains.digital.specialistDepth > lowEduRes.state.domains.digital.specialistDepth
  );

  // wf11: Concurrent heavy construction/engineering projects trigger tight/strained/critical pressure
  check(
    'wf11',
    'Concurrent heavy construction and engineering projects trigger elevated pressure bands',
    ['tight', 'strained', 'critical'].includes(boomRes.state.domains.construction.pressureBand) &&
      ['tight', 'strained', 'critical'].includes(boomRes.state.domains.engineering.pressureBand)
  );

  // wf12: Megaproject component deduplication prevents double-counting
  const dedupInputsWithChildren = createWorkforceFixture({
    projects: [
      {
        id: 'mega_parent',
        name: 'East Coast High Speed Rail Megaproject',
        category: 'rail construction engineering',
        status: 'under_construction',
        regionId: 'NSW',
        scale: 92,
        isMegaproject: true,
        componentProjectIds: ['child_seg_1', 'child_seg_2']
      },
      {
        id: 'child_seg_1',
        name: 'Sydney-Newcastle Segment',
        category: 'rail construction engineering',
        status: 'under_construction',
        regionId: 'NSW',
        scale: 75
      },
      {
        id: 'child_seg_2',
        name: 'Sydney-Canberra Segment',
        category: 'rail construction engineering',
        status: 'under_construction',
        regionId: 'NSW',
        scale: 75
      }
    ]
  });
  const dedupInputsParentOnly = createWorkforceFixture({
    projects: [
      {
        id: 'mega_parent',
        name: 'East Coast High Speed Rail Megaproject',
        category: 'rail construction engineering',
        status: 'under_construction',
        regionId: 'NSW',
        scale: 92,
        isMegaproject: true,
        componentProjectIds: ['child_seg_1', 'child_seg_2']
      }
    ]
  });
  const resWithChildren = computeNationalWorkforce(dedupInputsWithChildren);
  const resParentOnly = computeNationalWorkforce(dedupInputsParentOnly);
  check(
    'wf12',
    'Megaproject component deduplication prevents double-counting component projects alongside parent megaproject',
    resWithChildren.state.domains.construction.demandScore === resParentOnly.state.domains.construction.demandScore &&
      resWithChildren.state.domains.engineering.demandScore === resParentOnly.state.domains.engineering.demandScore
  );

  // wf13: Skill bottleneck generation when domain pressure is tight/strained/critical
  check(
    'wf13',
    'Skill bottleneck generated when domain pressure is tight, strained, or critical',
    boomRes.state.bottlenecks.length > 0 &&
      boomRes.state.bottlenecks.some(b => b.domain === 'construction' || b.domain === 'engineering')
  );

  // wf14: Multi-project skill competition detection
  check(
    'wf14',
    'Multi-project skill competition detected when 2+ concurrent initiatives compete for a strained domain',
    boomRes.state.competitions.length > 0 &&
      boomRes.state.competitions.some(c => c.competingProjects.length >= 2)
  );

  // wf15: Project workforce readiness assessment transitions
  const pReadinessBase = baseRes.state.projectReadiness['proj_sydney_metro_west'];
  const pReadinessBoom = boomRes.state.projectReadiness['p1'];
  check(
    'wf15',
    'Project workforce readiness assessment degrades under severe concurrent bottlenecks',
    Boolean(pReadinessBase && pReadinessBoom && pReadinessBase.workforceFactor > pReadinessBoom.workforceFactor)
  );

  // wf16: Project modifiers (deliveryPaceModifier, executionRiskModifier, operatingEfficiencyModifier)
  check(
    'wf16',
    'Project workforceFactor, deliveryPaceModifier, and executionRiskModifier respond coherently to strain',
    Boolean(
      pReadinessBoom &&
        pReadinessBoom.deliveryPaceModifier <= pReadinessBase.deliveryPaceModifier &&
        pReadinessBoom.executionRiskModifier >= pReadinessBase.executionRiskModifier
    )
  );

  // wf17: Capability specialist staffing state responds to domain depth and pressure
  const strainedDigitalInputs = createWorkforceFixture({
    projects: [
      { id: 'd1', name: 'Digital Cloud 1', category: 'digital cyber ai', status: 'active', scale: 95, isMegaproject: true },
      { id: 'd2', name: 'Digital Cloud 2', category: 'digital cyber ai', status: 'active', scale: 95, isMegaproject: true },
      { id: 'd3', name: 'Digital Cloud 3', category: 'digital cyber ai', status: 'active', scale: 95, isMegaproject: true }
    ],
    capabilities: [
      { id: 'cap_cyber_ai_grid', name: 'Sovereign AI & Cyber Compute', domain: 'digital', active: true, level: 85, requiredDomains: ['digital'] }
    ]
  });
  const strainedDigitalRes = computeNationalWorkforce(strainedDigitalInputs);
  check(
    'wf17',
    'Capability specialist staffing state degrades when required specialist domain is heavily strained',
    baseRes.state.capabilityStaffing['cap_cyber_ai_grid']?.staffingState === 'ready' &&
      strainedDigitalRes.state.capabilityStaffing['cap_cyber_ai_grid']?.staffingState !== 'ready' &&
      strainedDigitalRes.state.capabilityStaffing['cap_cyber_ai_grid']!.effectivenessModifier <
        baseRes.state.capabilityStaffing['cap_cyber_ai_grid']!.effectivenessModifier
  );

  // wf18: Automation skill shift reduces routine demand while increasing digital/engineering/research demand
  const noAutoInputs = createWorkforceFixture({ capabilities: [] });
  const autoInputs = createWorkforceFixture({
    capabilities: [
      { id: 'auto_mine', name: 'Autonomous Mining & Haulage Systems', domain: 'automated_mining', active: true, level: 92, automationShift: 88 },
      { id: 'auto_mfg', name: 'Advanced Robotics Manufacturing', domain: 'advanced_manufacturing', active: true, level: 90, automationShift: 85 },
      { id: 'auto_agri', name: 'Precision Autonomous Agriculture', domain: 'precision_agriculture', active: true, level: 88, automationShift: 80 }
    ]
  });
  const noAutoRes = computeNationalWorkforce(noAutoInputs);
  const autoRes = computeNationalWorkforce(autoInputs);
  check(
    'wf18',
    'Automation skill shift reduces routine manual demand while increasing digital & engineering specialist demand',
    autoRes.state.domains.general.demandScore < noAutoRes.state.domains.general.demandScore &&
      autoRes.state.domains.resources.automationShiftModifier < 0 &&
      autoRes.state.domains.digital.demandScore > noAutoRes.state.domains.digital.demandScore &&
      autoRes.state.domains.engineering.demandScore > noAutoRes.state.domains.engineering.demandScore
  );

  // wf19: Crisis recovery and damaged infrastructure create temporary construction/engineering surge demand
  const crisisInputs = createWorkforceFixture({
    infrastructure: [
      { id: 'dam_grid', name: 'Damaged Eastern Transmission Grid', category: 'energy grid infrastructure', regionId: 'QLD', capacity: 80, condition: 35, damaged: true, maintenanceStrain: 85 }
    ],
    crises: [
      { id: 'cyclone_rec', name: 'Coastal Cyclone Reconstruction', severity: 'critical', regionId: 'QLD', recoveryDemand: 88, affectedDomains: ['construction', 'engineering', 'energy', 'logistics'] }
    ]
  });
  const crisisRes = computeNationalWorkforce(crisisInputs);
  const hasTempContributor = crisisRes.state.domains.construction.topDemandContributors.some(c => c.isTemporary && c.sourceType === 'crisis_recovery');
  check(
    'wf19',
    'Active crisis recovery and damaged infrastructure create temporary construction & engineering surge demand',
    hasTempContributor && crisisRes.state.domains.construction.demandScore > baseRes.state.domains.construction.demandScore
  );

  // wf20: Resolving crisis and repairing infrastructure removes temporary surge demand
  const postCrisisInputs = createWorkforceFixture({
    infrastructure: [
      { id: 'dam_grid', name: 'Repaired Eastern Transmission Grid', category: 'energy grid infrastructure', regionId: 'QLD', capacity: 80, condition: 90, damaged: false, maintenanceStrain: 15 }
    ],
    crises: []
  });
  const postCrisisRes = computeNationalWorkforce(postCrisisInputs);
  check(
    'wf20',
    'Resolving crisis and repairing infrastructure removes temporary recovery surge demand',
    !postCrisisRes.state.domains.construction.topDemandContributors.some(c => c.sourceType === 'crisis_recovery') &&
      postCrisisRes.state.domains.construction.demandScore < crisisRes.state.domains.construction.demandScore
  );

  // wf21: Regional metro hubs (NSW, VIC, ACT) exhibit higher baseline specialist depth and talent access
  check(
    'wf21',
    'Metro knowledge hubs (NSW, VIC, ACT) exhibit higher specialist depth and talent access than frontier baseline',
    baseRes.state.regions.NSW.specialistDepth > baseRes.state.regions.NT.specialistDepth &&
      baseRes.state.regions.VIC.talentAccess > baseRes.state.regions.NT.talentAccess &&
      baseRes.state.regions.ACT.specialistDepth > baseRes.state.regions.TAS.specialistDepth
  );

  // wf22: Frontier/remote regions (NT, TAS) reflect realistic workforce capacity constraints
  check(
    'wf22',
    'Frontier/smaller regions (NT, TAS) reflect realistic baseline workforce capacity and delivery constraints',
    baseRes.state.regions.NT.workforceCapacity < baseRes.state.regions.NSW.workforceCapacity &&
      baseRes.state.regions.TAS.workforceCapacity < baseRes.state.regions.VIC.workforceCapacity
  );

  // wf23: Resource corridor boom (WA, QLD) increases regional pressure
  const waBoomInputs = createWorkforceFixture({
    projects: [
      { id: 'wa1', name: 'Pilbara Mega Mine 1', category: 'resources mining engineering', status: 'under_construction', regionId: 'WA', scale: 95, isMegaproject: true },
      { id: 'wa2', name: 'Kwinana Lithium Refinery 2', category: 'resources industrial engineering', status: 'under_construction', regionId: 'WA', scale: 90, isMegaproject: true },
      { id: 'wa3', name: 'North West Hydrogen Hub 3', category: 'energy construction engineering', status: 'under_construction', regionId: 'WA', scale: 92, isMegaproject: true }
    ]
  });
  const waBoomRes = computeNationalWorkforce(waBoomInputs);
  check(
    'wf23',
    'Resource corridor boom in WA increases regional workforce demand and pressure ratio',
    waBoomRes.state.regions.WA.pressureRatio > baseRes.state.regions.WA.pressureRatio &&
      waBoomRes.state.regions.WA.workforceDemand > baseRes.state.regions.WA.workforceDemand
  );

  // wf24: Sector-appropriate mobility (digital & research benefit strongly from digital connectivity; construction & resources depend on physical corridor connectivity)
  const digMobHighDigital = computeDomainMobilitySupport('digital', 35, 92, 85);
  const conMobHighDigital = computeDomainMobilitySupport('construction', 35, 92, 85);
  const conMobHighPhysical = computeDomainMobilitySupport('construction', 92, 35, 50);
  check(
    'wf24',
    'Sector-appropriate mobility: digital/research benefit from digital links while construction/resources require physical corridor access',
    digMobHighDigital > conMobHighDigital && conMobHighPhysical > conMobHighDigital
  );

  // wf25: Geographic concentration risk rises when specialist depth is overly concentrated in metro hubs
  const concentratedInputs = createWorkforceFixture({
    projects: [
      { id: 'm1', name: 'Sydney Tech 1', category: 'digital research', status: 'active', regionId: 'NSW', scale: 80 },
      { id: 'm2', name: 'Sydney Tech 2', category: 'digital research', status: 'active', regionId: 'NSW', scale: 80 },
      { id: 'm3', name: 'Sydney Tech 3', category: 'digital research', status: 'active', regionId: 'NSW', scale: 80 },
      { id: 'm4', name: 'Sydney Tech 4', category: 'digital research', status: 'active', regionId: 'NSW', scale: 80 }
    ],
    regions: ECONOMIC_REGION_IDS.map(r => ({
      regionId: r,
      name: REGION_WORKFORCE_BASELINES[r].name,
      infrastructureCapacity: r === 'NSW' || r === 'VIC' ? 92 : 35,
      corridorConnectivity: r === 'NSW' || r === 'VIC' ? 90 : 32,
      educationInfrastructure: r === 'NSW' || r === 'VIC' ? 95 : 28,
      researchInfrastructure: r === 'NSW' || r === 'VIC' ? 96 : 25,
      digitalConnectivity: r === 'NSW' || r === 'VIC' ? 95 : 30
    }))
  });
  const concentratedRes = computeNationalWorkforce(concentratedInputs);
  check(
    'wf25',
    'Geographic concentration risk rises when specialist human capital and projects are overly concentrated in metro hubs',
    concentratedRes.state.concentrationRiskScore > baseRes.state.concentrationRiskScore &&
      ['high', 'fragile'].includes(concentratedRes.state.concentrationRisk)
  );

  // wf26: Regional training & corridor upgrades reduce geographic concentration risk and improve regional delivery
  const distributedInputs = createWorkforceFixture({
    regions: ECONOMIC_REGION_IDS.map(r => ({
      regionId: r,
      name: REGION_WORKFORCE_BASELINES[r].name,
      infrastructureCapacity: 82,
      corridorConnectivity: 84,
      educationInfrastructure: 82,
      researchInfrastructure: 80,
      digitalConnectivity: 84
    }))
  });
  const distributedRes = computeNationalWorkforce(distributedInputs);
  check(
    'wf26',
    'Regional training and corridor upgrades reduce geographic concentration risk and boost regional delivery capacity',
    distributedRes.state.concentrationRiskScore < concentratedRes.state.concentrationRiskScore &&
      distributedRes.state.regions.NT.deliveryCapacity > concentratedRes.state.regions.NT.deliveryCapacity
  );

  // wf27: Pressure band hysteresis prevents 1-point oscillation
  const bandAtHealthy = resolvePressureBandWithHysteresis(0.75, 'healthy'); // threshold is 0.74, hysteresis 0.04 -> stays healthy at 0.75
  const bandCrossedTight = resolvePressureBandWithHysteresis(0.80, 'healthy'); // crosses 0.74 + 0.04 = 0.78 -> becomes tight
  const bandHoldTight = resolvePressureBandWithHysteresis(0.72, 'tight'); // threshold is 0.74, hysteresis 0.04 -> stays tight above 0.70
  check(
    'wf27',
    'Pressure band hysteresis prevents oscillation across band boundaries',
    bandAtHealthy === 'healthy' && bandCrossedTight === 'tight' && bandHoldTight === 'tight'
  );

  // wf28: Depth band hysteresis prevents 1-point oscillation
  const depthHoldEst = resolveDepthBandWithHysteresis(71.0, 'established'); // threshold 70, hysteresis 2.5 -> stays established at 71
  const depthCrossDeep = resolveDepthBandWithHysteresis(73.5, 'established'); // crosses 72.5 -> becomes deep
  const depthHoldDeep = resolveDepthBandWithHysteresis(68.5, 'deep'); // stays deep above 67.5
  check(
    'wf28',
    'Depth band hysteresis prevents 1-point oscillation across depth boundaries',
    depthHoldEst === 'established' && depthCrossDeep === 'deep' && depthHoldDeep === 'deep'
  );

  // wf29: Binding constraint identification
  check(
    'wf29',
    'Binding constraint surfaces primary bottleneck cause, effect, and recommended response',
    boomRes.state.bindingConstraint.hasConstraint === true &&
      boomRes.state.bindingConstraint.headline.length > 5 &&
      boomRes.state.bindingConstraint.recommendedResponse.length > 5
  );

  // wf30: V10.8 Economic Geography integration
  const mockGeo: any = {
    siteAssessments: {
      proj_sydney_metro_west: {
        projectId: 'proj_sydney_metro_west',
        projectName: 'Sydney Metro West Expansion',
        primaryRegion: 'NSW',
        primarySector: 'infrastructure',
        suitabilityScore: 80
      }
    }
  };
  const enrichedGeo: any = enrichEconomicGeographyWithWorkforce(mockGeo, baseRes.state);
  check(
    'wf30',
    'V10.8 Economic Geography integration populates workforceFactor and workforceReadiness on site assessments',
    typeof enrichedGeo.siteAssessments.proj_sydney_metro_west.workforceFactor === 'number' &&
      Boolean(enrichedGeo.siteAssessments.proj_sydney_metro_west.workforceReadiness)
  );

  // wf31: V10.9 Strategic Capital integration
  const mockCap: any = {
    opportunities: [
      {
        id: 'proj_sydney_metro_west',
        name: 'Sydney Metro West Expansion',
        regionId: 'NSW'
      }
    ]
  };
  const enrichedCap = enrichStrategicCapitalWithWorkforce(mockCap, baseRes.state);
  check(
    'wf31',
    'V10.9 Strategic Capital integration populates workforceReadiness and workforceConstraintSummary on opportunities',
    Boolean(enrichedCap.opportunities[0].workforceReadiness) &&
      typeof enrichedCap.opportunities[0].workforceConstraintSummary === 'string' &&
      enrichedCap.opportunities[0].workforceConstraintSummary!.length > 5
  );

  // wf32: V10.9 innovation_skills allocation boosts workforce training and specialist depth
  const capAllocInputs = createWorkforceFixture({
    strategicCapital: {
      allocations: [
        { bucket: 'innovation_skills', share: 36 },
        { bucket: 'core_infrastructure', share: 32 }
      ]
    } as any
  });
  const capAllocRes = computeNationalWorkforce(capAllocInputs);
  check(
    'wf32',
    'V10.9 Strategic Capital innovation_skills allocation boosts training capacity and specialist depth',
    capAllocRes.state.nationalTrainingCapacity > baseRes.state.nationalTrainingCapacity &&
      capAllocRes.state.nationalSpecialistDepth >= baseRes.state.nationalSpecialistDepth
  );

  // wf33: V10.6 Systemic Risk contribution
  const riskBase = computeWorkforceSystemicRiskContribution(baseRes.state);
  const riskBoom = computeWorkforceSystemicRiskContribution(boomRes.state);
  check(
    'wf33',
    'V10.6 Systemic Risk contribution reflects workforce strain and concentration fragility',
    riskBoom.riskScoreDelta > riskBase.riskScoreDelta && riskBoom.resilienceDelta < riskBase.resilienceDelta
  );

  // wf34: V10.7 National Priorities alignment
  const prioAlign = computeWorkforcePriorityAlignment(baseRes.state, {
    activePriorities: ['innovation_skills', 'clean_energy_transition']
  } as any);
  check(
    'wf34',
    'V10.7 National Priorities alignment computes valid alignment score and summary',
    prioAlign.alignmentScore >= 15 && prioAlign.alignmentScore <= 98 && prioAlign.summary.length > 5
  );

  // wf35: SWR & GI3 Human Capital Index contribution
  const swrContribution = computeWorkforceSWRContribution(baseRes.state);
  check(
    'wf35',
    'SWR & GI3 Human Capital Index contribution computes bounded readiness scores',
    swrContribution.gi3HumanCapitalIndex >= 10 &&
      swrContribution.gi3HumanCapitalIndex <= 100 &&
      swrContribution.swrScore >= 10 &&
      swrContribution.swrScore <= 100
  );

  // wf36: AI candidate evaluation uses only WorkforcePublicWorldView and stays strictly within [-0.12, +0.12]
  const aiEval1 = evaluateAIWorkforceCandidate(boomRes.worldView, {
    id: 'cand_train',
    category: 'education training tafe',
    isTrainingOrEducation: true
  }, 'reformist');
  const aiEval2 = evaluateAIWorkforceCandidate(boomRes.worldView, {
    id: 'cand_heavy',
    category: 'construction engineering megaproject',
    regionId: 'NSW'
  }, 'standard');
  check(
    'wf36',
    'AI candidate evaluation uses public worldView and stays within [-0.12, +0.12] cap',
    Math.abs(aiEval1.scoreModifier) <= V1010_LIMITS.aiCandidateModCap &&
      Math.abs(aiEval2.scoreModifier) <= V1010_LIMITS.aiCandidateModCap
  );

  // wf37: AI favors training/education under strain and penalizes unsequenced high-strain builds
  check(
    'wf37',
    'AI favors education/training under strain and down-weights strained construction builds',
    aiEval1.scoreModifier > 0 && aiEval2.scoreModifier < 0
  );

  // wf38: Team OS role-specific workforce advisories
  const teamAdv = computeTeamWorkforceAdvisory(baseRes.state);
  check(
    'wf38',
    'Team OS role-specific workforce advisories generated for PM, Treasurer, Infrastructure, and Innovation',
    teamAdv.primeMinisterNote.includes('PM Brief') &&
      teamAdv.treasurerNote.includes('Treasury Brief') &&
      teamAdv.infrastructureNote.includes('Infrastructure Brief') &&
      teamAdv.innovationNote.includes('Innovation Brief')
  );

  // wf39: Guardian / Co-Pilot workforce warnings
  const guardianBoom = computeGuardianWorkforceWarnings(boomRes.state);
  check(
    'wf39',
    'Guardian / Co-Pilot workforce warnings trigger on strained pressure or severe competition',
    guardianBoom.length > 0 && guardianBoom.some(w => w.severity === 'warning' || w.severity === 'critical')
  );

  // wf40: What-If simulator projections without mutating live state
  const snapshotBeforeWhatIf = JSON.stringify(baseRes.state);
  const wiEdu = simulateWorkforceWhatIf(baseRes.state, 'major_education_push');
  const wiSurge = simulateWorkforceWhatIf(baseRes.state, 'concurrent_megaproject_surge');
  const wiAuto = simulateWorkforceWhatIf(baseRes.state, 'automation_acceleration');
  const wiMob = simulateWorkforceWhatIf(baseRes.state, 'corridor_mobility_upgrade');
  const wiCrisis = simulateWorkforceWhatIf(baseRes.state, 'crisis_recovery_surge');
  const snapshotAfterWhatIf = JSON.stringify(baseRes.state);
  check(
    'wf40',
    'What-If simulator computes all 5 scenarios without mutating live NationalWorkforceState',
    snapshotBeforeWhatIf === snapshotAfterWhatIf &&
      wiEdu.specialistDepthDelta > 0 &&
      wiSurge.demandDelta > 0 &&
      wiAuto.specialistDepthDelta > 0 &&
      wiMob.deliveryCapacityDelta > 0 &&
      wiCrisis.demandDelta > 0
  );

  // wf41: Ask-the-Game routing across all topics
  const askBn = answerWorkforceAskTheGame(boomRes.state, 'What is our main skill bottleneck?');
  const askDepth = answerWorkforceAskTheGame(baseRes.state, 'How is our university specialist depth?');
  const askReg = answerWorkforceAskTheGame(baseRes.state, 'How is regional talent access in WA?');
  const askAuto = answerWorkforceAskTheGame(autoRes.state, 'How does automation affect capability staffing?');
  check(
    'wf41',
    'Ask-the-Game routes bottleneck, specialist depth, regional, and automation queries accurately',
    askBn.topic === 'bottlenecks' &&
      askDepth.topic === 'specialist_depth' &&
      askReg.topic === 'regional_workforce' &&
      askAuto.topic === 'automation_and_capabilities'
  );

  // wf42: Post-Match Debrief summary generation
  const debrief = buildWorkforceDebriefSummary(baseRes.state);
  check(
    'wf42',
    'Post-Match Debrief summary generates strengths, vulnerabilities, and strategic verdict',
    debrief.keyStrengths.length > 0 &&
      debrief.keyVulnerabilities.length > 0 &&
      debrief.strategicVerdict.length > 10
  );

  // wf43: Ring buffer caps enforced (maxHistory, maxTransitions, maxBottlenecks, maxCompetitions)
  const overfullPersisted = createInitialWorkforcePersisted();
  overfullPersisted.history = Array.from({ length: 90 }, (_, i) => ({
    turn: i + 1,
    nationalCapacity: 65,
    nationalDemand: 45,
    pressureRatio: 0.69,
    pressureBand: 'healthy' as WorkforcePressureBand,
    specialistDepth: 62,
    depthBand: 'established' as WorkforceDepthBand,
    deliveryCapacity: 65,
    trainingCapacity: 65,
    talentAccess: 65,
    concentrationRiskScore: 30,
    bottleneckCount: 0,
    competitionCount: 0,
    summary: 'History item'
  }));
  overfullPersisted.transitions = Array.from({ length: 40 }, (_, i) => ({
    id: `tr_${i}`,
    turn: i + 1,
    kind: 'pressure_shift',
    fromState: 'healthy',
    toState: 'tight',
    reason: 'Shift'
  }));
  const cappedRes = computeNationalWorkforce(createWorkforceFixture({ turn: 95 }), overfullPersisted);
  check(
    'wf43',
    'History, transitions, bottlenecks, and competitions respect V1010_LIMITS caps',
    cappedRes.state.history.length <= V1010_LIMITS.maxHistory &&
      cappedRes.state.transitions.length <= V1010_LIMITS.maxTransitions &&
      cappedRes.state.bottlenecks.length <= V1010_LIMITS.maxBottlenecks &&
      cappedRes.state.competitions.length <= V1010_LIMITS.maxCompetitions
  );

  // wf44: Save/load round-trip persistence fidelity and legacy save fallback
  const serialized = JSON.parse(JSON.stringify(baseRes.persisted));
  const restored = sanitizeWorkforcePersisted(serialized);
  const legacyRestored = sanitizeWorkforcePersisted(undefined);
  check(
    'wf44',
    'Save/load round-trip preserves persisted state and legacy save initializes cleanly',
    restored.lastInputHash === baseRes.persisted.lastInputHash &&
      restored.lastComputedTurn === baseRes.persisted.lastComputedTurn &&
      legacyRestored.version === '10.10.0'
  );

  // wf45: Canonical resource non-mutation guard
  const mockPlayer = { cash: 500, debt: 120, ap: 6, educationFocus: 60 };
  const mockPlayerSnap = JSON.stringify(mockPlayer);
  const extractedInputs = buildWorkforceInputsFromGameState({
    turn: 4,
    player: mockPlayer,
    gameState: { projects: [{ id: 'p1', name: 'Test Project', cost: 100 }] }
  });
  computeNationalWorkforce(extractedInputs);
  check(
    'wf45',
    'Workforce engine never mutates canonical player cash, debt, AP, or input objects',
    JSON.stringify(mockPlayer) === mockPlayerSnap
  );

  // wf46: Hard boundary check — no literal population counts, unemployment percentages, or payroll currencies
  const stateKeys = Object.keys(baseRes.state);
  const forbiddenKeys = ['population', 'unemploymentRate', 'workerAgents', 'payrollCost', 'wageBill', 'migrationQuota'];
  check(
    'wf46',
    'No literal population count, unemployment rate, worker agent, or payroll currency fields exist',
    forbiddenKeys.every(k => !stateKeys.includes(k))
  );

  // wf47: Determinism check
  const detRun1 = computeNationalWorkforce(baseInputs, initPersisted);
  const detRun2 = computeNationalWorkforce(baseInputs, initPersisted);
  check(
    'wf47',
    'Deterministic execution: identical inputs produce identical state and inputHash',
    detRun1.persisted.lastInputHash === detRun2.persisted.lastInputHash &&
      JSON.stringify(detRun1.state) === JSON.stringify(detRun2.state)
  );

  // wf48: Multi-turn progression simulation (sustained education/research investment builds depth gradually)
  let rollingPersisted = createInitialWorkforcePersisted();
  const turn1Res = computeNationalWorkforce(
    createWorkforceFixture({
      turn: 1,
      policyPosture: { educationFocus: 88, innovationFocus: 88, trainingFocus: 88, mobilityFocus: 70, industrialFocus: 70 }
    }),
    rollingPersisted
  );
  rollingPersisted = turn1Res.persisted;
  const turn2Res = computeNationalWorkforce(
    createWorkforceFixture({
      turn: 2,
      policyPosture: { educationFocus: 92, innovationFocus: 92, trainingFocus: 92, mobilityFocus: 75, industrialFocus: 75 },
      capabilities: [
        { id: 'c_uni', name: 'National Research Universities', domain: 'research education', active: true, level: 92 }
      ]
    }),
    rollingPersisted
  );
  check(
    'wf48',
    'Multi-turn progression builds specialist depth and records turn history entries',
    turn2Res.state.nationalSpecialistDepth >= turn1Res.state.nationalSpecialistDepth &&
      turn2Res.state.history.length === 2
  );

  // wf49: buildWorkforceInputsFromGameState safely handles empty/partial game states
  const minimalInputs = buildWorkforceInputsFromGameState({ turn: 1 });
  const minimalRes = computeNationalWorkforce(minimalInputs);
  check(
    'wf49',
    'buildWorkforceInputsFromGameState safely extracts inputs from partial or empty game state',
    validateWorkforceState(minimalRes.state).valid && minimalRes.state.regions.NSW.workforceCapacity > 0
  );

  // wf50: Validator catches out-of-range corruption
  const corruptedState: NationalWorkforceState = {
    ...baseRes.state,
    nationalWorkforceCapacity: 145,
    nationalSpecialistDepth: -10
  };
  const corruptValidation = validateWorkforceState(corruptedState);
  check(
    'wf50',
    'validateWorkforceState detects out-of-range corruption and passes valid state',
    !corruptValidation.valid && corruptValidation.errors.length >= 2
  );

  const passed = results.filter(r => r.passed).length;
  const failed = results.length - passed;
  return { passed, failed, results };
}


export const runV1010WorkforceSelfTests = runV1010WorkforceHumanCapitalSelfTests;

