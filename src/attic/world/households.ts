// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export const HOUSEHOLD_COST_PRESSURE_LABEL: Record<HouseholdCostPressureBand, string> = {
  low: 'LOW',
  normal: 'NORMAL',
  elevated: 'ELEVATED',
  high: 'HIGH',
  severe: 'SEVERE'
};


export interface V1013SystemicRiskContext {
  householdShockSensitivity: 'low' | 'moderate' | 'high' | 'critical';
  shockAmplificationMultiplier: number; // 0.85 to 1.35
  vulnerableRegions: string[];
  essentialServiceExposureRegions: string[];
  summary: string;
  evidence: HouseholdEvidence[];
}


export function computeHouseholdSystemicRiskContext(
  state: NationalHouseholdEconomyState | null | undefined
): V1013SystemicRiskContext {
  if (!state) {
    return {
      householdShockSensitivity: 'moderate',
      shockAmplificationMultiplier: 1.0,
      vulnerableRegions: [],
      essentialServiceExposureRegions: [],
      summary: 'Household systemic risk context unavailable.',
      evidence: []
    };
  }
  const resRank = V1013_RESILIENCE_RANK[state.national.financialResilience];
  const affRank = V1013_AFFORDABILITY_RANK[state.national.affordability];
  const vulnerableRegions = Object.values(state.regions)
    .filter((r) => r.resilience === 'fragile' || r.resilience === 'vulnerable' || r.affordability === 'severe_pressure')
    .map((r) => r.regionId);
  const essentialServiceExposureRegions = Object.values(state.regions)
    .filter((r) => r.essentialAccess === 'critical' || r.essentialAccess === 'strained')
    .map((r) => r.regionId);

  let householdShockSensitivity: 'low' | 'moderate' | 'high' | 'critical' = 'moderate';
  let shockAmplificationMultiplier = 1.0;
  if (resRank === 0 || (resRank <= 1 && affRank === 0)) {
    householdShockSensitivity = 'critical';
    shockAmplificationMultiplier = 1.35;
  } else if (resRank === 1 || affRank <= 1) {
    householdShockSensitivity = 'high';
    shockAmplificationMultiplier = 1.2;
  } else if (resRank >= 3 && affRank >= 3) {
    householdShockSensitivity = 'low';
    shockAmplificationMultiplier = 0.85;
  }

  return {
    householdShockSensitivity,
    shockAmplificationMultiplier,
    vulnerableRegions,
    essentialServiceExposureRegions,
    summary: `Household shock sensitivity is ${householdShockSensitivity.toUpperCase()} (resilience ${V1013_RESILIENCE_LABELS[state.national.financialResilience]}, affordability ${V1013_AFFORDABILITY_LABELS[state.national.affordability]}).`,
    evidence: state.national.evidence.slice(0, 4)
  };
}


export interface V1013CapitalHouseholdValue {
  regionId: string;
  category: string;
  householdValue: 'low' | 'moderate' | 'high' | 'critical';
  commercialVsHouseholdNote: string;
}


export function computeHouseholdCapitalValue(
  state: NationalHouseholdEconomyState | null | undefined,
  regionId: string,
  category: string
): V1013CapitalHouseholdValue {
  const reg = state?.regions?.[regionId];
  const cat = category.toLowerCase();
  const isEssentialInfra =
    cat.includes('water') ||
    cat.includes('housing') ||
    cat.includes('energy') ||
    cat.includes('grid') ||
    cat.includes('transport') ||
    cat.includes('rail') ||
    cat.includes('corridor') ||
    cat.includes('social');
  const isExportCommercial =
    cat.includes('mining') ||
    cat.includes('resource') ||
    cat.includes('export') ||
    cat.includes('gold');

  if (!reg) {
    return {
      regionId,
      category,
      householdValue: isEssentialInfra ? 'high' : 'moderate',
      commercialVsHouseholdNote: 'Evaluated from project category.'
    };
  }

  let householdValue: 'low' | 'moderate' | 'high' | 'critical' = 'moderate';
  if (isEssentialInfra) {
    if (reg.essentialAccess === 'critical' || reg.housingPressure === 'severe' || reg.affordability === 'severe_pressure') {
      householdValue = 'critical';
    } else if (reg.essentialAccess === 'strained' || reg.housingPressure === 'high' || reg.affordability === 'strained') {
      householdValue = 'high';
    } else {
      householdValue = 'high';
    }
  } else if (isExportCommercial) {
    householdValue = V1013_EMPLOYMENT_RANK[reg.employmentOpportunity] <= 1 ? 'moderate' : 'low';
  } else if (V1013_EMPLOYMENT_RANK[reg.employmentOpportunity] <= 1 || V1013_PROSPERITY_RANK[reg.prosperity] <= 1) {
    householdValue = 'high';
  }

  return {
    regionId,
    category,
    householdValue,
    commercialVsHouseholdNote: isEssentialInfra
      ? `High household value in ${regionId}: directly relieves essential access or housing/affordability bottlenecks.`
      : isExportCommercial
      ? `Primarily commercial/export return in ${regionId}; limited direct household affordability relief unless paired with enabling infrastructure.`
      : `Balances regional employment opportunity and household demand in ${regionId}.`
  };
}


export function householdToWorldEvent(transition: LivingStandardsTransition): {
  type: string;
  turn: number;
  regionId?: string;
  severity: 'info' | 'warning' | 'critical';
  headline: string;
} {
  const isNegative =
    transition.toBand === 'severe_pressure' ||
    transition.toBand === 'strained' ||
    transition.toBand === 'severe' ||
    transition.toBand === 'contracting' ||
    transition.toBand === 'soft' ||
    transition.toBand === 'critical' ||
    transition.toBand === 'fragile' ||
    transition.toBand === 'highly_uneven' ||
    transition.toBand === 'stressed';
  return {
    type: `V1013_${transition.domain.toUpperCase()}_TRANSITION`,
    turn: transition.turn,
    regionId: transition.regionId,
    severity:
      transition.toBand === 'severe_pressure' || transition.toBand === 'severe' || transition.toBand === 'contracting' || transition.toBand === 'critical'
        ? 'critical'
        : isNegative
        ? 'warning'
        : 'info',
    headline: transition.explanation
  };
}


export function evaluateHouseholdsGuardian(
  state: NationalHouseholdEconomyState | null | undefined
): {
  hasIssue: boolean;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
} | null {
  const w = householdGuardianWarning(state);
  if (!w.hasWarning) return null;
  return {
    hasIssue: true,
    severity: w.severity === 'critical' ? 'critical' : 'warning',
    title: w.headline,
    message: w.explanation
  };
}


export function composeHouseholdGIAnswer(
  state: NationalHouseholdEconomyState | null | undefined,
  question: string
): string {
  return answerHouseholdEconomyQuestion(state, question).formattedText;
}

export interface V1013GuidedLearningTip {
  id: string;
  title: string;
  concept: string;
  whyItMatters: string;
}


export function buildHouseholdGuidedLearning(
  state: NationalHouseholdEconomyState | null | undefined
): V1013GuidedLearningTip[] {
  const tips: V1013GuidedLearningTip[] = [
    {
      id: 'hh13-learn-growth-vs-affordability',
      title: 'Why a Booming Economy Can Still Have Weak Affordability',
      concept: 'Household Prosperity and Affordability are separate dimensions.',
      whyItMatters: 'Rapid industrial expansion and investment can create abundant jobs while overheating housing and local infrastructure, straining household affordability.'
    },
    {
      id: 'hh13-learn-domestic-vs-export',
      title: 'How Domestic Demand Differs from Export Growth',
      concept: 'Export booms strengthen national revenue and trade, but Domestic Demand depends on broad household purchasing power and confidence.',
      whyItMatters: 'Domestic-facing sectors rely on resilient households with healthy affordability across multiple regions.'
    },
    {
      id: 'hh13-learn-infrastructure-people',
      title: 'Why Infrastructure Helps People as Well as Industry',
      concept: 'Completed water, energy, transport, and digital networks directly improve Household Essential Access and reduce everyday cost pressures.',
      whyItMatters: 'Strong essential access cushions households during droughts, supply shocks, and inflation.'
    },
    {
      id: 'hh13-learn-concentration',
      title: 'Why Regional Concentration Can Worsen Housing Pressure',
      concept: 'Packing every major project into one dominant state boosts cluster output but intensifies housing and transport strain.',
      whyItMatters: 'Developing a second regional center can broaden national prosperity and ease overheating.'
    }
  ];
  if (state && (state.national.affordability === 'strained' || state.national.affordability === 'severe_pressure')) {
    return tips;
  }
  return tips;
}


export interface V1013GameFeelMoment {
  id: string;
  tone: 'positive' | 'warning' | 'critical';
  badge: string;
  headline: string;
}


export function buildHouseholdGameFeelMoments(
  state: NationalHouseholdEconomyState | null | undefined
): V1013GameFeelMoment[] {
  if (!state) return [];
  const moments: V1013GameFeelMoment[] = [];
  for (const tr of state.transitions.slice(0, 4)) {
    const isCritical =
      tr.toBand === 'severe_pressure' ||
      tr.toBand === 'severe' ||
      tr.toBand === 'contracting' ||
      tr.toBand === 'critical' ||
      tr.toBand === 'fragile';
    const isWarning =
      tr.toBand === 'strained' ||
      tr.toBand === 'high' ||
      tr.toBand === 'soft' ||
      tr.toBand === 'uneven' ||
      tr.toBand === 'highly_uneven';
    moments.push({
      id: tr.id,
      tone: isCritical ? 'critical' : isWarning ? 'warning' : 'positive',
      badge: tr.regionId ? `${tr.regionId} HOUSEHOLDS` : 'NATIONAL HOUSEHOLDS',
      headline: tr.explanation
    });
  }
  return moments;
}

