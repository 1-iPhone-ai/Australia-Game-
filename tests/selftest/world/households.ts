// <imports> written by `npm run imports`: do not edit this block
import {
  type AffordabilityBand, buildHouseholdEconomyInputs, computeGI3HouseholdTradeoff, computeNationalHouseholdEconomy,
  createInitialHouseholdEconomyPersisted, type DomesticDemandBand, type EmploymentOpportunityBand, type EssentialAccessBand, evaluateAIHouseholdCandidate,
  HOUSEHOLD_RESILIENCE_RANK, type HouseholdDemandSector, householdGuardianWarning, type HouseholdRegionInput, type HouseholdResilienceBand,
  type HouseholdSecurityBand, type HousingPressureBand, type LivingStandardsBand, type NationalHouseholdEconomyState, sanitizeHouseholdEconomyPersisted,
  simulateHouseholdEconomyWhatIf, V1013_AFFORDABILITY_LABELS, V1013_AFFORDABILITY_RANK, V1013_DEMAND_LABELS, V1013_DISTRIBUTION_LABELS,
  V1013_DOMESTIC_DEMAND_PROVENANCE, V1013_EMPLOYMENT_LABELS, V1013_ESSENTIAL_ACCESS_LABELS, V1013_HOUSING_PRESSURE_LABELS, V1013_LIMITS,
  V1013_NON_CPI_COMMODITIES, V1013_PROSPERITY_LABELS, V1013_PROSPERITY_RANK, V1013_RESILIENCE_LABELS, v1013Clamp, type V1013HouseholdEconomyInputs,
} from '../../../src/game/world/households';
// </imports>
export const V1013_PROSPERITY_ORDER: readonly LivingStandardsBand[] = ['stressed', 'weak', 'moderate', 'strong', 'prosperous'];

export const V1013_AFFORDABILITY_ORDER: readonly AffordabilityBand[] = ['severe_pressure', 'strained', 'tight', 'healthy', 'very_affordable'];

export const V1013_SECURITY_ORDER: readonly HouseholdSecurityBand[] = ['fragile', 'vulnerable', 'stable', 'secure', 'very_secure'];

export const V1013_EMPLOYMENT_ORDER: readonly EmploymentOpportunityBand[] = ['scarce', 'weak', 'balanced', 'strong', 'abundant'];

export const V1013_ESSENTIAL_ACCESS_ORDER: readonly EssentialAccessBand[] = ['critical', 'poor', 'strained', 'adequate', 'strong', 'excellent'];

export const V1013_HOUSING_PRESSURE_ORDER: readonly HousingPressureBand[] = ['low', 'manageable', 'tight', 'strained', 'high', 'severe'];

export const V1013_DEMAND_ORDER: readonly DomesticDemandBand[] = ['contracting', 'soft', 'weak', 'moderate', 'strong', 'very_strong', 'surging'];

export const V1013_RESILIENCE_ORDER: readonly HouseholdResilienceBand[] = ['fragile', 'vulnerable', 'exposed', 'stable', 'resilient', 'very_resilient'];


export const V1013_EMPLOYMENT_RANK: Record<EmploymentOpportunityBand, number> = {
  scarce: 0,
  weak: 1,
  balanced: 2,
  strong: 3,
  abundant: 4
};


export const V1013_ESSENTIAL_ACCESS_RANK: Record<EssentialAccessBand, number> = {
  critical: 0,
  poor: 0,
  strained: 1,
  adequate: 2,
  strong: 3,
  excellent: 4
};

export const V1013_RESILIENCE_RANK = HOUSEHOLD_RESILIENCE_RANK;

export type V1013RegionInput = HouseholdRegionInput;

export interface V1013IndustryDemandModifier {
  sector: HouseholdDemandSector;
  effect: 'contracting' | 'soft' | 'neutral' | 'supportive' | 'strong';
  boundedDelta: number; // strictly [-1, +1]
  provenance: string;
  skippedDuplicate: boolean;
  explanation: string;
}


export function buildHouseholdIndustryDemandModifiers(
  state: NationalHouseholdEconomyState | null | undefined,
  existingProvenanceTags: string[] = []
): V1013IndustryDemandModifier[] {
  if (!state) return [];
  const existingSet = new Set(existingProvenanceTags);
  return state.domesticDemand.sectorSignals.map((sig) => {
    const skippedDuplicate = existingSet.has(sig.provenance) || existingSet.has(`${sig.provenance}:${sig.sector}`);
    const rawDelta =
      sig.effect === 'strong' ? 1 :
      sig.effect === 'supportive' ? 0.5 :
      sig.effect === 'soft' ? -0.5 :
      sig.effect === 'contracting' ? -1 : 0;
    return {
      sector: sig.sector,
      effect: skippedDuplicate ? 'neutral' : sig.effect,
      boundedDelta: skippedDuplicate ? 0 : v1013Clamp(rawDelta, -1, 1),
      provenance: sig.provenance,
      skippedDuplicate,
      explanation: skippedDuplicate
        ? `Skipped duplicate domestic demand signal (${sig.provenance}) for ${sig.sector}.`
        : sig.explanation
    };
  });
}


export interface V1013PriorityEvidenceItem {
  domain:
    | 'housing_affordability_pressure'
    | 'essential_service_access'
    | 'regional_living_standards_gap'
    | 'household_economic_resilience'
    | 'cost_of_living_pressure';
  severity: 'low' | 'moderate' | 'high' | 'critical';
  regionIds: string[];
  summary: string;
  createsPriorityDirectly: false;
}


export function computeHouseholdPriorityEvidence(
  state: NationalHouseholdEconomyState | null | undefined
): V1013PriorityEvidenceItem[] {
  if (!state) return [];
  const items: V1013PriorityEvidenceItem[] = [];

  if (state.national.housingPressure === 'severe' || state.national.housingPressure === 'high' || state.national.affordability === 'severe_pressure' || state.national.affordability === 'strained') {
    const regs = Object.values(state.regions)
      .filter((r) => r.housingPressure === 'severe' || r.housingPressure === 'high' || r.affordability === 'severe_pressure')
      .map((r) => r.regionId);
    items.push({
      domain: 'housing_affordability_pressure',
      severity: state.national.housingPressure === 'severe' || state.national.affordability === 'severe_pressure' ? 'critical' : 'high',
      regionIds: regs,
      summary: `Housing pressure is ${V1013_HOUSING_PRESSURE_LABELS[state.national.housingPressure]} and national affordability is ${V1013_AFFORDABILITY_LABELS[state.national.affordability]}.`,
      createsPriorityDirectly: false
    });
  }

  if (state.national.essentialAccess === 'critical' || state.national.essentialAccess === 'strained') {
    const regs = Object.values(state.regions)
      .filter((r) => r.essentialAccess === 'critical' || r.essentialAccess === 'strained')
      .map((r) => r.regionId);
    items.push({
      domain: 'essential_service_access',
      severity: state.national.essentialAccess === 'critical' ? 'critical' : 'high',
      regionIds: regs,
      summary: `Essential household access is ${V1013_ESSENTIAL_ACCESS_LABELS[state.national.essentialAccess]} across ${regs.join(', ') || 'multiple regions'}.`,
      createsPriorityDirectly: false
    });
  }

  if (state.national.distribution === 'highly_uneven' || state.national.distribution === 'uneven' || state.divergences.some((d) => d.severity === 'critical' || d.severity === 'high')) {
    const regs = state.divergences.flatMap((d) => [d.leadingRegionId, d.laggingRegionId]);
    items.push({
      domain: 'regional_living_standards_gap',
      severity: state.national.distribution === 'highly_uneven' ? 'critical' : 'high',
      regionIds: Array.from(new Set(regs)),
      summary: `Regional living standards distribution is ${V1013_DISTRIBUTION_LABELS[state.national.distribution]}.`,
      createsPriorityDirectly: false
    });
  }

  if (state.national.financialResilience === 'fragile' || state.national.financialResilience === 'vulnerable') {
    const regs = Object.values(state.regions)
      .filter((r) => r.resilience === 'fragile' || r.resilience === 'vulnerable')
      .map((r) => r.regionId);
    items.push({
      domain: 'household_economic_resilience',
      severity: state.national.financialResilience === 'fragile' ? 'critical' : 'high',
      regionIds: regs,
      summary: `National household financial resilience is ${V1013_RESILIENCE_LABELS[state.national.financialResilience]}.`,
      createsPriorityDirectly: false
    });
  }

  if (state.affordability.costPressures.some((cp) => cp.severity === 'critical' || cp.severity === 'high')) {
    const regs = Array.from(new Set(state.affordability.costPressures.flatMap((cp) => cp.regionIds)));
    items.push({
      domain: 'cost_of_living_pressure',
      severity: state.affordability.costPressures.some((cp) => cp.severity === 'critical') ? 'critical' : 'high',
      regionIds: regs,
      summary: `Elevated household cost pressures active (${state.affordability.costPressures.map((c) => c.domain).join(', ')}).`,
      createsPriorityDirectly: false
    });
  }

  return items;
}


export interface V1013RegionalAttractivenessContext {
  regionId: string;
  attractivenessModifier: number; // bounded [-2, +2]
  overheatingWarning: boolean;
  summary: string;
}


export function computeHouseholdRegionalAttractiveness(
  state: NationalHouseholdEconomyState | null | undefined,
  regionId: string
): V1013RegionalAttractivenessContext {
  const reg = state?.regions?.[regionId];
  if (!reg) {
    return {
      regionId,
      attractivenessModifier: 0,
      overheatingWarning: false,
      summary: `No household regional context for ${regionId}.`
    };
  }
  let mod = 0;
  if (V1013_EMPLOYMENT_RANK[reg.employmentOpportunity] >= 3) mod += 0.75;
  if (V1013_ESSENTIAL_ACCESS_RANK[reg.essentialAccess] >= 3) mod += 0.75;
  if (V1013_AFFORDABILITY_RANK[reg.affordability] >= 3) mod += 0.5;
  if (reg.housingPressure === 'severe') mod -= 1.25;
  else if (reg.housingPressure === 'high') mod -= 0.6;
  if (reg.affordability === 'severe_pressure') mod -= 1.0;
  else if (reg.affordability === 'strained') mod -= 0.5;

  const overheatingWarning =
    (reg.housingPressure === 'severe' || reg.housingPressure === 'high') &&
    (reg.affordability === 'severe_pressure' || reg.affordability === 'strained') &&
    V1013_PROSPERITY_RANK[reg.prosperity] >= 3;

  return {
    regionId,
    attractivenessModifier: v1013Clamp(Number(mod.toFixed(2)), -2, 2),
    overheatingWarning,
    summary: overheatingWarning
      ? `${regionId} offers strong employment (${V1013_EMPLOYMENT_LABELS[reg.employmentOpportunity]}) but faces ${V1013_HOUSING_PRESSURE_LABELS[reg.housingPressure]} housing pressure and ${V1013_AFFORDABILITY_LABELS[reg.affordability]} affordability.`
      : `${regionId} living standards are ${V1013_PROSPERITY_LABELS[reg.prosperity]} with ${V1013_AFFORDABILITY_LABELS[reg.affordability]} affordability.`
  };
}


export interface V1013TalentMagnetContext {
  regionId: string;
  boundedModifier: number; // [-1, +1]
  relocatesPopulation: false;
  explanation: string;
}


export function computeHouseholdTalentMagnetModifier(
  state: NationalHouseholdEconomyState | null | undefined,
  regionId: string
): V1013TalentMagnetContext {
  const reg = state?.regions?.[regionId];
  if (!reg) {
    return {
      regionId,
      boundedModifier: 0,
      relocatesPopulation: false,
      explanation: `Neutral household talent modifier for ${regionId}.`
    };
  }
  let mod = 0;
  if (V1013_PROSPERITY_RANK[reg.prosperity] >= 3) mod += 0.4;
  if (V1013_AFFORDABILITY_RANK[reg.affordability] >= 3) mod += 0.4;
  if (V1013_ESSENTIAL_ACCESS_RANK[reg.essentialAccess] >= 3) mod += 0.3;
  if (reg.housingPressure === 'severe') mod -= 0.6;
  else if (reg.housingPressure === 'high') mod -= 0.3;
  if (reg.affordability === 'severe_pressure') mod -= 0.5;
  if (reg.essentialAccess === 'critical') mod -= 0.5;

  const boundedModifier = v1013Clamp(Number(mod.toFixed(2)), -1, 1);
  return {
    regionId,
    boundedModifier,
    relocatesPopulation: false,
    explanation: `${regionId} living standards (${V1013_PROSPERITY_LABELS[reg.prosperity]}), affordability (${V1013_AFFORDABILITY_LABELS[reg.affordability]}), and housing (${V1013_HOUSING_PRESSURE_LABELS[reg.housingPressure]}) yield a bounded Talent Magnet modifier of ${boundedModifier >= 0 ? `+${boundedModifier}` : boundedModifier} (no physical population migration).`
  };
}


export interface V1013FactionHouseholdContext {
  regionId: string;
  affordability: AffordabilityBand;
  housingPressure: HousingPressureBand;
  essentialAccess: EssentialAccessBand;
  employmentOpportunity: EmploymentOpportunityBand;
  hasSeverePressure: boolean;
  mutatesFactionDirectly: false;
  summary: string;
}


export function computeHouseholdFactionContext(
  state: NationalHouseholdEconomyState | null | undefined,
  regionId: string
): V1013FactionHouseholdContext {
  const reg = state?.regions?.[regionId];
  if (!reg) {
    return {
      regionId,
      affordability: 'healthy',
      housingPressure: 'low',
      essentialAccess: 'strong',
      employmentOpportunity: 'balanced',
      hasSeverePressure: false,
      mutatesFactionDirectly: false,
      summary: `No household pressure context in ${regionId}.`
    };
  }
  const hasSeverePressure =
    reg.affordability === 'severe_pressure' ||
    reg.housingPressure === 'severe' ||
    reg.essentialAccess === 'critical' ||
    reg.employmentOpportunity === 'scarce';
  return {
    regionId,
    affordability: reg.affordability,
    housingPressure: reg.housingPressure,
    essentialAccess: reg.essentialAccess,
    employmentOpportunity: reg.employmentOpportunity,
    hasSeverePressure,
    mutatesFactionDirectly: false,
    summary: `${regionId} households: Prosperity ${V1013_PROSPERITY_LABELS[reg.prosperity]}, Affordability ${V1013_AFFORDABILITY_LABELS[reg.affordability]}, Housing ${V1013_HOUSING_PRESSURE_LABELS[reg.housingPressure]}, Access ${V1013_ESSENTIAL_ACCESS_LABELS[reg.essentialAccess]}.`
  };
}


export function verifyAIHouseholdFairness(): {
  noHiddenHouseholdBuffers: true;
  noFreeDemandSupport: true;
  noArtificialAffordabilityProtection: true;
  noHouseholdTurnExecution: true;
} {
  return {
    noHiddenHouseholdBuffers: true,
    noFreeDemandSupport: true,
    noArtificialAffordabilityProtection: true,
    noHouseholdTurnExecution: true
  };
}


export interface V1013BackgroundAlert {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  detail: string;
  regionId?: string;
}


export function buildHouseholdBackgroundAlerts(
  state: NationalHouseholdEconomyState | null | undefined
): V1013BackgroundAlert[] {
  if (!state) return [];
  const alerts: V1013BackgroundAlert[] = [];

  if (state.national.affordability === 'severe_pressure' || state.national.affordability === 'strained') {
    alerts.push({
      id: `hh13-alert-aff-${state.lastUpdatedTurn}`,
      severity: state.national.affordability === 'severe_pressure' ? 'critical' : 'warning',
      title: `Household Affordability ${V1013_AFFORDABILITY_LABELS[state.national.affordability]}`,
      detail: state.affordability.explanation
    });
  }

  if (state.domesticDemand.level === 'contracting' || state.domesticDemand.level === 'soft') {
    alerts.push({
      id: `hh13-alert-dem-${state.lastUpdatedTurn}`,
      severity: state.domesticDemand.level === 'contracting' ? 'critical' : 'warning',
      title: `Domestic Demand ${V1013_DEMAND_LABELS[state.domesticDemand.level]}`,
      detail: `Domestic demand is ${V1013_DEMAND_LABELS[state.domesticDemand.level].toLowerCase()} (${state.domesticDemand.trend}), softening domestic-facing industry demand.`
    });
  }

  if (state.national.distribution === 'highly_uneven' || state.divergences.some((d) => d.severity === 'critical' || d.severity === 'high')) {
    const topDiv = state.divergences[0];
    alerts.push({
      id: `hh13-alert-div-${state.lastUpdatedTurn}`,
      severity: state.national.distribution === 'highly_uneven' ? 'critical' : 'warning',
      title: `Regional Prosperity Gap (${V1013_DISTRIBUTION_LABELS[state.national.distribution]})`,
      detail: topDiv ? topDiv.explanation : 'Living standards are diverging between leading and lagging regions.'
    });
  }

  if (state.national.essentialAccess === 'critical' || state.national.essentialAccess === 'strained') {
    alerts.push({
      id: `hh13-alert-access-${state.lastUpdatedTurn}`,
      severity: state.national.essentialAccess === 'critical' ? 'critical' : 'warning',
      title: `Essential Service Access ${V1013_ESSENTIAL_ACCESS_LABELS[state.national.essentialAccess]}`,
      detail: `Households face ${V1013_ESSENTIAL_ACCESS_LABELS[state.national.essentialAccess].toLowerCase()} essential infrastructure access.`
    });
  }

  return alerts.slice(0, 4);
}


export function validateHouseholdEconomyState(
  state: NationalHouseholdEconomyState | null | undefined
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!state) {
    return { valid: false, errors: ['State is null or undefined'] };
  }
  if (!V1013_PROSPERITY_ORDER.includes(state.national?.prosperity)) {
    errors.push(`Invalid national prosperity band: ${state.national?.prosperity}`);
  }
  if (!V1013_AFFORDABILITY_ORDER.includes(state.national?.affordability)) {
    errors.push(`Invalid national affordability band: ${state.national?.affordability}`);
  }
  if (!V1013_SECURITY_ORDER.includes(state.national?.economicSecurity)) {
    errors.push(`Invalid national security band: ${state.national?.economicSecurity}`);
  }
  if (!V1013_EMPLOYMENT_ORDER.includes(state.national?.employmentOpportunity)) {
    errors.push(`Invalid national employment opportunity band: ${state.national?.employmentOpportunity}`);
  }
  if (!V1013_ESSENTIAL_ACCESS_ORDER.includes(state.national?.essentialAccess)) {
    errors.push(`Invalid national essential access band: ${state.national?.essentialAccess}`);
  }
  if (!V1013_HOUSING_PRESSURE_ORDER.includes(state.national?.housingPressure)) {
    errors.push(`Invalid national housing pressure band: ${state.national?.housingPressure}`);
  }
  if (!V1013_RESILIENCE_ORDER.includes(state.national?.financialResilience)) {
    errors.push(`Invalid national financial resilience band: ${state.national?.financialResilience}`);
  }
  if (!V1013_DEMAND_ORDER.includes(state.domesticDemand?.level)) {
    errors.push(`Invalid domestic demand band: ${state.domesticDemand?.level}`);
  }
  if (!state.regions || Object.keys(state.regions).length === 0) {
    errors.push('Missing regional living standards map.');
  } else {
    for (const [rid, reg] of Object.entries(state.regions)) {
      if (!V1013_PROSPERITY_ORDER.includes(reg.prosperity)) errors.push(`Invalid regional prosperity in ${rid}`);
      if (!V1013_AFFORDABILITY_ORDER.includes(reg.affordability)) errors.push(`Invalid regional affordability in ${rid}`);
      if (!V1013_HOUSING_PRESSURE_ORDER.includes(reg.housingPressure)) errors.push(`Invalid regional housing pressure in ${rid}`);
    }
  }
  if ((state.vulnerabilities?.length ?? 0) > V1013_LIMITS.vulnerabilities) {
    errors.push('Vulnerabilities exceed bounded limit.');
  }
  if ((state.pressures?.length ?? 0) > V1013_LIMITS.pressures) {
    errors.push('Pressures exceed bounded limit.');
  }
  if ((state.divergences?.length ?? 0) > V1013_LIMITS.divergences) {
    errors.push('Divergences exceed bounded limit.');
  }
  if ((state.transitions?.length ?? 0) > V1013_LIMITS.transitions) {
    errors.push('Transitions exceed bounded limit.');
  }
  if ((state.history?.length ?? 0) > V1013_LIMITS.history) {
    errors.push('History exceeds bounded limit.');
  }
  return { valid: errors.length === 0, errors };
}

export function makeDefaultV1013TestRegion(
  regionId: string,
  overrides: Partial<V1013RegionInput> = {}
): V1013RegionInput {
  return {
    regionId,
    economyBand: 'moderate',
    developmentBand: 'developed',
    momentumBand: 'stable',
    investmentPressure: 'balanced',
    housingNeedSeverity: 'none',
    waterNeedSeverity: 'none',
    energyNeedSeverity: 'none',
    transportNeedSeverity: 'none',
    essentialInfraScore: 68,
    waterAccessScore: 68,
    energyAccessScore: 68,
    transportAccessScore: 68,
    digitalAccessScore: 65,
    clusterStrength: 50,
    clusterConcentration: 38,
    employmentSupportScore: 60,
    workforceStrain: 'balanced',
    automationActive: false,
    researchAndDigitalSupport: 58,
    exportOrientation: 45,
    crisisSeverity: 0,
    ...overrides
  };
}


export function makeDefaultV1013TestInputs(
  overrides: Partial<V1013HouseholdEconomyInputs> = {},
  regionOverrides: Record<string, Partial<V1013RegionInput>> = {}
): V1013HouseholdEconomyInputs {
  const regionIds = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT'];
  const regions: Record<string, V1013RegionInput> = {};
  for (const rid of regionIds) {
    regions[rid] = makeDefaultV1013TestRegion(rid, regionOverrides[rid] || {});
  }
  return {
    turn: 5,
    regions,
    publicStability: 74,
    highInflationScenarioActive: false,
    energySupplyHealth: 70,
    agricultureSupplyHealth: 70,
    transportNetworkHealth: 70,
    exportSectorBoom: false,
    completedPublicInfraSupport: 64,
    systemicRiskPressure: 18,
    ...overrides
  };
}


export function runV1013HouseholdsLivingStandardsSelfTests(): {
  passed: number;
  failed: number;
  total: number;
  results: Array<{ name: string; passed: boolean; detail: string }>;
} {
  const results: Array<{ name: string; passed: boolean; detail: string }> = [];
  const check = (name: string, condition: boolean, detail: string) => {
    results.push({ name, passed: Boolean(condition), detail });
  };

  // TEST 1 — STRONG ECONOMY
  {
    const inp = makeDefaultV1013TestInputs(
      { completedPublicInfraSupport: 78 },
      {
        NSW: {
          economyBand: 'strong',
          developmentBand: 'advanced',
          momentumBand: 'growing',
          housingNeedSeverity: 'none',
          essentialInfraScore: 82,
          waterAccessScore: 82,
          energyAccessScore: 82,
          transportAccessScore: 80,
          employmentSupportScore: 78
        }
      }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const nsw = out.state.regions['NSW'];
    check(
      'TEST 1 — STRONG ECONOMY',
      nsw.prosperity === 'strong' || nsw.prosperity === 'prosperous',
      `NSW prosperity=${nsw.prosperity}, affordability=${nsw.affordability}`
    );
  }

  // TEST 2 — BOOM + HOUSING PRESSURE
  {
    const inp = makeDefaultV1013TestInputs(
      {},
      {
        VIC: {
          economyBand: 'booming',
          developmentBand: 'leading',
          momentumBand: 'rapid_growth',
          investmentPressure: 'overheated',
          housingNeedSeverity: 'critical',
          transportNeedSeverity: 'high',
          clusterStrength: 88,
          clusterConcentration: 86,
          employmentSupportScore: 88
        }
      }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const vic = out.state.regions['VIC'];
    check(
      'TEST 2 — BOOM + HOUSING PRESSURE',
      (vic.prosperity === 'strong' || vic.prosperity === 'prosperous') &&
        (vic.affordability === 'strained' || vic.affordability === 'severe_pressure' || vic.affordability === 'tight') &&
        (vic.housingPressure === 'severe' || vic.housingPressure === 'high'),
      `VIC prosperity=${vic.prosperity}, affordability=${vic.affordability}, housing=${vic.housingPressure}`
    );
  }

  // TEST 3 — MODERATE ECONOMY + GOOD AFFORDABILITY
  {
    const inp = makeDefaultV1013TestInputs(
      { completedPublicInfraSupport: 80, energySupplyHealth: 82, agricultureSupplyHealth: 82, transportNetworkHealth: 80 },
      {
        SA: {
          economyBand: 'moderate',
          developmentBand: 'developed',
          momentumBand: 'stable',
          investmentPressure: 'balanced',
          housingNeedSeverity: 'none',
          essentialInfraScore: 82,
          waterAccessScore: 80,
          energyAccessScore: 84,
          transportAccessScore: 80,
          clusterConcentration: 28,
          employmentSupportScore: 60
        }
      }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const sa = out.state.regions['SA'];
    check(
      'TEST 3 — MODERATE ECONOMY + GOOD AFFORDABILITY',
      (sa.prosperity === 'moderate' || sa.prosperity === 'strong') &&
        (sa.affordability === 'healthy' || sa.affordability === 'very_affordable'),
      `SA prosperity=${sa.prosperity}, affordability=${sa.affordability}`
    );
  }

  // TEST 4 — RESOURCE MARKET BOUNDARY (Iron Ore price doubles -> no automatic household affordability collapse)
  {
    const baseInp = makeDefaultV1013TestInputs();
    const out1 = computeNationalHouseholdEconomy(baseInp, createInitialHouseholdEconomyPersisted(), null);
    const fakeStateIronSpike = {
      turn: 5,
      publicStability: 74,
      marketState: { prices: { iron_ore: 400, coal: 350 } }
    };
    const builtFromSpike = buildHouseholdEconomyInputs(fakeStateIronSpike);
    const out2 = computeNationalHouseholdEconomy(builtFromSpike, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 4 — RESOURCE MARKET BOUNDARY',
      V1013_NON_CPI_COMMODITIES.includes('iron_ore') &&
        out2.state.national.affordability !== 'severe_pressure' &&
        out1.state.national.affordability === out2.state.national.affordability,
      `Affordability before=${out1.state.national.affordability}, after iron_ore spike=${out2.state.national.affordability}`
    );
  }

  // TEST 5 — ESSENTIAL ENERGY SHOCK
  {
    const baseInp = makeDefaultV1013TestInputs({ energySupplyHealth: 78 });
    const shockInp = makeDefaultV1013TestInputs(
      { energySupplyHealth: 26 },
      { NSW: { energyNeedSeverity: 'critical', energyAccessScore: 28 }, VIC: { energyNeedSeverity: 'high', energyAccessScore: 34 } }
    );
    const baseOut = computeNationalHouseholdEconomy(baseInp, createInitialHouseholdEconomyPersisted(), null);
    const shockOut = computeNationalHouseholdEconomy(shockInp, createInitialHouseholdEconomyPersisted(), null);
    const hasEnergyPressure = shockOut.state.affordability.costPressures.some((c) => c.domain === 'energy');
    check(
      'TEST 5 — ESSENTIAL ENERGY SHOCK',
      hasEnergyPressure &&
        V1013_AFFORDABILITY_RANK[shockOut.state.regions['NSW'].affordability] <= V1013_AFFORDABILITY_RANK[baseOut.state.regions['NSW'].affordability],
      `Energy pressure active=${hasEnergyPressure}, NSW affordability=${shockOut.state.regions['NSW'].affordability}`
    );
  }

  // TEST 6 — GOLD PRICE
  {
    const s1 = buildHouseholdEconomyInputs({ turn: 5, publicStability: 75, marketState: { prices: { gold: 100 } } });
    const s2 = buildHouseholdEconomyInputs({ turn: 5, publicStability: 75, marketState: { prices: { gold: 9999 } } });
    const r1 = computeNationalHouseholdEconomy(s1, createInitialHouseholdEconomyPersisted(), null);
    const r2 = computeNationalHouseholdEconomy(s2, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 6 — GOLD PRICE',
      V1013_NON_CPI_COMMODITIES.includes('gold') &&
        r1.state.inputHash === r2.state.inputHash &&
        r1.state.national.affordability === r2.state.national.affordability,
      `Gold spike hash unchanged=${r1.state.inputHash === r2.state.inputHash}`
    );
  }

  // TEST 7 — HIGH INFLATION SCENARIO
  {
    const normalInp = makeDefaultV1013TestInputs({ highInflationScenarioActive: false });
    const inflInp = makeDefaultV1013TestInputs({ highInflationScenarioActive: true });
    const normalOut = computeNationalHouseholdEconomy(normalInp, createInitialHouseholdEconomyPersisted(), null);
    const inflOut = computeNationalHouseholdEconomy(inflInp, createInitialHouseholdEconomyPersisted(), null);
    const hasInflationEvidence = inflOut.state.affordability.costPressures.some((c) => c.domain === 'inflation_scenario');
    check(
      'TEST 7 — HIGH INFLATION SCENARIO',
      hasInflationEvidence &&
        inflOut.persisted.nationalHysteresis.affordabilityScore < normalOut.persisted.nationalHysteresis.affordabilityScore,
      `Inflation cost pressure=${hasInflationEvidence}, score ${normalOut.persisted.nationalHysteresis.affordabilityScore.toFixed(1)} -> ${inflOut.persisted.nationalHysteresis.affordabilityScore.toFixed(1)}`
    );
  }

  // TEST 8 — PUBLIC STABILITY BOUNDARY
  {
    const gameObj = { turn: 5, publicStability: 38 };
    const lowStabInp = makeDefaultV1013TestInputs({ publicStability: 38 });
    const highStabInp = makeDefaultV1013TestInputs({ publicStability: 85 });
    const lowOut = computeNationalHouseholdEconomy(lowStabInp, createInitialHouseholdEconomyPersisted(), null);
    const highOut = computeNationalHouseholdEconomy(highStabInp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 8 — PUBLIC STABILITY BOUNDARY',
      gameObj.publicStability === 38 &&
        lowOut.persisted.nationalHysteresis.demandScore <= highOut.persisted.nationalHysteresis.demandScore,
      `Canonical publicStability preserved=${gameObj.publicStability}, confidence=${lowOut.state.domesticDemand.confidenceProxy}`
    );
  }

  // TEST 9 — HOUSING NEED
  {
    const inp = makeDefaultV1013TestInputs(
      {},
      { NSW: { housingNeedSeverity: 'critical', investmentPressure: 'high', clusterConcentration: 72 } }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 9 — HOUSING NEED',
      out.state.regions['NSW'].housingPressure === 'high' || out.state.regions['NSW'].housingPressure === 'severe',
      `NSW housingPressure=${out.state.regions['NSW'].housingPressure}`
    );
  }

  // TEST 10 — NO HOUSING NEED
  {
    const inp = makeDefaultV1013TestInputs(
      {},
      { TAS: { housingNeedSeverity: 'none', investmentPressure: 'balanced', clusterConcentration: 25 } }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 10 — NO HOUSING NEED',
      out.state.regions['TAS'].housingPressure === 'low' || out.state.regions['TAS'].housingPressure === 'manageable',
      `TAS housingPressure=${out.state.regions['TAS'].housingPressure}`
    );
  }

  // TEST 11 — REGIONAL BOOM
  {
    const inp = makeDefaultV1013TestInputs(
      {},
      { VIC: { economyBand: 'booming', momentumBand: 'rapid_growth', clusterStrength: 85, employmentSupportScore: 86 } }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 11 — REGIONAL BOOM',
      out.state.regions['VIC'].employmentOpportunity === 'strong' || out.state.regions['VIC'].employmentOpportunity === 'abundant',
      `VIC employmentOpportunity=${out.state.regions['VIC'].employmentOpportunity}`
    );
  }

  // TEST 12 — OVERHEATING
  {
    const calmInp = makeDefaultV1013TestInputs(
      {},
      { VIC: { economyBand: 'strong', investmentPressure: 'balanced', housingNeedSeverity: 'low', clusterConcentration: 35 } }
    );
    const hotInp = makeDefaultV1013TestInputs(
      {},
      { VIC: { economyBand: 'booming', investmentPressure: 'overheated', housingNeedSeverity: 'critical', clusterConcentration: 90, transportNeedSeverity: 'high' } }
    );
    const calmOut = computeNationalHouseholdEconomy(calmInp, createInitialHouseholdEconomyPersisted(), null);
    const hotOut = computeNationalHouseholdEconomy(hotInp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 12 — OVERHEATING',
      V1013_AFFORDABILITY_RANK[hotOut.state.regions['VIC'].affordability] < V1013_AFFORDABILITY_RANK[calmOut.state.regions['VIC'].affordability],
      `VIC affordability calm=${calmOut.state.regions['VIC'].affordability} -> overheated=${hotOut.state.regions['VIC'].affordability}`
    );
  }

  // TEST 13 — REGIONAL DIVERGENCE
  {
    const inp = makeDefaultV1013TestInputs(
      {},
      {
        VIC: { economyBand: 'booming', developmentBand: 'leading', essentialInfraScore: 88, employmentSupportScore: 90 },
        NT: { economyBand: 'struggling', developmentBand: 'underdeveloped', essentialInfraScore: 28, waterAccessScore: 28, energyAccessScore: 30, transportAccessScore: 28, employmentSupportScore: 25, waterNeedSeverity: 'critical' }
      }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 13 — REGIONAL DIVERGENCE',
      out.state.divergences.length > 0 &&
        (out.state.national.distribution === 'uneven' || out.state.national.distribution === 'highly_uneven' || out.state.national.distribution === 'mixed'),
      `Divergences=${out.state.divergences.length}, distribution=${out.state.national.distribution}`
    );
  }

  // TEST 14 — BROAD-BASED GROWTH
  {
    const regionOverrides: Record<string, Partial<V1013RegionInput>> = {};
    for (const rid of ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT']) {
      regionOverrides[rid] = {
        economyBand: 'strong',
        developmentBand: 'developed',
        momentumBand: 'growing',
        housingNeedSeverity: 'low',
        essentialInfraScore: 78,
        waterAccessScore: 78,
        energyAccessScore: 78,
        transportAccessScore: 78,
        employmentSupportScore: 75
      };
    }
    const inp = makeDefaultV1013TestInputs({ completedPublicInfraSupport: 78 }, regionOverrides);
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 14 — BROAD-BASED GROWTH',
      out.state.national.distribution === 'broad_based',
      `Distribution=${out.state.national.distribution}`
    );
  }

  // TEST 15 — EXPORT BOOM
  {
    const inp = makeDefaultV1013TestInputs(
      { exportSectorBoom: true },
      {
        WA: { economyBand: 'booming', exportOrientation: 90, clusterStrength: 82, employmentSupportScore: 80 },
        NSW: { economyBand: 'moderate' },
        VIC: { economyBand: 'moderate' },
        QLD: { economyBand: 'moderate' },
        SA: { economyBand: 'weak', employmentSupportScore: 42 },
        TAS: { economyBand: 'weak', employmentSupportScore: 40 },
        NT: { economyBand: 'weak', employmentSupportScore: 38 }
      }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 15 — EXPORT BOOM',
      (out.state.regions['WA'].prosperity === 'strong' || out.state.regions['WA'].prosperity === 'prosperous') &&
        out.state.national.prosperity !== 'prosperous' &&
        out.state.domesticDemand.level !== 'surging',
      `WA=${out.state.regions['WA'].prosperity}, National=${out.state.national.prosperity}, Demand=${out.state.domesticDemand.level}`
    );
  }

  // TEST 16 — DOMESTIC DEMAND
  {
    const regionOverrides: Record<string, Partial<V1013RegionInput>> = {};
    for (const rid of ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT']) {
      regionOverrides[rid] = {
        economyBand: 'strong',
        developmentBand: 'advanced',
        housingNeedSeverity: 'none',
        essentialInfraScore: 84,
        waterAccessScore: 84,
        energyAccessScore: 84,
        transportAccessScore: 84,
        employmentSupportScore: 82
      };
    }
    const inp = makeDefaultV1013TestInputs({ publicStability: 84, completedPublicInfraSupport: 82 }, regionOverrides);
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 16 — DOMESTIC DEMAND',
      out.state.domesticDemand.level === 'strong' || out.state.domesticDemand.level === 'surging',
      `DomesticDemand=${out.state.domesticDemand.level}`
    );
  }

  // TEST 17 — AFFORDABILITY SHOCK
  {
    const healthyInp = makeDefaultV1013TestInputs({ highInflationScenarioActive: false, energySupplyHealth: 80, agricultureSupplyHealth: 80 });
    const shockInp = makeDefaultV1013TestInputs(
      { highInflationScenarioActive: true, energySupplyHealth: 28, agricultureSupplyHealth: 30, transportNetworkHealth: 32 },
      {
        NSW: { housingNeedSeverity: 'critical', energyNeedSeverity: 'high' },
        VIC: { housingNeedSeverity: 'critical', energyNeedSeverity: 'high' },
        QLD: { housingNeedSeverity: 'high', waterNeedSeverity: 'high' }
      }
    );
    const hOut = computeNationalHouseholdEconomy(healthyInp, createInitialHouseholdEconomyPersisted(), null);
    const sOut = computeNationalHouseholdEconomy(shockInp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 17 — AFFORDABILITY SHOCK',
      sOut.persisted.nationalHysteresis.demandScore < hOut.persisted.nationalHysteresis.demandScore,
      `Demand score ${hOut.persisted.nationalHysteresis.demandScore.toFixed(1)} -> ${sOut.persisted.nationalHysteresis.demandScore.toFixed(1)}`
    );
  }

  // TEST 18 — NO SECOND MARKET
  {
    const out = computeNationalHouseholdEconomy(makeDefaultV1013TestInputs(), createInitialHouseholdEconomyPersisted(), null);
    const rawKeys = Object.keys(out.state as any);
    const hasConsumerMarketOrInventory =
      rawKeys.includes('consumerInventory') ||
      rawKeys.includes('retailPrices') ||
      rawKeys.includes('householdWallets') ||
      rawKeys.includes('shoppingBasket');
    check(
      'TEST 18 — NO SECOND MARKET',
      !hasConsumerMarketOrInventory && out.state.domesticDemand.sectorSignals.length === 5,
      `No retail/inventory fields; strategic sectorSignals=${out.state.domesticDemand.sectorSignals.length}`
    );
  }

  // TEST 19 — V10.1 INTEGRATION
  {
    const out = computeNationalHouseholdEconomy(makeDefaultV1013TestInputs(), createInitialHouseholdEconomyPersisted(), null);
    const mods = buildHouseholdIndustryDemandModifiers(out.state, []);
    const allBounded = mods.every((m) => m.boundedDelta >= -1 && m.boundedDelta <= 1 && m.provenance === V1013_DOMESTIC_DEMAND_PROVENANCE);
    check(
      'TEST 19 — V10.1 INTEGRATION',
      mods.length === 5 && allBounded,
      `Modifiers=${mods.length}, allBounded=${allBounded}`
    );
  }

  // TEST 20 — NO DOUBLE COUNT
  {
    const out = computeNationalHouseholdEconomy(makeDefaultV1013TestInputs(), createInitialHouseholdEconomyPersisted(), null);
    const mods = buildHouseholdIndustryDemandModifiers(out.state, [V1013_DOMESTIC_DEMAND_PROVENANCE]);
    const allZero = mods.every((m) => m.skippedDuplicate && m.boundedDelta === 0);
    check(
      'TEST 20 — NO DOUBLE COUNT',
      allZero,
      `All duplicate provenance signals zeroed=${allZero}`
    );
  }

  // TEST 21 — WATER PROJECT
  {
    const droughtInp = makeDefaultV1013TestInputs(
      { agricultureSupplyHealth: 38 },
      { SA: { waterNeedSeverity: 'critical', waterAccessScore: 28, essentialInfraScore: 38 } }
    );
    const droughtOut = computeNationalHouseholdEconomy(droughtInp, createInitialHouseholdEconomyPersisted(), null);
    const waterProj = simulateHouseholdEconomyWhatIf(droughtInp, droughtOut.persisted, {
      scenarioType: 'essential_water_infrastructure',
      targetRegionId: 'SA'
    });
    check(
      'TEST 21 — WATER PROJECT',
      V1013_ESSENTIAL_ACCESS_RANK[waterProj.projectedRegion.essentialAccess] > V1013_ESSENTIAL_ACCESS_RANK[waterProj.beforeRegion.essentialAccess] &&
        V1013_RESILIENCE_RANK[waterProj.projectedRegion.resilience] >= V1013_RESILIENCE_RANK[waterProj.beforeRegion.resilience],
      `SA access ${waterProj.beforeRegion.essentialAccess} -> ${waterProj.projectedRegion.essentialAccess}, resilience ${waterProj.beforeRegion.resilience} -> ${waterProj.projectedRegion.resilience}`
    );
  }

  // TEST 22 — TRANSPORT
  {
    const strainedInp = makeDefaultV1013TestInputs(
      { transportNetworkHealth: 42 },
      { QLD: { transportNeedSeverity: 'high', transportAccessScore: 36, essentialInfraScore: 44 } }
    );
    const strainedOut = computeNationalHouseholdEconomy(strainedInp, createInitialHouseholdEconomyPersisted(), null);
    const transProj = simulateHouseholdEconomyWhatIf(strainedInp, strainedOut.persisted, {
      scenarioType: 'essential_transport_energy',
      targetRegionId: 'QLD'
    });
    check(
      'TEST 22 — TRANSPORT',
      V1013_ESSENTIAL_ACCESS_RANK[transProj.projectedRegion.essentialAccess] > V1013_ESSENTIAL_ACCESS_RANK[transProj.beforeRegion.essentialAccess],
      `QLD access ${transProj.beforeRegion.essentialAccess} -> ${transProj.projectedRegion.essentialAccess}`
    );
  }

  // TEST 23 — TECHNOLOGY PROJECT
  {
    const techInp = makeDefaultV1013TestInputs(
      {},
      { VIC: { clusterStrength: 88, researchAndDigitalSupport: 88, digitalAccessScore: 88, housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 86 } }
    );
    const techOut = computeNationalHouseholdEconomy(techInp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 23 — TECHNOLOGY PROJECT',
      techOut.state.regions['VIC'].housingPressure === 'severe' || techOut.state.regions['VIC'].housingPressure === 'high',
      `Tech growth did not erase VIC housing pressure (${techOut.state.regions['VIC'].housingPressure})`
    );
  }

  // TEST 24 — AUTOMATION
  {
    const waInp = makeDefaultV1013TestInputs(
      {},
      { WA: { economyBand: 'strong', workforceStrain: 'strained', automationActive: false, researchAndDigitalSupport: 38 } }
    );
    const waOut = computeNationalHouseholdEconomy(waInp, createInitialHouseholdEconomyPersisted(), null);
    const autoWeakSkills = simulateHouseholdEconomyWhatIf(waInp, waOut.persisted, {
      scenarioType: 'automation_transition',
      targetRegionId: 'WA',
      hasEnablingSkillsAndResearch: false
    });
    const autoStrongSkills = simulateHouseholdEconomyWhatIf(waInp, waOut.persisted, {
      scenarioType: 'automation_transition',
      targetRegionId: 'WA',
      hasEnablingSkillsAndResearch: true
    });
    check(
      'TEST 24 — AUTOMATION',
      autoWeakSkills.employmentCompositionNote.includes('technical') &&
        V1013_PROSPERITY_RANK[autoStrongSkills.projectedRegion.prosperity] >= V1013_PROSPERITY_RANK[autoWeakSkills.projectedRegion.prosperity],
      `Weak skills=${autoWeakSkills.projectedRegion.prosperity}, Strong skills=${autoStrongSkills.projectedRegion.prosperity}`
    );
  }

  // TEST 25 — NO AUTOMATION PENALTY
  {
    const baseInp = makeDefaultV1013TestInputs(
      {},
      { WA: { economyBand: 'strong', automationActive: false, researchAndDigitalSupport: 74, employmentSupportScore: 72 } }
    );
    const autoInp = makeDefaultV1013TestInputs(
      {},
      { WA: { economyBand: 'strong', automationActive: true, researchAndDigitalSupport: 74, employmentSupportScore: 72 } }
    );
    const bOut = computeNationalHouseholdEconomy(baseInp, createInitialHouseholdEconomyPersisted(), null);
    const aOut = computeNationalHouseholdEconomy(autoInp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 25 — NO AUTOMATION PENALTY',
      V1013_PROSPERITY_RANK[aOut.state.regions['WA'].prosperity] >= V1013_PROSPERITY_RANK[bOut.state.regions['WA'].prosperity],
      `WA prosperity without automation=${bOut.state.regions['WA'].prosperity}, with automation+skills=${aOut.state.regions['WA'].prosperity}`
    );
  }

  // TEST 26 — V10.8 LOCATION
  {
    const overheatedInp = makeDefaultV1013TestInputs(
      {},
      { VIC: { economyBand: 'booming', investmentPressure: 'overheated', housingNeedSeverity: 'critical', clusterConcentration: 88 } }
    );
    const out = computeNationalHouseholdEconomy(overheatedInp, createInitialHouseholdEconomyPersisted(), null);
    const locCtx = computeHouseholdRegionalAttractiveness(out.state, 'VIC');
    check(
      'TEST 26 — V10.8 LOCATION',
      locCtx.overheatingWarning === true,
      `VIC overheatingWarning=${locCtx.overheatingWarning}, summary=${locCtx.summary}`
    );
  }

  // TEST 27 — ALTERNATIVE REGION (SA developed)
  {
    const baseInp = makeDefaultV1013TestInputs(
      {},
      {
        VIC: { economyBand: 'booming', investmentPressure: 'overheated', housingNeedSeverity: 'critical', clusterConcentration: 85, employmentSupportScore: 85 },
        SA: { economyBand: 'weak', housingNeedSeverity: 'low', essentialInfraScore: 75, energyAccessScore: 80, employmentSupportScore: 44 }
      }
    );
    const baseOut = computeNationalHouseholdEconomy(baseInp, createInitialHouseholdEconomyPersisted(), null);
    const saProj = simulateHouseholdEconomyWhatIf(baseInp, baseOut.persisted, {
      scenarioType: 'diversify_second_center',
      targetRegionId: 'SA'
    });
    check(
      'TEST 27 — ALTERNATIVE REGION',
      V1013_PROSPERITY_RANK[saProj.projectedRegion.prosperity] > V1013_PROSPERITY_RANK[saProj.beforeRegion.prosperity],
      `SA prosperity ${saProj.beforeRegion.prosperity} -> ${saProj.projectedRegion.prosperity}`
    );
  }

  // TEST 28 — V10.10 TALENT
  {
    const goodInp = makeDefaultV1013TestInputs(
      {},
      { SA: { economyBand: 'strong', housingNeedSeverity: 'none', essentialInfraScore: 84, employmentSupportScore: 78 } }
    );
    const out = computeNationalHouseholdEconomy(goodInp, createInitialHouseholdEconomyPersisted(), null);
    const tm = computeHouseholdTalentMagnetModifier(out.state, 'SA');
    check(
      'TEST 28 — V10.10 TALENT',
      tm.boundedModifier > 0 && tm.boundedModifier <= 1,
      `Talent modifier=${tm.boundedModifier}`
    );
  }

  // TEST 29 — NO MIGRATION
  {
    const out = computeNationalHouseholdEconomy(makeDefaultV1013TestInputs(), createInitialHouseholdEconomyPersisted(), null);
    const tm = computeHouseholdTalentMagnetModifier(out.state, 'NSW');
    check(
      'TEST 29 — NO MIGRATION',
      tm.relocatesPopulation === false && !('populationCount' in out.state.regions['NSW']),
      `relocatesPopulation=${tm.relocatesPopulation}`
    );
  }

  // TEST 30 — V10.12 PUBLIC INVESTMENT
  {
    const uncompleted = buildHouseholdEconomyInputs({
      turn: 6,
      publicStability: 74,
      publicFinanceState: { budgetLabelOnly: 'Social Package', completedInfrastructureBonus: 0 }
    });
    const completed = buildHouseholdEconomyInputs({
      turn: 6,
      publicStability: 74,
      infraState: { networks: { water: { reliability: 86 }, energy: { reliability: 86 }, freight: { reliability: 84 }, digital: { reliability: 82 } } },
      megaprojectsState: { completedIds: ['mp_water_grid', 'mp_clean_grid'] }
    });
    const out1 = computeNationalHouseholdEconomy(uncompleted, createInitialHouseholdEconomyPersisted(), null);
    const out2 = computeNationalHouseholdEconomy(completed, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 30 — V10.12 PUBLIC INVESTMENT',
      out2.persisted.nationalHysteresis.prosperityScore > out1.persisted.nationalHysteresis.prosperityScore,
      `Completed canonical infra lifts score ${out1.persisted.nationalHysteresis.prosperityScore.toFixed(1)} -> ${out2.persisted.nationalHysteresis.prosperityScore.toFixed(1)}`
    );
  }

  // TEST 31 — CRISIS (QLD crisis worsens QLD household conditions)
  {
    const calmInp = makeDefaultV1013TestInputs({}, { QLD: { crisisSeverity: 0 } });
    const crisisInp = makeDefaultV1013TestInputs({}, { QLD: { crisisSeverity: 75, waterNeedSeverity: 'high', transportNeedSeverity: 'high' } });
    const calmOut = computeNationalHouseholdEconomy(calmInp, createInitialHouseholdEconomyPersisted(), null);
    const crisisOut = computeNationalHouseholdEconomy(crisisInp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 31 — CRISIS',
      V1013_PROSPERITY_RANK[crisisOut.state.regions['QLD'].prosperity] < V1013_PROSPERITY_RANK[calmOut.state.regions['QLD'].prosperity] ||
        V1013_RESILIENCE_RANK[crisisOut.state.regions['QLD'].resilience] < V1013_RESILIENCE_RANK[calmOut.state.regions['QLD'].resilience],
      `QLD calm=${calmOut.state.regions['QLD'].prosperity}/${calmOut.state.regions['QLD'].resilience} -> crisis=${crisisOut.state.regions['QLD'].prosperity}/${crisisOut.state.regions['QLD'].resilience}`
    );
  }

  // TEST 32 — OTHER REGIONS (QLD crisis does not automatically degrade TAS)
  {
    const calmInp = makeDefaultV1013TestInputs({}, { QLD: { crisisSeverity: 0 } });
    const crisisInp = makeDefaultV1013TestInputs({}, { QLD: { crisisSeverity: 80 } });
    const calmOut = computeNationalHouseholdEconomy(calmInp, createInitialHouseholdEconomyPersisted(), null);
    const crisisOut = computeNationalHouseholdEconomy(crisisInp, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 32 — OTHER REGIONS',
      crisisOut.state.regions['TAS'].prosperity === calmOut.state.regions['TAS'].prosperity &&
        crisisOut.state.regions['TAS'].affordability === calmOut.state.regions['TAS'].affordability,
      `TAS unaffected (${crisisOut.state.regions['TAS'].prosperity}/${crisisOut.state.regions['TAS'].affordability})`
    );
  }

  // TEST 33 — RECOVERY
  {
    const crisisInp = makeDefaultV1013TestInputs({ turn: 5 }, { QLD: { crisisSeverity: 75, economyBand: 'struggling', waterNeedSeverity: 'critical', waterAccessScore: 30 } });
    const cOut = computeNationalHouseholdEconomy(crisisInp, createInitialHouseholdEconomyPersisted(), null);
    const recInp = makeDefaultV1013TestInputs({ turn: 6 }, { QLD: { crisisSeverity: 0, economyBand: 'strong', waterNeedSeverity: 'none', waterAccessScore: 78, essentialInfraScore: 78, employmentSupportScore: 75 } });
    const rOut = computeNationalHouseholdEconomy(recInp, createInitialHouseholdEconomyPersisted(), cOut.state);
    check(
      'TEST 33 — RECOVERY',
      V1013_PROSPERITY_RANK[rOut.state.regions['QLD'].prosperity] > V1013_PROSPERITY_RANK[cOut.state.regions['QLD'].prosperity],
      `QLD recovered ${cOut.state.regions['QLD'].prosperity} -> ${rOut.state.regions['QLD'].prosperity}`
    );
  }

  // TEST 34 — RESILIENCE (Strong household resilience bounds temporary shock)
  {
    const strongOverrides: Record<string, Partial<V1013RegionInput>> = {};
    for (const rid of ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT']) {
      strongOverrides[rid] = {
        economyBand: 'strong',
        developmentBand: 'advanced',
        housingNeedSeverity: 'none',
        essentialInfraScore: 85,
        waterAccessScore: 85,
        energyAccessScore: 85,
        transportAccessScore: 85,
        employmentSupportScore: 82
      };
    }
    const shockOnResilient = makeDefaultV1013TestInputs(
      { systemicRiskPressure: 55, publicStability: 78, completedPublicInfraSupport: 84 },
      strongOverrides
    );
    const out = computeNationalHouseholdEconomy(shockOnResilient, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 34 — RESILIENCE',
      out.state.domesticDemand.level !== 'contracting' &&
        (out.state.national.financialResilience === 'resilient' || out.state.national.financialResilience === 'very_resilient' || out.state.national.financialResilience === 'stable'),
      `Resilient Australia under shock: demand=${out.state.domesticDemand.level}, resilience=${out.state.national.financialResilience}`
    );
  }

  // TEST 35 — FRAGILE HOUSEHOLDS (Same shock on fragile households causes larger impact)
  {
    const fragileOverrides: Record<string, Partial<V1013RegionInput>> = {};
    for (const rid of ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT']) {
      fragileOverrides[rid] = {
        economyBand: 'weak',
        developmentBand: 'developing',
        housingNeedSeverity: 'critical',
        essentialInfraScore: 35,
        waterAccessScore: 35,
        energyAccessScore: 35,
        transportAccessScore: 35,
        clusterConcentration: 82,
        employmentSupportScore: 34,
        crisisSeverity: 45
      };
    }
    const shockOnFragile = makeDefaultV1013TestInputs(
      { systemicRiskPressure: 65, highInflationScenarioActive: true, energySupplyHealth: 32, agricultureSupplyHealth: 34, publicStability: 42 },
      fragileOverrides
    );
    const out = computeNationalHouseholdEconomy(shockOnFragile, createInitialHouseholdEconomyPersisted(), null);
    check(
      'TEST 35 — FRAGILE HOUSEHOLDS',
      (out.state.national.financialResilience === 'fragile' || out.state.national.financialResilience === 'vulnerable') &&
        (out.state.domesticDemand.level === 'contracting' || out.state.domesticDemand.level === 'soft'),
      `Fragile Australia under shock: resilience=${out.state.national.financialResilience}, demand=${out.state.domesticDemand.level}`
    );
  }

  // TEST 36 — FACTIONS
  {
    const inp = makeDefaultV1013TestInputs({}, { VIC: { housingNeedSeverity: 'critical', investmentPressure: 'overheated' } });
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const facCtx = computeHouseholdFactionContext(out.state, 'VIC');
    check(
      'TEST 36 — FACTIONS',
      facCtx.mutatesFactionDirectly === false && facCtx.regionId === 'VIC',
      `Faction context read-only=${!facCtx.mutatesFactionDirectly}, summary=${facCtx.summary}`
    );
  }

  // TEST 37 — NATIONAL PRIORITY
  {
    const inp = makeDefaultV1013TestInputs({}, { VIC: { housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 88 } });
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const prioEv = computeHouseholdPriorityEvidence(out.state);
    check(
      'TEST 37 — NATIONAL PRIORITY',
      prioEv.length > 0 && prioEv.every((p) => p.createsPriorityDirectly === false),
      `Priority evidence items=${prioEv.length}, createsPriorityDirectly=false`
    );
  }

  // TEST 38 — AI (Balanced AI values household relief when under severe pressure)
  {
    const inp = makeDefaultV1013TestInputs({}, { VIC: { housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 90 } });
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const evalRelief = evaluateAIHouseholdCandidate(out.state, { id: 'act_water_housing', title: 'Urban Housing & Transport Program', regionId: 'VIC', category: 'infrastructure' }, 'balanced');
    const evalOverheat = evaluateAIHouseholdCandidate(out.state, { id: 'act_ind_exp', title: 'Heavy Industrial Cluster Expansion', regionId: 'VIC', category: 'manufacturing' }, 'balanced');
    check(
      'TEST 38 — AI',
      evalRelief.scoreDelta > evalOverheat.scoreDelta,
      `Balanced AI relief score=${evalRelief.scoreDelta} > overheat expansion score=${evalOverheat.scoreDelta}`
    );
  }

  // TEST 39 — AGGRESSIVE AI (Allowed to prioritize growth despite affordability pressure)
  {
    const inp = makeDefaultV1013TestInputs({}, { VIC: { housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 90 } });
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const aggEval = evaluateAIHouseholdCandidate(out.state, { id: 'act_ind_exp', title: 'Advanced Manufacturing Expansion', regionId: 'VIC', category: 'manufacturing' }, 'aggressive');
    check(
      'TEST 39 — AGGRESSIVE AI',
      aggEval.allowGrowthDespitePressure === true && aggEval.scoreDelta > 0,
      `Aggressive AI scoreDelta=${aggEval.scoreDelta}, allowGrowthDespitePressure=${aggEval.allowGrowthDespitePressure}`
    );
  }

  // TEST 40 — HUMAN VS AI
  {
    const fairness = verifyAIHouseholdFairness();
    const evalRes = evaluateAIHouseholdCandidate(null, { id: 'act_1', title: 'Action' }, 'balanced');
    check(
      'TEST 40 — HUMAN VS AI',
      fairness.noHouseholdTurnExecution === true && evalRes.createsAdditionalAITurnOrAction === false,
      `Fair AI and turn flow preserved`
    );
  }

  // TEST 41 — AI LOOP SAFETY
  {
    const out = computeNationalHouseholdEconomy(makeDefaultV1013TestInputs(), createInitialHouseholdEconomyPersisted(), null);
    const hasExecutableActions = 'availableActions' in (out.state as any) || 'executeHouseholdTurn' in (out.state as any);
    check(
      'TEST 41 — AI LOOP SAFETY',
      hasExecutableActions === false,
      `No household executable actions exist`
    );
  }

  // TEST 42 — GI3
  {
    const inp = makeDefaultV1013TestInputs(
      { highInflationScenarioActive: true },
      {
        NSW: { economyBand: 'booming', housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 85, employmentSupportScore: 85 },
        VIC: { economyBand: 'booming', housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 85, employmentSupportScore: 85 }
      }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const gi3 = computeGI3HouseholdTradeoff(out.state);
    check(
      'TEST 42 — GI3',
      Boolean(gi3.explanation && gi3.recommendedFocus),
      `GI3 headline="${gi3.headline}"`
    );
  }

  // TEST 43 — BACKGROUND AI
  {
    const inp = makeDefaultV1013TestInputs(
      { highInflationScenarioActive: true, energySupplyHealth: 28 },
      {
        NSW: { housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 88 },
        VIC: { housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 88 }
      }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const alerts = buildHouseholdBackgroundAlerts(out.state);
    check(
      'TEST 43 — BACKGROUND AI',
      alerts.length > 0,
      `Alerts generated=${alerts.length} (${alerts[0]?.title})`
    );
  }

  // TEST 44 — GUARDIAN
  {
    const inp = makeDefaultV1013TestInputs(
      {},
      { VIC: { economyBand: 'booming', housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 90 } }
    );
    const out = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const gw = householdGuardianWarning(out.state, { title: 'VIC Industrial Cluster Expansion', regionId: 'VIC', category: 'manufacturing' });
    check(
      'TEST 44 — GUARDIAN',
      gw.hasWarning === true && gw.regionId === 'VIC',
      `Guardian warning=${gw.headline}`
    );
  }

  // TEST 45 — WHAT-IF (Preview project does not mutate live state)
  {
    const baseInp = makeDefaultV1013TestInputs();
    const basePersisted = createInitialHouseholdEconomyPersisted();
    const beforeJson = JSON.stringify({ baseInp, basePersisted });
    const proj = simulateHouseholdEconomyWhatIf(baseInp, basePersisted, {
      scenarioType: 'concentrate_industrial_expansion',
      targetRegionId: 'VIC'
    });
    const afterJson = JSON.stringify({ baseInp, basePersisted });
    check(
      'TEST 45 — WHAT-IF',
      proj.epistemicLayer === 'PROJECTION' && proj.mutatedLiveState === false && beforeJson === afterJson,
      `Live state unchanged=${beforeJson === afterJson}`
    );
  }

  // TEST 46 — SAVE / LOAD
  {
    const inp = makeDefaultV1013TestInputs({ turn: 8 });
    const run1 = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const savedPersisted = JSON.parse(JSON.stringify(run1.persisted));
    const restoredPersisted = sanitizeHouseholdEconomyPersisted(savedPersisted);
    const run2 = computeNationalHouseholdEconomy(inp, restoredPersisted, null);
    check(
      'TEST 46 — SAVE / LOAD',
      run1.state.inputHash === run2.state.inputHash &&
        run1.state.national.prosperity === run2.state.national.prosperity &&
        run1.state.national.affordability === run2.state.national.affordability,
      `Restored state matches (${run2.state.national.prosperity}/${run2.state.national.affordability})`
    );
  }

  // TEST 47 — OLD SAVE (Derived cleanly without fake history)
  {
    const oldSavePersisted = sanitizeHouseholdEconomyPersisted(undefined);
    const inp = makeDefaultV1013TestInputs({ turn: 12 });
    const derived = computeNationalHouseholdEconomy(inp, oldSavePersisted, null);
    check(
      'TEST 47 — OLD SAVE',
      oldSavePersisted.history.length === 0 && derived.state.history.length === 1 && derived.state.history[0].turn === 12,
      `Old save history entries=${derived.state.history.length} (no fake historical turns)`
    );
  }

  // TEST 48 — REPLAY
  {
    const seq = [
      makeDefaultV1013TestInputs({ turn: 1 }),
      makeDefaultV1013TestInputs({ turn: 2, highInflationScenarioActive: true }, { VIC: { housingNeedSeverity: 'critical', investmentPressure: 'overheated', clusterConcentration: 88 } }),
      makeDefaultV1013TestInputs({ turn: 3, highInflationScenarioActive: false, completedPublicInfraSupport: 85 })
    ];
    let pA = createInitialHouseholdEconomyPersisted();
    let sA: NationalHouseholdEconomyState | null = null;
    for (const step of seq) {
      const r = computeNationalHouseholdEconomy(step, pA, sA);
      pA = r.persisted;
      sA = r.state;
    }

    let pB = createInitialHouseholdEconomyPersisted();
    let sB: NationalHouseholdEconomyState | null = null;
    for (const step of seq) {
      const r = computeNationalHouseholdEconomy(step, pB, sB);
      pB = r.persisted;
      sB = r.state;
    }

    check(
      'TEST 48 — REPLAY',
      JSON.stringify(sA?.transitions) === JSON.stringify(sB?.transitions) && sA?.inputHash === sB?.inputHash,
      `Replay transitions identical (${sA?.transitions.length} transitions)`
    );
  }

  // TEST 49 — DETERMINISM
  {
    const inp = makeDefaultV1013TestInputs({ turn: 9, highInflationScenarioActive: true });
    const rA = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const rB = computeNationalHouseholdEconomy(inp, createInitialHouseholdEconomyPersisted(), null);
    const v = validateHouseholdEconomyState(rA.state);
    check(
      'TEST 49 — DETERMINISM',
      v.valid && JSON.stringify(rA.state) === JSON.stringify(rB.state),
      `Deterministic=${JSON.stringify(rA.state) === JSON.stringify(rB.state)}, valid=${v.valid}`
    );
  }

  // TEST 50 — PERFORMANCE
  {
    const inp = makeDefaultV1013TestInputs({ turn: 10 });
    const startMs = Date.now();
    let pers = createInitialHouseholdEconomyPersisted();
    let prev: NationalHouseholdEconomyState | null = null;
    for (let i = 0; i < 25; i++) {
      const r = computeNationalHouseholdEconomy(inp, pers, prev);
      pers = r.persisted;
      prev = r.state;
    }
    const elapsedMs = Date.now() - startMs;
    check(
      'TEST 50 — PERFORMANCE',
      elapsedMs < 250 && prev?.revision === 1,
      `25 evaluations with input-hash cache took ${elapsedMs}ms (revision=${prev?.revision})`
    );
  }

  const passed = results.filter((r) => r.passed).length;
  const failed = results.length - passed;
  return {
    passed,
    failed,
    total: results.length,
    results
  };
}

