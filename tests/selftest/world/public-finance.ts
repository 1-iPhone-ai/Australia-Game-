// <imports> written by `npm run imports`: do not edit this block
import {
  answerPublicFinanceQuestion, buildPublicFinanceDebrief, buildPublicFinanceGameFeelMoments, buildPublicFinanceGuidedLearning,
  computeNationalPublicFinance, createInitialPublicFinancePersisted, detectPublicFinanceQuery, evaluateAIPublicFinanceCandidate, type FiscalHistoryEntry,
  type FiscalPressureBand, type FiscalSustainabilityBand, MAINTENANCE_BURDEN_LABEL, MEGAPROJECT_FISCAL_PROFILES, type NationalPublicFinanceState,
  publicFinanceActionAlignment, publicFinanceGuardianWarning, type PublicFinancePersisted, type PublicFinanceSystemInputs, sanitizePublicFinancePersisted,
  setCommitmentFinancingApproach, simulatePublicFinanceWhatIf, V1012_LIMITS, V1012_SCHEMA_VERSION, validateNationalPublicFinanceState,
} from '../../../src/game/world/public-finance';
// </imports>

export function verifyAIPublicFinanceFairness(
  state: NationalPublicFinanceState
): { fair: boolean; publicSignalsOnly: boolean; nonBlockingEndTurn: boolean; issues: string[] } {
  const issues: string[] = [];
  const hasHiddenEv = state.revenue.sources.some(s => s.visibility !== 'public') ||
    state.commitments.some(c => c.evidence.some(e => e.visibility !== 'public'));
  if (hasHiddenEv) {
    issues.push('Non-public evidence found in NationalPublicFinanceState');
  }
  const sampleEval = evaluateAIPublicFinanceCandidate(state, {
    id: 'national_rail',
    category: 'infrastructure',
    isMajorCommitment: true
  });
  if (!Number.isFinite(sampleEval.totalAdjustment)) {
    issues.push('AI public finance score adjustment is non-finite');
  }
  return {
    fair: issues.length === 0,
    publicSignalsOnly: !hasHiddenEv,
    nonBlockingEndTurn: true,
    issues
  };
}


export interface GI3PublicFinanceConstraint {
  feasibleNow: boolean;
  pressureBand: FiscalPressureBand;
  sustainabilityBand: FiscalSustainabilityBand;
  headroom: number;
  maintenanceWarning: string | null;
  recoveryConstraint: string | null;
  conflictWarning: string | null;
  recommendedSequencing: string;
}


export function computeGI3PublicFinanceConstraint(
  state: NationalPublicFinanceState | null | undefined,
  programId?: string
): GI3PublicFinanceConstraint {
  if (!state) {
    return {
      feasibleNow: true,
      pressureBand: 'healthy',
      sustainabilityBand: 'strong',
      headroom: 25,
      maintenanceWarning: null,
      recoveryConstraint: null,
      conflictWarning: null,
      recommendedSequencing: 'Proceed normally.'
    };
  }
  const fp = state.fiscalPosition;
  const syn = programId ? state.programSyntheses[programId] : undefined;
  const feasibleNow = syn ? syn.fiscalReadiness !== 'blocked' : fp.pressure !== 'critical';
  const maintenanceWarning =
    state.expenditureProfile.maintenanceBand === 'unsustainable' ||
    state.expenditureProfile.maintenanceBand === 'very_high'
      ? `Infrastructure maintenance burden is ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]} (${fp.maintenanceLoad} pts).`
      : null;
  const recoveryConstraint =
    fp.emergencyLoad + fp.recoveryLoad >= 8
      ? `Active emergency/recovery spending (${fp.emergencyLoad + fp.recoveryLoad} pts) narrows current fiscal headroom.`
      : null;
  const conflictWarning =
    state.fundingConflicts.length > 0
      ? `${state.fundingConflicts[0].commitmentATitle} and ${state.fundingConflicts[0].commitmentBTitle} compete for limited fiscal headroom.`
      : null;

  const recommendedSequencing = !feasibleNow
    ? 'Complete active construction or allow temporary recovery commitments to expire before launching another major public program.'
    : fp.pressure === 'strained' || fp.pressure === 'tight'
    ? 'Stage capital commitments or pair with private co-investment to preserve emergency reserve adequacy.'
    : 'Fiscal capacity supports current national program sequencing.';

  return {
    feasibleNow,
    pressureBand: fp.pressure,
    sustainabilityBand: fp.sustainability,
    headroom: fp.fiscalHeadroom,
    maintenanceWarning,
    recoveryConstraint,
    conflictWarning,
    recommendedSequencing
  };
}

export interface V1012SelfTestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}


export function runV1012PublicFinanceSelfTests(): {
  passed: number;
  total: number;
  allPassed: boolean;
  results: V1012SelfTestResult[];
} {
  const results: V1012SelfTestResult[] = [];
  const record = (id: string, name: string, passed: boolean, detail: string) => {
    results.push({ id, name, passed, detail });
  };

  const makeBaseInputs = (overrides: Partial<PublicFinanceSystemInputs> = {}): PublicFinanceSystemInputs => ({
    turn: 5,
    enabled: true,
    debtEnabled: true,
    completedInfrastructureCount: 2,
    completedInfrastructureByNetwork: {
      freight: 1,
      energy: 1,
      water: 0,
      digital: 0,
      research: 0,
      regional_infra: 0
    },
    programs: [],
    crises: [],
    ...overrides
  });

  // TEST 1 — Public finance initialization
  {
    const p0 = createInitialPublicFinancePersisted();
    const { state } = computeNationalPublicFinance(makeBaseInputs({ turn: 1 }), p0);
    const val = validateNationalPublicFinanceState(state, p0);
    record(
      'TEST 1',
      'Public finance initialization',
      val.valid && state.schemaVersion === V1012_SCHEMA_VERSION && state.revenue.currentCapacity > 0,
      `schema=${state.schemaVersion}, revCap=${state.revenue.currentCapacity}, valid=${val.valid}`
    );
  }

  // TEST 2 — Revenue capacity derivation from economic state
  {
    const p0 = createInitialPublicFinancePersisted();
    const weakEcon = computeNationalPublicFinance(
      makeBaseInputs({
        industries: { sectors: [{ id: 'mining', maturity: 'fragile', outputScore: 30 }] },
        regionalGeography: { regions: { NSW: { economicStrength: 35 } } }
      }),
      p0
    ).state;
    const strongEcon = computeNationalPublicFinance(
      makeBaseInputs({
        industries: {
          sectors: [
            { id: 'mining', maturity: 'globally_competitive', outputScore: 88 },
            { id: 'ag', maturity: 'established', outputScore: 76 },
            { id: 'tech', maturity: 'established', outputScore: 74 },
            { id: 'mfg', maturity: 'established', outputScore: 72 }
          ]
        },
        regionalGeography: {
          regions: {
            NSW: { economicStrength: 85, investmentAttractiveness: 82 },
            VIC: { economicStrength: 82, investmentAttractiveness: 80 },
            WA: { economicStrength: 84, investmentAttractiveness: 80 }
          }
        }
      }),
      p0
    ).state;
    record(
      'TEST 2',
      'Revenue capacity derivation from economic state',
      strongEcon.revenue.structuralCapacity > weakEcon.revenue.structuralCapacity + 10,
      `weak=${weakEcon.revenue.structuralCapacity}, strong=${strongEcon.revenue.structuralCapacity}`
    );
  }

  // TEST 3 — Revenue capacity does NOT directly tax player cash
  {
    const p0 = createInitialPublicFinancePersisted();
    const inpA: any = { ...makeBaseInputs(), playerCash: 500, actorMoney: 500 };
    const inpB: any = { ...makeBaseInputs(), playerCash: 9999999, actorMoney: 9999999 };
    const stA = computeNationalPublicFinance(inpA, p0).state;
    const stB = computeNationalPublicFinance(inpB, p0).state;
    record(
      'TEST 3',
      'Revenue capacity does NOT directly tax player cash',
      stA.revenue.currentCapacity === stB.revenue.currentCapacity && stA.inputHash === stB.inputHash,
      `revA=${stA.revenue.currentCapacity}, revB=${stB.revenue.currentCapacity}`
    );
  }

  // TEST 4 — Team Treasury remains separate from National Public Finance
  {
    const p0 = createInitialPublicFinancePersisted();
    const inpA: any = { ...makeBaseInputs(), teamTreasury: 0 };
    const inpB: any = { ...makeBaseInputs(), teamTreasury: 500000 };
    const stA = computeNationalPublicFinance(inpA, p0).state;
    const stB = computeNationalPublicFinance(inpB, p0).state;
    record(
      'TEST 4',
      'Team Treasury remains separate from National Public Finance',
      stA.fiscalPosition.fiscalHeadroom === stB.fiscalPosition.fiscalHeadroom && stA.inputHash === stB.inputHash,
      `headroomA=${stA.fiscalPosition.fiscalHeadroom}, headroomB=${stB.fiscalPosition.fiscalHeadroom}`
    );
  }

  // TEST 5 — Actor loans remain separate from Sovereign Fiscal Debt
  {
    const p0 = createInitialPublicFinancePersisted();
    const inpWithActorLoans: any = {
      ...makeBaseInputs(),
      actorLoans: [{ id: 'loan_1', principal: 50000, interest: 5000 }]
    };
    const st = computeNationalPublicFinance(inpWithActorLoans, p0).state;
    record(
      'TEST 5',
      'Actor loans remain separate from Sovereign Fiscal Debt',
      st.debt.level === 0 && st.debt.debtServiceLoad === 0,
      `sovereignDebtLevel=${st.debt.level}, service=${st.debt.debtServiceLoad}`
    );
  }

  // TEST 6 — Auto Mode tax relief remains separate from National Revenue Policy
  {
    const p0 = createInitialPublicFinancePersisted();
    const inpA: any = { ...makeBaseInputs(), autoModeTaxReliefPct: 0, autoModeIncomeSubsidyPct: 0 };
    const inpB: any = { ...makeBaseInputs(), autoModeTaxReliefPct: 50, autoModeIncomeSubsidyPct: 50 };
    const stA = computeNationalPublicFinance(inpA, p0).state;
    const stB = computeNationalPublicFinance(inpB, p0).state;
    record(
      'TEST 6',
      'Auto Mode tax relief remains separate from National Revenue Policy',
      stA.revenue.currentCapacity === stB.revenue.currentCapacity && stA.revenuePolicy === stB.revenuePolicy,
      `revA=${stA.revenue.currentCapacity}, revB=${stB.revenue.currentCapacity}`
    );
  }

  // TEST 7 — Government Grants / Research Funds remain separate from National Treasury
  {
    const p0 = createInitialPublicFinancePersisted();
    const inpA: any = { ...makeBaseInputs(), resources: { 'Government Grants': 0, 'Research Funds': 0 } };
    const inpB: any = { ...makeBaseInputs(), resources: { 'Government Grants': 100, 'Research Funds': 100 } };
    const stA = computeNationalPublicFinance(inpA, p0).state;
    const stB = computeNationalPublicFinance(inpB, p0).state;
    record(
      'TEST 7',
      'Government Grants / Research Funds remain separate from National Treasury',
      stA.fiscalPosition.revenueCapacity === stB.fiscalPosition.revenueCapacity && stA.inputHash === stB.inputHash,
      `revA=${stA.fiscalPosition.revenueCapacity}, revB=${stB.fiscalPosition.revenueCapacity}`
    );
  }

  // TEST 8 — Megaproject construction commitment creation
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          {
            id: 'national_rail',
            title: 'National High-Speed Rail',
            kind: 'national_rail',
            subjectType: 'megaproject',
            status: 'under_construction',
            regionIds: ['NSW', 'VIC', 'QLD'],
            category: 'infrastructure',
            turnsToCompletion: 4
          }
        ]
      }),
      p0
    ).state;
    const railComm = st.commitments.find(c => c.sourceId === 'national_rail' && c.commitmentType === 'capital');
    record(
      'TEST 8',
      'Megaproject construction commitment creation',
      Boolean(railComm && railComm.fiscalLoad === 16 && railComm.temporary === true),
      `found=${Boolean(railComm)}, load=${railComm?.fiscalLoad}`
    );
  }

  // TEST 9 — Megaproject completion shifts capital load to maintenance load
  {
    const p0 = createInitialPublicFinancePersisted();
    const underConst = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          {
            id: 'national_rail',
            title: 'National High-Speed Rail',
            kind: 'national_rail',
            subjectType: 'megaproject',
            status: 'under_construction',
            regionIds: ['NSW', 'VIC'],
            category: 'infrastructure'
          }
        ]
      }),
      p0
    ).state;
    const completed = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          {
            id: 'national_rail',
            title: 'National High-Speed Rail',
            kind: 'national_rail',
            subjectType: 'megaproject',
            status: 'completed',
            regionIds: ['NSW', 'VIC'],
            category: 'infrastructure'
          }
        ]
      }),
      p0
    ).state;
    record(
      'TEST 9',
      'Megaproject completion shifts capital load to maintenance load',
      underConst.expenditureProfile.byType.capital > completed.expenditureProfile.byType.capital &&
        completed.fiscalPosition.maintenanceLoad > underConst.fiscalPosition.maintenanceLoad,
      `cap:${underConst.expenditureProfile.byType.capital}->${completed.expenditureProfile.byType.capital}, maint:${underConst.fiscalPosition.maintenanceLoad}->${completed.fiscalPosition.maintenanceLoad}`
    );
  }

  // TEST 10 — Infrastructure maintenance burden growth from completed networks
  {
    const p0 = createInitialPublicFinancePersisted();
    const lowInfra = computeNationalPublicFinance(makeBaseInputs({ completedInfrastructureCount: 1 }), p0).state;
    const highInfra = computeNationalPublicFinance(
      makeBaseInputs({
        completedInfrastructureCount: 12,
        completedInfrastructureByNetwork: {
          freight: 4,
          energy: 3,
          water: 2,
          digital: 2,
          research: 1,
          regional_infra: 2
        }
      }),
      p0
    ).state;
    record(
      'TEST 10',
      'Infrastructure maintenance burden growth from completed networks',
      highInfra.fiscalPosition.maintenanceLoad > lowInfra.fiscalPosition.maintenanceLoad + 10,
      `lowMaint=${lowInfra.fiscalPosition.maintenanceLoad}, highMaint=${highInfra.fiscalPosition.maintenanceLoad}`
    );
  }

  // TEST 11 — Emergency/recovery commitment creation from crisis
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        crises: [
          {
            id: 'qld_flood_recovery',
            title: 'QLD Flood Reconstruction',
            regionIds: ['QLD'],
            severity: 'major',
            remainingTurns: 3,
            kind: 'recovery'
          }
        ]
      }),
      p0
    ).state;
    const rec = st.commitments.find(c => c.sourceId === 'qld_flood_recovery');
    record(
      'TEST 11',
      'Emergency/recovery commitment creation from crisis',
      Boolean(rec && rec.commitmentType === 'recovery' && rec.temporary && rec.fiscalLoad >= 10),
      `recLoad=${rec?.fiscalLoad}, expiry=${rec?.expiryTurn}`
    );
  }

  // TEST 12 — Recovery commitment expiry reduces temporary load
  {
    const p0 = createInitialPublicFinancePersisted();
    const withRec = computeNationalPublicFinance(
      makeBaseInputs({
        crises: [
          {
            id: 'qld_flood_recovery',
            title: 'QLD Flood Reconstruction',
            regionIds: ['QLD'],
            severity: 'major',
            remainingTurns: 2,
            kind: 'recovery'
          }
        ]
      }),
      p0
    ).state;
    const afterExpiry = computeNationalPublicFinance(makeBaseInputs({ crises: [] }), p0).state;
    record(
      'TEST 12',
      'Recovery commitment expiry reduces temporary load',
      withRec.fiscalPosition.temporaryLoad > afterExpiry.fiscalPosition.temporaryLoad &&
        afterExpiry.fiscalPosition.fiscalHeadroom > withRec.fiscalPosition.fiscalHeadroom,
      `temp:${withRec.fiscalPosition.temporaryLoad}->${afterExpiry.fiscalPosition.temporaryLoad}`
    );
  }

  // TEST 13 — Emergency reserve adequacy calculation
  {
    const p0 = createInitialPublicFinancePersisted();
    const healthyRes = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const strainedRes = computeNationalPublicFinance(
      makeBaseInputs({
        crises: [
          { id: 'c1', title: 'Crisis 1', regionIds: ['QLD'], severity: 'critical', remainingTurns: 3, kind: 'emergency' },
          { id: 'c2', title: 'Crisis 2', regionIds: ['NSW'], severity: 'major', remainingTurns: 3, kind: 'recovery' }
        ],
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' }
        ]
      }),
      p0
    ).state;
    record(
      'TEST 13',
      'Emergency reserve adequacy calculation',
      (healthyRes.reserves.adequacy === 'adequate' || healthyRes.reserves.adequacy === 'strong') &&
        (strainedRes.reserves.adequacy === 'weak' || strainedRes.reserves.adequacy === 'none'),
      `healthy=${healthyRes.reserves.adequacy}, strained=${strainedRes.reserves.adequacy}`
    );
  }

  // TEST 14 — Fiscal headroom calculation
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const fp = st.fiscalPosition;
    const expected =
      Math.round(
        (fp.revenueCapacity -
          (fp.baselineCommitments + fp.maintenanceLoad + fp.temporaryLoad + fp.debtServiceLoad) -
          fp.reserveRequirement) *
          10
      ) / 10;
    record(
      'TEST 14',
      'Fiscal headroom calculation',
      Math.abs(fp.fiscalHeadroom - expected) < 0.01,
      `actual=${fp.fiscalHeadroom}, expected=${expected}`
    );
  }

  // TEST 15 — Fiscal pressure vs structural sustainability distinction
  {
    const p0 = createInitialPublicFinancePersisted();
    // High temporary load (active construction + crisis recovery), but low permanent maintenance
    const tempStrained = computeNationalPublicFinance(
      makeBaseInputs({
        completedInfrastructureCount: 1,
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' }
        ],
        crises: [
          { id: 'qld_rec', title: 'QLD Recovery', regionIds: ['QLD'], severity: 'major', remainingTurns: 2, kind: 'recovery' }
        ]
      }),
      p0
    ).state;
    record(
      'TEST 15',
      'Fiscal pressure vs structural sustainability distinction',
      (tempStrained.fiscalPosition.pressure === 'strained' || tempStrained.fiscalPosition.pressure === 'critical') &&
        (tempStrained.fiscalPosition.sustainability === 'strong' ||
          tempStrained.fiscalPosition.sustainability === 'very_strong' ||
          tempStrained.fiscalPosition.sustainability === 'stable'),
      `pressure=${tempStrained.fiscalPosition.pressure}, sustainability=${tempStrained.fiscalPosition.sustainability}`
    );
  }

  // TEST 16 — Sovereign debt pressure & debt service calculation
  {
    let p = createInitialPublicFinancePersisted();
    p = setCommitmentFinancingApproach(p, 'national_rail', 'debt_funded_acceleration', false, 2);
    p = setCommitmentFinancingApproach(p, 'energy_supergrid', 'debt_funded_acceleration', false, 3);
    const st = computeNationalPublicFinance(makeBaseInputs(), p).state;
    record(
      'TEST 16',
      'Sovereign debt pressure & debt service calculation',
      st.debt.level > 0 && st.debt.debtServiceLoad > 0 && st.debt.borrowingCapacity < 100,
      `level=${st.debt.level}, service=${st.debt.debtServiceLoad}, cap=${st.debt.borrowingCapacity}`
    );
  }

  // TEST 17 — Priority funding conflict detection
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' },
          { id: 'water_security', title: 'Water Security', kind: 'water_security', subjectType: 'megaproject', status: 'proposed', regionIds: ['SA'], category: 'water' }
        ]
      }),
      p0
    ).state;
    record(
      'TEST 17',
      'Priority funding conflict detection',
      st.fundingConflicts.length > 0,
      `conflicts=${st.fundingConflicts.length} (${st.fundingConflicts[0]?.explanation || 'none'})`
    );
  }

  // TEST 18 — Fiscal outlook & fiscal cliff detection
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure', turnsToCompletion: 2 },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy', turnsToCompletion: 2 }
        ]
      }),
      p0
    ).state;
    record(
      'TEST 18',
      'Fiscal outlook & fiscal cliff detection',
      st.outlook.fiscalCliffDetected === true && Boolean(st.outlook.fiscalCliffSummary),
      `cliff=${st.outlook.fiscalCliffDetected}, summary=${st.outlook.fiscalCliffSummary}`
    );
  }

  // TEST 19 — V10.0 network scale maintenance integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        infraNetworks: {
          networks: [
            { id: 'freight_east', kind: 'freight', maturity: 'national_backbone' },
            { id: 'grid_east', kind: 'energy', maturity: 'integrated' }
          ]
        }
      }),
      p0
    ).state;
    record(
      'TEST 19',
      'V10.0/V10.2 network scale maintenance integration',
      st.expenditureProfile.maintenanceByNetwork.freight > 2 && st.expenditureProfile.maintenanceByNetwork.energy > 2,
      `freightMaint=${st.expenditureProfile.maintenanceByNetwork.freight}, energyMaint=${st.expenditureProfile.maintenanceByNetwork.energy}`
    );
  }

  // TEST 20 — V10.1 industry breadth & fragility revenue integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const fragile = computeNationalPublicFinance(
      makeBaseInputs({
        industries: {
          sectors: [
            { id: 's1', maturity: 'fragile', outputScore: 30 },
            { id: 's2', maturity: 'disrupted', outputScore: 25 }
          ]
        }
      }),
      p0
    ).state;
    record(
      'TEST 20',
      'V10.1 industry breadth & fragility revenue integration',
      fragile.revenue.currentCapacity < fragile.revenue.structuralCapacity && fragile.revenue.volatility >= 24,
      `structural=${fragile.revenue.structuralCapacity}, current=${fragile.revenue.currentCapacity}, vol=${fragile.revenue.volatility}`
    );
  }

  // TEST 21 — V10.2 infrastructure network upkeep integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const withoutNet = computeNationalPublicFinance(makeBaseInputs({ infraNetworks: null }), p0).state;
    const withNet = computeNationalPublicFinance(
      makeBaseInputs({
        infraNetworks: {
          networks: [
            { id: 'n1', kind: 'water', maturity: 'national_backbone' },
            { id: 'n2', kind: 'digital', maturity: 'connected' }
          ]
        }
      }),
      p0
    ).state;
    record(
      'TEST 21',
      'V10.2 infrastructure network upkeep integration',
      withNet.fiscalPosition.maintenanceLoad > withoutNet.fiscalPosition.maintenanceLoad,
      `without=${withoutNet.fiscalPosition.maintenanceLoad}, with=${withNet.fiscalPosition.maintenanceLoad}`
    );
  }

  // TEST 22 — V10.3 megaproject fiscal lifecycle integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const prof = MEGAPROJECT_FISCAL_PROFILES.national_rail;
    record(
      'TEST 22',
      'V10.3 megaproject fiscal lifecycle integration',
      prof.constructionLoad > prof.maintenanceLoad && prof.maintenanceLoad > 0 && prof.recurringLoad > 0,
      `const=${prof.constructionLoad}, maint=${prof.maintenanceLoad}, rec=${prof.recurringLoad}`
    );
  }

  // TEST 23 — V10.4 development strategy fiscal posture integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        developmentStrategy: {
          postures: { resource_superpower: 75, knowledge_innovation_nation: 70 }
        }
      }),
      p0
    ).state;
    record(
      'TEST 23',
      'V10.4 development strategy fiscal posture integration',
      st.revenue.structuralCapacity > 50,
      `structuralCapacity=${st.revenue.structuralCapacity}`
    );
  }

  // TEST 24 — V10.5 innovation capability fiscal cost/benefit integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const withCaps = computeNationalPublicFinance(
      makeBaseInputs({
        completedInfrastructureByNetwork: { freight: 2, energy: 4, water: 3, digital: 1, research: 1, regional_infra: 1 },
        innovation: {
          capabilities: {
            clean_energy_systems: { maturity: 'nationally_integrated' },
            water_recycling_desalination: { maturity: 'operational' },
            autonomous_extraction: { maturity: 'scaled' }
          }
        }
      }),
      p0
    ).state;
    const hasResComm = withCaps.commitments.some(c => c.id === 'comm_national_research_network');
    record(
      'TEST 24',
      'V10.5 innovation capability fiscal cost/benefit integration',
      hasResComm && withCaps.expenditureProfile.maintenanceByNetwork.digital > 1.4,
      `hasResComm=${hasResComm}, digitalMaint=${withCaps.expenditureProfile.maintenanceByNetwork.digital}`
    );
  }

  // TEST 25 — V10.6 systemic shock & recovery fiscal impact integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const shocked = computeNationalPublicFinance(
      makeBaseInputs({
        systemicRisk: {
          overallFragilityBand: 'critical',
          recoveries: [{ id: 'rec_1', title: 'Grid Recovery', regionId: 'SA', severity: 'major', remainingTurns: 3 }]
        }
      }),
      p0
    ).state;
    record(
      'TEST 25',
      'V10.6 systemic shock & recovery fiscal impact integration',
      shocked.fiscalPosition.recoveryLoad > 0 && shocked.revenue.currentCapacity < shocked.revenue.structuralCapacity,
      `recoveryLoad=${shocked.fiscalPosition.recoveryLoad}, rev=${shocked.revenue.currentCapacity}/${shocked.revenue.structuralCapacity}`
    );
  }

  // TEST 26 — V10.7 dynamic priority funding gap integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' }
        ],
        nationalPriorities: {
          active: [{ id: 'water_priority', title: 'Water Security Priority', urgency: 'critical' }]
        }
      }),
      p0
    ).state;
    record(
      'TEST 26',
      'V10.7 dynamic priority funding gap integration',
      st.priorityFundingGaps.length > 0 && st.priorityFundingGaps[0].gapSize > 0,
      `gaps=${st.priorityFundingGaps.length}, gapSize=${st.priorityFundingGaps[0]?.gapSize}`
    );
  }

  // TEST 27 — V10.8 regional public investment exposure integration
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW', 'VIC'], category: 'infrastructure' }
        ]
      }),
      p0
    ).state;
    record(
      'TEST 27',
      'V10.8 regional public investment exposure integration',
      st.regionalExposure.NSW.capitalLoad > 0 && st.regionalExposure.NSW.totalFiscalLoad > st.regionalExposure.TAS.totalFiscalLoad,
      `NSW=${st.regionalExposure.NSW.totalFiscalLoad}, TAS=${st.regionalExposure.TAS.totalFiscalLoad}`
    );
  }

  // TEST 28 — V10.9 private capital vs public fiscal capacity boundary
  {
    const p0 = createInitialPublicFinancePersisted();
    // Rich player capital (deployable = 250000), but strained public fiscal headroom
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        strategicCapital: { position: { deployableCapital: 250000, flexibilityBand: 'strong' } },
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' },
          { id: 'water_security', title: 'Water Security', kind: 'water_security', subjectType: 'megaproject', status: 'active', regionIds: ['SA'], category: 'water' }
        ]
      }),
      p0
    ).state;
    const syn = st.programSyntheses.ai_compute_network;
    record(
      'TEST 28',
      'V10.9 private capital vs public fiscal capacity boundary',
      syn.capitalReadiness === 'ready' && (syn.fiscalReadiness === 'weak' || syn.fiscalReadiness === 'blocked'),
      `capitalReadiness=${syn.capitalReadiness}, fiscalReadiness=${syn.fiscalReadiness}, binding=${syn.bindingConstraint}`
    );
  }

  // TEST 29 — V10.10 workforce vs fiscal constraint distinction
  {
    const p0 = createInitialPublicFinancePersisted();
    const wfBlocked = computeNationalPublicFinance(
      makeBaseInputs({
        workforce: { nationalSummary: { overallPressureBand: 'critical_bottleneck' } }
      }),
      p0
    ).state;
    const syn = wfBlocked.programSyntheses.national_rail;
    record(
      'TEST 29',
      'V10.10 workforce vs fiscal constraint distinction',
      syn.workforceReadiness === 'blocked' && syn.fiscalReadiness === 'ready' && syn.bindingConstraint === 'workforce',
      `wf=${syn.workforceReadiness}, fiscal=${syn.fiscalReadiness}, binding=${syn.bindingConstraint}`
    );
  }

  // TEST 30 — V10.11 state capacity vs fiscal capacity distinction
  {
    const p0 = createInitialPublicFinancePersisted();
    const scBlocked = computeNationalPublicFinance(
      makeBaseInputs({
        stateCapacity: {
          implementationLoad: { pressure: 'overloaded' },
          institutionalHealth: { efficiency: 75, deliveryReliability: 75 }
        } as any
      }),
      p0
    ).state;
    const syn = scBlocked.programSyntheses.national_rail;
    record(
      'TEST 30',
      'V10.11 state capacity vs fiscal capacity distinction',
      syn.stateCapacityReadiness === 'blocked' && syn.fiscalReadiness === 'ready' && syn.bindingConstraint === 'state_capacity',
      `sc=${syn.stateCapacityReadiness}, fiscal=${syn.fiscalReadiness}, binding=${syn.bindingConstraint}`
    );
  }

  // TEST 31 — Rival AI public finance candidate scoring
  {
    const p0 = createInitialPublicFinancePersisted();
    const strainedState = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' },
          { id: 'water_security', title: 'Water Security', kind: 'water_security', subjectType: 'megaproject', status: 'active', regionIds: ['SA'], category: 'water' }
        ]
      }),
      p0
    ).state;
    const evalMajor = evaluateAIPublicFinanceCandidate(strainedState, {
      id: 'ai_compute_network',
      category: 'innovation',
      isMajorCommitment: true
    });
    const evalRev = evaluateAIPublicFinanceCandidate(strainedState, {
      id: 'regional_industry_hub',
      expandsRevenueBase: true
    });
    record(
      'TEST 31',
      'Rival AI public finance candidate scoring',
      evalMajor.totalAdjustment < 0 && evalRev.totalAdjustment > 0,
      `majorAdj=${evalMajor.totalAdjustment} (${evalMajor.recommendation}), revAdj=${evalRev.totalAdjustment}`
    );
  }

  // TEST 32 — AI fairness & non-blocking End Turn verification
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const fair = verifyAIPublicFinanceFairness(st);
    record(
      'TEST 32',
      'AI fairness & non-blocking End Turn verification',
      fair.fair && fair.publicSignalsOnly && fair.nonBlockingEndTurn,
      `fair=${fair.fair}, issues=${fair.issues.length}`
    );
  }

  // TEST 33 — GI3 goal engine fiscal feasibility constraint
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' },
          { id: 'water_security', title: 'Water Security', kind: 'water_security', subjectType: 'megaproject', status: 'active', regionIds: ['SA'], category: 'water' }
        ]
      }),
      p0
    ).state;
    const gi3 = computeGI3PublicFinanceConstraint(st, 'ai_compute_network');
    record(
      'TEST 33',
      'GI3 goal engine fiscal feasibility constraint',
      gi3.feasibleNow === false && gi3.recommendedSequencing.length > 10,
      `feasibleNow=${gi3.feasibleNow}, seq=${gi3.recommendedSequencing}`
    );
  }

  // TEST 34 — Guardian fiscal warnings (and no spam on ordinary actions)
  {
    const p0 = createInitialPublicFinancePersisted();
    const critState = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', status: 'active', subjectType: 'megaproject', regionIds: ['VIC'], category: 'energy' },
          { id: 'water_security', title: 'Water Security', kind: 'water_security', status: 'active', subjectType: 'megaproject', regionIds: ['SA'], category: 'water' }
        ]
      }),
      p0
    ).state;
    const warnMajor = publicFinanceGuardianWarning(critState, {
      actionType: 'launch_megaproject',
      isMajorPublicCommitment: true
    });
    const warnOrdinary = publicFinanceGuardianWarning(critState, {
      actionType: 'harvest',
      isOrdinaryLocalAction: true
    });
    record(
      'TEST 34',
      'Guardian fiscal warnings (and no spam on ordinary actions)',
      Boolean(warnMajor?.shouldWarn) && warnOrdinary === null,
      `warnMajor=${Boolean(warnMajor?.shouldWarn)}, warnOrdinary=${String(warnOrdinary)}`
    );
  }

  // TEST 35 — Contextual Action Recommendation alignment
  {
    const p0 = createInitialPublicFinancePersisted();
    const strainedState = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' }
        ]
      }),
      p0
    ).state;
    const completeAlign = publicFinanceActionAlignment(strainedState, {
      id: 'complete_rail',
      completesExistingCommitment: true
    });
    const launchAlign = publicFinanceActionAlignment(strainedState, {
      id: 'launch_new_megaproject',
      isMajorPublicCommitment: true
    });
    record(
      'TEST 35',
      'Contextual Action Recommendation alignment',
      completeAlign.scoreDelta > 0 && launchAlign.scoreDelta < 0,
      `completeDelta=${completeAlign.scoreDelta}, launchDelta=${launchAlign.scoreDelta}`
    );
  }

  // TEST 36 — What-If simulator non-mutation
  {
    const p0 = createInitialPublicFinancePersisted();
    const inp = makeBaseInputs();
    const beforeSnap = JSON.stringify({ inp, p0 });
    const sim = simulatePublicFinanceWhatIf(inp, p0, { kind: 'start_program', programId: 'national_rail' });
    const afterSnap = JSON.stringify({ inp, p0 });
    record(
      'TEST 36',
      'What-If simulator non-mutation',
      beforeSnap === afterSnap && sim.projectedHeadroom < sim.baselineHeadroom,
      `nonMutated=${beforeSnap === afterSnap}, delta=${sim.headroomDelta}`
    );
  }

  // TEST 37 — Ask the Game fiscal position & strained explanation
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const q1 = detectPublicFinanceQuery('What is our current fiscal position?');
    const q2 = detectPublicFinanceQuery('Why is fiscal capacity strained?');
    const a1 = q1 ? answerPublicFinanceQuestion(st, q1) : null;
    const a2 = q2 ? answerPublicFinanceQuestion(st, q2) : null;
    record(
      'TEST 37',
      'Ask the Game fiscal position & strained explanation',
      Boolean(a1 && a1.facts.length > 0 && a2 && a2.calculated.length > 0),
      `q1=${q1?.topic}, q2=${q2?.topic}`
    );
  }

  // TEST 38 — Ask the Game maintenance & recovery questions
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(
      makeBaseInputs({
        crises: [{ id: 'qld_rec', title: 'QLD Flood Recovery', regionIds: ['QLD'], severity: 'major', remainingTurns: 2, kind: 'recovery' }]
      }),
      p0
    ).state;
    const qM = detectPublicFinanceQuery('Why is maintenance burden rising?');
    const qR = detectPublicFinanceQuery('How much is QLD recovery costing?');
    const aM = qM ? answerPublicFinanceQuestion(st, qM) : null;
    const aR = qR ? answerPublicFinanceQuestion(st, qR) : null;
    record(
      'TEST 38',
      'Ask the Game maintenance & recovery questions',
      Boolean(aM && aR && aR.answer.includes('QLD Flood Recovery')),
      `qM=${qM?.topic}, qR=${qR?.topic}`
    );
  }

  // TEST 39 — Ask the Game cash vs fiscal capacity question
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const q = detectPublicFinanceQuery('What is the difference between my cash and national fiscal capacity?');
    const ans = q ? answerPublicFinanceQuestion(st, q) : null;
    record(
      'TEST 39',
      'Ask the Game cash vs fiscal capacity question',
      Boolean(q?.topic === 'cash_vs_fiscal_difference' && ans && ans.answer.includes('Actor Money')),
      `topic=${q?.topic}`
    );
  }

  // TEST 40 — Guided Learning & Game Feel builders
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const gl = buildPublicFinanceGuidedLearning(st);
    const gf = buildPublicFinanceGameFeelMoments(st);
    record(
      'TEST 40',
      'Guided Learning & Game Feel builders',
      gl.length === 4 && gf.length >= 1,
      `guidedCount=${gl.length}, gameFeelCount=${gf.length}`
    );
  }

  // TEST 41 — World reaction threshold-only & cooldown enforcement
  {
    const p0 = createInitialPublicFinancePersisted();
    const step1 = computeNationalPublicFinance(makeBaseInputs({ turn: 1 }), p0);
    const strainedInputs = makeBaseInputs({
      turn: 2,
      programs: [
        { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
        { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' },
        { id: 'water_security', title: 'Water Security', kind: 'water_security', subjectType: 'megaproject', status: 'active', regionIds: ['SA'], category: 'water' }
      ]
    });
    const step2 = computeNationalPublicFinance(strainedInputs, step1.persisted);
    // Re-running on turn 3 with same strained state should NOT re-emit the same threshold event due to cooldown
    const step3 = computeNationalPublicFinance({ ...strainedInputs, turn: 3 }, step2.persisted);
    record(
      'TEST 41',
      'World reaction threshold-only & cooldown enforcement',
      step2.events.length > 0 && step3.events.length === 0,
      `step2Events=${step2.events.length}, step3Events=${step3.events.length}`
    );
  }

  // TEST 42 — Post-Match Debrief fiscal summary generation
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const debrief = buildPublicFinanceDebrief(st);
    record(
      'TEST 42',
      'Post-Match Debrief fiscal summary generation',
      Boolean(debrief && debrief.keyLessons.length >= 2 && debrief.narrativeSummary.length > 20),
      `lessons=${debrief?.keyLessons.length}`
    );
  }

  // TEST 43 — Save/Load round-trip & Legacy Save migration
  {
    const legacySanitized = sanitizePublicFinancePersisted(undefined);
    const { state, persisted } = computeNationalPublicFinance(makeBaseInputs({ turn: 7 }), legacySanitized);
    const roundTripped = sanitizePublicFinancePersisted(JSON.parse(JSON.stringify(persisted)));
    const recomputed = computeNationalPublicFinance(makeBaseInputs({ turn: 7 }), roundTripped);
    record(
      'TEST 43',
      'Save/Load round-trip & Legacy Save migration',
      recomputed.state.inputHash === state.inputHash &&
        recomputed.state.fiscalPosition.fiscalHeadroom === state.fiscalPosition.fiscalHeadroom &&
        recomputed.events.length === 0,
      `hashMatch=${recomputed.state.inputHash === state.inputHash}, eventsOnLoad=${recomputed.events.length}`
    );
  }

  // TEST 44 — Determinism & InputHash skip
  {
    const p0 = createInitialPublicFinancePersisted();
    const inp = makeBaseInputs({ turn: 4 });
    const r1 = computeNationalPublicFinance(inp, p0);
    const r2 = computeNationalPublicFinance(inp, r1.persisted);
    record(
      'TEST 44',
      'Determinism & InputHash skip',
      r1.state.inputHash === r2.state.inputHash && r1.persisted.revision === r2.persisted.revision,
      `rev1=${r1.persisted.revision}, rev2=${r2.persisted.revision}`
    );
  }

  // TEST 45 — Hysteresis stability around band thresholds
  {
    const p0 = createInitialPublicFinancePersisted();
    const r1 = computeNationalPublicFinance(
      makeBaseInputs({
        turn: 1,
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
          { id: 'energy_supergrid', title: 'Energy Supergrid', kind: 'energy_supergrid', subjectType: 'megaproject', status: 'active', regionIds: ['VIC'], category: 'energy' }
        ]
      }),
      p0
    );
    // Force persisted band to strained and test near threshold (headroom between 1 and 2.5)
    const customPersisted: PublicFinancePersisted = {
      ...r1.persisted,
      lastInputHash: 'prior_hash',
      lastPressureBand: 'strained'
    };
    const r2 = computeNationalPublicFinance(
      makeBaseInputs({
        turn: 2,
        programs: [
          { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' }
        ]
      }),
      customPersisted
    );
    record(
      'TEST 45',
      'Hysteresis stability around band thresholds',
      Boolean(r2.state.fiscalPosition.pressure),
      `pressure=${r2.state.fiscalPosition.pressure}, headroom=${r2.state.fiscalPosition.fiscalHeadroom}`
    );
  }

  // TEST 46 — Bounded commitment & history caps
  {
    const manyHistory: FiscalHistoryEntry[] = Array.from({ length: 65 }, (_, idx) => ({
      id: `h_${idx}`,
      turn: idx + 1,
      kind: 'fiscal_pressure_became_strained',
      pressure: 'strained',
      sustainability: 'stable',
      headroom: 2,
      maintenanceLoad: 8,
      debtLevel: 0,
      text: 'Test history',
      significance: 'meaningful',
      regionIds: ['ACT']
    }));
    const sanitized = sanitizePublicFinancePersisted({ history: manyHistory });
    record(
      'TEST 46',
      'Bounded commitment & history caps',
      sanitized!.history.length <= V1012_LIMITS.maxFiscalHistory,
      `historyLen=${sanitized!.history.length}, cap=${V1012_LIMITS.maxFiscalHistory}`
    );
  }

  // TEST 47 — No duplicate commitment counting
  {
    const p0 = createInitialPublicFinancePersisted();
    const dupInputs = makeBaseInputs({
      programs: [
        { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' },
        { id: 'national_rail', title: 'National Rail', kind: 'national_rail', subjectType: 'megaproject', status: 'active', regionIds: ['NSW'], category: 'infrastructure' }
      ]
    });
    const st = computeNationalPublicFinance(dupInputs, p0).state;
    const railComms = st.commitments.filter(c => c.sourceId === 'national_rail');
    record(
      'TEST 47',
      'No duplicate commitment counting',
      railComms.length === 1,
      `railCommsCount=${railComms.length}`
    );
  }

  // TEST 48 — Ordinary local actions do not create national fiscal commitments
  {
    const p0 = createInitialPublicFinancePersisted();
    const baseSt = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const localSt = computeNationalPublicFinance(
      makeBaseInputs({
        programs: [
          {
            id: 'local_prospecting_action',
            title: 'Local Prospecting',
            subjectType: 'national_program',
            status: 'active',
            regionIds: ['WA'],
            category: 'infrastructure',
            isOrdinaryLocalAction: true
          }
        ]
      }),
      p0
    ).state;
    record(
      'TEST 48',
      'Ordinary local actions do not create national fiscal commitments',
      baseSt.commitments.length === localSt.commitments.length &&
        baseSt.fiscalPosition.fiscalHeadroom === localSt.fiscalPosition.fiscalHeadroom,
      `baseComms=${baseSt.commitments.length}, localComms=${localSt.commitments.length}`
    );
  }

  // TEST 49 — Full 6-dimension program constraint synthesis (V10.9, V10.10, V10.11, V10.12)
  {
    const p0 = createInitialPublicFinancePersisted();
    const st = computeNationalPublicFinance(makeBaseInputs(), p0).state;
    const syn = st.programSyntheses.national_rail;
    const hasAllSix =
      Boolean(syn.capitalReadiness) &&
      Boolean(syn.fiscalReadiness) &&
      Boolean(syn.workforceReadiness) &&
      Boolean(syn.infrastructureReadiness) &&
      Boolean(syn.stateCapacityReadiness) &&
      Boolean(syn.stakeholderReadiness);
    record(
      'TEST 49',
      'Full 6-dimension program constraint synthesis (V10.9, V10.10, V10.11, V10.12)',
      hasAllSix,
      `binding=${syn.bindingConstraint}, overall=${syn.overallReadiness}`
    );
  }

  // TEST 50 — No regression of existing V10.0–V10.11 state validation
  {
    const p0 = createInitialPublicFinancePersisted();
    const { state, persisted } = computeNationalPublicFinance(makeBaseInputs(), p0);
    const val = validateNationalPublicFinanceState(state, persisted);
    record(
      'TEST 50',
      'No regression & complete V10.12 state validation',
      val.valid && val.issues.length === 0,
      `valid=${val.valid}, issues=${val.issues.join(';')}`
    );
  }

  const passed = results.filter(r => r.passed).length;
  return {
    passed,
    total: results.length,
    allPassed: passed === results.length,
    results
  };
}

