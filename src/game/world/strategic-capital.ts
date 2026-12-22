// <imports> written by `npm run imports`: do not edit this block
import { type LRSector } from './living-regions';
// </imports>
// ============================================================================
// SECTION 20AB: V10.9 STRATEGIC CAPITAL ALLOCATION & INVESTMENT CLIMATE
// ============================================================================
// LIMITED CAPITAL • COMPETING OPPORTUNITIES • CROWD-OUT • SEQUENCING • PORTFOLIO STRATEGY
// Interprets the strategic consequences of allocating EXISTING CANONICAL MONEY.
// Never creates a second economy, never mutates cash/debt/costs, never changes action legality.

export type CapitalFlexibilityBand =
  | 'very_low'
  | 'low'
  | 'moderate'
  | 'high'
  | 'very_high';

export type CapitalPressureBand =
  | 'minimal'
  | 'manageable'
  | 'elevated'
  | 'high'
  | 'critical';

export type CapitalValueBand =
  | 'very_low'
  | 'low'
  | 'moderate'
  | 'high'
  | 'very_high';

export type CompletionLeverageBand =
  | 'none'
  | 'low'
  | 'moderate'
  | 'high'
  | 'very_high'
  | 'critical';

export interface CapitalEvidence {
  id: string;
  sourceSystem: string;
  sourceId: string;
  factor: string;
  contribution: number;
  actorId: string;
  regionId?: string | null;
  turn: number;
  visibility: 'public' | 'actor_visible';
}

export interface StrategicCapitalPosition {
  actorId: string;
  cash: number;
  committedCapital: number;
  nearTermObligations: number;
  reserveTarget: number;
  discretionaryCapital: number;
  liquidityBuffer: number;
  explicitReserve: number | null;
  reserveSource: string | null;
  debtPressure: number;
  maintenanceExposure: number;
  activeProjectExposure: number;
  teamTreasuryAvailable: number | null;
  flexibility: CapitalFlexibilityBand;
  capitalPressure: CapitalPressureBand;
  preserveCapitalRecommended: boolean;
  preserveCapitalReason: string | null;
  evidence: CapitalEvidence[];
  lastUpdatedTurn: number;
}

export type StrategicOpportunityCategory =
  | 'infrastructure'
  | 'industry'
  | 'research'
  | 'capability'
  | 'megaproject'
  | 'regional'
  | 'resilience'
  | 'recovery'
  | 'contract'
  | 'other';

export interface StrategicInvestmentOpportunity {
  id: string;
  actorId: string;
  label: string;
  actionType: string;
  subjectId: string;
  regionId: string | null;
  sector: LRSector | null;
  cost: number;
  remainingCost: number;
  investedSoFar: number;
  alreadyCommitted: number;
  completionProgress: number;
  completionLeverage: CompletionLeverageBand;
  timing: 'available_now' | 'available_soon' | 'time_sensitive';
  turnsUntilExpiry: number | null;
  category: StrategicOpportunityCategory;
  immediateValue: number;
  immediateBand: CapitalValueBand;
  strategicValue: number;
  strategicBand: CapitalValueBand;
  enablingValue: number;
  enablingBand: CapitalValueBand;
  resilienceValue: number;
  resilienceBand: CapitalValueBand;
  optionalityValue: number;
  optionalityBand: CapitalValueBand;
  nationalPriorityAlignment: number;
  nationalBand: CapitalValueBand;
  strategyAlignment: number;
  strategyBand: CapitalValueBand;
  geographicAlignment: number;
  geographicBand: CapitalValueBand;
  liquidityImpact: number;
  liquidityImpactBand: 'minor' | 'moderate' | 'major' | 'severe';
  concentrationImpact: number;
  crowdOutRisk: number;
  affordableNow: boolean;
  safeAfterReserve: boolean;
  enablesIds: string[];
  dependencies: string[];
  hardPrerequisites: string[];
  unlocks: string[];
  risks: string[];
  evidence: CapitalEvidence[];
  summary: string;
  /** V10.10: optional workforce staffing readiness when evaluated with workforce context. */
  workforceReadiness?: 'strong' | 'adequate' | 'strained' | 'weak' | 'blocking';
  workforceConstraintSummary?: string | null;
}

export interface CapitalCrowdOut {
  chosenOpportunityId: string;
  chosenLabel: string;
  chosenCost: number;
  fundedOpportunityId: string;
  postChoiceDiscretionaryCapital: number;
  postChoiceFlexibility: CapitalFlexibilityBand;
  crowdedOutOpportunityIds: string[];
  displacedOpportunityIds: string[];
  delayedOpportunityIds: string[];
  delayedResilienceWork: string[];
  delayedPrerequisites: string[];
  liquidityConsequences: string[];
  strategicConsequences: string[];
  crowdOutSeverity: number;
  confidence: 'high' | 'moderate' | 'low';
  summary: string;
  evidence: CapitalEvidence[];
}

export interface StrategicInvestmentSequenceStep {
  opportunityId: string;
  label: string;
  regionId: string | null;
  cost: number;
  order: number;
  reason: string;
  prerequisites: string[];
  softRecommendations: string[];
  expectedUnlocks: string[];
  optional: boolean;
}

export interface StrategicInvestmentSequence {
  id: string;
  actorId: string;
  name: string;
  label: string;
  steps: StrategicInvestmentSequenceStep[];
  totalKnownCost: number;
  status: 'candidate' | 'active' | 'blocked' | 'completed';
  hasHardDependency: boolean;
  hasSoftDependency?: boolean;
  strategicPurpose: string;
  unlockLogic: string[];
  risks: string[];
  evidence: CapitalEvidence[];
}

export interface CapitalCommitment {
  id: string;
  actorId: string;
  sourceType: 'megaproject' | 'project' | 'debt' | 'maintenance' | 'contract' | 'reserve';
  sourceId: string;
  label: string;
  regionId: string | null;
  amount: number;
  remainingAmount: number;
  expectedHorizon: 'immediate' | 'near_term' | 'multi_turn' | 'multi_stage';
  cancellable: boolean;
  pauseable: boolean;
  mandatory: boolean;
  priority: number;
  status: 'active' | 'paused' | 'completed';
  evidence: CapitalEvidence[];
}

export interface StrategicCapitalPortfolio {
  actorId: string;
  byCategory: {
    infrastructure: number;
    industry: number;
    research: number;
    capability: number;
    megaproject: number;
    resilience: number;
    regional: number;
    liquidityReserve: number;
  };
  byRegion: Record<string, number>;
  shortTermShare: number;
  longTermShare: number;
  defensiveShare: number;
  expansionShare: number;
  concentrationRisk: number;
  posture:
    | 'growth_heavy'
    | 'infrastructure_heavy'
    | 'resilience_focused'
    | 'capability_building'
    | 'megaproject_locked'
    | 'region_concentrated'
    | 'debt_constrained'
    | 'balanced'
    | 'defensive_liquid';
  evidence: CapitalEvidence[];
}

export interface NationalInvestmentClimate {
  turn: number;
  overallClimate: 'expansionary' | 'selective' | 'cautious' | 'crisis_defensive' | 'transformative';
  infrastructureDemand: number;
  resilienceUrgency: number;
  innovationOpportunity: number;
  regionalCompetitionIntensity: number;
  debtEnvironmentPressure: number;
  dominantCapitalTheme: string;
  evidence: CapitalEvidence[];
}

export interface CapitalCompetitionSummary {
  regionId: string;
  capitalReadiness: number;
  strategicReturnPotential: number;
  bottleneckPenalty: number;
  overconcentrationRisk: number;
  underinvestmentUrgency: number;
  competingRegions: string[];
  capitalRole:
    | 'flagship_magnet'
    | 'high_leverage_unlock'
    | 'stabilization_need'
    | 'overheated_concentration'
    | 'balanced_recipient';
  evidence: CapitalEvidence[];
}

export interface StrandedCapitalExposure {
  id: string;
  actorId: string;
  subjectId: string;
  label: string;
  category: StrategicOpportunityCategory;
  regionId: string | null;
  sunkCapital: number;
  remainingCapitalToComplete: number;
  status: 'paused' | 'delayed' | 'dependency_incomplete' | 'in_progress_unfunded';
  strandingRisk: number;
  completionLeverage: CompletionLeverageBand;
  delayedBenefitSummary: string;
  evidence: CapitalEvidence[];
}

export interface CapitalAllocationConflict {
  id: string;
  conflictType:
    | 'growth_vs_resilience'
    | 'finish_existing_vs_start_new'
    | 'immediate_vs_enabling'
    | 'regional_hub_vs_diversification'
    | 'reserve_vs_expansion';
  opportunityAId: string;
  opportunityALabel: string;
  opportunityBId: string;
  opportunityBLabel: string;
  severity: number;
  tradeoffSummary: string;
  recommendedResolutionSummary: string;
  explanation: string;
  evidence: CapitalEvidence[];
}

export interface CapitalFrontierSummary {
  bestSingleInvestmentId: string | null;
  bestTwoActionCombinationIds: string[];
  bestSequencedPathId: string | null;
  bestResilienceAllocationId: string | null;
  bestCapabilityAllocationId: string | null;
  highestCrowdOutActionId: string | null;
  evidence: CapitalEvidence[];
}

export type StrategicCapitalEventKind =
  | 'major_capital_commitment'
  | 'new_capital_conflict'
  | 'strategic_flexibility_low'
  | 'investment_sequence_unlocked'
  | 'stranded_capital_resolved'
  | 'investment_climate_shifted';

export interface StrategicCapitalDerivedEvent {
  id: string;
  turn: number;
  kind: StrategicCapitalEventKind;
  actorId: string;
  subjectId: string;
  regionId: string | null;
  headline: string;
  detail: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface StrategicCapitalHistoryEntry {
  id: string;
  turn: number;
  actorId: string;
  actionType: string;
  subjectId: string;
  label: string;
  regionId: string | null;
  category: string;
  amount: number;
  crowdedOutIds: string[];
  outcome: 'committed' | 'completed' | 'paused' | 'cancelled' | 'stranded';
}

export interface StrategicCapitalMemory {
  history: StrategicCapitalHistoryEntry[];
  derivedEvents: StrategicCapitalDerivedEvent[];
  lastFlexibilityBand: CapitalFlexibilityBand | null;
  lastPressureBand: CapitalPressureBand | null;
  lastClimate: NationalInvestmentClimate['overallClimate'] | null;
}

export interface GI3CapitalPlanSummary {
  horizon: 'short' | 'medium' | 'long';
  reserveTarget: number;
  reserveCompliant: boolean;
  sequencingPreference: string;
  commitVsKeepLiquidRecommendation: string;
}

export interface TeamCapitalPlanSummary {
  treasuryBalance: number;
  competingClaimIds: string[];
  sharedReserveTarget: number;
  sequencedTeamFundingNote: string;
}

export interface StrategicCapitalState {
  turn: number;
  primaryActorId: string;
  capitalPositions: Record<string, StrategicCapitalPosition>;
  opportunities: StrategicInvestmentOpportunity[];
  crowdOuts: CapitalCrowdOut[];
  sequences: StrategicInvestmentSequence[];
  commitments: CapitalCommitment[];
  portfolios: Record<string, StrategicCapitalPortfolio>;
  investmentClimate: NationalInvestmentClimate;
  capitalCompetition: CapitalCompetitionSummary[];
  strandedCapital: StrandedCapitalExposure[];
  allocationConflicts: CapitalAllocationConflict[];
  frontier: CapitalFrontierSummary;
  gi3CapitalPlan: GI3CapitalPlanSummary | null;
  teamCapitalPlan: TeamCapitalPlanSummary | null;
  memory: StrategicCapitalMemory;
}

// ---- Part 1–6: Canonical Capital Position Adapter ----


// ---- Part 7–15: Derive Real Strategic Investment Opportunities ----


// ---- Part 16–19: Contextual Opportunity Cost, Crowd-Out & Allocation Conflicts ----


// ---- Part 20–23: Strategic Investment Sequencing (Hard Dependency vs Soft Sequence) ----


// ============================================================================
// PART 24-27: CAPITAL COMMITMENT LEDGER & PORTFOLIO COMPOSITION
// ============================================================================


// ============================================================================
// PART 32-35: STRANDED CAPITAL & HALF-BUILT RISK
// ============================================================================


// ============================================================================
// PART 28-31: NATIONAL INVESTMENT CLIMATE & REGIONAL CAPITAL COMPETITION
// ============================================================================


// ============================================================================
// PART 101-106: CAPITAL FRONTIER SUMMARY
// ============================================================================


// ============================================================================
// PART 48 & 52: GI3 & TEAM CAPITAL PLAN SUMMARIES
// ============================================================================


// ============================================================================
// PART 36-39 & 112-119: PERSISTENCE, SANITIZATION & VALIDATION
// ============================================================================


// ============================================================================
// MAIN ORCHESTRATOR: computeStrategicCapital
// ============================================================================


// ============================================================================
// PART 49-79: INTEGRATIONS (SWR, BACKGROUND AI, GUARDIAN, COPILOT, CONTEXTUAL,
// RIVAL AI, PREVIEW, FINANCING COMPARISON, WHAT-IF, DEBRIEF)
// ============================================================================


// ============================================================================
// PART 57-60: RIVAL / AI CAPITAL ALLOCATION PERSONALITIES
// ============================================================================


// ============================================================================
// PART 69-79: MAJOR INVESTMENT CAPITAL PREVIEW, FINANCING & WHAT-IF
// ============================================================================


// ============================================================================
// PART 111: END-OF-MATCH STRATEGIC CAPITAL DEBRIEF
// ============================================================================


// ============================================================================
// PART 120-136: DETERMINISTIC FIXTURES FOR SELF-TESTS & LAB INSPECTOR
// ============================================================================


// ============================================================================
// PART 94-100: ASK THE GAME / GAME INTELLIGENCE FOR STRATEGIC CAPITAL
// ============================================================================


// ============================================================================
// PART 61-73 & 86-93: PLAY, INTELLIGENCE & LAB UI COMPONENTS
// ============================================================================


// ============================================================================
// PART 120-136: V10.9 DETERMINISTIC SELF-TESTS (45 TESTS: sc01 - sc45)
// ============================================================================


