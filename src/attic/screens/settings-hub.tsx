// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
export const ExperienceLevelSelectorComponent: React.FC<ExperienceLevelSelectorProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const levels: { level: SettingsExperienceLevel; label: string; desc: string }[] = [
    { level: 'simple', label: 'Guided', desc: 'Maximum contextual assistance and progressive disclosure. Presentation only — not AI difficulty.' },
    { level: 'guided', label: 'Standard', desc: 'Recommended default. Clear goals with advanced systems one click away.' },
    { level: 'advanced', label: 'Advanced', desc: 'More systems visible simultaneously. Same underlying simulation.' },
    { level: 'expert', label: 'Expert', desc: 'Minimal simplification; expose most controls. Same game, full machinery.' }
  ];

  return (
    <div className="experience-level-selector" style={{ padding: '12px', background: '#1e293b', borderRadius: '8px', border: '1px solid #334155', color: '#f8fafc' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '8px', color: '#38bdf8' }}>Interface Experience Level</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '8px' }}>
        {levels.map(({ level, label }) => {
          const isSelected = value === level;
          return (
            <button
              key={level}
              type="button"
              disabled={disabled}
              onClick={() => onChange(level)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                border: isSelected ? '2px solid #38bdf8' : '1px solid #475569',
                background: isSelected ? '#0284c7' : '#0f172a',
                color: isSelected ? '#ffffff' : '#94a3b8',
                fontWeight: isSelected ? 'bold' : 'normal',
                cursor: disabled ? 'not-allowed' : 'pointer'
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
        {levels.find(l => l.level === value)?.desc}
      </p>
    </div>
  );
};

export const PresetSelectorCardsComponent: React.FC<PresetSelectorCardsProps> = ({
  activePresetId,
  onSelectPreset,
  disabled = false
}) => {
  return (
    <div className="preset-selector-cards" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#38bdf8' }}>Experience Presets (10 Profiles)</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
        {SMART_SETTINGS_PRESETS.map(preset => {
          const isSelected = activePresetId === preset.id;
          return (
            <div
              key={preset.id}
              onClick={() => !disabled && onSelectPreset(preset.id)}
              style={{
                padding: '12px',
                borderRadius: '8px',
                background: isSelected ? '#0f172a' : '#1e293b',
                border: isSelected ? '2px solid #38bdf8' : '1px solid #334155',
                cursor: disabled ? 'not-allowed' : 'pointer',
                boxShadow: isSelected ? '0 0 10px rgba(56, 189, 248, 0.3)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontWeight: 'bold', fontSize: '0.95rem', color: isSelected ? '#38bdf8' : '#f8fafc' }}>
                  {preset.label}
                </span>
                {isSelected && (
                  <span style={{ fontSize: '0.75rem', padding: '2px 6px', borderRadius: '4px', background: '#0284c7', color: '#fff' }}>
                    Active
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '8px', lineHeight: '1.3' }}>
                {preset.description}
              </p>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>
                For: {preset.recommendedFor}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


export const SmartSettingsSummaryCardComponent: React.FC<SmartSettingsSummaryCardProps> = ({
  stats,
  profile
}) => {
  return (
    <div className="summary-stats-card" style={{ padding: '14px', background: '#1e293b', borderRadius: '8px', border: '1px solid #334155', color: '#f8fafc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h4 style={{ fontWeight: 'bold', color: '#38bdf8' }}>Smart Settings Summary Stats</h4>
        <span style={{ fontSize: '0.8rem', padding: '2px 8px', borderRadius: '4px', background: profile.customOverridesDetected ? '#d97706' : '#059669', color: '#fff' }}>
          {profile.customOverridesDetected ? 'Custom Overrides Active' : 'Preset Enforced'}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', textAlign: 'center' }}>
        <div style={{ padding: '8px', background: '#0f172a', borderRadius: '6px' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#38bdf8' }}>{stats.managedCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Managed</div>
        </div>
        <div style={{ padding: '8px', background: '#0f172a', borderRadius: '6px' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f59e0b' }}>{stats.overriddenCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Overridden</div>
        </div>
        <div style={{ padding: '8px', background: '#0f172a', borderRadius: '6px' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#a855f7' }}>{stats.lockedCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Locked</div>
        </div>
        <div style={{ padding: '8px', background: '#0f172a', borderRadius: '6px' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: stats.unresolvedConflictsCount > 0 ? '#ef4444' : '#10b981' }}>
            {stats.unresolvedConflictsCount}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Conflicts</div>
        </div>
      </div>
    </div>
  );
};

export const FairnessGuardrailsCardComponent: React.FC<FairnessGuardrailsCardProps> = ({
  aiFairness,
  fairnessSummary
}) => {
  const isZeroCheats = aiFairness === 'strictly_equal' || aiFairness === 'smarter_decisions_only';

  return (
    <div className="fairness-guardrails-card" style={{ padding: '14px', background: '#1e293b', borderRadius: '8px', border: '1px solid #334155', color: '#f8fafc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <h4 style={{ fontWeight: 'bold', color: '#38bdf8' }}>Fairness Guardrails</h4>
        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: isZeroCheats ? '#059669' : '#d97706', color: '#fff', fontWeight: 'bold' }}>
          {isZeroCheats ? 'Zero AI Cheats' : 'Adaptive Balancing'}
        </span>
      </div>
      <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.4' }}>
        {fairnessSummary || `Active fairness policy: ${aiFairness.replace(/_/g, ' ')}.`}
      </p>
    </div>
  );
};

export const TransactionalPreviewModalComponent: React.FC<TransactionalPreviewModalProps> = ({
  isOpen,
  plan,
  lastTransaction,
  onApplyPlan,
  onUndoTransaction,
  onClose,
  isLiveMatch = false
}) => {
  if (!isOpen || !plan) return null;

  const canUndo = lastTransaction && lastTransaction.status === 'applied';

  return (
    <div className="transactional-preview-modal" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ width: '90%', maxWidth: '650px', maxHeight: '85vh', overflowY: 'auto', background: '#0f172a', border: '1px solid #334155', borderRadius: '12px', padding: '20px', color: '#f8fafc', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid #334155', paddingBottom: '8px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#38bdf8' }}>Smart Settings Plan Diff & Preview</h3>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
        </div>

        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '12px' }}>{plan.summary}</p>

        {plan.changes.length === 0 ? (
          <p style={{ color: '#10b981', fontSize: '0.9rem', marginBottom: '12px' }}>No settings modifications required. Current settings match plan target.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#e2e8f0' }}>Proposed Settings Changes ({plan.changes.length})</h4>
            {plan.changes.map((change, idx) => (
              <div key={idx} style={{ padding: '8px 12px', background: '#1e293b', borderRadius: '6px', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#38bdf8' }}>{change.settingKey}</span>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '8px' }}>
                    ({String(change.previousValue)} → <strong style={{ color: '#f59e0b' }}>{String(change.proposedValue)}</strong>)
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    background: change.safetyStatus === 'safe' ? '#065f46' : '#9a3412',
                    color: change.safetyStatus === 'safe' ? '#34d399' : '#fb923c'
                  }}
                >
                  {change.safetyStatus === 'safe' ? 'Safe Live' : 'Unsafe Deferred'}
                </span>
              </div>
            ))}
          </div>
        )}

        {plan.conflicts.length > 0 && (
          <div style={{ marginBottom: '16px', padding: '10px', background: '#451a03', border: '1px solid #78350f', borderRadius: '6px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#f97316' }}>Resolved Conflicts ({plan.conflicts.length})</h4>
            {plan.conflicts.map((conf, idx) => (
              <div key={idx} style={{ fontSize: '0.8rem', color: '#fdba74', marginTop: '4px' }}>
                • <strong>{conf.settingKey}</strong>: {conf.reason} ({conf.resolutionAction})
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
          {canUndo && onUndoTransaction && (
            <button
              type="button"
              onClick={() => onUndoTransaction(lastTransaction!)}
              style={{ padding: '8px 14px', borderRadius: '6px', background: '#dc2626', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Reversible Undo
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            style={{ padding: '8px 14px', borderRadius: '6px', background: '#334155', color: '#fff', border: 'none', cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => { onApplyPlan(plan); onClose(); }}
            style={{ padding: '8px 16px', borderRadius: '6px', background: '#0284c7', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Apply Plan ({plan.changes.length} changes)
          </button>
        </div>
      </div>
    </div>
  );
};

export const SettingsHubSearchPanelComponent: React.FC<SettingsHubSearchPanelProps> = ({
  profile,
  onToggleLockKey,
  onRevertOverride,
  selectedLevel
}) => {
  const [query, setQuery] = React.useState<string>('');

  const searchResults = React.useMemo(() => {
    return searchSettingsHub(query, profile, selectedLevel);
  }, [query, profile, selectedLevel]);

  return (
    <div className="settings-hub-search-panel" style={{ padding: '16px', background: '#1e293b', borderRadius: '8px', border: '1px solid #334155', color: '#f8fafc' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '8px', color: '#38bdf8' }}>Settings Search & Smart Controls</h3>
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search settings by key, label, category, keywords..."
        style={{
          width: '100%',
          padding: '8px 12px',
          borderRadius: '6px',
          background: '#0f172a',
          border: '1px solid #475569',
          color: '#f8fafc',
          fontSize: '0.9rem',
          marginBottom: '12px'
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
        {searchResults.length === 0 ? (
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No matching settings found for query "{query}".</p>
        ) : (
          searchResults.map(item => (
            <div key={item.key} style={{ padding: '10px', background: '#0f172a', borderRadius: '6px', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#f8fafc' }}>{item.label}</span>
                  {item.isSmartManaged && (
                    <span style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: '4px', background: '#0284c7', color: '#fff' }}>
                      Smart Managed
                    </span>
                  )}
                  {item.isLocked && (
                    <span style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: '4px', background: '#7e22ce', color: '#fff' }}>
                      Locked 🔒
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>{item.description}</p>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => onToggleLockKey(item.key)}
                  style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '4px', background: item.isLocked ? '#6b21a8' : '#334155', color: '#fff', border: 'none', cursor: 'pointer' }}
                >
                  {item.isLocked ? 'Unlock 🔓' : 'Lock 🔒'}
                </button>
                {item.isOverridden && (
                  <button
                    type="button"
                    onClick={() => onRevertOverride(item.key)}
                    style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '4px', background: '#d97706', color: '#fff', border: 'none', cursor: 'pointer' }}
                  >
                    Revert Preset
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const SmartSettingsControlPanelComponent: React.FC<SmartSettingsControlPanelProps> = ({
  profile,
  currentSettings,
  onUpdateProfile,
  onApplyPlan,
  onUndoTransaction,
  isLiveMatch = false,
  lastTransaction
}) => {
  const [isPreviewOpen, setIsPreviewOpen] = React.useState<boolean>(false);
  const [showAutoModeDiagnosticsDrawer, setShowAutoModeDiagnosticsDrawer] = React.useState<boolean>(false);
  const [showAutoModeActivityPanel, setShowAutoModeActivityPanel] = React.useState<boolean>(false);
  const [showAutoModeProposalModal, setShowAutoModeProposalModal] = React.useState<boolean>(false);

  const currentPlan = React.useMemo(() => {
    return generateSmartSettingsPlan(profile, currentSettings, isLiveMatch);
  }, [profile, currentSettings, isLiveMatch]);

  const stats = React.useMemo(() => {
    return getSmartSettingsSummaryStats(profile, currentSettings, currentPlan);
  }, [profile, currentSettings, currentPlan]);

  const handleLevelChange = (level: SettingsExperienceLevel) => {
    onUpdateProfile({ ...profile, interfaceLevel: level });
  };

  const handlePresetSelect = (presetId: string) => {
    onUpdateProfile({ ...profile, activePresetId: presetId });
  };

  const handleDimensionChange = (key: keyof SmartSettingsProfile, value: any) => {
    onUpdateProfile({
      ...profile,
      [key]: value,
      experienceStyle: 'custom',
      customOverridesDetected: true,
      activePresetId: 'custom'
    });
  };

  const handleIntentApply = (intentArg: string | ParsedGameExperienceIntent) => {
    const intent = typeof intentArg === 'string' ? parseMultiClauseExperienceIntent(intentArg) : intentArg;
    const updated: SmartSettingsProfile = {
      ...profile,
      derivedFromNaturalLanguage: true,
      originalIntentText: intent.text
    };
    if (intent.detectedStyle) updated.experienceStyle = intent.detectedStyle;
    if (intent.detectedPace) updated.gamePace = intent.detectedPace;
    if (intent.detectedIntelligence) updated.aiIntelligence = intent.detectedIntelligence;
    if (intent.detectedFairness) updated.aiFairness = intent.detectedFairness;
    if (intent.detectedComplexity) updated.complexity = intent.detectedComplexity;
    if (intent.detectedAutomation) updated.automation = intent.detectedAutomation;
    if (intent.detectedRandomness) updated.randomness = intent.detectedRandomness;
    if (intent.detectedTeamCoordination) updated.teamCoordination = intent.detectedTeamCoordination;
    if (intent.detectedGuidance) updated.guidance = intent.detectedGuidance;

    onUpdateProfile(updated);
  };

  const handleToggleLockKey = (key: string) => {
    const currentKeys = profile.lockedSettingKeys || [];
    if (currentKeys.includes(key)) {
      onUpdateProfile(unlockSmartSettingKey(profile, key));
    } else {
      onUpdateProfile(lockSmartSettingKey(profile, key));
    }
  };

  const handleRevertOverride = (key: string) => {
    const activePreset = getPresetById(profile.activePresetId || 'balanced_default');
    if (activePreset) {
      onUpdateProfile({ ...activePreset.profile, interfaceLevel: profile.interfaceLevel });
    }
  };

  return (
    <div className="smart-settings-control-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', background: '#0f172a', borderRadius: '12px', border: '1px solid #334155' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#38bdf8' }}>Game Experience Director</h2>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Smart Settings Control Panel, Presets & Natural Language Intent</p>
        </div>
        <button
          type="button"
          onClick={() => setIsPreviewOpen(true)}
          style={{ padding: '10px 18px', borderRadius: '8px', background: '#0284c7', color: '#fff', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}
        >
          Preview & Apply Plan ({currentPlan.changes.length} changes)
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <SmartSettingsSummaryCardComponent stats={stats} profile={profile} />
        <FairnessGuardrailsCardComponent aiFairness={profile.aiFairness} fairnessSummary={currentPlan.fairnessSummary} />
      </div>

      <ExperienceLevelSelectorComponent value={profile.interfaceLevel} onChange={handleLevelChange} />

      <div style={{ padding: '16px', background: '#1e293b', borderRadius: '8px', border: '1px solid #334155' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '12px', color: '#38bdf8' }}>9 Main Dimension Controls</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Experience Style</label>
            <select
              value={profile.experienceStyle}
              onChange={e => handleDimensionChange('experienceStyle', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['relaxed', 'balanced', 'competitive', 'strategic', 'hardcore', 'chaotic', 'custom'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Game Pace</label>
            <select
              value={profile.gamePace}
              onChange={e => handleDimensionChange('gamePace', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['fast', 'normal', 'long_strategic'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>AI Intelligence</label>
            <select
              value={profile.aiIntelligence}
              onChange={e => handleDimensionChange('aiIntelligence', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['casual', 'capable', 'advanced', 'expert', 'maximum'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>AI Fairness Policy</label>
            <select
              value={profile.aiFairness}
              onChange={e => handleDimensionChange('aiFairness', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['strictly_equal', 'smarter_decisions_only', 'limited_adaptation', 'fully_adaptive'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Complexity</label>
            <select
              value={profile.complexity}
              onChange={e => handleDimensionChange('complexity', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['simple', 'guided', 'detailed', 'full_simulation'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Automation Level</label>
            <select
              value={profile.automation}
              onChange={e => handleDimensionChange('automation', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['manual', 'recommendations', 'assisted', 'mostly_automatic'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Randomness (RNG)</label>
            <select
              value={profile.randomness}
              onChange={e => handleDimensionChange('randomness', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['predictable', 'balanced', 'unpredictable', 'chaotic'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Team Coordination</label>
            <select
              value={profile.teamCoordination}
              onChange={e => handleDimensionChange('teamCoordination', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['independent', 'cooperative', 'highly_coordinated', 'central_command'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Guidance</label>
            <select
              value={profile.guidance}
              onChange={e => handleDimensionChange('guidance', e.target.value)}
              style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
            >
              {['minimal', 'important_only', 'guided', 'teaching'].map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <PresetSelectorCardsComponent activePresetId={profile.activePresetId} onSelectPreset={handlePresetSelect} />

      <NaturalLanguageIntentUIComponent onApplyIntent={handleIntentApply} />

      <SettingsHubSearchPanelComponent
        profile={profile}
        onToggleLockKey={handleToggleLockKey}
        onRevertOverride={handleRevertOverride}
        selectedLevel={profile.interfaceLevel}
      />

      <TransactionalPreviewModalComponent
        isOpen={isPreviewOpen}
        plan={currentPlan}
        lastTransaction={lastTransaction}
        onApplyPlan={plan => {
          if (onApplyPlan) onApplyPlan(plan);
          setIsPreviewOpen(false);
        }}
        onClose={() => setIsPreviewOpen(false)}
        isLiveMatch={isLiveMatch}
      />

      {showAutoModeProposalModal && (
        <AutoModeProposalModal
          onApprove={(id: string) => onApplyPlan && onApplyPlan({ type: 'APPROVE_AUTO_MODE_PROPOSAL', proposalId: id } as unknown as SmartSettingsPlan)}
          onReject={(id: string) => onApplyPlan && onApplyPlan({ type: 'REJECT_AUTO_MODE_PROPOSAL', proposalId: id } as unknown as SmartSettingsPlan)}
          onClose={() => setShowAutoModeProposalModal(false)}
        />
      )}
      {showAutoModeActivityPanel && (
        <AutoModeActivityPanel
          gameSettings={profile as unknown as GameSettingsState}
          onClose={() => setShowAutoModeActivityPanel(false)}
        />
      )}
      {showAutoModeDiagnosticsDrawer && (
        <AutoModeDiagnosticsDrawer
          isOpen={showAutoModeDiagnosticsDrawer}
          onClose={() => setShowAutoModeDiagnosticsDrawer(false)}
        />
      )}
    </div>
  );
};


// 3. ExperiencePresetSelector
export const ExperiencePresetSelector: React.FC<ExperiencePresetSelectorProps> = ({
  activePresetId = 'balanced_default',
  onSelectPreset,
  presets = SMART_SETTINGS_PRESETS,
  isDark = true,
  isRetro = false
}) => {
  return (
    <div className={`experience-preset-selector p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/50 border-amber-700' : isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-300 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className={`font-bold text-sm flex items-center gap-2 ${
          isRetro ? 'text-amber-300' : isDark ? 'text-sky-400' : 'text-sky-700 font-bold'
        }`}>
          <span>🎯 Experience Presets</span>
          <span className="text-xs font-normal opacity-70">({presets.length} Presets Available)</span>
        </h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {presets.map(p => {
          const isSelected = p.id === activePresetId;
          const presetName = p.label || p.name || p.id;
          const btnClass = isSelected
            ? isRetro ? 'bg-amber-950 border-amber-400 shadow-md ring-1 ring-amber-400 text-amber-100' : isDark ? 'bg-sky-950/80 border-sky-400 shadow-md ring-1 ring-sky-400' : 'bg-sky-50 border-sky-500 shadow-md ring-1 ring-sky-500'
            : isRetro ? 'bg-amber-950/60 border-amber-800 hover:border-amber-600 hover:bg-amber-900/40 text-amber-200' : isDark ? 'bg-slate-900/60 border-slate-700 hover:border-slate-500 hover:bg-slate-850' : 'bg-slate-50 border-slate-200 hover:border-slate-400 hover:bg-slate-100';
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPreset(p.id)}
              className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between gap-1.5 ${btnClass}`}
            >
              <div>
                <div className={`font-bold text-xs flex items-center justify-between gap-1 ${
                  isRetro ? 'text-amber-100' : isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  <span>{presetName}</span>
                  {isSelected && <span className={isRetro ? 'text-amber-400 text-xs font-bold' : isDark ? 'text-sky-400 text-xs' : 'text-sky-600 text-xs font-bold'}>✓</span>}
                </div>
                <p className={`text-[11px] line-clamp-2 mt-1 leading-tight ${
                  isRetro ? 'text-amber-200/80' : isDark ? 'text-slate-300 opacity-75' : 'text-slate-700'
                }`}>{p.description}</p>
              </div>
              <div className={`text-[10px] font-mono pt-1 border-t ${
                isRetro ? 'border-amber-800/80 text-amber-300/70' : isDark ? 'border-slate-800 opacity-60 text-slate-400' : 'border-slate-200 text-slate-600'
              }`}>
                Pace: {p.profile?.gamePace || 'normal'} • AI: {p.profile?.aiIntelligence || 'capable'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};


// 4. ExperienceDimensionControls
export const ExperienceDimensionControls: React.FC<ExperienceDimensionControlsProps> = ({
  profile,
  onChange,
  isDark = true,
  isRetro = false
}) => {
  const currentProfile = profile || createDefaultSmartSettingsProfile();

  const dimensions: { key: keyof SmartSettingsProfile; label: string; options: { value: string; label: string }[] }[] = [
    {
      key: 'experienceStyle',
      label: 'Challenge & Style',
      options: [
        { value: 'relaxed', label: 'Relaxed' },
        { value: 'balanced', label: 'Balanced' },
        { value: 'competitive', label: 'Competitive' },
        { value: 'strategic', label: 'Strategic' },
        { value: 'hardcore', label: 'Hardcore' },
        { value: 'chaotic', label: 'Chaotic' },
        { value: 'custom', label: 'Custom' }
      ]
    },
    {
      key: 'guidance',
      label: 'Guidance & Advice',
      options: [
        { value: 'minimal', label: 'Minimal' },
        { value: 'important_only', label: 'Important Only' },
        { value: 'guided', label: 'Guided' },
        { value: 'teaching', label: 'Teaching' }
      ]
    },
    {
      key: 'automation',
      label: 'Automation Level',
      options: [
        { value: 'manual', label: 'Manual' },
        { value: 'recommendations', label: 'Recommendations' },
        { value: 'assisted', label: 'Assisted' },
        { value: 'mostly_automatic', label: 'Mostly Automatic' }
      ]
    },
    {
      key: 'gamePace',
      label: 'Match Pace',
      options: [
        { value: 'fast', label: 'Fast' },
        { value: 'normal', label: 'Normal' },
        { value: 'long_strategic', label: 'Long Strategic' }
      ]
    },
    {
      key: 'aiFairness',
      label: 'AI Fairness Policy',
      options: [
        { value: 'strictly_equal', label: 'Strictly Equal' },
        { value: 'smarter_decisions_only', label: 'Smarter Decisions' },
        { value: 'limited_adaptation', label: 'Limited Adaptation' },
        { value: 'fully_adaptive', label: 'Fully Adaptive' }
      ]
    },
    {
      key: 'teamCoordination',
      label: 'Team Behavior',
      options: [
        { value: 'independent', label: 'Independent' },
        { value: 'cooperative', label: 'Cooperative' },
        { value: 'highly_coordinated', label: 'Highly Coordinated' },
        { value: 'central_command', label: 'Central Command' }
      ]
    },
    {
      key: 'randomness',
      label: 'Randomness (RNG)',
      options: [
        { value: 'predictable', label: 'Predictable' },
        { value: 'balanced', label: 'Balanced' },
        { value: 'unpredictable', label: 'Unpredictable' },
        { value: 'chaotic', label: 'Chaotic' }
      ]
    }
  ];

  return (
    <div className={`experience-dimension-controls p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/50 border-amber-700' : isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-300 shadow-xs'
    }`}>
      <h3 className={`font-bold text-sm ${
        isRetro ? 'text-amber-300' : isDark ? 'text-sky-400' : 'text-sky-700 font-bold'
      }`}>🎛️ Player-Facing Experience Dimensions (7 Core Factors)</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {dimensions.map(dim => (
          <div key={dim.key as string} className={`p-2.5 rounded-lg border flex flex-col justify-between gap-1.5 ${
            isRetro ? 'bg-amber-950/70 border-amber-800' : isDark ? 'bg-slate-900/70 border-slate-700/80' : 'bg-slate-50 border-slate-200'
          }`}>
            <label className={`text-xs font-semibold ${
              isRetro ? 'text-amber-200' : isDark ? 'text-slate-300' : 'text-slate-800'
            }`}>{dim.label}</label>
            <select
              value={String(currentProfile[dim.key] || dim.options[0].value)}
              onChange={e => onChange(dim.key, e.target.value)}
              className={`w-full px-2.5 py-1.5 rounded border text-xs focus:ring-1 focus:ring-sky-400 ${
                isRetro ? 'bg-amber-950 border-amber-700 text-amber-100' : isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900 font-medium'
              }`}
            >
              {dim.options.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
};


// 5. ExperienceNaturalLanguageInput
export const ExperienceNaturalLanguageInput: React.FC<ExperienceNaturalLanguageInputProps> = (props) => (
  <NaturalLanguageIntentUIComponent multiline={false} {...props} />
);


// 10. ExperienceRecommendationPanel
export const ExperienceRecommendationPanel: React.FC<ExperienceRecommendationPanelProps> = ({
  matchSetup,
  currentProfile,
  onApplyRecommendation,
  isDark = true,
  isRetro = false
}) => {
  const rec = React.useMemo(() => {
    if (typeof recommendSmartSettingsProfile === 'function') {
      return recommendSmartSettingsProfile(matchSetup || {});
    }
    return {
      recommendedProfile: createDefaultSmartSettingsProfile(),
      reason: 'Balanced profile recommended for standard turn-based match.',
      presetId: 'balanced_default'
    };
  }, [matchSetup]);

  return (
    <div className={`experience-recommendation-panel p-4 rounded-xl border space-y-2 text-xs ${
      isRetro ? 'bg-amber-900/60 border-amber-700' : isDark ? 'bg-sky-950/50 border-sky-700/60' : 'bg-sky-50 border-sky-300'
    }`}>
      <div className="flex items-center justify-between">
        <h4 className={`font-bold flex items-center gap-1.5 ${
          isRetro ? 'text-amber-300' : isDark ? 'text-sky-300' : 'text-sky-800 font-bold'
        }`}>
          <span>💡 Smart Experience Recommendation</span>
        </h4>
        {onApplyRecommendation && (
          <button
            type="button"
            onClick={() => onApplyRecommendation(rec.recommendedProfile)}
            className="px-3 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold transition-colors text-xs"
          >
            Apply Recommended Setup
          </button>
        )}
      </div>
      <p className={`leading-relaxed ${
        isRetro ? 'text-amber-200/90' : isDark ? 'text-slate-300' : 'text-slate-700'
      }`}>{rec.reason}</p>
    </div>
  );
};


// 11. DeferredChangesPanel
export const DeferredChangesPanel: React.FC<DeferredChangesPanelProps> = ({
  deferredChanges = [],
  onApplyNow,
  onCancelDeferred,
  onApplyAllNow,
  onCancelAllDeferred
}) => {
  return (
    <div className="deferred-changes-panel p-4 bg-slate-800/80 rounded-xl border border-slate-700 space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-amber-400 flex items-center gap-2">
          <span>⏳ Deferred Settings Changes</span>
          <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono">
            {deferredChanges.length}
          </span>
        </h3>
        {deferredChanges.length > 0 && onApplyAllNow && (
          <button
            type="button"
            onClick={onApplyAllNow}
            className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold transition-colors"
          >
            Apply All Now
          </button>
        )}
      </div>
      {deferredChanges.length === 0 ? (
        <p className="opacity-70 italic">No deferred setting changes pending for boundary application.</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {deferredChanges.map((chg, idx) => {
            const propVal = chg.proposedValue !== undefined ? chg.proposedValue : chg.newValue;
            const reasonText = chg.sourcePreference || chg.reason || '';
            return (
              <div key={idx} className="p-2.5 bg-slate-900 rounded border border-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white">{chg.settingKey}</span>
                  <div className="text-[11px] opacity-70">New value: <span className="font-mono text-amber-300">{String(propVal)}</span></div>
                  {reasonText && <div className="text-[10px] text-amber-400">{reasonText}</div>}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onApplyNow && (
                    <button type="button" onClick={() => onApplyNow(chg)} className="px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white">
                      Apply Now
                    </button>
                  )}
                  {onCancelDeferred && (
                    <button type="button" onClick={() => onCancelDeferred(chg)} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};


export const GameExperienceDirectorModal = SettingsExperienceShell;

export const UnsavedInterfacePreviewBanner = UnsavedInterfacePreviewBannerComponent;

