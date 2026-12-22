// <imports> written by `npm run imports`: do not edit this block
import React, { useMemo, useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { type V9SelfTestResult } from '../screens/play-experience';
import {
  composeStateCapacityAnswer, detectStateCapacityQuery, type ImplementationReadiness, INSTITUTIONAL_CAPABILITY_LABEL, INSTITUTIONAL_MATURITY_LABEL,
  type InstitutionalMaturityBand, NATIONAL_DELIVERY_APPROACHES, type NationalDeliveryApproach, type NationalStateCapacityState,
  simulateStateCapacityWhatIf, STATE_CAPACITY_DOMAIN_LABEL, STATE_CAPACITY_DOMAINS, STATE_CAPACITY_PRESSURE_LABEL, type StateCapacityPersisted,
  type StateCapacityPressureBand, type StateCapacityQueryTopic, type StateCapacitySystemInputs, validateNationalStateCapacityState,
} from './state-capacity';
import { runIsolatedSuite } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20AD PART 3: UI SURFACES, INSPECTOR & 52-TEST SELF-TEST SUITE (V10.11)
// ============================================================================

export const V1011_EXEC_SUMMARY_MAX_POINTS = 6;
export const V1011_VISIBLE_LOAD_SOURCES_DEFAULT = 3;

export const STATE_CAPACITY_PRESSURE_COLOR: Record<StateCapacityPressureBand, string> = {
  underused: '#94a3b8',
  healthy: '#34d399',
  busy: '#38bdf8',
  strained: '#fbbf24',
  overloaded: '#fb923c',
  critical: '#f87171'
};

export const NATIONAL_DELIVERY_APPROACH_META: Record<
  NationalDeliveryApproach,
  { label: string; description: string }
> = {
  central_coordination: {
    label: 'Central Coordination',
    description: 'High national consistency; places higher load on National Coordination.'
  },
  regional_delegation: {
    label: 'Regional Delegation',
    description: 'Lowers central coordination load (~26%) while relying more on regional & interregional delivery.'
  },
  network_partnership: {
    label: 'Network Partnership',
    description: 'Balances central and corridor load with shared stakeholder oversight.'
  }
};

function STATE_CAPACITY_MATURITY_SHORT(m: InstitutionalMaturityBand): string {
  return INSTITUTIONAL_MATURITY_LABEL[m] || m;
}

export const NationalStateCapacitySection: React.FC<{
  stateCapacity: NationalStateCapacityState;
  inputs?: StateCapacitySystemInputs | null;
  persisted?: StateCapacityPersisted | null;
  onSelectDeliveryApproach?: (programId: string, approach: NationalDeliveryApproach) => void;
  onSelectRegion?: (regionId: string) => void;
  onAskQuestion?: (question: string) => void;
}> = ({
  stateCapacity,
  inputs,
  persisted,
  onSelectDeliveryApproach,
  onSelectRegion,
  onAskQuestion
}) => {
  const [showAllLoadSources, setShowAllLoadSources] = useState(false);
  const [selectedWhatIfKind, setSelectedWhatIfKind] = useState<
    'start_program' | 'complete_program' | 'compare_sequence' | 'compare_delivery_approach'
  >('start_program');
  const [selectedWhatIfApproach, setSelectedWhatIfApproach] = useState<NationalDeliveryApproach>('regional_delegation');
  const [inlineAnswer, setInlineAnswer] = useState<ReturnType<typeof composeStateCapacityAnswer> | null>(null);

  const natDom = stateCapacity.domains.national_coordination;
  const interDom = stateCapacity.domains.interregional_coordination;
  const emergDom = stateCapacity.domains.emergency_response;
  const delivDom = stateCapacity.domains.infrastructure_delivery;
  const load = stateCapacity.implementationLoad;
  const topBottleneck = stateCapacity.activeBottlenecks[0] || null;
  const strongestCap =
    stateCapacity.institutionalCapabilities.find(c => c.id === stateCapacity.strongestCapabilityId) ||
    stateCapacity.institutionalCapabilities[0];

  // Part 99: Executive Summary strictly <= 6 data points
  const executiveSummaryPoints = [
    {
      id: 'national_coordination',
      label: 'National Coordination',
      value: `${STATE_CAPACITY_MATURITY_SHORT(natDom.maturity)} (${STATE_CAPACITY_PRESSURE_LABEL[natDom.pressure]})`,
      pressure: natDom.pressure
    },
    {
      id: 'interregional_coordination',
      label: 'Interregional Coordination',
      value: `${STATE_CAPACITY_MATURITY_SHORT(interDom.maturity)} (${STATE_CAPACITY_PRESSURE_LABEL[interDom.pressure]})`,
      pressure: interDom.pressure
    },
    {
      id: 'emergency_response',
      label: 'Emergency Response',
      value: `${STATE_CAPACITY_MATURITY_SHORT(emergDom.maturity)} (${STATE_CAPACITY_PRESSURE_LABEL[emergDom.pressure]})`,
      pressure: emergDom.pressure
    },
    {
      id: 'implementation_load',
      label: 'Implementation Load',
      value: `${Math.round(load.totalLoad)} (${STATE_CAPACITY_PRESSURE_LABEL[load.pressure]} • Slack ${Math.round(natDom.slack)})`,
      pressure: load.pressure
    },
    {
      id: 'top_bottleneck',
      label: 'Top Bottleneck',
      value: topBottleneck
        ? `${STATE_CAPACITY_DOMAIN_LABEL[topBottleneck.domain]} (${topBottleneck.severity.toUpperCase()})`
        : 'None — Within Slack',
      pressure: topBottleneck ? stateCapacity.domains[topBottleneck.domain].pressure : ('healthy' as StateCapacityPressureBand)
    },
    {
      id: 'strongest_capability',
      label: 'Strongest Capability',
      value: strongestCap
        ? `${strongestCap.label || strongestCap.id} (${INSTITUTIONAL_MATURITY_LABEL[strongestCap.maturity]})`
        : 'National Project Coordination',
      pressure: 'healthy' as StateCapacityPressureBand
    }
  ].slice(0, V1011_EXEC_SUMMARY_MAX_POINTS);

  // Part 102: Top 3 load sources visible by default
  const visibleLoadSources = showAllLoadSources
    ? load.topLoadSources
    : load.topLoadSources.slice(0, V1011_VISIBLE_LOAD_SOURCES_DEFAULT);

  const assessments: ImplementationReadiness[] = Object.values(stateCapacity.implementationAssessments);

  const whatIfResult = useMemo(() => {
    if (!inputs) return null;
    const firstProg = assessments[0];
    const progId = firstProg?.subjectId || 'australian_ai_compute_network';
    if (selectedWhatIfKind === 'start_program') {
      return simulateStateCapacityWhatIf(inputs, persisted, { kind: 'start_program', programId: progId });
    }
    if (selectedWhatIfKind === 'complete_program') {
      return simulateStateCapacityWhatIf(inputs, persisted, { kind: 'complete_program', programId: progId });
    }
    if (selectedWhatIfKind === 'compare_sequence') {
      const secondId = assessments[1]?.subjectId || 'national_high_speed_rail';
      return simulateStateCapacityWhatIf(inputs, persisted, {
        kind: 'compare_sequence',
        programAId: progId,
        programBId: secondId
      });
    }
    return simulateStateCapacityWhatIf(inputs, persisted, {
      kind: 'compare_delivery_approach',
      programId: progId,
      approachA: 'central_coordination',
      approachB: selectedWhatIfApproach
    });
  }, [inputs, persisted, selectedWhatIfKind, selectedWhatIfApproach, assessments]);

  const handleAsk = (q: string) => {
    if (onAskQuestion) {
      onAskQuestion(q);
    }
    const det = detectStateCapacityQuery(q) || {
      topic: 'overload_why' as StateCapacityQueryTopic,
      programId: null,
      regionId: null,
      rawQuestion: q
    };
    const ans = composeStateCapacityAnswer(det, stateCapacity, inputs, persisted);
    setInlineAnswer(ans);
  };

  return (
    <div className="space-y-4 text-slate-100" data-testid="national-state-capacity-section">
      {/* 1. Executive Summary Card (Part 98–99: max 6 data points) */}
      <div className="rounded-xl border border-indigo-500/30 bg-slate-900/90 p-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              V10.11 Adaptive Governance, Institutions &amp; State Capacity
            </div>
            <h3 className="text-base font-bold text-white">
              National Implementation &amp; Institutional Coordination
            </h3>
          </div>
          <span
            className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
            style={{
              backgroundColor: `${STATE_CAPACITY_PRESSURE_COLOR[load.pressure]}22`,
              color: STATE_CAPACITY_PRESSURE_COLOR[load.pressure],
              border: `1px solid ${STATE_CAPACITY_PRESSURE_COLOR[load.pressure]}55`
            }}
          >
            Overall: {STATE_CAPACITY_PRESSURE_LABEL[load.pressure]}
          </span>
        </div>

        <p className="mt-2 text-xs text-slate-300">
          Binding Strategic Constraint:{' '}
          <strong className="uppercase text-indigo-300">
            {(stateCapacity.primaryBindingConstraint || 'none').replace(/_/g, ' ')}
          </strong>{' '}
          • Active Complex Programs: <strong>{load.highComplexityProgramCount}</strong>
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {executiveSummaryPoints.map(pt => (
            <div
              key={pt.id}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5"
              data-testid={`sc-exec-point-${pt.id}`}
            >
              <div className="text-[11px] font-medium text-slate-400">{pt.label}</div>
              <div
                className="mt-0.5 text-xs font-bold"
                style={{ color: STATE_CAPACITY_PRESSURE_COLOR[pt.pressure] || '#e2e8f0' }}
              >
                {pt.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Implementation Load Breakdown Card (Part 100–102: top 3 load sources visible by default) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">Implementation Load Breakdown</h4>
            <p className="text-[11px] text-slate-400">
              Active concurrent load across megaprojects, multi-region corridors, crisis response, and recovery
            </p>
          </div>
          <div className="text-right text-xs">
            <span className="font-bold text-indigo-300">Load {Math.round(load.totalLoad)}</span>
            <span className="ml-2 text-slate-400">
              (Nat Slack: {Math.round(natDom.slack)} • Delivery Slack: {Math.round(delivDom.slack)})
            </span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] sm:grid-cols-6">
          <div className="rounded bg-slate-950/80 p-2">
            <div className="text-slate-400">Megaprojects</div>
            <div className="font-bold text-slate-200">{Math.round(load.megaprojectLoad)}</div>
          </div>
          <div className="rounded bg-slate-950/80 p-2">
            <div className="text-slate-400">Interregional</div>
            <div className="font-bold text-slate-200">{Math.round(load.interregionalLoad)}</div>
          </div>
          <div className="rounded bg-slate-950/80 p-2">
            <div className="text-slate-400">Emergency</div>
            <div className="font-bold text-amber-300">{Math.round(load.emergencyLoad)}</div>
          </div>
          <div className="rounded bg-slate-950/80 p-2">
            <div className="text-slate-400">Recovery</div>
            <div className="font-bold text-cyan-300">{Math.round(load.recoveryLoad)}</div>
          </div>
          <div className="rounded bg-slate-950/80 p-2">
            <div className="text-slate-400">Complexity</div>
            <div className="font-bold text-rose-300">{Math.round(load.complexityLoad)}</div>
          </div>
          <div className="rounded bg-slate-950/80 p-2">
            <div className="text-slate-400">Priorities</div>
            <div className="font-bold text-indigo-300">{Math.round(load.nationalPriorityLoad)}</div>
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="text-xs font-semibold text-slate-300">
            Top Load Sources ({visibleLoadSources.length} of {load.topLoadSources.length})
          </div>
          {visibleLoadSources.length === 0 ? (
            <div className="rounded border border-slate-800 bg-slate-950/50 p-2 text-xs text-slate-400">
              No heavy multi-region implementation loads active this turn.
            </div>
          ) : (
            visibleLoadSources.map(src => (
              <div
                key={src.id}
                className="flex items-center justify-between rounded border border-slate-800/90 bg-slate-950/70 px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-200">
                    {src.label || src.sourceId}{' '}
                    <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {STATE_CAPACITY_DOMAIN_LABEL[src.domain]}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">{src.explanation}</div>
                </div>
                <div className="ml-3 whitespace-nowrap font-mono text-xs font-bold text-amber-300">
                  +{Math.round(src.load)} load
                </div>
              </div>
            ))
          )}
          {load.topLoadSources.length > V1011_VISIBLE_LOAD_SOURCES_DEFAULT && (
            <button
              type="button"
              onClick={() => setShowAllLoadSources(v => !v)}
              className="mt-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              {showAllLoadSources
                ? 'Show top 3 load sources only'
                : `Show all ${load.topLoadSources.length} load sources`}
            </button>
          )}
        </div>
      </div>

      {/* 3. Active Program Implementation Readiness & Delivery Approach Selector */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
        <h4 className="text-sm font-bold text-white">
          Major Program Implementation Readiness &amp; Delivery Approach
        </h4>
        <p className="text-[11px] text-slate-400">
          Separates Capital (V10.9), Workforce (V10.10), Infrastructure, Coordination, and Stakeholder readiness
        </p>

        {assessments.length === 0 ? (
          <div className="mt-2 rounded border border-slate-800 bg-slate-950/50 p-3 text-xs text-slate-400">
            No active major programs or megaprojects under evaluation.
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {assessments.slice(0, 6).map(ass => (
              <div
                key={ass.subjectId}
                className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-white">{ass.label || ass.subjectId}</span>
                    <span className="ml-2 rounded bg-slate-800 px-2 py-0.5 text-[10px] uppercase text-slate-300">
                      {ass.subjectType}
                    </span>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      ass.overall === 'strong' || ass.overall === 'ready'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : ass.overall === 'strained'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {ass.overall.replace('_', ' ')}
                  </span>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <div className="rounded bg-slate-900/90 px-2 py-1">
                    <span className="text-[10px] text-slate-400">Capital (V10.9): </span>
                    <span className="font-semibold text-emerald-300">{ass.financialReadiness}</span>
                  </div>
                  <div className="rounded bg-slate-900/90 px-2 py-1">
                    <span className="text-[10px] text-slate-400">Workforce (V10.10): </span>
                    <span className="font-semibold text-cyan-300">{ass.workforceReadiness}</span>
                  </div>
                  <div className="rounded bg-slate-900/90 px-2 py-1">
                    <span className="text-[10px] text-slate-400">Infra: </span>
                    <span className="font-semibold text-indigo-300">{ass.infrastructureReadiness}</span>
                  </div>
                  <div className="rounded bg-slate-900/90 px-2 py-1">
                    <span className="text-[10px] text-slate-400">Coordination: </span>
                    <span className="font-semibold text-amber-300">{ass.coordinationReadiness}</span>
                  </div>
                  <div className="rounded bg-slate-900/90 px-2 py-1">
                    <span className="text-[10px] text-slate-400">Stakeholders: </span>
                    <span className="font-semibold text-purple-300">{ass.stakeholderReadiness}</span>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
                  <div className="text-[11px] text-slate-300">
                    {(ass.why && ass.why[0]) || (ass.bottlenecks.length ? `Bottlenecks: ${ass.bottlenecks.join(', ')}` : 'Aligned for execution')}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400">Delivery Approach:</span>
                    {NATIONAL_DELIVERY_APPROACHES.map(app => {
                      const active = (ass.deliveryApproach || 'central_coordination') === app;
                      return (
                        <button
                          key={app}
                          type="button"
                          onClick={() => onSelectDeliveryApproach && onSelectDeliveryApproach(ass.subjectId, app)}
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold transition ${
                            active
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                          title={NATIONAL_DELIVERY_APPROACH_META[app].description}
                        >
                          {NATIONAL_DELIVERY_APPROACH_META[app].label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Institutional Capabilities & Bottleneck Relief Paths */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <h4 className="text-sm font-bold text-white">Institutional Capabilities</h4>
          <p className="text-[11px] text-slate-400">
            Structural institutional depth across Australia&apos;s delivery and regulatory networks
          </p>
          <div className="mt-3 space-y-2">
            {stateCapacity.institutionalCapabilities.map(cap => (
              <div key={cap.id} className="rounded border border-slate-800 bg-slate-950/60 p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">{cap.label || cap.id}</span>
                  <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                    {INSTITUTIONAL_MATURITY_LABEL[cap.maturity]} ({Math.round(cap.strength)})
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Regions: {cap.supportingRegions.join(', ')}
                  {cap.weaknesses.length > 0 ? ` • ${cap.weaknesses[0]}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <h4 className="text-sm font-bold text-white">Active Bottlenecks &amp; Relief Paths</h4>
          <p className="text-[11px] text-slate-400">
            Actionable sequencing, delegation, and recovery ways to relieve coordination strain
          </p>
          {stateCapacity.activeBottlenecks.length === 0 ? (
            <div className="mt-3 rounded border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-emerald-300">
              All 8 state capacity domains are operating within manageable coordination slack.
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              {stateCapacity.activeBottlenecks.map(b => (
                <div key={b.id} className="rounded border border-amber-500/30 bg-slate-950/75 p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300">
                      {STATE_CAPACITY_DOMAIN_LABEL[b.domain]}
                    </span>
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-200">
                      {b.severity}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">{b.explanation}</div>
                  {b.reliefPaths.length > 0 && (
                    <div className="mt-2 space-y-1 border-t border-slate-800 pt-1.5">
                      {b.reliefPaths.slice(0, 3).map(rp => (
                        <div key={rp.id} className="text-[11px] text-indigo-300">
                          • <span className="font-semibold">{rp.label}</span> (est. -{rp.estimatedLoadRelief} load)
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Institutional Learning & Adaptation History */}
          <div className="mt-4 border-t border-slate-800 pt-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Institutional Learning &amp; Adaptation ({stateCapacity.adaptation.adaptationMomentum})
            </h5>
            {stateCapacity.adaptation.learnedCapabilities.length === 0 ? (
              <div className="mt-1.5 text-[11px] text-slate-400">
                Complete megaproject stages, multi-region corridors, or crisis recoveries to permanently grow institutional capabilities.
              </div>
            ) : (
              <div className="mt-2 space-y-1.5">
                {stateCapacity.adaptation.learnedCapabilities.slice(0, 4).map(ev => (
                  <div key={ev.id} className="rounded bg-slate-950/70 px-2.5 py-1.5 text-[11px] text-slate-300">
                    <span className="font-semibold text-emerald-300">+{ev.effectiveGain}</span>{' '}
                    {INSTITUTIONAL_CAPABILITY_LABEL[ev.capabilityId]} — {ev.summary} (T{ev.turn})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. What-If Simulation & Ask-the-Game Shortcuts */}
      <div className="rounded-xl border border-indigo-500/30 bg-slate-900/85 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-white">State Capacity What-If &amp; Ask-the-Game</h4>
            <p className="text-[11px] text-slate-400">
              Simulate starting, completing, sequencing, or delegating major programs before committing
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['start_program', 'What if we start another megaproject?'],
                ['complete_program', 'What if we complete top program first?'],
                ['compare_sequence', 'Compare program sequencing'],
                ['compare_delivery_approach', 'Compare delivery approaches']
              ] as const
            ).map(([scKey, label]) => (
              <button
                key={scKey}
                type="button"
                onClick={() => setSelectedWhatIfKind(scKey)}
                className={`rounded px-2.5 py-1 text-[11px] font-semibold transition ${
                  selectedWhatIfKind === scKey
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {selectedWhatIfKind === 'compare_delivery_approach' && (
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="text-slate-400">Compare Central Coordination against:</span>
            {NATIONAL_DELIVERY_APPROACHES.filter(a => a !== 'central_coordination').map(app => (
              <button
                key={app}
                type="button"
                onClick={() => setSelectedWhatIfApproach(app)}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  selectedWhatIfApproach === app ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {NATIONAL_DELIVERY_APPROACH_META[app].label}
              </button>
            ))}
          </div>
        )}

        {whatIfResult && (
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs">
            <div className="font-bold text-indigo-300">{whatIfResult.scenarioLabel}</div>
            <div className="mt-1 space-y-1 text-[11px] text-slate-300">
              {whatIfResult.summaryLines.map((line, idx) => (
                <div key={idx}>• {line}</div>
              ))}
            </div>
            {whatIfResult.comparison && (
              <div className="mt-2 grid grid-cols-1 gap-2 border-t border-slate-800 pt-2 sm:grid-cols-2">
                <div className="rounded bg-slate-900/90 p-2">
                  <div className="font-bold text-amber-300">{whatIfResult.comparison.optionALabel}</div>
                  {whatIfResult.comparison.optionASummary.map((s, i) => (
                    <div key={i} className="text-[11px] text-slate-300">• {s}</div>
                  ))}
                </div>
                <div className="rounded bg-slate-900/90 p-2">
                  <div className="font-bold text-emerald-300">{whatIfResult.comparison.optionBLabel}</div>
                  {whatIfResult.comparison.optionBSummary.map((s, i) => (
                    <div key={i} className="text-[11px] text-slate-300">• {s}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-800 pt-2.5">
          {[
            'Why is national coordination overloaded?',
            'Can Australia handle another megaproject?',
            'What would free implementation capacity?',
            'What is my strongest institutional capability?'
          ].map(q => (
            <button
              key={q}
              type="button"
              onClick={() => handleAsk(q)}
              className="rounded-full border border-indigo-500/40 bg-indigo-950/40 px-2.5 py-1 text-[11px] text-indigo-200 hover:bg-indigo-900/50"
            >
              Ask: &ldquo;{q}&rdquo;
            </button>
          ))}
        </div>

        {inlineAnswer && (
          <div className="mt-2.5 rounded-lg border border-indigo-500/30 bg-slate-950/90 p-3 text-xs">
            <div className="font-bold text-white">{inlineAnswer.headline}</div>
            <div className="mt-1.5 space-y-1 text-[11px] text-slate-300">
              {inlineAnswer.claims.map((c, i) => (
                <div key={i}>
                  <span className="mr-1.5 rounded bg-indigo-950 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                    [{c.kind}]
                  </span>
                  {c.text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const RegionStateCapacitySection: React.FC<{
  regionId: string;
  stateCapacity: NationalStateCapacityState | null | undefined;
  onAskQuestion?: (question: string) => void;
}> = ({ regionId, stateCapacity, onAskQuestion }) => {
  if (!stateCapacity) return null;
  const code = String(regionId || '').toUpperCase();
  const regionSources = stateCapacity.implementationLoad.topLoadSources.filter(s =>
    s.regionIds.includes(code)
  );
  const regionLoad = regionSources.reduce((acc, s) => acc + s.load, 0);
  const regionPressures = stateCapacity.coordinationPressures.filter(p => p.regionIds.includes(code));
  const delivDom = stateCapacity.domains.infrastructure_delivery;
  const interDom = stateCapacity.domains.interregional_coordination;
  const worstPressure =
    regionLoad >= 32
      ? 'overloaded'
      : regionLoad >= 20
      ? 'strained'
      : regionLoad >= 10
      ? 'busy'
      : ('healthy' as StateCapacityPressureBand);

  return (
    <div
      className="mt-3 rounded-xl border border-indigo-500/25 bg-slate-900/80 p-3 text-xs text-slate-100"
      data-testid={`region-state-capacity-${code}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
            Regional delivery capacity
          </div>
          <div className="text-xs font-bold text-white">
            {code} — Delivery {INSTITUTIONAL_MATURITY_LABEL[delivDom.maturity]}
          </div>
        </div>
        <span
          className="rounded px-2 py-0.5 text-[10px] font-bold uppercase"
          style={{
            backgroundColor: `${STATE_CAPACITY_PRESSURE_COLOR[worstPressure]}22`,
            color: STATE_CAPACITY_PRESSURE_COLOR[worstPressure]
          }}
        >
          {STATE_CAPACITY_PRESSURE_LABEL[worstPressure]}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[10px]">
        <div className="rounded bg-slate-950/70 p-1.5">
          <div className="text-slate-400">Regional Load</div>
          <div className="font-bold text-slate-200">{Math.round(regionLoad)}</div>
        </div>
        <div className="rounded bg-slate-950/70 p-1.5">
          <div className="text-slate-400">Active Sources</div>
          <div className="font-bold text-slate-200">{regionSources.length}</div>
        </div>
        <div className="rounded bg-slate-950/70 p-1.5">
          <div className="text-slate-400">Corridor Slack</div>
          <div className="font-bold text-indigo-300">{Math.round(interDom.slack)}</div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-300">
        <span>
          {regionPressures[0]?.explanation ||
            (regionSources[0]
              ? `Primary load: ${regionSources[0].label || regionSources[0].sourceId} (+${Math.round(regionSources[0].load)})`
              : 'Local implementation operating within normal slack')}
        </span>
        {onAskQuestion && (
          <button
            type="button"
            onClick={() => onAskQuestion(`Which regions are hardest to coordinate right now?`)}
            className="ml-2 whitespace-nowrap text-[10px] font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Ask about this →
          </button>
        )}
      </div>
    </div>
  );
};

export const StateCapacityInspector: React.FC<{
  state: NationalStateCapacityState | null;
  persisted: StateCapacityPersisted | null;
  theme: any;
  enabled: boolean;
  diag?: { recomputes: number; lastReason: string; lastMs: number; eventsEmitted: number; lastEvents: string[] };
}> = ({ state, persisted, theme, enabled, diag }) => {
  const [open, setOpen] = useState(false);
  const [testReport, setTestReport] = useState<ReturnType<typeof gameSelfTests.runV1011AdaptiveGovernanceSelfTests> | null>(null);
  const val = state ? validateNationalStateCapacityState(state, persisted) : { valid: true, issues: [] };

  return (
    <section
      aria-labelledby="sc11-lab-h"
      className={`${theme?.card || 'bg-slate-900'} ${theme?.border || 'border-slate-800'} border rounded-xl p-4 mt-4 text-xs`}
      data-testid="sc11-inspector"
    >
      <div className="flex items-center justify-between">
        <h3 id="sc11-lab-h" className="font-bold text-sm">
          🏛 V10.11 Adaptive Governance &amp; State Capacity Inspector
        </h3>
        <button
          type="button"
          className="underline"
          onClick={() => setOpen(o => !o)}
          data-testid="sc11-inspector-toggle"
        >
          {open ? 'Hide' : 'Inspect'}
        </button>
      </div>
      <div className="opacity-80 mt-1">
        {enabled
          ? state
            ? `rev ${state.revision} · load ${state.implementationLoad.totalLoad} (${state.implementationLoad.pressure}) · ${state.activeBottlenecks.length} bottlenecks · ${state.institutionalCapabilities.length} capabilities · valid=${val.valid}`
            : 'Enabled (waiting for National Systems)'
          : 'Disabled'}
        {diag ? ` · recomputes=${diag.recomputes} (${diag.lastMs}ms, ${diag.lastReason})` : ''}
      </div>
      {open && (
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTestReport(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV1011AdaptiveGovernanceSelfTests()))}
              className="rounded border border-indigo-500/50 bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-200"
              data-testid="sc11-run-tests"
            >
              Run 52 V10.11 Self-Tests (SC1–SC52)
            </button>
            {testReport && (
              <span className={testReport.failed === 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {testReport.passed}/{testReport.total} passed ({testReport.failed} failed)
              </span>
            )}
          </div>
          {testReport && testReport.failed > 0 && (
            <div className="rounded bg-rose-950/50 p-2 text-rose-200">
              {testReport.results
                .filter((r: V9SelfTestResult) => !r.passed)
                .map((r: V9SelfTestResult) => (
                  <div key={r.id}>
                    ✗ {r.id} {r.name}: {r.detail}
                  </div>
                ))}
            </div>
          )}
          {state && (
            <pre className="max-h-60 overflow-auto rounded bg-black/40 p-2 text-[10px]">
              {JSON.stringify(
                {
                  domains: Object.fromEntries(
                    STATE_CAPACITY_DOMAINS.map(d => [
                      d,
                      {
                        cap: state.domains[d].capacity,
                        load: state.domains[d].load,
                        slack: state.domains[d].slack,
                        pressure: state.domains[d].pressure,
                        maturity: state.domains[d].maturity
                      }
                    ])
                  ),
                  implementationLoad: state.implementationLoad,
                  primaryBindingConstraint: state.primaryBindingConstraint
                },
                null,
                2
              )}
            </pre>
          )}
        </div>
      )}
    </section>
  );
};

// ============================================================================
// PART 130: V10.11 SELF-TEST SUITE (52 REQUIRED TESTS SC1–SC52)
// ============================================================================


