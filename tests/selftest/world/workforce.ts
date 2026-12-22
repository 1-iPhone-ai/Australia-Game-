// <imports> written by `npm run imports`: do not edit this block
import { type WorkforceDepthBand, type WorkforceEvidenceItem, type WorkforcePressureBand } from '../../../src/game/world/workforce';
// </imports>

export const WORKFORCE_PRESSURE_COLORS: Record<WorkforcePressureBand, string> = {
  surplus: '#10b981',
  healthy: '#34d399',
  tight: '#fbbf24',
  strained: '#f97316',
  critical: '#ef4444'
};


export const WORKFORCE_DEPTH_COLORS: Record<WorkforceDepthBand, string> = {
  limited: '#94a3b8',
  developing: '#60a5fa',
  established: '#34d399',
  deep: '#a78bfa',
  world_class: '#f59e0b'
};


export interface WorkforceWhatIfProjection {
  scenarioLabel: string;
  projectedPressureBand: WorkforcePressureBand;
  projectedDepthBand: WorkforceDepthBand;
  capacityDelta: number;
  demandDelta: number;
  specialistDepthDelta: number;
  deliveryCapacityDelta: number;
  bottleneckDelta: number;
  summary: string;
  tradeoffs: string[];
}


export interface WorkforceAskAnswer {
  topic: string;
  headline: string;
  directAnswer: string;
  causalChain: string[];
  recommendedActions: string[];
  evidence: WorkforceEvidenceItem[];
}

