// <imports> written by `npm run imports`: do not edit this block
import { type NationalPrioritiesState } from '../../../src/game/world/national-priorities';
import { type EconomicGeographyState } from '../../../src/game/world/economic-geography';
import { type StrategicCapitalState, type StrategicInvestmentOpportunity } from '../../../src/game/world/strategic-capital';
import {
  ECONOMIC_REGION_IDS, type EconomicRegionId, type NationalWorkforceState, V1010_LIMITS, v1010C, v1010R, WORKFORCE_CONCENTRATION_LABELS,
  WORKFORCE_DEPTH_LABELS, WORKFORCE_DOMAIN_LABELS, WORKFORCE_PRESSURE_LABELS, WORKFORCE_SKILL_DOMAINS, type WorkforceDepthBand,
  type WorkforceEvidenceItem, type WorkforcePressureBand, type WorkforcePublicWorldView, type WorkforceReadinessLevel,
} from '../../../src/game/world/workforce';
import { inferProjectSkillDomains, inferRegionFromText, resolveDepthBandWithHysteresis, resolvePressureBandWithHysteresis } from '../../../src/game/world/workforce-engine';
import { type WorkforceAskAnswer, type WorkforceWhatIfProjection } from './workforce';
// </imports>
export function enrichEconomicGeographyWithWorkforce(
  geo: EconomicGeographyState,
  wf: NationalWorkforceState
): EconomicGeographyState {
  if (!geo || !wf) return geo;
  const geoAny = geo as any;
  const nextSiteAssessments: Record<string, any> = {};
  for (const [k, saRaw] of Object.entries(geoAny.siteAssessments || {})) {
    const sa = saRaw as any;
    const wfReadiness = wf.projectReadiness?.[sa.projectId] || wf.projectReadiness?.[k];
    const regWf = wf.regions?.[sa.primaryRegion as EconomicRegionId];
    const factor = wfReadiness
      ? wfReadiness.workforceFactor
      : regWf
      ? v1010R(v1010C(1.04 - Math.max(0, regWf.pressureRatio - 0.68) * 0.45, 0.60, 1.12), 2)
      : 0.95;
    const level: WorkforceReadinessLevel = wfReadiness
      ? wfReadiness.readiness
      : factor >= 0.96
      ? 'strong'
      : factor >= 0.85
      ? 'adequate'
      : factor >= 0.74
      ? 'strained'
      : 'weak';

    nextSiteAssessments[k] = {
      ...sa,
      workforceFactor: factor,
      workforceReadiness: level
    };
  }
  const nextRegions: Record<string, any> = {};
  if (geoAny.regions && typeof geoAny.regions === 'object') {
    for (const [rId, rSumRaw] of Object.entries(geoAny.regions)) {
      const rSum = rSumRaw as any;
      const regWf = wf.regions?.[rId as EconomicRegionId];
      nextRegions[rId] = regWf
        ? {
            ...rSum,
            talentAccess: regWf.talentAccess,
            specialistDepth: regWf.specialistDepth,
            workforcePressureBand: regWf.pressureBand,
            deliveryCapacity: regWf.deliveryCapacity
          }
        : rSum;
    }
  }
  return {
    ...geo,
    ...(Object.keys(nextRegions).length > 0 ? { regions: nextRegions } : {}),
    siteAssessments: nextSiteAssessments
  } as any;
}


export function enrichStrategicCapitalWithWorkforce(
  cap: StrategicCapitalState,
  wf: NationalWorkforceState
): StrategicCapitalState {
  if (!cap || !wf) return cap;
  const nextOpportunities: StrategicInvestmentOpportunity[] = (cap.opportunities || []).map(opp => {
    const wfProj = wf.projectReadiness?.[opp.id];
    const regWf = opp.regionId ? wf.regions?.[opp.regionId as EconomicRegionId] : undefined;
    const readiness: WorkforceReadinessLevel = wfProj
      ? wfProj.readiness
      : regWf
      ? regWf.pressureBand === 'critical'
        ? 'blocking'
        : regWf.pressureBand === 'strained'
        ? 'weak'
        : regWf.pressureBand === 'tight'
        ? 'strained'
        : regWf.specialistDepth >= 68
        ? 'strong'
        : 'adequate'
      : wf.nationalPressureBand === 'critical'
      ? 'weak'
      : wf.nationalPressureBand === 'strained'
      ? 'strained'
      : 'adequate';

    const constraintSummary = wfProj
      ? wfProj.summary
      : regWf
      ? `${regWf.name}: ${WORKFORCE_PRESSURE_LABELS[regWf.pressureBand]} workforce (${regWf.talentAccess.toFixed(0)} talent access, ${regWf.deliveryCapacity.toFixed(0)} delivery capacity).`
      : `National workforce is ${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand].toLowerCase()} with ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand].toLowerCase()} specialist depth.`;

    return {
      ...opp,
      workforceReadiness: readiness,
      workforceConstraintSummary: constraintSummary
    };
  });

  return {
    ...cap,
    opportunities: nextOpportunities
  };
}


export function computeWorkforceSystemicRiskContribution(wf: NationalWorkforceState): {
  riskScoreDelta: number;
  resilienceDelta: number;
  warningHeadline: string;
  evidence: WorkforceEvidenceItem[];
} {
  let riskScoreDelta = 0;
  let resilienceDelta = 0;

  if (wf.nationalPressureBand === 'critical') {
    riskScoreDelta += 9.5;
    resilienceDelta -= 7.0;
  } else if (wf.nationalPressureBand === 'strained') {
    riskScoreDelta += 5.5;
    resilienceDelta -= 3.5;
  } else if (wf.nationalPressureBand === 'tight') {
    riskScoreDelta += 2.0;
  } else {
    resilienceDelta += 2.5;
  }

  if (wf.concentrationRisk === 'fragile') {
    riskScoreDelta += 4.5;
    resilienceDelta -= 3.0;
  } else if (wf.concentrationRisk === 'high') {
    riskScoreDelta += 2.5;
    resilienceDelta -= 1.5;
  }

  if (wf.nationalDepthBand === 'world_class' || wf.nationalDepthBand === 'deep') {
    resilienceDelta += 4.0;
    riskScoreDelta = Math.max(0, riskScoreDelta - 2.0);
  } else if (wf.nationalDepthBand === 'limited') {
    riskScoreDelta += 3.5;
    resilienceDelta -= 3.0;
  }

  const warningHeadline =
    wf.nationalPressureBand === 'critical' || wf.nationalPressureBand === 'strained'
      ? `Workforce Strain (${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand]}) elevating delivery & operational risk`
      : wf.concentrationRisk === 'fragile'
      ? `Fragile metro talent concentration exposing regional delivery bottlenecks`
      : `Workforce capacity and specialist depth supporting national resilience`;

  return {
    riskScoreDelta: v1010R(riskScoreDelta, 1),
    resilienceDelta: v1010R(resilienceDelta, 1),
    warningHeadline,
    evidence: wf.evidence.slice(0, 3)
  };
}


export function computeWorkforcePriorityAlignment(
  wf: NationalWorkforceState,
  priorities?: NationalPrioritiesState | null
): {
  alignmentScore: number;
  supportedPriorities: string[];
  constrainedPriorities: string[];
  summary: string;
} {
  const prioAny = priorities as any;
  const activeIds: any[] = Array.isArray(prioAny?.activePriorities)
    ? prioAny.activePriorities
    : Array.isArray(prioAny?.active)
    ? prioAny.active.map((a: any) => a?.definitionId || a?.id || a)
    : [];
  const supportedPriorities: string[] = [];
  const constrainedPriorities: string[] = [];

  for (const pid of activeIds) {
    const pStr = String(pid).toLowerCase();
    const relDomains = inferProjectSkillDomains(pStr, [pStr]);
    const isStrained = relDomains.some(
      d => wf.domains[d]?.pressureBand === 'strained' || wf.domains[d]?.pressureBand === 'critical' || wf.domains[d]?.depthBand === 'limited'
    );
    if (isStrained) {
      constrainedPriorities.push(String(pid));
    } else {
      supportedPriorities.push(String(pid));
    }
  }

  const baseScore =
    wf.nationalSpecialistDepth * 0.42 +
    wf.nationalTrainingCapacity * 0.28 +
    wf.nationalDeliveryCapacity * 0.30 -
    (wf.nationalPressureBand === 'critical' ? 14 : wf.nationalPressureBand === 'strained' ? 8 : 0);

  const alignmentScore = v1010R(v1010C(baseScore, 15, 98), 1);
  const summary =
    constrainedPriorities.length > 0
      ? `${constrainedPriorities.length} national priorit${constrainedPriorities.length === 1 ? 'y faces' : 'ies face'} skill or specialist depth constraints (${constrainedPriorities.join(', ')}).`
      : `Workforce capacity and specialist depth align strongly (${alignmentScore.toFixed(0)}/100) with active national priorities.`;

  return {
    alignmentScore,
    supportedPriorities,
    constrainedPriorities,
    summary
  };
}


export function computeWorkforceSWRContribution(wf: NationalWorkforceState): {
  swrScore: number;
  gi3HumanCapitalIndex: number;
  summary: string;
} {
  const gi3HumanCapitalIndex = v1010R(
    v1010C(
      wf.nationalSpecialistDepth * 0.40 +
        wf.nationalTrainingCapacity * 0.25 +
        wf.nationalTalentAccess * 0.20 +
        wf.nationalDeliveryCapacity * 0.15,
      10,
      100
    ),
    1
  );
  const pressurePenalty =
    wf.nationalPressureBand === 'critical' ? 12 :
    wf.nationalPressureBand === 'strained' ? 6 :
    wf.nationalPressureBand === 'tight' ? 2 : 0;
  const swrScore = v1010R(v1010C(gi3HumanCapitalIndex - pressurePenalty, 10, 100), 1);

  return {
    swrScore,
    gi3HumanCapitalIndex,
    summary: `GI3 Human Capital Index ${gi3HumanCapitalIndex.toFixed(0)} (SWR Workforce Readiness ${swrScore.toFixed(0)}, ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand]} depth).`
  };
}


export function evaluateAIWorkforceCandidate(
  wfView: WorkforcePublicWorldView,
  candidate: {
    id: string;
    category: string;
    regionId?: EconomicRegionId;
    isTrainingOrEducation?: boolean;
    isHighSkill?: boolean;
  },
  actorRole = 'standard'
): { scoreModifier: number; rationale: string } {
  if (!wfView || !candidate) {
    return { scoreModifier: 0, rationale: 'No workforce world view available.' };
  }
  const cat = (candidate.category || '').toLowerCase();
  const isEduOrTrain = Boolean(
    candidate.isTrainingOrEducation ||
      /educat|train|tafe|skill|university|research|innovation|mobility|corridor/.test(cat)
  );
  const domains = inferProjectSkillDomains(cat);
  const hasDomainBottleneck = domains.some(
    d => wfView.domainPressureBands?.[d] === 'strained' || wfView.domainPressureBands?.[d] === 'critical'
  );
  const regPressure = candidate.regionId ? wfView.regionPressureBands?.[candidate.regionId] : undefined;
  const isRegionStrained = regPressure === 'strained' || regPressure === 'critical';

  let mod = 0;
  let rationale = 'Balanced workforce readiness for candidate action.';

  if (isEduOrTrain) {
    if (
      wfView.nationalPressureBand === 'strained' ||
      wfView.nationalPressureBand === 'critical' ||
      wfView.nationalDepthBand === 'limited' ||
      wfView.nationalDepthBand === 'developing'
    ) {
      mod += 0.09;
      rationale = 'Prioritising education, training, or corridor capacity to relieve workforce bottlenecks and deepen specialist pools.';
    } else {
      mod += 0.04;
      rationale = 'Expanding human capital depth and training pipelines.';
    }
    if (/innovat|reform|technocrat|visionary/.test(actorRole.toLowerCase())) {
      mod += 0.025;
    }
  } else {
    if (hasDomainBottleneck || isRegionStrained) {
      mod -= 0.08;
      rationale = 'Deferring or down-weighting build due to acute skill or regional workforce strain.';
    } else if (wfView.nationalPressureBand === 'surplus' || wfView.nationalPressureBand === 'healthy') {
      mod += 0.04;
      rationale = 'Spare workforce and delivery capacity supports launching this initiative.';
    }
    if (
      candidate.isHighSkill &&
      candidate.regionId &&
      wfView.talentHubRegions.includes(candidate.regionId)
    ) {
      mod += 0.03;
      rationale = `Leveraging ${candidate.regionId} specialist talent hub depth.`;
    }
  }

  const clamped = v1010R(
    v1010C(mod, -V1010_LIMITS.aiCandidateModCap, V1010_LIMITS.aiCandidateModCap),
    3
  );
  return { scoreModifier: clamped, rationale };
}


export function computeTeamWorkforceAdvisory(wf: NationalWorkforceState): {
  primeMinisterNote: string;
  treasurerNote: string;
  infrastructureNote: string;
  innovationNote: string;
} {
  return {
    primeMinisterNote: wf.bindingConstraint.hasConstraint
      ? `PM Brief: ${wf.bindingConstraint.headline}. ${wf.bindingConstraint.recommendedResponse}`
      : `PM Brief: National workforce balance is ${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand].toLowerCase()} with ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand].toLowerCase()} specialist depth.`,
    treasurerNote: `Treasury Brief: Infrastructure delivery capacity is ${wf.nationalDeliveryCapacity.toFixed(0)}/100; ${wf.competitions.length} concurrent skill competition${wf.competitions.length === 1 ? '' : 's'} detected.`,
    infrastructureNote: `Infrastructure Brief: Construction (${WORKFORCE_PRESSURE_LABELS[wf.domains.construction.pressureBand]}) and Engineering (${WORKFORCE_PRESSURE_LABELS[wf.domains.engineering.pressureBand]}) govern physical build velocity.`,
    innovationNote: `Innovation Brief: Digital (${WORKFORCE_DEPTH_LABELS[wf.domains.digital.depthBand]}) & Research (${WORKFORCE_DEPTH_LABELS[wf.domains.research.depthBand]}) depth with ${wf.nationalTrainingCapacity.toFixed(0)} training capacity.`
  };
}


export function computeGuardianWorkforceWarnings(wf: NationalWorkforceState): Array<{
  id: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  recommendation: string;
}> {
  const warnings: Array<{
    id: string;
    severity: 'info' | 'warning' | 'critical';
    title: string;
    message: string;
    recommendation: string;
  }> = [];

  if (wf.nationalPressureBand === 'critical' || wf.nationalPressureBand === 'strained') {
    warnings.push({
      id: 'guardian_wf_pressure',
      severity: wf.nationalPressureBand === 'critical' ? 'critical' : 'warning',
      title: `Workforce Pressure ${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand]}`,
      message: wf.nationalSummary,
      recommendation: wf.bindingConstraint.recommendedResponse
    });
  }

  if (wf.concentrationRisk === 'fragile' || wf.concentrationRisk === 'high') {
    warnings.push({
      id: 'guardian_wf_concentration',
      severity: wf.concentrationRisk === 'fragile' ? 'critical' : 'warning',
      title: `${WORKFORCE_CONCENTRATION_LABELS[wf.concentrationRisk]} Human Capital Concentration`,
      message: wf.concentrationSummary,
      recommendation: 'Invest in regional TAFE/university campuses and corridor connectivity to diffuse specialist capability beyond NSW/VIC.'
    });
  }

  if (wf.competitions.some(c => c.competitionIntensity === 'severe')) {
    const topComp = wf.competitions.find(c => c.competitionIntensity === 'severe')!;
    warnings.push({
      id: 'guardian_wf_competition',
      severity: 'warning',
      title: `Severe ${WORKFORCE_DOMAIN_LABELS[topComp.domain]} Skill Competition`,
      message: `${topComp.competingProjects.length} concurrent initiatives are competing for ${WORKFORCE_DOMAIN_LABELS[topComp.domain].toLowerCase()} specialists (${topComp.combinedDemand.toFixed(0)} demand vs ${topComp.availableCapacity.toFixed(0)} capacity).`,
      recommendation: topComp.sequencingRecommendation
    });
  }

  return warnings;
}


export function simulateWorkforceWhatIf(
  state: NationalWorkforceState,
  scenario:
    | 'major_education_push'
    | 'concurrent_megaproject_surge'
    | 'automation_acceleration'
    | 'corridor_mobility_upgrade'
    | 'crisis_recovery_surge'
): WorkforceWhatIfProjection {
  const basePressure = state.nationalPressureBand;
  const baseDepth = state.nationalDepthBand;
  const baseRatio = state.nationalPressureRatio;
  const baseDepthScore = state.nationalSpecialistDepth;

  if (scenario === 'major_education_push') {
    const nextRatio = Math.max(0.35, baseRatio - 0.14);
    const nextDepthScore = Math.min(98, baseDepthScore + 7.5);
    return {
      scenarioLabel: 'Major Education, University & TAFE Expansion',
      projectedPressureBand: resolvePressureBandWithHysteresis(nextRatio),
      projectedDepthBand: resolveDepthBandWithHysteresis(nextDepthScore),
      capacityDelta: 8.5,
      demandDelta: 1.5,
      specialistDepthDelta: 7.5,
      deliveryCapacityDelta: 6.5,
      bottleneckDelta: -Math.min(2, state.bottlenecks.length),
      summary: 'Expanding national training and university pipelines raises structural specialist depth (+7.5) and relieves domain bottlenecks over subsequent turns.',
      tradeoffs: [
        'Requires sustained capital & policy commitment before full specialist depth matures.',
        'Modest short-term services & construction demand while campuses expand.'
      ]
    };
  }

  if (scenario === 'concurrent_megaproject_surge') {
    const nextRatio = baseRatio + 0.28;
    return {
      scenarioLabel: 'Unsequenced Concurrent Megaproject Surge',
      projectedPressureBand: resolvePressureBandWithHysteresis(nextRatio),
      projectedDepthBand: baseDepth,
      capacityDelta: 0,
      demandDelta: 18.5,
      specialistDepthDelta: 1.0,
      deliveryCapacityDelta: -11.0,
      bottleneckDelta: 3,
      summary: 'Launching multiple concurrent megaprojects spikes construction, engineering, and logistics demand (+18.5) without increasing immediate specialist depth.',
      tradeoffs: [
        'Triggers severe skill competition across concurrent builds and slows delivery pace.',
        'High project demand creates pressure, not instant structural human capital depth.'
      ]
    };
  }

  if (scenario === 'automation_acceleration') {
    const nextRatio = Math.max(0.38, baseRatio - 0.05);
    const nextDepthScore = Math.min(98, baseDepthScore + 4.5);
    return {
      scenarioLabel: 'National Automation & AI Systems Acceleration',
      projectedPressureBand: resolvePressureBandWithHysteresis(nextRatio),
      projectedDepthBand: resolveDepthBandWithHysteresis(nextDepthScore),
      capacityDelta: 4.0,
      demandDelta: -3.5,
      specialistDepthDelta: 4.5,
      deliveryCapacityDelta: 4.0,
      bottleneckDelta: state.domains.digital.pressureBand === 'strained' ? 1 : -1,
      summary: 'Reduces routine manual demand in resources, manufacturing, and agriculture while shifting demand toward Digital, Engineering, and Research specialists.',
      tradeoffs: [
        'Relieves routine labor strain but intensifies competition for Digital & Systems Engineering talent.',
        'Requires Deep or Established digital/research depth to avoid capability understaffing.'
      ]
    };
  }

  if (scenario === 'corridor_mobility_upgrade') {
    const nextRatio = Math.max(0.38, baseRatio - 0.09);
    return {
      scenarioLabel: 'National Corridor & Regional Talent Mobility Upgrade',
      projectedPressureBand: resolvePressureBandWithHysteresis(nextRatio),
      projectedDepthBand: baseDepth,
      capacityDelta: 6.0,
      demandDelta: 2.0,
      specialistDepthDelta: 2.5,
      deliveryCapacityDelta: 9.0,
      bottleneckDelta: -Math.min(2, state.bottlenecks.filter(b => Boolean(b.regionId)).length || 1),
      summary: 'Upgrading physical transport corridors and digital connectivity improves regional talent access (+6.0 capacity) and boosts regional delivery capacity (+9.0).',
      tradeoffs: [
        'Reduces metro concentration fragility and unlocks frontier/corridor project readiness in WA, QLD, NT, and SA.',
        'Physical construction & resources sectors require physical corridor upgrades, whereas digital/research benefit immediately from broadband links.'
      ]
    };
  }

  // crisis_recovery_surge
  const nextRatio = baseRatio + 0.22;
  return {
    scenarioLabel: 'Acute Crisis & Infrastructure Repair Surge',
    projectedPressureBand: resolvePressureBandWithHysteresis(nextRatio),
    projectedDepthBand: baseDepth,
    capacityDelta: -3.5,
    demandDelta: 14.5,
    specialistDepthDelta: 0,
    deliveryCapacityDelta: -9.5,
    bottleneckDelta: 2,
    summary: 'Emergency infrastructure reconstruction creates a temporary surge in Construction, Engineering, Energy, and Logistics demand (+14.5) until recovery completes.',
    tradeoffs: [
      'Diverts engineering and construction crews from planned discretionary builds.',
      'Temporary surge subsides automatically once damaged infrastructure is restored.'
    ]
  };
}


export function answerWorkforceAskTheGame(
  wf: NationalWorkforceState,
  query: string
): WorkforceAskAnswer {
  const q = (query || '').toLowerCase();

  if (/bottleneck|shortage|strain|tight|critical|constraint|block/.test(q)) {
    const topBn = wf.bottlenecks[0];
    return {
      topic: 'bottlenecks',
      headline: wf.bindingConstraint.headline,
      directAnswer: topBn
        ? `${topBn.title} is the primary workforce bottleneck: ${topBn.cause} ${topBn.effect}`
        : `There are currently no acute workforce bottlenecks; national workforce pressure is ${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand].toLowerCase()} (${wf.nationalPressureRatio.toFixed(2)}x).`,
      causalChain: [
        `National Capacity: ${wf.nationalWorkforceCapacity.toFixed(0)} vs National Demand: ${wf.nationalWorkforceDemand.toFixed(0)} (${wf.nationalPressureRatio.toFixed(2)}x)`,
        topBn ? `Primary Bottleneck Cause: ${topBn.cause}` : `All 11 skill domains are operating within sustainable capacity margins.`,
        `Mitigation: ${wf.bindingConstraint.recommendedResponse}`
      ],
      recommendedActions: [
        wf.bindingConstraint.recommendedResponse,
        wf.competitions.length > 0
          ? wf.competitions[0].sequencingRecommendation
          : 'Maintain balanced project sequencing across regions.'
      ],
      evidence: topBn ? topBn.evidence : wf.evidence
    };
  }

  if (/depth|specialist|education|university|tafe|training|research|human capital/.test(q)) {
    const sortedDepth = WORKFORCE_SKILL_DOMAINS.map(d => wf.domains[d]).sort(
      (a, b) => b.specialistDepth - a.specialistDepth
    );
    const strongest = sortedDepth[0];
    const weakest = sortedDepth[sortedDepth.length - 1];
    return {
      topic: 'specialist_depth',
      headline: `Specialist Human Capital Depth: ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand]} (${wf.nationalSpecialistDepth.toFixed(0)}/100)`,
      directAnswer: `National specialist depth is ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand].toLowerCase()} (${wf.nationalSpecialistDepth.toFixed(0)}) supported by ${wf.nationalTrainingCapacity.toFixed(0)} training capacity. Strongest depth is in ${strongest.label} (${strongest.specialistDepth.toFixed(0)}), while ${weakest.label} (${weakest.specialistDepth.toFixed(0)}) has the greatest room to grow.`,
      causalChain: [
        `Structural depth is built gradually through education, research infrastructure, and long-horizon capabilities — not temporary project spikes.`,
        `Training Pipeline Capacity: ${wf.nationalTrainingCapacity.toFixed(0)}/100 | Talent Access: ${wf.nationalTalentAccess.toFixed(0)}/100.`,
        `Concentration Risk: ${WORKFORCE_CONCENTRATION_LABELS[wf.concentrationRisk]} (${wf.concentrationRiskScore.toFixed(0)}).`
      ],
      recommendedActions: [
        `Invest in university, research, and TAFE infrastructure to raise ${weakest.label} depth.`,
        `Align V10.9 Strategic Capital toward Innovation & Skills to accelerate structural depth gains.`
      ],
      evidence: wf.evidence
    };
  }

  if (/region|nsw|vic|qld|wa|sa|tas|act|nt|concentration|mobility|hub|frontier/.test(q)) {
    const matchedReg = inferRegionFromText(q);
    if (matchedReg && wf.regions[matchedReg]) {
      const rp = wf.regions[matchedReg];
      return {
        topic: 'regional_workforce',
        headline: `${rp.name} (${rp.regionId}): ${WORKFORCE_PRESSURE_LABELS[rp.pressureBand]} Pressure | ${WORKFORCE_DEPTH_LABELS[rp.depthBand]} Depth`,
        directAnswer: rp.summary,
        causalChain: [
          `Capacity ${rp.workforceCapacity.toFixed(0)} vs Demand ${rp.workforceDemand.toFixed(0)} (${rp.pressureRatio.toFixed(2)}x)`,
          `Talent Access ${rp.talentAccess.toFixed(0)} | Training ${rp.trainingCapacity.toFixed(0)} | Mobility Support ${rp.mobilitySupport.toFixed(0)} | Delivery ${rp.deliveryCapacity.toFixed(0)}`,
          `Strongest Domains: ${rp.strongestDomains.map(d => WORKFORCE_DOMAIN_LABELS[d]).join(', ')}`
        ],
        recommendedActions: [
          rp.constrainedDomains.length > 0
            ? `Relieve ${rp.regionId} constraints in ${rp.constrainedDomains.map(d => WORKFORCE_DOMAIN_LABELS[d]).join(', ')} via corridor mobility or regional training.`
            : `Leverage ${rp.name}'s strong workforce readiness for high-value strategic initiatives.`
        ],
        evidence: rp.evidence
      };
    }

    return {
      topic: 'regional_workforce',
      headline: `Regional Talent Distribution: ${WORKFORCE_CONCENTRATION_LABELS[wf.concentrationRisk]} Concentration`,
      directAnswer: wf.concentrationSummary,
      causalChain: [
        `Metro Talent Hubs: ${ECONOMIC_REGION_IDS.filter(r => wf.regions[r].isTalentHub).join(', ') || 'NSW, VIC, ACT'}`,
        `National Mobility Support: ${wf.nationalMobilitySupport.toFixed(0)}/100 | National Delivery Capacity: ${wf.nationalDeliveryCapacity.toFixed(0)}/100`,
        `Regional strained zones: ${ECONOMIC_REGION_IDS.filter(r => wf.regions[r].pressureBand === 'strained' || wf.regions[r].pressureBand === 'critical').join(', ') || 'None'}`
      ],
      recommendedActions: [
        `Expand corridor transport and regional TAFE/university nodes in QLD, WA, SA, TAS, and NT to reduce metro concentration fragility.`
      ],
      evidence: wf.evidence
    };
  }

  if (/automat|ai|robot|shift|tech|capabilit|staff/.test(q)) {
    const understaffed = Object.values(wf.capabilityStaffing).filter(c => c.staffingState !== 'ready');
    return {
      topic: 'automation_and_capabilities',
      headline: `Automation Skill Shift & Capability Staffing`,
      directAnswer: `${wf.automationShiftSummary} ${understaffed.length > 0 ? `${understaffed.length} capabilit${understaffed.length === 1 ? 'y is' : 'ies are'} currently constrained by specialist staffing.` : 'All active capabilities have ready specialist staffing.'}`,
      causalChain: [
        wf.automationShiftSummary,
        `Digital Depth: ${wf.domains.digital.specialistDepth.toFixed(0)} (${WORKFORCE_DEPTH_LABELS[wf.domains.digital.depthBand]}) | Engineering Depth: ${wf.domains.engineering.specialistDepth.toFixed(0)} (${WORKFORCE_DEPTH_LABELS[wf.domains.engineering.depthBand]})`,
        understaffed.length > 0 ? `Constrained Capability: ${understaffed[0].summary}` : `Capabilities operating at full staffing effectiveness.`
      ],
      recommendedActions: [
        `Pair automation and advanced technology rollouts with Digital, Engineering, and Research training pipelines.`
      ],
      evidence: wf.domains.digital.evidence
    };
  }

  return {
    topic: 'overview',
    headline: `National Workforce: ${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand]} | Depth: ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand]}`,
    directAnswer: wf.nationalSummary,
    causalChain: [
      `Capacity ${wf.nationalWorkforceCapacity.toFixed(0)} vs Demand ${wf.nationalWorkforceDemand.toFixed(0)} (${wf.nationalPressureRatio.toFixed(2)}x)`,
      `Specialist Depth ${wf.nationalSpecialistDepth.toFixed(0)} (${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand]}) | Delivery Capacity ${wf.nationalDeliveryCapacity.toFixed(0)}`,
      `Binding Constraint: ${wf.bindingConstraint.headline}`
    ],
    recommendedActions: [wf.bindingConstraint.recommendedResponse],
    evidence: wf.evidence
  };
}


export function buildWorkforceDebriefSummary(wf: NationalWorkforceState): {
  headline: string;
  finalPressureBand: WorkforcePressureBand;
  finalDepthBand: WorkforceDepthBand;
  peakBottlenecks: number;
  keyStrengths: string[];
  keyVulnerabilities: string[];
  strategicVerdict: string;
} {
  const peakBottlenecks = wf.history.reduce((max, h) => Math.max(max, h.bottleneckCount), wf.bottlenecks.length);
  const sortedDomainsByDepth = WORKFORCE_SKILL_DOMAINS.map(d => wf.domains[d]).sort(
    (a, b) => b.specialistDepth - a.specialistDepth
  );
  const keyStrengths: string[] = [
    `Deepest specialist capability in ${sortedDomainsByDepth.slice(0, 2).map(d => `${d.label} (${d.specialistDepth.toFixed(0)})`).join(' and ')}.`,
    `National training capacity reached ${wf.nationalTrainingCapacity.toFixed(0)}/100 with ${wf.nationalDeliveryCapacity.toFixed(0)}/100 infrastructure delivery capacity.`
  ];

  const keyVulnerabilities: string[] = [];
  if (wf.bottlenecks.length > 0) {
    keyVulnerabilities.push(`Experienced ${wf.bottlenecks.length} active workforce bottleneck(s), led by ${wf.bottlenecks[0].title}.`);
  }
  if (wf.concentrationRisk === 'high' || wf.concentrationRisk === 'fragile') {
    keyVulnerabilities.push(wf.concentrationSummary);
  }
  if (keyVulnerabilities.length === 0) {
    keyVulnerabilities.push('Maintained balanced skill supply across regions without severe structural bottlenecks.');
  }

  const strategicVerdict =
    wf.nationalDepthBand === 'world_class' || wf.nationalDepthBand === 'deep'
      ? `Australia built a ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand].toLowerCase()} human capital foundation (${wf.nationalSpecialistDepth.toFixed(0)}/100), enabling complex technological and industrial execution.`
      : wf.nationalPressureBand === 'critical' || wf.nationalPressureBand === 'strained'
      ? `Rapid project expansion outpaced workforce training pipelines, leaving national capacity ${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand].toLowerCase()} (${wf.nationalPressureRatio.toFixed(2)}x).`
      : `Australia maintained a ${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand].toLowerCase()} workforce balance with ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand].toLowerCase()} specialist depth (${wf.nationalSpecialistDepth.toFixed(0)}/100).`;

  return {
    headline: `Human Capital & Workforce: ${WORKFORCE_DEPTH_LABELS[wf.nationalDepthBand]} Depth | ${WORKFORCE_PRESSURE_LABELS[wf.nationalPressureBand]} Pressure`,
    finalPressureBand: wf.nationalPressureBand,
    finalDepthBand: wf.nationalDepthBand,
    peakBottlenecks,
    keyStrengths,
    keyVulnerabilities,
    strategicVerdict
  };
}

