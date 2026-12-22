// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
export const WorkforcePlayCard: React.FC<{
  workforce: NationalWorkforceState;
  onOpenCenter: () => void;
  onOpenInspector?: () => void;
  devMode?: boolean;
}> = ({ workforce, onOpenCenter, onOpenInspector, devMode }) => {
  const pStyle = workforceBandStyle(WORKFORCE_PRESSURE_COLORS[workforce.nationalPressureBand]);
  const dStyle = workforceBandStyle(WORKFORCE_DEPTH_COLORS[workforce.nationalDepthBand]);

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.88))',
        border: `1px solid ${pStyle.border}`,
        borderRadius: 12,
        padding: '12px 14px',
        color: '#f8fafc',
        boxShadow: '0 4px 16px rgba(0,0,0,0.28)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>👷</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', color: '#e2e8f0', textTransform: 'uppercase' }}>
              Workforce & Human Capital
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>
              Cap {workforce.nationalWorkforceCapacity.toFixed(0)} vs Dem {workforce.nationalWorkforceDemand.toFixed(0)} ({workforce.nationalPressureRatio.toFixed(2)}x)
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 999,
              background: pStyle.bg,
              color: pStyle.text,
              border: `1px solid ${pStyle.border}`
            }}
          >
            {WORKFORCE_PRESSURE_LABELS[workforce.nationalPressureBand]}
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 999,
              background: dStyle.bg,
              color: dStyle.text,
              border: `1px solid ${dStyle.border}`
            }}
          >
            {WORKFORCE_DEPTH_LABELS[workforce.nationalDepthBand]} Depth ({workforce.nationalSpecialistDepth.toFixed(0)})
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 8 }}>
        <div style={{ background: 'rgba(15,23,42,0.65)', padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(148,163,184,0.16)' }}>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>Delivery Cap</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#38bdf8' }}>{workforce.nationalDeliveryCapacity.toFixed(0)}/100</div>
        </div>
        <div style={{ background: 'rgba(15,23,42,0.65)', padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(148,163,184,0.16)' }}>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>Training Pipe</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#a78bfa' }}>{workforce.nationalTrainingCapacity.toFixed(0)}/100</div>
        </div>
        <div style={{ background: 'rgba(15,23,42,0.65)', padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(148,163,184,0.16)' }}>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>Talent Access</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#34d399' }}>{workforce.nationalTalentAccess.toFixed(0)}/100</div>
        </div>
        <div style={{ background: 'rgba(15,23,42,0.65)', padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(148,163,184,0.16)' }}>
          <div style={{ fontSize: 10, color: '#94a3b8' }}>Bottlenecks</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: workforce.bottlenecks.length > 0 ? '#fbbf24' : '#34d399' }}>
            {workforce.bottlenecks.length} Active
          </div>
        </div>
      </div>

      <div style={{ fontSize: 11, color: '#cbd5e1', marginBottom: 8, lineHeight: 1.4 }}>
        <strong style={{ color: '#f8fafc' }}>Binding Constraint:</strong> {workforce.bindingConstraint.headline}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <button
          onClick={onOpenCenter}
          style={{
            flex: 1,
            background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
            color: '#ffffff',
            border: 'none',
            borderRadius: 8,
            padding: '6px 10px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          Open Workforce & Skills Center
        </button>
        {devMode && onOpenInspector && (
          <button
            onClick={onOpenInspector}
            style={{
              background: 'rgba(51, 65, 85, 0.85)',
              color: '#e2e8f0',
              border: '1px solid rgba(148, 163, 184, 0.35)',
              borderRadius: 8,
              padding: '6px 10px',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            WF Inspector
          </button>
        )}
      </div>
    </div>
  );
};


export const RegionWorkforcePanel: React.FC<{
  region: RegionalWorkforceProfile;
}> = ({ region }) => {
  const pStyle = workforceBandStyle(WORKFORCE_PRESSURE_COLORS[region.pressureBand]);
  const dStyle = workforceBandStyle(WORKFORCE_DEPTH_COLORS[region.depthBand]);

  return (
    <div
      style={{
        background: 'rgba(15, 23, 42, 0.78)',
        border: `1px solid ${pStyle.border}`,
        borderRadius: 10,
        padding: '10px 12px',
        color: '#f8fafc'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div style={{ fontWeight: 700, fontSize: 13 }}>
          {region.name} ({region.regionId}) {region.isTalentHub ? '🌟 Talent Hub' : ''}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: pStyle.bg, color: pStyle.text, border: `1px solid ${pStyle.border}` }}>
            {WORKFORCE_PRESSURE_LABELS[region.pressureBand]} ({region.pressureRatio.toFixed(2)}x)
          </span>
          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: dStyle.bg, color: dStyle.text, border: `1px solid ${dStyle.border}` }}>
            {WORKFORCE_DEPTH_LABELS[region.depthBand]} ({region.specialistDepth.toFixed(0)})
          </span>
        </div>
      </div>
      <div style={{ fontSize: 11, color: '#cbd5e1', marginBottom: 8 }}>{region.summary}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, fontSize: 11 }}>
        <div><span style={{ color: '#94a3b8' }}>Talent Access:</span> <strong>{region.talentAccess.toFixed(0)}</strong></div>
        <div><span style={{ color: '#94a3b8' }}>Training:</span> <strong>{region.trainingCapacity.toFixed(0)}</strong></div>
        <div><span style={{ color: '#94a3b8' }}>Mobility:</span> <strong>{region.mobilitySupport.toFixed(0)}</strong></div>
        <div><span style={{ color: '#94a3b8' }}>Delivery:</span> <strong>{region.deliveryCapacity.toFixed(0)}</strong></div>
      </div>
      <div style={{ marginTop: 6, fontSize: 10, color: '#94a3b8', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <span>Strongest: {region.strongestDomains.map(d => WORKFORCE_DOMAIN_LABELS[d]).join(', ')}</span>
        {region.constrainedDomains.length > 0 && (
          <span style={{ color: '#fbbf24' }}>Constrained: {region.constrainedDomains.map(d => WORKFORCE_DOMAIN_LABELS[d]).join(', ')}</span>
        )}
      </div>
    </div>
  );
};


export const WorkforceHumanCapitalCenter: React.FC<{
  workforce: NationalWorkforceState;
  onClose: () => void;
  initialTab?: 'overview' | 'domains' | 'regions' | 'readiness' | 'whatif';
}> = ({ workforce, onClose, initialTab = 'overview' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'domains' | 'regions' | 'readiness' | 'whatif'>(initialTab);
  const [selectedDomain, setSelectedDomain] = useState<WorkforceSkillDomain>('engineering');
  const [selectedRegion, setSelectedRegion] = useState<EconomicRegionId>('NSW');
  const [whatIfScenario, setWhatIfScenario] = useState<
    'major_education_push' | 'concurrent_megaproject_surge' | 'automation_acceleration' | 'corridor_mobility_upgrade' | 'crisis_recovery_surge'
  >('major_education_push');
  const [askQuery, setAskQuery] = useState<string>('What is our primary workforce bottleneck and how do we build specialist depth?');

  const whatIfResult = useMemo(
    () => simulateWorkforceWhatIf(workforce, whatIfScenario),
    [workforce, whatIfScenario]
  );
  const askAnswer = useMemo(
    () => answerWorkforceAskTheGame(workforce, askQuery),
    [workforce, askQuery]
  );

  const pStyle = workforceBandStyle(WORKFORCE_PRESSURE_COLORS[workforce.nationalPressureBand]);
  const dStyle = workforceBandStyle(WORKFORCE_DEPTH_COLORS[workforce.nationalDepthBand]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.82)',
        backdropFilter: 'blur(6px)',
        zIndex: 9600,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
      }}
    >
      <div
        style={{
          width: 'min(1140px, 96vw)',
          maxHeight: '90vh',
          background: '#0f172a',
          border: '1px solid rgba(148, 163, 184, 0.28)',
          borderRadius: 16,
          color: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0,0,0,0.65)'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            background: 'linear-gradient(90deg, rgba(30,41,59,0.95), rgba(15,23,42,0.95))',
            borderBottom: '1px solid rgba(148,163,184,0.2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 22 }}>👷</span>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                National Workforce, Skills & Human Capital Center (V10.10)
              </h2>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: pStyle.bg, color: pStyle.text, border: `1px solid ${pStyle.border}` }}>
                Pressure: {WORKFORCE_PRESSURE_LABELS[workforce.nationalPressureBand]} ({workforce.nationalPressureRatio.toFixed(2)}x)
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: dStyle.bg, color: dStyle.text, border: `1px solid ${dStyle.border}` }}>
                Specialist Depth: {WORKFORCE_DEPTH_LABELS[workforce.nationalDepthBand]} ({workforce.nationalSpecialistDepth.toFixed(0)})
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{workforce.nationalSummary}</div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(51,65,85,0.8)',
              color: '#f8fafc',
              border: '1px solid rgba(148,163,184,0.3)',
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Close ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            padding: '10px 20px',
            background: 'rgba(15,23,42,0.9)',
            borderBottom: '1px solid rgba(148,163,184,0.16)'
          }}
        >
          {(
            [
              { id: 'overview', label: '1. Strategic Overview & Bottlenecks' },
              { id: 'domains', label: '2. 11 Skill Domains & Depth' },
              { id: 'regions', label: '3. Regional Talent & Concentration' },
              { id: 'readiness', label: '4. Project & Capability Readiness' },
              { id: 'whatif', label: '5. What-If, Ask & History' }
            ] as const
          ).map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                background: activeTab === t.id ? '#2563eb' : 'rgba(30,41,59,0.75)',
                color: activeTab === t.id ? '#ffffff' : '#cbd5e1',
                border: activeTab === t.id ? '1px solid #60a5fa' : '1px solid rgba(148,163,184,0.2)',
                borderRadius: 8,
                padding: '7px 13px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ padding: 20, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {activeTab === 'overview' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                <div style={{ background: 'rgba(30,41,59,0.65)', padding: 12, borderRadius: 10, border: '1px solid rgba(148,163,184,0.18)' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Workforce Capacity vs Demand</div>
                  <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                    {workforce.nationalWorkforceCapacity.toFixed(0)} <span style={{ fontSize: 13, color: '#94a3b8' }}>/ {workforce.nationalWorkforceDemand.toFixed(0)}</span>
                  </div>
                  <div style={{ fontSize: 11, color: pStyle.text, marginTop: 2 }}>Ratio: {workforce.nationalPressureRatio.toFixed(2)}x</div>
                </div>
                <div style={{ background: 'rgba(30,41,59,0.65)', padding: 12, borderRadius: 10, border: '1px solid rgba(148,163,184,0.18)' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Specialist Depth</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: dStyle.text, marginTop: 4 }}>
                    {workforce.nationalSpecialistDepth.toFixed(0)}/100
                  </div>
                  <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>{WORKFORCE_DEPTH_LABELS[workforce.nationalDepthBand]}</div>
                </div>
                <div style={{ background: 'rgba(30,41,59,0.65)', padding: 12, borderRadius: 10, border: '1px solid rgba(148,163,184,0.18)' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Delivery Capacity</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#38bdf8', marginTop: 4 }}>
                    {workforce.nationalDeliveryCapacity.toFixed(0)}/100
                  </div>
                  <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>Mobility: {workforce.nationalMobilitySupport.toFixed(0)}</div>
                </div>
                <div style={{ background: 'rgba(30,41,59,0.65)', padding: 12, borderRadius: 10, border: '1px solid rgba(148,163,184,0.18)' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Training Pipeline</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#a78bfa', marginTop: 4 }}>
                    {workforce.nationalTrainingCapacity.toFixed(0)}/100
                  </div>
                  <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>Talent Access: {workforce.nationalTalentAccess.toFixed(0)}</div>
                </div>
                <div style={{ background: 'rgba(30,41,59,0.65)', padding: 12, borderRadius: 10, border: '1px solid rgba(148,163,184,0.18)' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Concentration Risk</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: workforce.concentrationRisk === 'fragile' || workforce.concentrationRisk === 'high' ? '#fbbf24' : '#34d399', marginTop: 4 }}>
                    {WORKFORCE_CONCENTRATION_LABELS[workforce.concentrationRisk]}
                  </div>
                  <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 2 }}>Score: {workforce.concentrationRiskScore.toFixed(0)}/100</div>
                </div>
              </div>

              {/* Binding Constraint Banner */}
              <div style={{ background: 'rgba(30, 41, 59, 0.8)', border: `1px solid ${pStyle.border}`, borderRadius: 12, padding: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: pStyle.text, marginBottom: 4 }}>
                  Binding Workforce Constraint: {workforce.bindingConstraint.headline}
                </div>
                <div style={{ fontSize: 12, color: '#e2e8f0', marginBottom: 4 }}>
                  <strong>Cause:</strong> {workforce.bindingConstraint.cause} | <strong>Effect:</strong> {workforce.bindingConstraint.effect}
                </div>
                <div style={{ fontSize: 12, color: '#93c5fd' }}>
                  <strong>Recommended Response:</strong> {workforce.bindingConstraint.recommendedResponse}
                </div>
              </div>

              {/* Active Bottlenecks & Competitions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ background: 'rgba(30,41,59,0.55)', borderRadius: 12, padding: 14, border: '1px solid rgba(148,163,184,0.16)' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: 14 }}>Active Skill & Regional Bottlenecks ({workforce.bottlenecks.length})</h3>
                  {workforce.bottlenecks.length === 0 ? (
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>No active skill bottlenecks. All domains operating within sustainable limits.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {workforce.bottlenecks.map(bn => (
                        <div key={bn.id} style={{ background: 'rgba(15,23,42,0.75)', padding: 10, borderRadius: 8, border: '1px solid rgba(245,158,11,0.35)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                            <span>{bn.title}</span>
                            <span style={{ color: '#fbbf24', textTransform: 'uppercase', fontSize: 10 }}>{bn.severity}</span>
                          </div>
                          <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 4 }}>{bn.cause}</div>
                          <div style={{ fontSize: 11, color: '#93c5fd', marginTop: 4 }}>Mitigation: {bn.mitigationHint}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ background: 'rgba(30,41,59,0.55)', borderRadius: 12, padding: 14, border: '1px solid rgba(148,163,184,0.16)' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: 14 }}>Concurrent Skill Competitions ({workforce.competitions.length})</h3>
                  {workforce.competitions.length === 0 ? (
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>No severe skill competition between concurrent initiatives.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {workforce.competitions.map(comp => (
                        <div key={comp.id} style={{ background: 'rgba(15,23,42,0.75)', padding: 10, borderRadius: 8, border: '1px solid rgba(148,163,184,0.25)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                            <span>{WORKFORCE_DOMAIN_LABELS[comp.domain]} Competition</span>
                            <span style={{ color: comp.competitionIntensity === 'severe' ? '#f87171' : '#fbbf24', textTransform: 'uppercase', fontSize: 10 }}>
                              {comp.competitionIntensity} ({comp.combinedDemand.toFixed(0)} vs {comp.availableCapacity.toFixed(0)} cap)
                            </span>
                          </div>
                          <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 4 }}>
                            Competing: {comp.competingProjects.map(p => `${p.name} (${Math.round(p.demandShare * 100)}%)`).join(', ')}
                          </div>
                          <div style={{ fontSize: 11, color: '#93c5fd', marginTop: 4 }}>{comp.sequencingRecommendation}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'domains' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {WORKFORCE_SKILL_DOMAINS.map(d => {
                  const prof = workforce.domains[d];
                  const dpColor = workforceBandStyle(WORKFORCE_PRESSURE_COLORS[prof.pressureBand]);
                  const ddColor = workforceBandStyle(WORKFORCE_DEPTH_COLORS[prof.depthBand]);
                  const isSel = selectedDomain === d;
                  return (
                    <div
                      key={d}
                      onClick={() => setSelectedDomain(d)}
                      style={{
                        background: isSel ? 'rgba(37,99,235,0.22)' : 'rgba(30,41,59,0.65)',
                        border: isSel ? '1px solid #60a5fa' : `1px solid ${dpColor.border}`,
                        borderRadius: 10,
                        padding: 10,
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontWeight: 700, fontSize: 12 }}>
                          {WORKFORCE_DOMAIN_ICONS[d]} {prof.label}
                        </span>
                        <span style={{ fontSize: 10, fontWeight: 700, color: dpColor.text }}>
                          {WORKFORCE_PRESSURE_LABELS[prof.pressureBand]} ({prof.pressureRatio.toFixed(2)}x)
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#cbd5e1' }}>
                        <span>Cap {prof.capacityScore.toFixed(0)} / Dem {prof.demandScore.toFixed(0)}</span>
                        <span style={{ color: ddColor.text }}>Depth: {WORKFORCE_DEPTH_LABELS[prof.depthBand]} ({prof.specialistDepth.toFixed(0)})</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {workforce.domains[selectedDomain] && (
                <div style={{ background: 'rgba(30,41,59,0.75)', borderRadius: 12, padding: 16, border: '1px solid rgba(148,163,184,0.25)' }}>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: 16 }}>
                    {WORKFORCE_DOMAIN_ICONS[selectedDomain]} {workforce.domains[selectedDomain].label} Domain Profile
                  </h3>
                  <p style={{ fontSize: 12, color: '#cbd5e1', marginTop: 0 }}>{workforce.domains[selectedDomain].summary}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12, fontSize: 12 }}>
                    <div style={{ background: 'rgba(15,23,42,0.7)', padding: 10, borderRadius: 8 }}>
                      <div style={{ color: '#94a3b8', fontSize: 11 }}>Capacity vs Demand</div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        {workforce.domains[selectedDomain].capacityScore.toFixed(1)} vs {workforce.domains[selectedDomain].demandScore.toFixed(1)}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>
                        Pressure Ratio: {workforce.domains[selectedDomain].pressureRatio.toFixed(2)}x ({WORKFORCE_PRESSURE_LABELS[workforce.domains[selectedDomain].pressureBand]})
                      </div>
                    </div>
                    <div style={{ background: 'rgba(15,23,42,0.7)', padding: 10, borderRadius: 8 }}>
                      <div style={{ color: '#94a3b8', fontSize: 11 }}>Structural Specialist Depth</div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        {workforce.domains[selectedDomain].specialistDepth.toFixed(1)} / 100
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>
                        Band: {WORKFORCE_DEPTH_LABELS[workforce.domains[selectedDomain].depthBand]}
                      </div>
                    </div>
                    <div style={{ background: 'rgba(15,23,42,0.7)', padding: 10, borderRadius: 8 }}>
                      <div style={{ color: '#94a3b8', fontSize: 11 }}>Training & Mobility Support</div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>
                        Train {workforce.domains[selectedDomain].trainingSupport.toFixed(0)} | Mobility {workforce.domains[selectedDomain].mobilitySupport.toFixed(0)}
                      </div>
                    </div>
                    <div style={{ background: 'rgba(15,23,42,0.7)', padding: 10, borderRadius: 8 }}>
                      <div style={{ color: '#94a3b8', fontSize: 11 }}>Automation Shift Modifier</div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>
                        {workforce.domains[selectedDomain].automationShiftModifier >= 0 ? '+' : ''}
                        {Math.round(workforce.domains[selectedDomain].automationShiftModifier * 100)}% Demand Shift
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Top Demand Contributors</div>
                  {workforce.domains[selectedDomain].topDemandContributors.length === 0 ? (
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>Baseline sector operations only (no active project spikes).</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {workforce.domains[selectedDomain].topDemandContributors.map(c => (
                        <div key={c.sourceId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, background: 'rgba(15,23,42,0.6)', padding: '6px 8px', borderRadius: 6 }}>
                          <span>{c.sourceName} {c.isTemporary ? '(Temporary Surge)' : ''}</span>
                          <strong>+{c.demandAmount.toFixed(1)}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'regions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: 'rgba(30,41,59,0.7)', padding: 12, borderRadius: 10, border: '1px solid rgba(148,163,184,0.2)' }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  Geographic Concentration Risk: {WORKFORCE_CONCENTRATION_LABELS[workforce.concentrationRisk]} ({workforce.concentrationRiskScore.toFixed(0)}/100)
                </div>
                <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>{workforce.concentrationSummary}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                {ECONOMIC_REGION_IDS.map(r => (
                  <div key={r} onClick={() => setSelectedRegion(r)} style={{ cursor: 'pointer' }}>
                    <RegionWorkforcePanel region={workforce.regions[r]} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'readiness' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ background: 'rgba(30,41,59,0.6)', padding: 14, borderRadius: 12, border: '1px solid rgba(148,163,184,0.2)' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: 14 }}>
                  Project & Megaproject Workforce Readiness ({Object.keys(workforce.projectReadiness).length})
                </h3>
                {Object.keys(workforce.projectReadiness).length === 0 ? (
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>No active or planned projects registered in current turn.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(Object.values(workforce.projectReadiness) as WorkforceReadinessAssessment[]).map((pr: WorkforceReadinessAssessment) => (
                      <div key={pr.targetId} style={{ background: 'rgba(15,23,42,0.75)', padding: 10, borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                          <span>{pr.targetName} {pr.regionId ? `(${pr.regionId})` : ''}</span>
                          <span style={{ textTransform: 'uppercase', fontSize: 10, color: pr.readiness === 'strong' || pr.readiness === 'adequate' ? '#34d399' : '#fbbf24' }}>
                            {pr.readiness} ({pr.workforceFactor.toFixed(2)}x)
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 4 }}>{pr.summary}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>
                          Delivery Pace: {pr.deliveryPaceModifier.toFixed(2)}x | Execution Risk: {pr.executionRiskModifier.toFixed(2)}x | Operating Efficiency: {pr.operatingEfficiencyModifier.toFixed(2)}x
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ background: 'rgba(30,41,59,0.6)', padding: 14, borderRadius: 12, border: '1px solid rgba(148,163,184,0.2)' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: 14 }}>
                  Capability Specialist Staffing ({Object.keys(workforce.capabilityStaffing).length})
                </h3>
                <div style={{ fontSize: 11, color: '#93c5fd', marginBottom: 10 }}>{workforce.automationShiftSummary}</div>
                {Object.keys(workforce.capabilityStaffing).length === 0 ? (
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>No active capabilities requiring specialist staffing.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(Object.values(workforce.capabilityStaffing) as CapabilityStaffingAssessment[]).map((cs: CapabilityStaffingAssessment) => (
                      <div key={cs.capabilityId} style={{ background: 'rgba(15,23,42,0.75)', padding: 10, borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                          <span>{cs.capabilityName}</span>
                          <span style={{ textTransform: 'uppercase', fontSize: 10, color: cs.staffingState === 'ready' ? '#34d399' : '#fbbf24' }}>
                            {cs.staffingState} ({Math.round(cs.effectivenessModifier * 100)}%)
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 4 }}>{cs.summary}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'whatif' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ background: 'rgba(30,41,59,0.65)', padding: 14, borderRadius: 12, border: '1px solid rgba(148,163,184,0.2)' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: 14 }}>Non-Mutating Workforce What-If Simulator</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                  {(
                    [
                      { id: 'major_education_push', label: 'Education & TAFE Push' },
                      { id: 'concurrent_megaproject_surge', label: 'Megaproject Surge' },
                      { id: 'automation_acceleration', label: 'Automation Acceleration' },
                      { id: 'corridor_mobility_upgrade', label: 'Corridor Mobility Upgrade' },
                      { id: 'crisis_recovery_surge', label: 'Crisis Repair Surge' }
                    ] as const
                  ).map(sc => (
                    <button
                      key={sc.id}
                      onClick={() => setWhatIfScenario(sc.id)}
                      style={{
                        background: whatIfScenario === sc.id ? '#2563eb' : 'rgba(15,23,42,0.8)',
                        color: '#f8fafc',
                        border: '1px solid rgba(148,163,184,0.3)',
                        borderRadius: 6,
                        padding: '5px 9px',
                        fontSize: 11,
                        cursor: 'pointer'
                      }}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
                <div style={{ background: 'rgba(15,23,42,0.8)', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{whatIfResult.scenarioLabel}</div>
                  <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 8 }}>{whatIfResult.summary}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6, fontSize: 11, marginBottom: 8 }}>
                    <div>Projected Pressure: <strong>{WORKFORCE_PRESSURE_LABELS[whatIfResult.projectedPressureBand]}</strong></div>
                    <div>Projected Depth: <strong>{WORKFORCE_DEPTH_LABELS[whatIfResult.projectedDepthBand]}</strong></div>
                    <div>Capacity Delta: <strong>{whatIfResult.capacityDelta >= 0 ? '+' : ''}{whatIfResult.capacityDelta.toFixed(1)}</strong></div>
                    <div>Demand Delta: <strong>{whatIfResult.demandDelta >= 0 ? '+' : ''}{whatIfResult.demandDelta.toFixed(1)}</strong></div>
                    <div>Depth Delta: <strong>{whatIfResult.specialistDepthDelta >= 0 ? '+' : ''}{whatIfResult.specialistDepthDelta.toFixed(1)}</strong></div>
                    <div>Delivery Delta: <strong>{whatIfResult.deliveryCapacityDelta >= 0 ? '+' : ''}{whatIfResult.deliveryCapacityDelta.toFixed(1)}</strong></div>
                  </div>
                  {whatIfResult.tradeoffs.map((tr, idx) => (
                    <div key={idx} style={{ fontSize: 11, color: '#94a3b8' }}>• {tr}</div>
                  ))}
                </div>
              </div>

              <div style={{ background: 'rgba(30,41,59,0.65)', padding: 14, borderRadius: 12, border: '1px solid rgba(148,163,184,0.2)' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: 14 }}>Ask the Game: Workforce & Human Capital</h3>
                <input
                  value={askQuery}
                  onChange={e => setAskQuery(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(15,23,42,0.9)',
                    color: '#f8fafc',
                    border: '1px solid rgba(148,163,184,0.35)',
                    borderRadius: 8,
                    padding: '8px 10px',
                    fontSize: 12,
                    marginBottom: 10
                  }}
                />
                <div style={{ background: 'rgba(15,23,42,0.8)', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#93c5fd', marginBottom: 4 }}>{askAnswer.headline}</div>
                  <div style={{ fontSize: 12, color: '#e2e8f0', marginBottom: 8 }}>{askAnswer.directAnswer}</div>
                  {askAnswer.causalChain.map((step, i) => (
                    <div key={i} style={{ fontSize: 11, color: '#cbd5e1', marginBottom: 3 }}>→ {step}</div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export const WorkforceHumanCapitalInspector: React.FC<{
  workforce: NationalWorkforceState;
  persisted: WorkforcePersistedState;
  onClose: () => void;
}> = ({ workforce, persisted, onClose }) => {
  const [testReport, setTestReport] = useState<{ passed: number; failed: number; results: Array<{ id: string; name: string; passed: boolean; detail: string }> } | null>(null);
  const validation = useMemo(() => validateWorkforceState(workforce), [workforce]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.85)',
        zIndex: 9700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
      }}
    >
      <div
        style={{
          width: 'min(1020px, 95vw)',
          maxHeight: '88vh',
          background: '#090d16',
          border: '1px solid #334155',
          borderRadius: 14,
          color: '#e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <div style={{ padding: '12px 18px', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 800, fontSize: 15 }}>
            🛠 V10.10 Workforce & Human Capital Dev Inspector | Hash: <code>{persisted.lastInputHash}</code>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setTestReport(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => runV1010WorkforceHumanCapitalSelfTests()))}
              style={{ background: '#059669', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              Run 50 Self-Tests (wf01–wf50)
            </button>
            <button
              onClick={onClose}
              style={{ background: '#334155', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer' }}
            >
              Close
            </button>
          </div>
        </div>
        <div style={{ padding: 16, overflowY: 'auto', fontSize: 12, fontFamily: 'monospace' }}>
          <div style={{ marginBottom: 12 }}>
            Validation: <strong style={{ color: validation.valid ? '#34d399' : '#f87171' }}>{validation.valid ? 'VALID (0 errors)' : validation.errors.join(', ')}</strong>
            {' | '}History Entries: {persisted.history.length}/{V1010_LIMITS.maxHistory}
            {' | '}Transitions: {persisted.transitions.length}/{V1010_LIMITS.maxTransitions}
          </div>
          {testReport && (
            <div style={{ background: '#0f172a', padding: 12, borderRadius: 8, marginBottom: 12, border: '1px solid #1e293b' }}>
              <div style={{ fontWeight: 700, marginBottom: 6, color: testReport.failed === 0 ? '#34d399' : '#f87171' }}>
                Self-Test Suite Result: {testReport.passed} / {testReport.results.length} Passed ({testReport.failed} Failed)
              </div>
              <div style={{ maxHeight: 240, overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                {testReport.results.map(r => (
                  <div key={r.id} style={{ color: r.passed ? '#a7f3d0' : '#fecaca', fontSize: 11 }}>
                    [{r.passed ? 'PASS' : 'FAIL'}] {r.id}: {r.name}
                  </div>
                ))}
              </div>
            </div>
          )}
          <pre style={{ background: '#0f172a', padding: 12, borderRadius: 8, overflowX: 'auto', fontSize: 11 }}>
            {JSON.stringify(
              {
                turn: workforce.turn,
                nationalPressureBand: workforce.nationalPressureBand,
                nationalPressureRatio: workforce.nationalPressureRatio,
                nationalDepthBand: workforce.nationalDepthBand,
                nationalSpecialistDepth: workforce.nationalSpecialistDepth,
                nationalDeliveryCapacity: workforce.nationalDeliveryCapacity,
                nationalTrainingCapacity: workforce.nationalTrainingCapacity,
                concentrationRisk: workforce.concentrationRisk,
                bottleneckCount: workforce.bottlenecks.length,
                competitionCount: workforce.competitions.length
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </div>
  );
};

