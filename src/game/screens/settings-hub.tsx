// <imports> written by `npm run imports`: do not edit this block
import React, { useContext, useMemo, useState } from 'react';
import { TEAM_BRAIN_MODE_LABELS_V63, TEAM_BRAIN_MODE_OPTIONS_V63 } from '../data/regions-challenges-goods';
import {
  type AiFairnessPreference, type AiIntelligencePreference, ASSISTANCE_LEVEL_BLURBS, ASSISTANCE_LEVEL_LABELS, type AssistanceLevel,
  type AutomationPreference, type ComebackAssistanceOutcome, type EconomySafetyOutcome, type ExplanationDetailOutcome, type GameComplexityPreference,
  type GamePacePreference, type GuidancePreference, type OpponentChallengeOutcome, type RandomnessPreference, type SmartSettingsCategory,
  type TeamCoordinationPreference,
} from '../data/types';
import { createDefaultCoPilotSettings, createDefaultSmartSettingsProfile, DEFAULT_GAME_SETTINGS, SETTINGS_HUB_FIELD_META } from '../data/default-settings';
import { generateSmartSettingsPlan, getPresetById, parseMultiClauseExperienceIntent, WIN_METRIC_LABELS, WIN_METRIC_OPTIONS } from '../core/helpers';
import {
  type AdvancedSettingsContainerProps, type DirectorAuthorityControlsProps, type ExperiencePlanPreviewProps, type ExperienceStatusHeaderProps,
  type GameExperienceScreenProps, type GameSettingsState, type LockedSettingsReviewProps, type ManualOverrideReviewProps,
  type NaturalLanguageIntentUIProps, type SettingsExperienceShellProps,
} from '../saves/save-load-replay';
import { isTeamModeSelection, TEAM_MODE_AI_DIFFICULTY_PRESET_CONFIG, TEAM_MODE_AI_DIFFICULTY_PRESET_OPTIONS } from '../rules/actions-and-reducer';
import { mapConceptualModeToTechnicalSettings, sanitizeAutoModeGlobalSettings } from '../rival/decision-systems';
import { applySmartSettingsPlan, isSmartSettingsManagedKey, undoSmartSettingsTransaction } from './automation-and-advanced';
import {
  applyAssistanceLevelToProfile, type CoPilotRecommendation, type CoPilotRecoveryObjective, type CoPilotTakeoverScope, type CoPilotTakeoverSession,
  evalSettingsSearchFilter, mapAssistanceLevelFromProfile, mapGedOutcomePreferences, mapGedOutcomesToProfilePatch, safeUseEffect, safeUseState,
  SETTINGS_HUB_SECTION_INDEX, type SettingsGateNoticeProps, type SettingsHubSearchEntry, type SettingsSliderProps, settingsValuesEqual,
} from '../assistants/guardian';
import { createCoPilotRuntimeContext, initiateCoPilotTakeover, isCoPilotAuthorityExecutable, resolveCanonicalCoPilotSettings } from '../assistants/co-pilot';
import {
  type ParsedGameExperienceIntent, SETTINGS_HUB_TAB_LABELS, SETTINGS_HUB_TAB_ORDER, type SettingsHubChip, type SettingsHubTabId, type SmartSettingsChange,
  type SmartSettingsPlan, type SmartSettingsProfile, type SmartSettingsTransaction,
} from '../assistants/strategy-planner';
import { globalUISurfaceManager, SettingsSectionCtx } from './shared-parts';
import {
  AUTO_MODE_PRIMARY_GOALS, type AutoModePlan, type AutoModePrimaryGoalId, type AutonomyLevel, mapAutonomyLevelToPermission,
  resolveEffectiveAutonomyAuthority,
} from '../assistants/team-oversight';
import { SettingsIntelligenceAnnotations, SettingsIntelligencePanel } from '../advice/settings-intelligence';
import { SimpleSettingsPanel } from './first-run';
import { v99BrowserStorage, type V99StorageLike, v99WriteJson } from '../data/foundations-v99';
import { describeRepairedSettings, sanitizeSettingsPatch, SETTINGS_MENU_NOTE, SETTINGS_SAVED_NOTE, v99UsableCustomPresets } from '../saves/session-safety';
import { resolveIsDarkSurface, V99NoEffectChip, v99SettingsShellClasses } from './play-screen-v99';
import { V101_RULE_LOCK_REASON, v101LiveRuleLockActive, v101LiveRuleLockReason } from '../rules/match-rules-and-endings';
import { v101BackdropClickCloses } from './play-screen-v101';
import {
  V101_PRESET_PROFILE_NOTE, v101ForgetSessionPreset, v101MergeSessionPresets, v101NoteSessionOnlyPreset, v101PresetCountLine, v101PresetDeltaFromDefaults,
  v101PresetEffectiveSettings, v101PresetSaveMessage,
} from './settings-truth';
import { V101_DOWNLOAD_REVOKE_MS } from '../core/engine-integrity';
import { v113ActiveGroup, v113LayersOn, v113SectionGroupLabel } from './settings-layers';
import { v116ClassicOn } from './switch-over';
// </imports>
// ============================================================================
// SECTION 19: SETTINGS HUB COMPONENTS
// ============================================================================
export const SettingsSlider: React.FC<SettingsSliderProps> = ({
  id,
  label,
  labelClassName = "block font-semibold mb-2",
  min,
  max,
  step = 1,
  value,
  onChange,
  disabled = false,
  className = "w-full",
  containerClassName,
  valueFormatter
}) => {
  const [localValue, setLocalValue] = React.useState<number>(() => Number(value) || 0);
  const isInteracting = React.useRef<boolean>(false);

  React.useEffect(() => {
    if (!isInteracting.current) {
      setLocalValue(Number(value) || 0);
    }
  }, [value]);

  const commitChange = React.useCallback(() => {
    if (isInteracting.current) {
      isInteracting.current = false;
      const numVal = Number(localValue);
      if (numVal !== Number(value)) {
        onChange(numVal);
      }
    }
  }, [localValue, value, onChange]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseFloat(e.target.value);
    if (!isNaN(parsed)) {
      setLocalValue(parsed);
    }
  };

  const handlePointerDown = () => {
    isInteracting.current = true;
  };

  const handlePointerUp = () => {
    commitChange();
  };

  const handleKeyDown = () => {
    isInteracting.current = true;
  };

  const handleKeyUp = () => {
    commitChange();
  };

  const handleBlur = () => {
    commitChange();
  };

  const displayVal = valueFormatter ? valueFormatter(localValue) : localValue;
  const renderedLabel = typeof label === "function" ? label(localValue) : label;

  return (
    <div className={containerClassName}>
      {renderedLabel && (
        <label htmlFor={id} className={labelClassName}>
          {renderedLabel}
        </label>
      )}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        aria-label={typeof renderedLabel === 'string' ? renderedLabel : (typeof label === 'string' ? label : id)}
        aria-valuenow={localValue}
        aria-valuemin={Number(min)}
        aria-valuemax={Number(max)}
        aria-valuetext={typeof displayVal === 'string' ? displayVal : String(localValue)}
        value={localValue}
        onChange={handleChange}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={handleBlur}
        disabled={disabled}
        className={className}
      />
    </div>
  );
};

export const SettingsGateNotice: React.FC<SettingsGateNoticeProps> = ({
  systemPhrase,
  isTeamMode,
  onEnable,
  onNavigateToMaster,
  border,
  buttonSecondary,
}) => {
  return (
    <div className={`${border} border rounded-lg p-4 bg-slate-900 bg-opacity-40 space-y-3`}>
      <div className="text-sm opacity-90">
        Competitive AI is off — {systemPhrase} has no effect.
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onEnable}
          className="px-3 py-1.5 text-xs font-semibold rounded bg-sky-600 hover:bg-sky-500 text-white transition-colors"
        >
          Enable Competitive AI
        </button>
        <button
          type="button"
          onClick={onNavigateToMaster}
          className={`px-3 py-1.5 text-xs font-semibold rounded ${buttonSecondary} transition-colors`}
        >
          Go to Competitive AI ↗
        </button>
      </div>
      {!isTeamMode && (
        <div className="text-xs text-amber-400 bg-amber-950 bg-opacity-40 p-2 rounded border border-amber-800/40">
          Competitive AI only applies in Team Mode — enabling it now will have no effect in the current match.
        </div>
      )}
    </div>
  );
};

export const SettingsSection: React.FC<{
  id: string;
  tab?: SettingsHubTabId;
  title: string;
  chips?: SettingsHubChip[];
  description?: string;
  warning?: string;
  onReset?: () => void;
  resetLabel?: string;
  fieldKeys?: (keyof GameSettingsState)[];
  className?: string;
  children: React.ReactNode;
}> = ({ id, tab, title, chips = [], description, warning, onReset, resetLabel, fieldKeys = [], className, children }) => {
  const ctx = useContext(SettingsSectionCtx);
  if (!ctx) return null;
  const effectiveTab: SettingsHubTabId = tab && SETTINGS_HUB_TAB_ORDER.includes(tab) ? tab : (SETTINGS_HUB_SECTION_INDEX.find(s => s.id === id)?.tab || 'home');
  const searching = ctx.searchMatchedIds !== null;
  const isMatchedBySearch = searching && ctx.searchMatchedIds!.has(id);
  const tabActive = ctx.activeTab === effectiveTab;
  // V11.0 (SECTION 20BN): with the layered Settings on, the group (not the tab) decides, and a search hit shows in its home.
  if (ctx.v113 ? !ctx.v113.view.sectionVisible(id) : (!searching && !tabActive)) return null;
  if (!ctx.v113 && searching && !isMatchedBySearch) return null;
  const hasChangedField = fieldKeys.length === 0 || fieldKeys.some(k => ctx.changedFieldKeys.includes(k));
  if (ctx.changedOnly && fieldKeys.length > 0 && !hasChangedField) return null;
  const v101CanCollapse = ctx.allowCollapse !== false; // V10.1 (SECTION 20BG): "Allow Category Collapse" is read here
  const collapsed = searching || !v101CanCollapse ? false : (ctx.collapsedSections[id] ?? false);
  return (
    <div id={id} data-setting-key={id} className={`${ctx.border} border rounded-lg p-4 ${className || ''}`}>
      <div className={`flex items-center justify-between gap-2 flex-wrap ${v101CanCollapse ? 'cursor-pointer' : ''}`} onClick={() => { if (v101CanCollapse) ctx.onToggleCollapse(id); }}>
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="text-lg font-bold">{title}</h4>
          {searching && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${ctx.buttonSecondary}`}>{ctx.v113 ? v113SectionGroupLabel(id) : SETTINGS_HUB_TAB_LABELS[effectiveTab] /* V11.0 (SECTION 20BN): the group, in the layered view */}</span>
          )}
          {chips.map(chip => (
            <span key={chip} className={`text-[10px] px-2 py-0.5 rounded-full ${ctx.buttonSecondary}`}>{chip}</span>
          ))}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onReset && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onReset(); }}
              className={`${ctx.buttonSecondary} px-2 py-1 rounded text-xs`}
            >
              {resetLabel || 'Reset section'}
            </button>
          )}
          {v101CanCollapse && <span className="text-sm opacity-70">{collapsed ? '▸' : '▾'}</span>}
        </div>
      </div>
      {description && <div className="text-xs opacity-75 mt-1">{description}</div>}
      {warning && <div className="text-xs mt-1 text-amber-500">⚠️ {warning}</div>}
      {!collapsed && <div className="mt-3 space-y-4">{children}{ctx.v113 ? ctx.v113.extras(id) : null /* V11.0 (SECTION 20BN): blocks and rows whose home is this section */}</div>}
    </div>
  );
};


export interface IntentFeedbackModalProps {
  isOpen: boolean;
  plan: SmartSettingsPlan | null;
  transaction?: SmartSettingsTransaction | null;
  onConfirm?: (rating: number, comments?: string) => void;
  onUndo?: () => void;
  onClose: () => void;
}

export const IntentFeedbackModalComponent: React.FC<IntentFeedbackModalProps> = ({
  isOpen,
  plan,
  transaction,
  onConfirm,
  onUndo,
  onClose
}) => {
  const [rating, setRating] = React.useState<number>(5);
  const [feedbackText, setFeedbackText] = React.useState<string>('');
  const [submitted, setSubmitted] = React.useState<boolean>(false);

  if (!isOpen || !plan) return null;

  const handleConfirm = () => {
    setSubmitted(true);
    if (onConfirm) onConfirm(rating, feedbackText);
  };

  const handleUndo = () => {
    if (onUndo) onUndo();
    onClose();
  };

  return (
    <div className="intent-feedback-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="intent-feedback-modal bg-slate-900 border border-slate-700 rounded-xl max-w-xl w-full p-6 text-white shadow-2xl space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="font-bold text-lg text-sky-400 flex items-center gap-2">
            <span>📊 Intent Plan Applied — Feedback & Review</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-bold text-lg">&times;</button>
        </div>

        <div className="space-y-2 text-sm text-slate-300">
          <p><span className="font-semibold text-white">Summary:</span> {plan.summary}</p>
          {plan.confidence !== undefined && (
            <p><span className="font-semibold text-white">Parser Confidence:</span> {Math.round(plan.confidence * 100)}%</p>
          )}

          {plan.protectedDimensions && plan.protectedDimensions.length > 0 && (
            <div className="p-2 bg-amber-950/60 border border-amber-800/80 rounded-md text-amber-200 text-xs">
              <span className="font-bold">🔒 Protected Dimensions Preserved:</span> {plan.protectedDimensions.join(', ')}
            </div>
          )}

          {plan.conflicts && plan.conflicts.length > 0 && (
            <div className="p-2 bg-rose-950/60 border border-rose-800/80 rounded-md text-rose-200 text-xs">
              <span className="font-bold">⚠️ Conflicts Logged:</span> {plan.conflicts.length} conflict(s) resolved.
            </div>
          )}
        </div>

        {/* Diff Table */}
        <div className="border border-slate-800 rounded-lg max-h-48 overflow-y-auto p-2 bg-slate-950 space-y-1">
          <div className="text-xs font-semibold text-slate-400 px-2 py-1 flex justify-between border-b border-slate-800">
            <span>Setting Key</span>
            <span>Diff (Previous &rarr; Proposed)</span>
          </div>
          {plan.changes.map(c => (
            <div key={c.settingKey} className="text-xs px-2 py-1 flex justify-between items-center hover:bg-slate-900 rounded">
              <span className="text-sky-300 font-mono">{c.settingKey}</span>
              <span className="text-slate-300">
                <span className="text-slate-500 line-through mr-1">{String(c.previousValue)}</span>
                &rarr; <span className="text-emerald-400 font-bold ml-1">{String(c.proposedValue)}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Rating & Feedback */}
        {!submitted ? (
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-300">Accuracy Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={'px-2 py-1 rounded text-sm font-bold ' + (rating >= star ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400')}
                  >
                    ★ {star}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={feedbackText}
              onChange={e => setFeedbackText(e.target.value)}
              placeholder="Optional notes or feedback on parsing..."
              className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-white"
            />
          </div>
        ) : (
          <div className="p-3 bg-emerald-950/60 border border-emerald-800 rounded text-emerald-200 text-xs">
            ✓ Feedback submitted! Thank you for rating the natural language accuracy.
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex justify-between items-center pt-3 border-t border-slate-800">
          {onUndo && (
            <button
              onClick={handleUndo}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition-colors"
            >
              ↺ 1-Click Reversible Undo
            </button>
          )}
          <div className="flex gap-2 ml-auto">
            {!submitted && (
              <button
                onClick={handleConfirm}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors"
              >
                Confirm Settings
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const NaturalLanguageIntentUIComponent: React.FC<NaturalLanguageIntentUIProps> = ({
  onApplyIntent,
  onApplyPlan,
  initialText = '',
  isLoading = false,
  isDark = true,
  isRetro = false,
  showExamples = true,
  showPreviewCard = true,
  multiline = true,
  currentSettings,
  isLiveMatch = false
}) => {
  const [text, setText] = React.useState<string>(initialText);
  const [activeOverrides, setActiveOverrides] = React.useState<Record<string, string>>({});
  const [activePlan, setActivePlan] = React.useState<SmartSettingsPlan | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState<boolean>(false);
  const [undoStack, setUndoStack] = React.useState<SmartSettingsTransaction[]>([]);
  const [lastTransaction, setLastTransaction] = React.useState<SmartSettingsTransaction | null>(null);

  const parsedIntent = React.useMemo(() => {
    if (!text.trim()) return null;
    return parseMultiClauseExperienceIntent(text);
  }, [text]);

  const handleApply = (e?: React.FormEvent) => {
    if (e) e.preventDefault?.();
    if (!text.trim()) return;

    const parsed = parseMultiClauseExperienceIntent(text);
    if (onApplyIntent) {
      onApplyIntent(parsed);
    }

    const baselineSettings = currentSettings || DEFAULT_GAME_SETTINGS;
    const generatedPlan = generateSmartSettingsPlan(text, baselineSettings, isLiveMatch);
    setActivePlan(generatedPlan);

    const applyRes = applySmartSettingsPlan(generatedPlan, baselineSettings, isLiveMatch, undoStack);
    setLastTransaction(applyRes.transaction);
    setUndoStack([...applyRes.undoStack]);

    if (onApplyPlan) {
      onApplyPlan(generatedPlan);
    }

    setIsModalOpen(true);
  };

  const handleUndo = () => {
    if (!lastTransaction && undoStack.length === 0) return;
    const baselineSettings = currentSettings || DEFAULT_GAME_SETTINGS;
    const reverted = undoSmartSettingsTransaction(undoStack, baselineSettings);
    setLastTransaction(null);
    setUndoStack([...undoStack]);
    setIsModalOpen(false);
  };

  const samplePrompts = [
    "Make AI aggressive but keep turn pace fast and fair",
    "Guided teaching mode with relaxed pace for new player",
    "Hardcore competitive strategy with maximum AI intelligence",
    "Team coordination with cooperative AI teammates",
    "Without changing turn timer make AI expert but resource scarce"
  ];

  const dimensionList = [
    { key: 'experienceStyle', label: 'Style', options: ['balanced', 'relaxed', 'competitive', 'strategic', 'hardcore', 'chaotic'] },
    { key: 'gamePace', label: 'Pace', options: ['fast', 'normal', 'long_strategic'] },
    { key: 'aiIntelligence', label: 'AI Smarts', options: ['casual', 'capable', 'advanced', 'expert', 'maximum'] },
    { key: 'aiFairness', label: 'Fairness', options: ['strictly_equal', 'smarter_decisions_only', 'limited_adaptation', 'fully_adaptive'] },
    { key: 'complexity', label: 'Complexity', options: ['simple', 'guided', 'detailed', 'full_simulation'] },
    { key: 'automation', label: 'Automation', options: ['manual', 'recommendations', 'assisted', 'mostly_automatic'] },
    { key: 'randomness', label: 'RNG', options: ['predictable', 'balanced', 'unpredictable', 'chaotic'] },
    { key: 'teamCoordination', label: 'Team Tactics', options: ['independent', 'cooperative', 'synergistic', 'central_command'] },
    { key: 'guidance', label: 'Guidance', options: ['minimal', 'important_only', 'guided', 'teaching'] }
  ];

  const cardClass = 'nl-intent-ui experience-natural-language-input p-4 rounded-xl border space-y-4 ' +
    (isRetro ? 'bg-amber-900/50 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-white' : 'bg-slate-900 border-slate-800 text-slate-100');

  const inputClass = 'w-full p-3 rounded-lg border text-sm focus:outline-none focus:ring-1 focus:ring-sky-400 resize-y ' +
    (isRetro ? 'bg-amber-950 border-amber-700 text-amber-100' : 'bg-slate-950 border-slate-700 text-slate-100');

  return (
    <div className={cardClass}>
      <div className="flex justify-between items-center">
        <h3 className={'font-bold text-sm flex items-center gap-2 ' + (isRetro ? 'text-amber-300' : 'text-sky-400')}>
          <span>💬 Authoritative Experience Intent Composer</span>
        </h3>
        {parsedIntent && (
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-900/80 border border-sky-600 text-sky-200 font-bold">
            Confidence: {Math.round(parsedIntent.confidence * 100)}%
          </span>
        )}
      </div>

      <form onSubmit={handleApply} className="space-y-3">
        {multiline ? (
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Describe desired game experience (e.g. 'Fast tactical match with smart AI but without changing economy')..."
            rows={3}
            className={inputClass}
          />
        ) : (
          <div className="flex gap-2">
            <input
              type="text"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Describe desired game experience in plain English..."
              className={inputClass}
            />
          </div>
        )}

        <div className="flex justify-between items-center">
          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors"
          >
            {isLoading ? 'Processing Intent...' : 'Apply Experience Intent'}
          </button>
        </div>
      </form>

      {/* Interactive Sample Prompt Chips */}
      {showExamples && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 font-semibold">Examples:</span>
          {samplePrompts.map(prompt => (
            <button
              key={prompt}
              type="button"
              onClick={() => setText(prompt)}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-700 border border-slate-700 rounded text-slate-300 text-xs transition-colors"
            >
              "{prompt}"
            </button>
          ))}
        </div>
      )}

      {/* Dynamic Parsed Intent & Dimension Overrides */}
      {showPreviewCard && parsedIntent && (
        <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-3">
          <div className="text-xs font-semibold text-sky-400 border-b border-slate-800 pb-1.5 flex justify-between">
            <span>Parsed Intent Breakdown</span>
            <span>{parsedIntent.clauseBreakdown?.length || 1} Clause(s) Evaluated</span>
          </div>

          {/* 9-Dimension Dropdown Overrides */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {dimensionList.map(dim => {
              const detectedVal = (parsedIntent as any)['detected' + dim.key.charAt(0).toUpperCase() + dim.key.slice(1)] || activeOverrides[dim.key] || 'default';
              return (
                <div key={dim.key} className="space-y-0.5">
                  <label className="text-[10px] text-slate-400 block font-medium">{dim.label}</label>
                  <select
                    value={activeOverrides[dim.key] || detectedVal}
                    onChange={e => setActiveOverrides({ ...activeOverrides, [dim.key]: e.target.value })}
                    className="w-full text-xs p-1 bg-slate-900 border border-slate-700 rounded text-slate-200"
                  >
                    <option value="default">Auto ({String(detectedVal)})</option>
                    {dim.options.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>

          {/* Protected Dimensions & Conflicts Warning */}
          {parsedIntent.protectedDimensions && parsedIntent.protectedDimensions.length > 0 && (
            <div className="text-xs p-2 bg-amber-950/70 border border-amber-800 rounded text-amber-200 flex items-center gap-1.5">
              <span>🔒 Protected Dimensions:</span>
              <span className="font-mono">{parsedIntent.protectedDimensions.join(', ')}</span>
            </div>
          )}

          {parsedIntent.conflicts && parsedIntent.conflicts.length > 0 && (
            <div className="text-xs p-2 bg-rose-950/70 border border-rose-800 rounded text-rose-200 space-y-1">
              <span className="font-bold flex items-center gap-1">⚠️ Conflict Warnings:</span>
              {parsedIntent.conflicts.map((c, idx) => (
                <div key={idx} className="text-[11px] font-mono opacity-90">&bull; {typeof c === 'string' ? c : c.reason}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Diff Preview with 1-Click Undo */}
      <IntentFeedbackModalComponent
        isOpen={isModalOpen}
        plan={activePlan}
        transaction={lastTransaction}
        onUndo={handleUndo}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export const ExperienceStatusHeader: React.FC<ExperienceStatusHeaderProps> = ({
  profile,
  gameSettings,
  onSwitchToExperience,
  onOpenModal,
  uiState
}) => {
  const activeProfile = profile || gameSettings?.smartSettingsProfile || createDefaultSmartSettingsProfile();
  const activePresetId = activeProfile.activePresetId || 'balanced_default';
  const overridesCount = activeProfile.manualOverrides?.length || 0;
  const lockedCount = (activeProfile.lockedSettingKeys?.length || 0) + (activeProfile.lockedCategories?.length || 0);
  const managedCount = Object.keys(activeProfile).length;

  const theme = uiState?.theme || 'system';
  const isRetro = theme === 'retro';
  const isLight = theme === 'light';
  const headerBgClass = isRetro
    ? 'bg-amber-900 border-amber-700 text-amber-100'
    : isLight
    ? 'bg-slate-100 border-slate-300 text-slate-900'
    : 'bg-slate-900 border-slate-700 text-white';

  return (
    <div className={`experience-status-header px-3 py-1.5 sm:py-2 ${headerBgClass} border-b flex flex-wrap items-center justify-between gap-2 text-xs shrink-0`}>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 font-semibold text-sky-400">
          <span>🎮 Experience Director:</span>
          <span className="px-2 py-0.5 rounded bg-sky-950 border border-sky-700 text-sky-200 capitalize font-mono">
            {activePresetId.replace(/_/g, ' ')}
          </span>
        </div>
        <div className="flex items-center gap-3 opacity-90">
          <span>Overrides: <strong className="text-amber-300">{overridesCount}</strong></span>
          <span>Locked: <strong className="text-purple-300">{lockedCount}</strong></span>
          <span>Managed: <strong className="text-emerald-300">{managedCount}</strong></span>
        </div>
      </div>
      {onSwitchToExperience && (
        <button
          type="button"
          onClick={onSwitchToExperience}
          className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-medium transition-colors text-xs flex items-center gap-1"
        >
          🎮 Switch to Game Experience Screen
        </button>
      )}
    </div>
  );
};

// 2. AdvancedSettingsContainer
export const AdvancedSettingsContainer: React.FC<AdvancedSettingsContainerProps> = ({
  children,
  profile,
  gameSettings,
  uiState,
  updateUiState
}) => {
  const theme = uiState?.theme || 'system';
  const isRetro = theme === 'retro';
  const isLight = theme === 'light';
  const containerBgClass = isRetro
    ? 'bg-amber-950 text-amber-100'
    : isLight
    ? 'bg-slate-50 text-slate-900'
    : 'bg-slate-900 text-slate-100';

  return (
    <div className={`advanced-settings-container flex-1 flex flex-col min-h-0 overflow-hidden ${containerBgClass}`}>
      {children}
    </div>
  );
};

// 6. ExperiencePlanPreview
export const ExperiencePlanPreview: React.FC<ExperiencePlanPreviewProps> = ({
  plan,
  isOpen = true,
  onApplyPlan,
  onClose,
  isLiveMatch = false
}) => {
  if (!isOpen || !plan) return null;

  const changesCount = plan.changes?.length || 0;
  const conflictsCount = plan.conflicts?.length || 0;

  return (
    <div className="experience-plan-preview fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden" style={{ zIndex: globalUISurfaceManager.getZIndex("settings_hub") }}>
      <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full flex flex-col max-h-[calc(100dvh-2rem)] shadow-2xl">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between bg-slate-850">
          <h3 className="font-bold text-base text-sky-400 flex items-center gap-2">
            <span>📋 Smart Settings Plan Preview</span>
            <span className="text-xs px-2 py-0.5 rounded bg-sky-950 text-sky-300 font-mono">
              {changesCount} change{changesCount !== 1 ? 's' : ''}
            </span>
          </h3>
          {onClose && (
            <button type="button" onClick={onClose} className="text-slate-400 hover:text-white text-lg font-bold px-2">
              ✕
            </button>
          )}
        </div>
        <div className="p-4 overflow-y-auto space-y-3 flex-1 text-xs">
          {conflictsCount > 0 && (
            <div className="p-3 bg-amber-950/40 border border-amber-700/60 rounded-lg text-amber-200">
              <strong className="block mb-1 font-semibold">⚠️ {conflictsCount} Conflict(s) Detected:</strong>
              {plan.conflicts.map((c, i) => (
                <div key={i} className="mt-1 opacity-90">• {c.settingKey}: {c.reason}</div>
              ))}
            </div>
          )}
          <div className="space-y-2">
            {changesCount === 0 ? (
              <p className="opacity-70 italic text-center py-4">No settings changes are proposed in this plan.</p>
            ) : (
              plan.changes.map((chg, idx) => {
                const prevVal = chg.previousValue !== undefined ? chg.previousValue : chg.oldValue;
                const propVal = chg.proposedValue !== undefined ? chg.proposedValue : chg.newValue;
                const status = chg.safetyStatus || chg.safetyClassification || 'safe';
                return (
                  <div key={idx} className="p-3 bg-slate-800/80 rounded-lg border border-slate-700 flex justify-between items-center gap-3">
                    <div>
                      <div className="font-semibold text-white text-xs">{chg.settingKey}</div>
                      <div className="text-[11px] opacity-70 mt-0.5">Category: {chg.category}</div>
                      {chg.sourcePreference && <div className="text-[11px] text-sky-300 mt-0.5">{chg.sourcePreference}</div>}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-xs">
                        <span className="opacity-60 line-through mr-1">{String(prevVal)}</span>
                        <span className="text-emerald-400 font-bold">→ {String(propVal)}</span>
                      </div>
                      {isLiveMatch && status && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono mt-1 inline-block ${
                          status === 'safe' || status === 'safe_live' ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'
                        }`}>
                          {status}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
        <div className="p-4 border-t border-slate-700 flex justify-end items-center gap-2 bg-slate-850">
          {onClose && (
            <button type="button" onClick={onClose} className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors">
              Cancel
            </button>
          )}
          {onApplyPlan && (
            <button
              type="button"
              onClick={() => {
                onApplyPlan(plan);
                if (onClose) onClose();
              }}
              className="px-4 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
            >
              Apply Plan ({changesCount})
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 7. DirectorAuthorityControls
export const DirectorAuthorityControls: React.FC<DirectorAuthorityControlsProps> = ({
  profile,
  onUpdateAuthority,
  onToggleCategoryLock,
  isDark = true,
  isRetro = false
}) => {
  const categories: SmartSettingsCategory[] = [
    'ai',
    'fairness',
    'economy',
    'automation',
    'randomness',
    'teams',
    'governance',
    'turn_structure',
    'interface',
    'difficulty'
  ];

  const lockedCats = new Set<SmartSettingsCategory>(profile?.lockedCategories || []);

  return (
    <div className={`director-authority-controls p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/50 border-amber-700' : isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-300 shadow-xs'
    }`}>
      <h3 className={`font-bold text-sm flex items-center justify-between ${
        isRetro ? 'text-amber-300' : isDark ? 'text-sky-400' : 'text-sky-700 font-bold'
      }`}>
        <span>🛡️ Director Category Authority Permissions</span>
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
        {categories.map(cat => {
          const isLocked = lockedCats.has(cat);
          return (
            <div key={cat} className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
              isRetro ? 'bg-amber-950/70 border-amber-800' : isDark ? 'bg-slate-900/70 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              <div>
                <span className={`font-semibold text-xs capitalize ${
                  isRetro ? 'text-amber-100' : isDark ? 'text-white' : 'text-slate-900'
                }`}>{cat.replace(/_/g, ' ')}</span>
                <div className={`text-[10px] ${
                  isRetro ? 'text-amber-300/70' : isDark ? 'opacity-60 text-slate-300' : 'text-slate-600'
                }`}>{isLocked ? 'Locked 🔒' : 'Director Managed'}</div>
              </div>
              {onToggleCategoryLock && (
                <button
                  type="button"
                  onClick={() => onToggleCategoryLock(cat)}
                  className={`px-2 py-1 rounded text-xs transition-colors ${
                    isLocked ? 'bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-600' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600'
                  }`}
                >
                  {isLocked ? 'Unlock 🔓' : 'Lock 🔒'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 8. ManualOverrideReview
export const ManualOverrideReview: React.FC<ManualOverrideReviewProps> = ({
  profile,
  currentSettings,
  onRevertOverride,
  onRevertAllOverrides,
  isDark = true,
  isRetro = false
}) => {
  const overrides = profile?.manualOverrides || [];

  return (
    <div className={`manual-override-review p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/50 border-amber-700' : isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-300 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className={`font-bold text-sm ${
          isRetro ? 'text-amber-300' : isDark ? 'text-sky-400' : 'text-sky-700 font-bold'
        }`}>🛠️ Manual Overrides Review</h3>
        {overrides.length > 0 && onRevertAllOverrides && (
          <button
            type="button"
            onClick={onRevertAllOverrides}
            className="px-2.5 py-1 rounded bg-amber-600/80 hover:bg-amber-500 text-white text-xs font-semibold transition-colors"
          >
            Revert All Overrides
          </button>
        )}
      </div>
      {overrides.length === 0 ? (
        <p className="text-xs opacity-70 italic">No manual setting overrides active. All settings align with current preset.</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {overrides.map((ov, idx) => (
            <div key={idx} className={`p-2.5 rounded-lg border flex items-center justify-between text-xs ${isDark ? 'bg-slate-900/70 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <div>
                <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{ov.settingKey}</span>
                <div className="text-[11px] opacity-70 mt-0.5">
                  Preset: <span className="font-mono">{String(ov.presetValue)}</span> → Override: <span className="font-mono text-amber-300 font-bold">{String(ov.overrideValue)}</span>
                </div>
              </div>
              {onRevertOverride && (
                <button
                  type="button"
                  onClick={() => onRevertOverride(ov.settingKey)}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors border border-slate-600"
                >
                  Revert
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 9. LockedSettingsReview
export const LockedSettingsReview: React.FC<LockedSettingsReviewProps> = ({
  profile,
  onUnlockKey,
  onUnlockCategory,
  onUnlockAll,
  isDark = true,
  isRetro = false
}) => {
  const lockedKeys = profile?.lockedSettingKeys || [];
  const lockedCats = profile?.lockedCategories || [];
  const totalLocked = lockedKeys.length + lockedCats.length;

  return (
    <div className={`locked-settings-review p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/50 border-amber-700' : isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-300 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className={`font-bold text-sm ${
          isRetro ? 'text-amber-300' : isDark ? 'text-purple-400' : 'text-purple-700 font-bold'
        }`}>🔒 Locked Settings & Categories Review</h3>
        {totalLocked > 0 && onUnlockAll && (
          <button
            type="button"
            onClick={onUnlockAll}
            className="px-2.5 py-1 rounded bg-purple-700/80 hover:bg-purple-600 text-white text-xs font-semibold transition-colors"
          >
            Unlock All
          </button>
        )}
      </div>
      {totalLocked === 0 ? (
        <p className="text-xs opacity-70 italic">No settings or categories locked. The Director has authority across all domains.</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
          {lockedCats.map(cat => (
            <div key={cat} className="p-2 bg-purple-950/40 rounded border border-purple-800/60 flex items-center justify-between">
              <span className="font-semibold text-purple-200">Category: {cat}</span>
              {onUnlockCategory && (
                <button type="button" onClick={() => onUnlockCategory(cat)} className="px-2 py-0.5 rounded bg-purple-900 hover:bg-purple-800 text-white text-[11px]">
                  Unlock 🔓
                </button>
              )}
            </div>
          ))}
          {lockedKeys.map(k => (
            <div key={k} className="p-2 bg-slate-900 rounded border border-slate-700 flex items-center justify-between">
              <span className="font-mono text-slate-200">{k}</span>
              {onUnlockKey && (
                <button type="button" onClick={() => onUnlockKey(k)} className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px]">
                  Unlock 🔓
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


// ============================================================================
// MILESTONE 2: 10-CARD VISUAL HIERARCHY & EXPERIENCE DIRECTOR PANEL COMPONENTS
// ============================================================================

// Major Transition Risk Evaluation Engine (R3)
export interface TransitionRiskItem {
  dimension: 'Auto Mode' | 'Co-Pilot AI' | 'Guardian AI' | 'Rival AI';
  key: 'automation' | 'coPilotMode' | 'guardianLevel' | 'aiIntelligence';
  fromValue: string;
  toValue: string;
  severity: 'CRITICAL' | 'HIGH';
  description: string;
}

export interface TransitionRiskAssessment {
  isHighRisk: boolean;
  risks: TransitionRiskItem[];
  affectedSettingsCount: number;
  parameterDiffs: { key: string; label: string; fromValue: any; toValue: any }[];
}

export function evaluateTransitionRisk(
  fromProfile: SmartSettingsProfile,
  toProfile: SmartSettingsProfile,
  plan?: SmartSettingsPlan
): TransitionRiskAssessment {
  const risks: TransitionRiskItem[] = [];

  // 1. Auto Mode: manual / recommendations -> mostly_automatic / full_auto
  const fromAuto = fromProfile.automation || 'recommendations';
  const toAuto = toProfile.automation || 'recommendations';
  const lowAuto = ['manual', 'recommendations'];
  const highAuto = ['mostly_automatic', 'full_auto'];
  if (lowAuto.includes(fromAuto) && highAuto.includes(toAuto)) {
    risks.push({
      dimension: 'Auto Mode',
      key: 'automation',
      fromValue: fromAuto,
      toValue: toAuto,
      severity: (toAuto as string) === 'full_auto' ? 'CRITICAL' : 'HIGH',
      description: `Auto Mode transitioning to '${toAuto}': match management and strategic decisions will be executed automatically with reduced player confirmation.`
    });
  }

  // 2. Co-Pilot AI: off / advisor -> active_assistant / takeover_requested / autonomous_takeover
  const fromCopilot = fromProfile.coPilotMode || 'off';
  const toCopilot = toProfile.coPilotMode || 'off';
  const lowCopilot = ['off', 'advisor'];
  const highCopilot = ['active_assistant', 'takeover_requested', 'autonomous_takeover'];
  if (lowCopilot.includes(fromCopilot) && highCopilot.includes(toCopilot)) {
    risks.push({
      dimension: 'Co-Pilot AI',
      key: 'coPilotMode',
      fromValue: fromCopilot,
      toValue: toCopilot,
      severity: ['takeover_requested', 'autonomous_takeover'].includes(toCopilot) ? 'CRITICAL' : 'HIGH',
      description: `Co-Pilot AI transitioning to '${toCopilot}': assistant AI will execute turn actions and take over player control.`
    });
  }

  // 3. Guardian AI: off / critical_only -> strong_protection / maximum_protection
  const fromGuardian = fromProfile.guardianLevel || 'off';
  const toGuardian = toProfile.guardianLevel || 'off';
  const lowGuardian = ['off', 'critical_only'];
  const highGuardian = ['strong_protection', 'maximum_protection'];
  if (lowGuardian.includes(fromGuardian) && highGuardian.includes(toGuardian)) {
    risks.push({
      dimension: 'Guardian AI',
      key: 'guardianLevel',
      fromValue: fromGuardian,
      toValue: toGuardian,
      severity: toGuardian === 'maximum_protection' ? 'CRITICAL' : 'HIGH',
      description: `Guardian AI transitioning to '${toGuardian}': strict blunder guardrails will actively block high-risk moves.`
    });
  }

  // 4. Rival AI: casual / capable -> expert / maximum
  const fromRival = fromProfile.aiIntelligence || 'casual';
  const toRival = toProfile.aiIntelligence || 'casual';
  const lowRival = ['casual', 'capable'];
  const highRival = ['expert', 'maximum'];
  if (lowRival.includes(fromRival) && highRival.includes(toRival)) {
    risks.push({
      dimension: 'Rival AI',
      key: 'aiIntelligence',
      fromValue: fromRival,
      toValue: toRival,
      severity: toRival === 'maximum' ? 'CRITICAL' : 'HIGH',
      description: `Rival AI transitioning to '${toRival}': opponent AI will deploy optimal decision making and aggressive strategy.`
    });
  }

  const profileKeys: (keyof SmartSettingsProfile)[] = [
    'automation', 'coPilotMode', 'guardianLevel', 'aiIntelligence',
    'aiFairness', 'gamePace', 'complexity', 'randomness', 'teamCoordination', 'guidance', 'experienceStyle'
  ];

  const parameterDiffs: { key: string; label: string; fromValue: any; toValue: any }[] = [];
  for (const k of profileKeys) {
    const vFrom = (fromProfile as any)[k];
    const vTo = (toProfile as any)[k];
    if (vFrom !== undefined && vTo !== undefined && vFrom !== vTo) {
      parameterDiffs.push({
        key: k,
        label: k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        fromValue: vFrom,
        toValue: vTo
      });
    }
  }

  const affectedSettingsCount = plan ? plan.changes.length : (parameterDiffs.length || risks.length);

  return {
    isHighRisk: risks.length > 0,
    risks,
    affectedSettingsCount,
    parameterDiffs
  };
}

const HIGH_RISK_DIMENSION_SETTING_KEYS: Record<string, string[]> = {
  coPilotMode: ['coPilotEnabled', 'coPilotAuthorityMode'],
  automation: ['autoModeEnabled', 'permissionMode', 'humanAutomationEnabled'],
  guardianLevel: ['guardianAiEnabled', 'guardianAiProtectionLevel', 'guardianAiResponseMode'],
  aiIntelligence: [
    'aiPlanningDepth',
    'aiThinkingDepth',
    'teamAiTacticalLookaheadDepth',
    'teamAiCandidateEvaluationWidth',
    'teamAiPlanMaximumDurationDays',
    'projectedOutcomeHorizon'
  ]
};

export function slimHighRiskTransitionPlan(
  plan: SmartSettingsPlan | null | undefined,
  profile: SmartSettingsProfile | null | undefined,
  risks: TransitionRiskItem[] | null | undefined
): SmartSettingsPlan | null {
  if (!plan && !profile) return null;
  const allowed = new Set<string>();
  const riskList = Array.isArray(risks) ? risks : [];
  for (const risk of riskList) {
    const keys = HIGH_RISK_DIMENSION_SETTING_KEYS[risk.key];
    if (keys) keys.forEach(k => allowed.add(k));
  }
  if (allowed.size === 0) {
    HIGH_RISK_DIMENSION_SETTING_KEYS.coPilotMode.forEach(k => allowed.add(k));
  }
  const profileAfter = {
    ...(plan?.profile || {}),
    ...(profile || {})
  } as SmartSettingsProfile;
  const changes: SmartSettingsChange[] = (plan?.changes || []).filter(c => allowed.has(c.settingKey));
  if (allowed.has('coPilotAuthorityMode') && profileAfter.coPilotMode && typeof mapConceptualModeToTechnicalSettings === 'function') {
    const mapped = mapConceptualModeToTechnicalSettings(profileAfter.coPilotMode);
    if (!changes.some(c => c.settingKey === 'coPilotEnabled')) {
      changes.push({
        settingKey: 'coPilotEnabled',
        category: 'ai',
        previousValue: undefined,
        proposedValue: mapped.coPilotEnabled,
        sourcePreference: `coPilotMode:${profileAfter.coPilotMode}`,
        safetyStatus: 'safe'
      });
    }
    if (!changes.some(c => c.settingKey === 'coPilotAuthorityMode')) {
      changes.push({
        settingKey: 'coPilotAuthorityMode',
        category: 'ai',
        previousValue: undefined,
        proposedValue: mapped.authorityMode,
        sourcePreference: `coPilotMode:${profileAfter.coPilotMode}`,
        safetyStatus: 'safe'
      });
    }
  }
  return {
    planId: plan?.planId || `high_risk_${Date.now()}`,
    timestamp: plan?.timestamp || Date.now(),
    profile: profileAfter,
    changes,
    conflicts: plan?.conflicts || [],
    autoModeBoundaries: plan?.autoModeBoundaries || {},
    fairnessSummary: plan?.fairnessSummary || '',
    summary: `High-risk transition: ${changes.length} setting(s) for ${riskList.map(r => r.dimension).join(', ') || 'Co-Pilot'}.`
  };
}

export function isHighRiskCoPilotOnlyPlan(plan: SmartSettingsPlan | null | undefined): boolean {
  if (!plan) return false;
  const mode = plan.profile?.coPilotMode;
  if (mode !== 'autonomous_takeover' && mode !== 'takeover_requested') return false;
  const keys = (plan.changes || []).map(c => c.settingKey);
  if (keys.length === 0) return true;
  const allowed = new Set([
    'coPilotEnabled',
    'coPilotAuthorityMode',
    'coPilotMode',
    'experienceStyle',
    'customOverridesDetected',
    'activePresetId'
  ]);
  return keys.every(k => allowed.has(k) || String(k).toLowerCase().includes('copilot'));
}

export function applyHighRiskCoPilotSettingsPatch(
  prev: GameSettingsState,
  plan: SmartSettingsPlan | null | undefined
): GameSettingsState {
  const mode = plan?.profile?.coPilotMode;
  const mapped = mode && typeof mapConceptualModeToTechnicalSettings === 'function'
    ? mapConceptualModeToTechnicalSettings(mode)
    : null;
  const nextCp = {
    ...(prev.coPilotSettings || createDefaultCoPilotSettings()),
    ...(mapped ? { coPilotEnabled: mapped.coPilotEnabled, authorityMode: mapped.authorityMode } : {}),
    // On Request maps to authority 'automatic_rescue', which is only executable when its own
    // automaticRescueEnabled switch is on (default off) — so Start Co-Pilot silently did nothing.
    ...(mapped?.authorityMode === 'automatic_rescue' ? { automaticRescueEnabled: true } : {})
  };
  return {
    ...prev,
    coPilotSettings: nextCp,
    smartSettingsProfile: {
      ...(prev.smartSettingsProfile || createDefaultSmartSettingsProfile()),
      ...(plan?.profile || {}),
      lastAppliedPlanId: plan?.planId
    }
  };
}

export function startCoPilotAutonomousTakeover(input: {
  player?: any;
  gameState: any;
  gameSettings?: any;
  takeoverSession?: CoPilotTakeoverSession | null;
  actorsById?: any;
  aiPlayer?: any;
    teamsById?: any;
  appendReplayEvent?: (category: any, fields: any) => void;
  skipClaim?: boolean;
}): CoPilotTakeoverSession | null {
  try {
    const player = input.player || input.gameState?.player;
    const gameSettings = input.gameSettings || input.gameState?.gameSettings;
    const cpSettings = resolveCanonicalCoPilotSettings(
      gameSettings?.coPilotSettings || input.gameState?.coPilotSettings,
      input.gameState,
      gameSettings
    );
    if (!isCoPilotAuthorityExecutable(cpSettings)) return null;
    const actorId = player?.id || input.gameState?.humanPlayerId || 'player';
    const turn = input.gameState?.turnCounter || input.gameState?.turn || 1;
    const dummyRec: CoPilotRecommendation = {
      id: `rec_explicit_start_${turn}`,
      type: 'tactical_optimization',
      title: 'Autonomous Mode Active',
      description: 'Co-Pilot autonomous takeover started from Start Co-Pilot.',
      confidenceScore: 90,
      reasoningSummary: 'Player started Autonomous Co-Pilot from the HUD.',
      multiTurnPlanSequence: [],
      teachingExplanation: 'Co-Pilot actively managing player operations in autonomous mode.',
      targetActorId: actorId,
      generatedTurn: turn,
      priorityWeight: 90,
      category: 'economy'
    };
    const dummyObj: CoPilotRecoveryObjective = {
      id: `obj_explicit_start_${turn}`,
      actorId,
      type: 'rebuild_team_economy',
      description: 'Autonomous Mode Turn Operations',
      priority: 'high',
      targetMetrics: {},
      maxTurns: 10,
      maxSpendAllowed: 10000,
      allowedActionCategories: [],
      status: 'active',
      progressPercentage: 0,
      targetTurn: turn + 10,
      createdTurn: turn
    };
    const context = createCoPilotRuntimeContext(
      player,
      input.gameState,
      gameSettings,
      input.takeoverSession,
      input.actorsById,
      input.aiPlayer,
      input.teamsById
    );
    // On Request ("1-click takeover") plays the current turn and hands control back; Autonomous runs
    // until the player takes control.
    const scope: CoPilotTakeoverScope = cpSettings.authorityMode === 'automatic_rescue' ? 'current_turn' : 'continuous';
    return initiateCoPilotTakeover(
      context,
      dummyRec,
      dummyObj,
      scope,
      cpSettings,
      {
        ...(input.appendReplayEvent ? { appendReplayEvent: input.appendReplayEvent } : {}),
        skipClaim: Boolean(input.skipClaim)
      }
    );
  } catch (err) {
    console.error('[startCoPilotAutonomousTakeover] failed', err);
    return null;
  }
}

export interface MajorTransitionConfirmationModalProps {
  isOpen: boolean;
  riskAssessment: TransitionRiskAssessment | null;
  pendingProfile?: SmartSettingsProfile | null;
  pendingPlan?: SmartSettingsPlan | null;
  onConfirm: () => void;
  onCancel: () => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export const MajorTransitionConfirmationModal: React.FC<MajorTransitionConfirmationModalProps> = ({
  isOpen,
  riskAssessment,
  pendingProfile,
  pendingPlan,
  onConfirm,
  onCancel,
  isDark = true,
  isRetro = false
}) => {
  if (!isOpen || !riskAssessment) return null;

  const zIndex = globalUISurfaceManager.getZIndex("major_transition_confirmation_modal");

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      style={{ zIndex }}
      role="dialog"
      aria-modal="true"
      aria-label="Major Transition Confirmation Dialog"
    >
      <div className={`max-w-xl w-full border rounded-2xl p-6 shadow-2xl space-y-6 ${
        isRetro ? 'bg-amber-950 border-amber-700 text-amber-100' : isDark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900'
      }`}>
        {/* Warning Header */}
        <div className="flex items-start gap-4 pb-4 border-b border-rose-500/30">
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-700/60 text-rose-400 text-2xl shrink-0">
            ⚠️
          </div>
          <div>
            <h2 className="text-lg font-bold text-rose-400 flex items-center gap-2">
              High-Risk Major State Transition Detected
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              You are about to change major experience parameters that significantly alter control, AI authority, or match difficulty.
            </p>
          </div>
        </div>

        {/* Risk Breakdown List */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300">
            Identified Major Risk Factors ({riskAssessment.risks.length})
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {riskAssessment.risks.map((risk, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg border border-rose-900/60 bg-rose-950/30 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-rose-200">{risk.dimension} Jump</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide ${
                    risk.severity === 'CRITICAL' ? 'bg-rose-600 text-white animate-pulse' : 'bg-amber-600 text-white'
                  }`}>
                    {risk.severity}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300">
                  <span className="text-slate-400 font-mono">{risk.fromValue}</span>
                  <span className="mx-2 text-rose-400 font-bold">→</span>
                  <span className="text-rose-300 font-bold font-mono">{risk.toValue}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {risk.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Affected Settings Counter & Parameter Diffs */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-400">Total Affected Settings:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-300 font-bold">
              {riskAssessment.affectedSettingsCount} setting{riskAssessment.affectedSettingsCount === 1 ? '' : 's'} modified
            </span>
          </div>

          {riskAssessment.parameterDiffs.length > 0 && (
            <div className="mt-2 text-xs space-y-1 bg-slate-950/50 p-2.5 rounded-lg border border-slate-800 max-h-32 overflow-y-auto">
              <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Parameter Diffs:</span>
              {riskAssessment.parameterDiffs.map(diff => (
                <div key={diff.key} className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">{diff.label}:</span>
                  <span className="font-mono">
                    <span className="text-slate-400">{String(diff.fromValue)}</span>
                    <span className="mx-1 text-slate-500">→</span>
                    <span className="text-amber-300 font-semibold">{String(diff.toValue)}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
          >
            Keep Current Experience
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="w-full sm:w-auto px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-900/50 transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Proceed with High-Risk Transition</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// Card 1: CurrentExperienceSummaryCard
export interface CurrentExperienceSummaryCardProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  isLiveMatch?: boolean;
  isDark?: boolean;
  isRetro?: boolean;
}

export const CurrentExperienceSummaryCard: React.FC<CurrentExperienceSummaryCardProps> = ({
  profile,
  gameSettings,
  isLiveMatch = false,
  isDark = true,
  isRetro = false
}) => {
  const activeProfile = profile || gameSettings?.smartSettingsProfile || createDefaultSmartSettingsProfile();
  const presetId = activeProfile.activePresetId || 'balanced_default';
  const isCustom = Boolean(activeProfile.customOverridesDetected || presetId === 'custom');
  const overridesCount = activeProfile.manualOverrides?.length || (isCustom ? 1 : 0);
  const lockedCount = (activeProfile.lockedSettingKeys?.length || 0) + (activeProfile.lockedCategories?.length || 0);

  const cardBgClass = isRetro
    ? 'bg-amber-900/60 border-amber-700 text-amber-100'
    : isDark
    ? 'bg-slate-800/90 border-slate-700 text-slate-100'
    : 'bg-white border-slate-300 text-slate-900 shadow-xs';

  const autoLabel = activeProfile.automation
    ? String(activeProfile.automation).replace(/_/g, ' ')
    : 'recommendations';
  const aiLabel = activeProfile.aiIntelligence || 'capable';
  const guardianLabel = activeProfile.guardianLevel || (gameSettings?.guardianAiSettings?.protectionLevel || 'major_mistakes').replace(/_/g, ' ');
  const paceLabel = activeProfile.gamePace || 'normal';

  return (
    <div className={`current-experience-summary-card p-4 rounded-xl border space-y-3 ${cardBgClass}`}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-sky-400">📊 Current Profile</span>
          <span className={`px-2 py-0.5 rounded text-xs font-bold font-mono capitalize ${
            isRetro ? 'bg-amber-950 text-amber-300 border border-amber-700' : 'bg-sky-950 text-sky-300 border border-sky-700'
          }`}>
            {presetId.replace(/_/g, ' ')}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
            isCustom ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
          }`}>
            {isCustom ? `Custom (${overridesCount} Overrides)` : 'Preset Enforced'}
          </span>
          {lockedCount > 0 && (
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Locked: {lockedCount} 🔒
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1">
        <div className={`p-2 rounded-lg border ${isRetro ? 'bg-amber-950/80 border-amber-800' : isDark ? 'bg-slate-900/80 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-[10px] uppercase font-semibold text-slate-400">Automation</div>
          <div className="text-xs font-bold text-sky-400 capitalize truncate mt-0.5">{autoLabel}</div>
        </div>
        <div className={`p-2 rounded-lg border ${isRetro ? 'bg-amber-950/80 border-amber-800' : isDark ? 'bg-slate-900/80 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-[10px] uppercase font-semibold text-slate-400">AI Intelligence</div>
          <div className="text-xs font-bold text-amber-400 capitalize truncate mt-0.5">{aiLabel}</div>
        </div>
        <div className={`p-2 rounded-lg border ${isRetro ? 'bg-amber-950/80 border-amber-800' : isDark ? 'bg-slate-900/80 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-[10px] uppercase font-semibold text-slate-400">Guardian AI</div>
          <div className="text-xs font-bold text-emerald-400 capitalize truncate mt-0.5">{guardianLabel}</div>
        </div>
        <div className={`p-2 rounded-lg border ${isRetro ? 'bg-amber-950/80 border-amber-800' : isDark ? 'bg-slate-900/80 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-[10px] uppercase font-semibold text-slate-400">Match Pace</div>
          <div className="text-xs font-bold text-purple-400 capitalize truncate mt-0.5">{paceLabel}</div>
        </div>
      </div>
    </div>
  );
};

// Card 2: ExperienceQuickPresetsCard
export interface ExperienceQuickPresetsCardProps {
  activePresetId?: string;
  onSelectPreset: (presetId: string) => void;
  lockedCategories?: SmartSettingsCategory[];
  lockedSettingKeys?: string[];
  isDark?: boolean;
  isRetro?: boolean;
}

export const ExperienceQuickPresetsCard: React.FC<ExperienceQuickPresetsCardProps> = ({
  activePresetId = 'balanced_default',
  onSelectPreset,
  lockedCategories = [],
  lockedSettingKeys = [],
  isDark = true,
  isRetro = false
}) => {
  const isPresetCategoryLocked = lockedCategories.includes('presets' as SmartSettingsCategory);

  const presets = [
    { id: 'relaxed_explorer', name: 'Relaxed Explorer', icon: '🌿', desc: 'Slower pace, teaching AI, high guidance, full blunder protection.', tag: 'Casual & Learning' },
    { id: 'balanced_strategy', name: 'Balanced Strategy', icon: '⚖️', desc: 'Standard speed, capable AI, smart recommendations & guardrails.', tag: 'Recommended' },
    { id: 'competitive_match', name: 'Competitive', icon: '🏆', desc: 'Normal pace, expert AI, zero cheats, minimal automation.', tag: 'Fair Match' },
    { id: 'hardcore_simulation', name: 'Hardcore', icon: '🔥', desc: 'Fast pace, maximum AI intelligence, zero guidance or protection.', tag: 'Expert Only' },
    { id: 'hands_free_auto', name: 'Hands-Free', icon: '🤖', desc: 'Full auto-play, AI takeover allowed, strong blunder guardian.', tag: 'Automated' }
  ];

  return (
    <div className={`experience-quick-presets-card p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className={`font-bold text-sm flex items-center gap-2 ${
          isRetro ? 'text-amber-300' : isDark ? 'text-sky-400' : 'text-sky-700'
        }`}>
          <span>⚡ Experience Quick Presets</span>
          {isPresetCategoryLocked && <span className="text-xs text-purple-400">🔒 Locked</span>}
        </h3>
        <span className="text-xs text-slate-400">1-Click Configuration</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {presets.map(p => {
          const isSelected = p.id === activePresetId;
          const btnClass = isSelected
            ? isRetro ? 'bg-amber-950 border-amber-400 ring-1 ring-amber-400 text-amber-100' : isDark ? 'bg-sky-950/80 border-sky-400 ring-1 ring-sky-400 text-white' : 'bg-sky-50 border-sky-500 ring-1 ring-sky-500 text-slate-900'
            : isRetro ? 'bg-amber-950/60 border-amber-800 hover:border-amber-600 text-amber-200' : isDark ? 'bg-slate-900/60 border-slate-700 hover:border-slate-500 text-slate-200' : 'bg-slate-50 border-slate-200 hover:border-slate-400 text-slate-800';

          return (
            <button
              key={p.id}
              type="button"
              disabled={isPresetCategoryLocked}
              onClick={() => onSelectPreset(p.id)}
              className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between gap-1.5 ${btnClass} ${isPresetCategoryLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 font-bold text-xs">
                  <span>{p.icon} {p.name}</span>
                  {isSelected && <span className="text-sky-400 font-bold">✓</span>}
                </div>
                <p className="text-[11px] line-clamp-2 mt-1 leading-tight opacity-80">{p.desc}</p>
              </div>
              <div className="text-[10px] font-mono pt-1 border-t border-slate-700/40 opacity-70">
                {p.tag}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// Card 3: AutoModeCard
export interface AutoModeCardProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onChangeAutomation: (level: AutomationPreference) => void;
  onChangeAutonomyLevel?: (level: AutonomyLevel) => void;
  onChangePrimaryGoal?: (goal: AutoModePrimaryGoalId) => void;
  onToggleAutoMode?: (enabled: boolean) => void;
  onOpenAdvancedAutoMode?: () => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export const AutoModeCard: React.FC<AutoModeCardProps> = ({
  profile,
  gameSettings,
  onChangeAutomation,
  onChangeAutonomyLevel,
  onChangePrimaryGoal,
  onToggleAutoMode,
  onOpenAdvancedAutoMode,
  isDark = true,
  isRetro = false
}) => {
  const currentAuto = profile?.automation || 'recommendations';
  const isLocked = (profile?.lockedSettingKeys || []).includes('automation') || (profile?.lockedCategories || []).includes('automation');

  const authority = resolveEffectiveAutonomyAuthority(gameSettings, profile);
  const currentAutonomyLevel: AutonomyLevel = authority.level;
  const masterEnabled = authority.masterEnabled;

  const goalFromProps = (gameSettings?.autoModeSettings as any)?.primaryGoal || (profile as any)?.autoModePrimaryGoal || 'balanced_strategy';
  const [selectedGoalId, setSelectedGoalId] = safeUseState<AutoModePrimaryGoalId>(goalFromProps);

  safeUseEffect(() => {
    if (goalFromProps && goalFromProps !== selectedGoalId) {
      setSelectedGoalId(goalFromProps);
    }
  }, [goalFromProps]);

  const activeGoal = AUTO_MODE_PRIMARY_GOALS[selectedGoalId] || AUTO_MODE_PRIMARY_GOALS['balanced_strategy'];

  // Status Badge Logic
  let statusBadge = { label: '🟢 Active', colorClass: 'bg-emerald-950/80 border-emerald-800 text-emerald-300' };
  if (!masterEnabled || currentAutonomyLevel === 'off') {
    statusBadge = { label: '🔴 Disabled', colorClass: 'bg-rose-950/80 border-rose-800 text-rose-300' };
  } else if (authority.sourceConflictResolved || (authority.conflictDetails || []).length > 0) {
    statusBadge = { label: '⚠️ Conflict', colorClass: 'bg-amber-950/80 border-amber-800 text-amber-300' };
  } else if (currentAutonomyLevel === 'observe') {
    statusBadge = { label: '⏸️ Paused', colorClass: 'bg-slate-900/80 border-slate-700 text-slate-300' };
  }

  const levels: { level: AutonomyLevel; label: string; legacyAuto: AutomationPreference; desc: string }[] = [
    { level: 'off', label: 'Off', legacyAuto: 'manual', desc: 'Manual control' },
    { level: 'observe', label: 'Observe', legacyAuto: 'recommendations', desc: 'Monitor & logs' },
    { level: 'recommend', label: 'Recommend', legacyAuto: 'recommendations', desc: 'Action hints' },
    { level: 'assist', label: 'Assist', legacyAuto: 'assisted', desc: 'Routine helper' },
    { level: 'supervised_auto', label: 'Supervised Auto', legacyAuto: 'mostly_automatic', desc: 'Bounded execution' },
    { level: 'full_auto', label: 'Full Auto', legacyAuto: 'mostly_automatic', desc: 'Hands-free' }
  ];

  const handleLevelSelect = (lvl: AutonomyLevel, legacyAuto: AutomationPreference) => {
    if (isLocked) return;
    if (onChangeAutonomyLevel) {
      onChangeAutonomyLevel(lvl);
    } else {
      onChangeAutomation(legacyAuto);
    }
  };

  const handleMasterToggle = () => {
    if (isLocked) return;
    const newMasterState = !masterEnabled;
    if (onToggleAutoMode) {
      onToggleAutoMode(newMasterState);
    } else {
      if (!newMasterState) {
        handleLevelSelect('off', 'manual');
      } else {
        handleLevelSelect('recommend', 'recommendations');
      }
    }
  };

  const handleGoalChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const goalId = e.target.value as AutoModePrimaryGoalId;
    setSelectedGoalId(goalId);
    if (onChangePrimaryGoal) {
      onChangePrimaryGoal(goalId);
    }
  };

  // Live Plan telemetry summary
  const livePlan = (gameSettings?.autoModeSettings as any)?.activePlan as AutoModePlan | undefined;
  const planStatus = livePlan?.status || (masterEnabled && currentAutonomyLevel !== 'off' ? 'active' : 'idle');
  const confidenceScore = livePlan?.confidenceScore ?? (masterEnabled ? 88 : 0);
  const currentStep = livePlan?.steps?.[livePlan.currentStepIndex || 0];

  return (
    <div className={`auto-mode-card p-4 rounded-xl border space-y-3.5 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      {/* Header: Title, Status Badge, Master On/Off Toggle */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-sm flex items-center gap-2 text-cyan-400">
            <span>🤖 Auto Mode 2.0</span>
            {isLocked && <span className="text-xs text-purple-400">🔒 Locked</span>}
          </h3>
          <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${statusBadge.colorClass}`}>
            {statusBadge.label}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Master Switch:</span>
          <button
            type="button"
            disabled={isLocked}
            onClick={handleMasterToggle}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
              masterEnabled
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-sm'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600'
            } ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {masterEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* 6 Autonomy Level Selector Button Group */}
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Autonomy Level:</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
          {levels.map(lvl => {
            const isSelected = currentAutonomyLevel === lvl.level;
            return (
              <button
                key={lvl.level}
                type="button"
                disabled={isLocked}
                onClick={() => handleLevelSelect(lvl.level, lvl.legacyAuto)}
                className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-950 border-cyan-500 text-cyan-200 ring-1 ring-cyan-500 font-bold shadow-xs'
                    : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                } ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="text-xs font-semibold">{lvl.label}</div>
                <div className="text-[10px] opacity-75 mt-0.5 truncate">{lvl.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 10 Primary Goals Selector Dropdown */}
      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
          <span>Primary Strategic Goal:</span>
          <span className="text-[11px] text-cyan-300 font-normal">{activeGoal.icon} {activeGoal.label}</span>
        </label>
        <select
          value={activeGoal.id}
          disabled={isLocked}
          onChange={handleGoalChange}
          className={`w-full text-xs p-2 rounded-lg border bg-slate-900 text-slate-100 border-slate-700 focus:border-cyan-500 focus:outline-none cursor-pointer ${
            isLocked ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {Object.values(AUTO_MODE_PRIMARY_GOALS).map(g => (
            <option key={g.id} value={g.id}>
              {g.icon} {g.label} — {g.description}
            </option>
          ))}
        </select>
      </div>

      {/* Compact Live Plan Display */}
      <div className={`p-2.5 rounded-lg border space-y-1.5 ${isDark ? 'bg-slate-900/80 border-slate-700/80' : 'bg-slate-50 border-slate-200'}`}>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-medium">
            <span>📋 Live Plan:</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
              planStatus === 'active' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
              planStatus === 'replanning' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
              'bg-slate-800 text-slate-400 border border-slate-700'
            }`}>
              {planStatus}
            </span>
          </div>
          {confidenceScore > 0 && (
            <span className="text-[11px] font-mono text-cyan-300 font-semibold">
              {confidenceScore}% confidence
            </span>
          )}
        </div>
        <div className="text-[11px] text-slate-300 truncate">
          {currentStep ? (
            <span>Step {(livePlan?.currentStepIndex || 0) + 1}/{livePlan?.steps.length || 1}: {currentStep.title}</span>
          ) : (
            <span className="opacity-70 italic">Goal: {activeGoal.label} ({activeGoal.description})</span>
          )}
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-700/50">
        <span className="text-slate-400 text-[11px]">
          Authority: {authority.effectivePermissionMode}
        </span>
        {onOpenAdvancedAutoMode && (
          <button
            type="button"
            onClick={onOpenAdvancedAutoMode}
            className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Advanced Auto Mode Settings</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};

// Card 4: CoPilotAiCard
export interface CoPilotAiCardProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onChangeCoPilotMode: (mode: string) => void;
  onOpenAdvancedCoPilot?: () => void;
  selectedMode?: string;
  isDark?: boolean;
  isRetro?: boolean;
}

export const CoPilotAiCard: React.FC<CoPilotAiCardProps> = ({
  profile,
  gameSettings,
  onChangeCoPilotMode,
  onOpenAdvancedCoPilot,
  selectedMode = 'standard',
  isDark = true,
  isRetro = false
}) => {
  const isAiVsAi = selectedMode === 'team_ai_vs_ai';
  const currentMode = profile.coPilotMode || 'advisor';
  const isLocked = (profile.lockedSettingKeys || []).includes('coPilot') || (profile.lockedCategories || []).includes('copilot');

  const modes = [
    { value: 'off', label: 'Manual', desc: 'You play everything' },
    { value: 'advisor', label: 'Advisor', desc: 'Recommends only' },
    { value: 'active_assistant', label: 'Assistant', desc: 'Asks before acting' },
    { value: 'takeover_requested', label: 'Rescue', desc: '1-click / emergency takeover' },
    { value: 'autonomous_takeover', label: 'Autonomous', desc: 'Plays after Start' }
  ];

  return (
    <div className={`copilot-ai-card p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm flex items-center gap-2 text-indigo-400">
          <span>🧠 Co-Pilot AI (Human Assistant)</span>
          {isLocked && <span className="text-xs text-purple-400">🔒 Locked</span>}
        </h3>
        <span className="text-xs px-2 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-indigo-300 capitalize font-mono">
          {String(currentMode).replace(/_/g, ' ')}
        </span>
      </div>

      {isAiVsAi && (
        <div className="p-2 rounded bg-amber-950/70 border border-amber-800 text-amber-300 text-xs flex items-center gap-2">
          <span>⚠️</span>
          <span>Human Co-Pilot is non-applicable in AI-vs-AI mode (all actors are AI controlled).</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {modes.map(m => {
          const isSelected = currentMode === m.value;
          return (
            <button
              key={m.value}
              type="button"
              disabled={isAiVsAi || isLocked}
              onClick={() => onChangeCoPilotMode(m.value)}
              className={`p-2 rounded-lg border text-center transition-all ${
                isSelected
                  ? 'bg-indigo-950 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500 font-bold'
                  : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
              } ${(isAiVsAi || isLocked) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="text-xs font-semibold">{m.label}</div>
              <div className="text-[10px] opacity-75 mt-0.5">{m.desc}</div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-700/50">
        <span className="text-slate-400">Spending Cap: $2,500/action • Min Reserve: $250</span>
        {onOpenAdvancedCoPilot && (
          <button
            type="button"
            onClick={onOpenAdvancedCoPilot}
            className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition-colors"
          >
            <span>Advanced Co-Pilot Settings</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};

// Card 5: GuardianAiCard
export interface GuardianAiCardProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onChangeGuardianLevel: (level: string) => void;
  onOpenAdvancedGuardian?: () => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export const GuardianAiCard: React.FC<GuardianAiCardProps> = ({
  profile,
  gameSettings,
  onChangeGuardianLevel,
  onOpenAdvancedGuardian,
  isDark = true,
  isRetro = false
}) => {
  const currentLevel = profile.guardianLevel || 'major_mistakes';
  const isLocked = (profile.lockedSettingKeys || []).includes('guardian') || (profile.lockedCategories || []).includes('guardian');

  const levels = [
    { value: 'off', label: 'Off', desc: 'No blunder check' },
    { value: 'critical_only', label: 'Critical Only', desc: 'Catastrophes only' },
    { value: 'major_mistakes', label: 'Important', desc: 'Major blunders' },
    { value: 'strong_protection', label: 'Strong', desc: 'Moderate mistakes' },
    { value: 'maximum_protection', label: 'Maximum', desc: 'Strict guardrails' }
  ];

  return (
    <div className={`guardian-ai-card p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm flex items-center gap-2 text-emerald-400">
          <span>🛡️ Guardian AI (Blunder Guardrails)</span>
          {isLocked && <span className="text-xs text-purple-400">🔒 Locked</span>}
        </h3>
        <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-300 capitalize font-mono">
          {String(currentLevel).replace(/_/g, ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {levels.map(lvl => {
          const isSelected = currentLevel === lvl.value;
          return (
            <button
              key={lvl.value}
              type="button"
              disabled={isLocked}
              onClick={() => onChangeGuardianLevel(lvl.value)}
              className={`p-2 rounded-lg border text-center transition-all ${
                isSelected
                  ? 'bg-emerald-950 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500 font-bold'
                  : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
              } ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="text-xs font-semibold">{lvl.label}</div>
              <div className="text-[10px] opacity-75 mt-0.5">{lvl.desc}</div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-700/50">
        <span className="text-slate-400">Evaluators Active: 4 • Blunders Intercepted: 0</span>
        {onOpenAdvancedGuardian && (
          <button
            type="button"
            onClick={onOpenAdvancedGuardian}
            className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 transition-colors"
          >
            <span>Advanced Guardian Settings</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};

// Card 6: RivalAiChallengeFairnessCard
export interface RivalAiChallengeFairnessCardProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onChangeIntelligence: (level: AiIntelligencePreference) => void;
  onChangeBehavior?: (behavior: string) => void;
  onChangeFairness: (fairness: AiFairnessPreference) => void;
  onOpenAdvancedRivalAi?: () => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export const RivalAiChallengeFairnessCard: React.FC<RivalAiChallengeFairnessCardProps> = ({
  profile,
  gameSettings,
  onChangeIntelligence,
  onChangeBehavior,
  onChangeFairness,
  onOpenAdvancedRivalAi,
  isDark = true,
  isRetro = false
}) => {
  const intel = profile.aiIntelligence || 'capable';
  const fairness = profile.aiFairness || 'smarter_decisions_only';
  const isLocked = (profile.lockedSettingKeys || []).includes('aiIntelligence') || (profile.lockedCategories || []).includes('rival_ai');

  const intelOptions: AiIntelligencePreference[] = ['casual', 'capable', 'advanced', 'expert', 'maximum'];
  const fairnessOptions: { value: AiFairnessPreference; label: string }[] = [
    { value: 'strictly_equal', label: 'Strictly Fair (0 Cheats)' },
    { value: 'smarter_decisions_only', label: 'Smarter Decisions Only' },
    { value: 'limited_adaptation', label: 'Adaptive Balancing' },
    { value: 'fully_adaptive', label: 'Fully Adaptive' }
  ];

  return (
    <div className={`rival-ai-card p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm flex items-center gap-2 text-rose-400">
          <span>⚔️ Rival AI Challenge & Fairness</span>
          {isLocked && <span className="text-xs text-purple-400">🔒 Locked</span>}
        </h3>
        <span className="text-xs px-2 py-0.5 rounded bg-rose-950 border border-rose-800 text-rose-300 capitalize font-mono">
          {intel} • {fairness.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="space-y-2">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">AI Intelligence Level</label>
          <div className="grid grid-cols-5 gap-1.5">
            {intelOptions.map(opt => (
              <button
                key={opt}
                type="button"
                disabled={isLocked}
                onClick={() => onChangeIntelligence(opt)}
                className={`py-1 px-2 rounded border text-xs text-center capitalize transition-all ${
                  intel === opt
                    ? 'bg-rose-950 border-rose-500 text-rose-200 font-bold ring-1 ring-rose-500'
                    : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">AI Fairness Policy</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {fairnessOptions.map(f => (
              <button
                key={f.value}
                type="button"
                disabled={isLocked}
                onClick={() => onChangeFairness(f.value)}
                className={`py-1 px-2 rounded border text-xs text-center transition-all ${
                  fairness === f.value
                    ? 'bg-rose-950 border-rose-500 text-rose-200 font-bold ring-1 ring-rose-500'
                    : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-700/50">
        <span className="text-slate-400">Zero-cheat enforcement active for strictly equal & smarter decisions</span>
        {onOpenAdvancedRivalAi && (
          <button
            type="button"
            onClick={onOpenAdvancedRivalAi}
            className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 transition-colors"
          >
            <span>Advanced Rival AI Settings</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};

// Card 7: TeamAiCard
export interface TeamAiCardProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onChangeTeamCoordination: (coordination: TeamCoordinationPreference) => void;
  onOpenAdvancedTeamAi?: () => void;
  isTeamMode?: boolean;
  isDark?: boolean;
  isRetro?: boolean;
}

export const TeamAiCard: React.FC<TeamAiCardProps> = ({
  profile,
  gameSettings,
  onChangeTeamCoordination,
  onOpenAdvancedTeamAi,
  isTeamMode = true,
  isDark = true,
  isRetro = false
}) => {
  const currentCoord = profile.teamCoordination || 'cooperative';
  const isLocked = (profile.lockedSettingKeys || []).includes('teamCoordination') || (profile.lockedCategories || []).includes('team_ai');

  const modes: { value: TeamCoordinationPreference; label: string; desc: string }[] = [
    { value: 'independent', label: 'Independent', desc: 'Autonomous squads' },
    { value: 'cooperative', label: 'Cooperative', desc: 'Shared targets' },
    { value: 'highly_coordinated', label: 'Coordinated', desc: 'Combined tactics' },
    { value: 'central_command', label: 'Central Cmd', desc: 'Focused strategy' },
    { value: 'synergistic' as any, label: 'Synergistic', desc: 'Optimal multipliers' }
  ];

  return (
    <div className={`team-ai-card p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm flex items-center gap-2 text-teal-400">
          <span>👥 Team AI & Coordination</span>
          {isLocked && <span className="text-xs text-purple-400">🔒 Locked</span>}
        </h3>
        <span className="text-xs px-2 py-0.5 rounded bg-teal-950 border border-teal-800 text-teal-300 capitalize font-mono">
          {String(currentCoord).replace(/_/g, ' ')}
        </span>
      </div>

      {!isTeamMode && (
        <div className="p-2 rounded bg-amber-950/70 border border-amber-800 text-amber-300 text-xs flex items-center gap-2">
          <span>⚠️</span>
          <span>Team AI settings are inactive outside Team Mode (Free-For-All / Single-Player match active).</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {modes.map(m => {
          const isSelected = currentCoord === m.value;
          return (
            <button
              key={m.value}
              type="button"
              disabled={!isTeamMode || isLocked}
              onClick={() => onChangeTeamCoordination(m.value)}
              className={`p-2 rounded-lg border text-center transition-all ${
                isSelected
                  ? 'bg-teal-950 border-teal-500 text-teal-200 ring-1 ring-teal-500 font-bold'
                  : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
              } ${(!isTeamMode || isLocked) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="text-xs font-semibold">{m.label}</div>
              <div className="text-[10px] opacity-75 mt-0.5">{m.desc}</div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-700/50">
        <span className="text-slate-400">Squad directives & teammate liquidity sync enabled</span>
        {onOpenAdvancedTeamAi && (
          <button
            type="button"
            onClick={onOpenAdvancedTeamAi}
            className="text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1 transition-colors"
          >
            <span>Advanced Team AI Settings</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};

// Card 8: PaceRandomnessGuidanceComplexityCard
export interface PaceRandomnessGuidanceComplexityCardProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onChangePace: (pace: GamePacePreference) => void;
  onChangeRandomness: (randomness: RandomnessPreference) => void;
  onChangeGuidance: (guidance: GuidancePreference) => void;
  onChangeComplexity: (complexity: GameComplexityPreference) => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export const PaceRandomnessGuidanceComplexityCard: React.FC<PaceRandomnessGuidanceComplexityCardProps> = ({
  profile,
  gameSettings,
  onChangePace,
  onChangeRandomness,
  onChangeGuidance,
  onChangeComplexity,
  isDark = true,
  isRetro = false
}) => {
  const lockedKeys = profile.lockedSettingKeys || [];

  return (
    <div className={`pace-modifiers-card p-4 rounded-xl border space-y-4 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <h3 className="font-bold text-sm text-sky-400 flex items-center gap-2">
        <span>⏱️ Pace, Randomness, Guidance & Complexity</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Match Pace */}
        <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-700 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-200">
            <span>Match Pace</span>
            {lockedKeys.includes('gamePace') && <span>🔒</span>}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[
              { value: 'fast', label: 'Fast' },
              { value: 'normal', label: 'Normal' },
              { value: 'long_strategic', label: 'Strategic' }
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                disabled={lockedKeys.includes('gamePace')}
                onClick={() => onChangePace(opt.value as GamePacePreference)}
                className={`py-1 px-1.5 rounded border text-[11px] font-semibold text-center transition-all ${
                  profile.gamePace === opt.value
                    ? 'bg-purple-950 border-purple-500 text-purple-200 font-bold ring-1 ring-purple-500'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Randomness */}
        <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-700 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-200">
            <span>Randomness (RNG)</span>
            {lockedKeys.includes('randomness') && <span>🔒</span>}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[
              { value: 'predictable', label: 'Low' },
              { value: 'balanced', label: 'Bal' },
              { value: 'unpredictable', label: 'High' },
              { value: 'chaotic', label: 'Chaos' }
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                disabled={lockedKeys.includes('randomness')}
                onClick={() => onChangeRandomness(opt.value as RandomnessPreference)}
                className={`py-1 px-1 rounded border text-[10px] font-semibold text-center transition-all ${
                  profile.randomness === opt.value
                    ? 'bg-amber-950 border-amber-500 text-amber-200 font-bold ring-1 ring-amber-500'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Guidance */}
        <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-700 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-200">
            <span>Guidance Level</span>
            {lockedKeys.includes('guidance') && <span>🔒</span>}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[
              { value: 'minimal', label: 'Min' },
              { value: 'important_only', label: 'Major' },
              { value: 'guided', label: 'Guide' },
              { value: 'teaching', label: 'Teach' }
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                disabled={lockedKeys.includes('guidance')}
                onClick={() => onChangeGuidance(opt.value as GuidancePreference)}
                className={`py-1 px-1 rounded border text-[10px] font-semibold text-center transition-all ${
                  profile.guidance === opt.value
                    ? 'bg-sky-950 border-sky-500 text-sky-200 font-bold ring-1 ring-sky-500'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Complexity */}
        <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-700 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-200">
            <span>Complexity</span>
            {lockedKeys.includes('complexity') && <span>🔒</span>}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[
              { value: 'simple', label: 'Simple' },
              { value: 'guided', label: 'Guide' },
              { value: 'detailed', label: 'Detail' },
              { value: 'full_simulation', label: 'Full' }
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                disabled={lockedKeys.includes('complexity')}
                onClick={() => onChangeComplexity(opt.value as GameComplexityPreference)}
                className={`py-1 px-1 rounded border text-[10px] font-semibold text-center transition-all ${
                  profile.complexity === opt.value
                    ? 'bg-emerald-950 border-emerald-500 text-emerald-200 font-bold ring-1 ring-emerald-500'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Card 9: NaturalLanguageIntentBox
export interface NaturalLanguageIntentBoxProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onApplyIntent: (intent: ParsedGameExperienceIntent | string) => void;
  onApplyPlan?: (plan: SmartSettingsPlan) => void;
  lastTransaction?: SmartSettingsTransaction;
  onUndoTransaction?: (tx: SmartSettingsTransaction) => void;
  isLiveMatch?: boolean;
  isDark?: boolean;
  isRetro?: boolean;
}

export const NaturalLanguageIntentBox: React.FC<NaturalLanguageIntentBoxProps> = ({
  profile,
  gameSettings,
  onApplyIntent,
  onApplyPlan,
  lastTransaction,
  onUndoTransaction,
  isLiveMatch = false,
  isDark = true,
  isRetro = false
}) => {
  return (
    <div className={`natural-language-intent-card p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-sky-400 flex items-center gap-2">
          <span>💬 Natural Language Intent Director</span>
        </h3>
        <span className="text-xs text-slate-400">AST Multi-Clause Parser</span>
      </div>

      <NaturalLanguageIntentUIComponent
        onApplyIntent={intent => {
          onApplyIntent(intent);
          if (onApplyPlan && typeof generateSmartSettingsPlan === 'function') {
            const plan = generateSmartSettingsPlan(
              typeof intent === 'string' ? intent : intent.text,
              gameSettings,
              isLiveMatch
            );
            onApplyPlan(plan);
          }
        }}
        isDark={isDark}
        isRetro={isRetro}
      />
    </div>
  );
};

// Card 10: ContextualAdvancedSettingsEntryPointsCard
export interface ContextualAdvancedSettingsEntryPointsCardProps {
  onNavigateToSection: (tab: string, section?: string) => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export const ContextualAdvancedSettingsEntryPointsCard: React.FC<ContextualAdvancedSettingsEntryPointsCardProps> = ({
  onNavigateToSection,
  isDark = true,
  isRetro = false
}) => {
  const entryPoints = [
    { label: '✨ Ask Game AI', tab: 'interfaceAcc', section: 'interface.aiAssistants' },
    { label: '🤖 Auto Mode', tab: 'aiTeams', section: 'aiTeams.coPilot' },
    { label: '🧠 Co-Pilot AI', tab: 'aiTeams', section: 'aiTeams.coPilot' },
    { label: '🛡️ Guardian AI', tab: 'aiTeams', section: 'aiTeams.coPilot' },
    { label: '⚔️ Rival AI', tab: 'aiTeams', section: 'aiTeams.difficulty' },
    { label: '👥 Team AI', tab: 'aiTeams', section: 'aiTeams.teamMode' },
    { label: '📊 Economy', tab: 'gameplay', section: 'gameplay.economy' },
    { label: '📜 Turn Structure', tab: 'gameplay', section: 'gameplay.turnStructure' },
    { label: '🗺️ Presets', tab: 'gameplay', section: 'gameplay.experiencePresets' }
  ];

  return (
    <div className={`advanced-entry-points-card p-4 rounded-xl border space-y-3 ${
      isRetro ? 'bg-amber-900/60 border-amber-700 text-amber-100' : isDark ? 'bg-slate-800/90 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-sky-400 flex items-center gap-2">
          <span>⚙️ Contextual Advanced Settings Entry Points</span>
        </h3>
        <span className="text-xs text-slate-400">Direct Navigation</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {entryPoints.map(ep => (
          <button
            key={ep.label}
            type="button"
            onClick={() => onNavigateToSection(ep.tab, ep.section)}
            className="p-2.5 rounded-lg border border-slate-700 bg-slate-900/80 hover:bg-slate-800 hover:border-sky-500 text-slate-200 text-xs font-semibold flex items-center justify-between transition-all group cursor-pointer"
          >
            <span>{ep.label}</span>
            <span className="text-sky-400 group-hover:translate-x-0.5 transition-transform">→</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// Card 3.5: AskGameAiCard
export interface AskGameAiCardProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onToggleAskGameAi?: (enabled: boolean) => void;
  onOpenAskGame?: () => void;
  onNavigateToSection?: (tab: string, section?: string) => void;
  askAI?: {
    toggleDrawer?: () => void;
    isOpen?: boolean;
    submitQuery?: (query: string) => Promise<any>;
  };
  isDark?: boolean;
  isRetro?: boolean;
}

export const AskGameAiCard: React.FC<AskGameAiCardProps> = ({
  profile,
  gameSettings,
  onToggleAskGameAi,
  onOpenAskGame,
  onNavigateToSection,
  askAI,
  isDark = true,
  isRetro = false
}) => {
  const isEnabled = Boolean(gameSettings?.askGameAiUiEnabled ?? profile?.askGameAiUiEnabled ?? false);
  const isLocked = (profile?.lockedSettingKeys || []).includes('askGameAiUiEnabled') || (profile?.lockedCategories || []).includes('interface' as any);
  const guidance = profile?.guidance || 'guided';

  const isTeachingOrGuided = guidance === 'teaching' || guidance === 'guided';
  const isMinimal = guidance === 'minimal';

  const samplePrompts = isMinimal
    ? ["Best move?", "Economy check", "Rival strategy"]
    : isTeachingOrGuided
    ? [
        "What's my best move?",
        "Diagnose economy & cashflow",
        "Explain rival AI strategy",
        "How do I optimize turn actions?",
        "What risks should I watch out for?"
      ]
    : [
        "What's my best move?",
        "Diagnose economy & cashflow",
        "Explain rival AI strategy"
      ];

  const handleOpenDrawer = () => {
    if (onOpenAskGame) {
      onOpenAskGame();
    } else if (askAI?.toggleDrawer) {
      askAI.toggleDrawer();
    }
  };

  const handlePromptClick = (promptText: string) => {
    handleOpenDrawer();
    if (askAI?.submitQuery) {
      askAI.submitQuery(promptText).catch(() => {});
    }
  };

  const handleNavToAdvanced = () => {
    if (onNavigateToSection) {
      onNavigateToSection('interfaceAcc', 'interface.aiAssistants');
    }
  };

  return (
    <div className={`ask-game-ai-card p-4 rounded-xl border space-y-3 ${
      isRetro
        ? 'bg-amber-900/60 border-amber-700 text-amber-100'
        : isDark
        ? 'bg-slate-800/90 border-slate-700 text-slate-100'
        : 'bg-white border-slate-300 text-slate-900 shadow-xs'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm flex items-center gap-2 text-sky-400">
          <span>✨ Ask the Game AI</span>
          {isLocked && <span className="text-xs text-purple-400">🔒 Locked</span>}
          {isTeachingOrGuided && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950/80 border border-sky-700 text-sky-300 font-medium">
              🎓 {guidance === 'teaching' ? 'Teaching Guidance' : 'Guided Assistance'}
            </span>
          )}
        </h3>
        <button
          type="button"
          disabled={isLocked}
          onClick={() => {
            if (onToggleAskGameAi) {
              onToggleAskGameAi(!isEnabled);
            }
          }}
          className={`px-3 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
            isEnabled
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
          } ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {isEnabled ? (
        <div className="space-y-3">
          <p className="text-xs text-slate-300 leading-relaxed">
            Interactive natural language assistant drawer powered by grounded game tools & evidence engine.
            Ask questions anytime without giving away turn control or automation authority.
          </p>

          <div className="flex items-center gap-2 flex-wrap pt-1">
            <button
              type="button"
              onClick={handleOpenDrawer}
              className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Open Ask the Game AI</span>
              <span>→</span>
            </button>

            <span className="px-2 py-1 rounded bg-slate-900/80 border border-slate-700 text-[11px] font-mono text-slate-300">
              <kbd className="font-bold">Ctrl/Cmd + K</kbd>
            </span>
          </div>

          <div className="pt-2 border-t border-slate-700/50 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-400">Sample Prompts:</div>
            <div className="flex flex-wrap gap-1.5">
              {samplePrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePromptClick(prompt)}
                  className="px-2.5 py-1 rounded-md bg-slate-900/70 hover:bg-sky-950 border border-slate-700 hover:border-sky-500 text-sky-300 text-[11px] transition-colors cursor-pointer text-left"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-slate-400 leading-relaxed">
            Ask the Game AI is hidden. Enabling it reveals the floating assistant drawer and hotkey without granting turn control, auto-spending, or automation authority.
          </p>
          <div className="p-2 rounded bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <span>🛡️</span>
            <span>Strict Authority Boundary: Safe read-only AI guidance only. Zero auto-play authority.</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-700/50">
        <span className="text-slate-400 text-[11px]">
          {isEnabled ? 'Floating Drawer & Hotkey Ready' : 'Assistant Drawer Hidden'}
        </span>
        <button
          type="button"
          onClick={handleNavToAdvanced}
          className="text-sky-400 hover:text-sky-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>Advanced Ask Game AI Settings</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
};

// GameExperienceDirectorPanel
export interface GameExperienceDirectorPanelProps {
  profile: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onUpdateProfile?: (profile: SmartSettingsProfile) => void;
  onApplyPlan?: (plan: SmartSettingsPlan) => void;
  onNavigateToSection?: (tab: string, section?: string) => void;
  onToggleAskGameAi?: (enabled: boolean) => void;
  onOpenAskGame?: () => void;
  askAI?: any;
  isLiveMatch?: boolean;
  isDark?: boolean;
  isRetro?: boolean;
}

export const GameExperienceDirectorPanel: React.FC<GameExperienceDirectorPanelProps> = ({
  profile,
  gameSettings,
  onUpdateProfile,
  onApplyPlan,
  onNavigateToSection,
  onToggleAskGameAi,
  onOpenAskGame,
  askAI,
  isLiveMatch = false,
  isDark = true,
  isRetro = false
}) => {
  const handleToggleAskGameAi = (enabled: boolean) => {
    if (onToggleAskGameAi) {
      onToggleAskGameAi(enabled);
    }
    handleUpdate({ askGameAiUiEnabled: enabled });
  };
  const currentProfile = profile || gameSettings?.smartSettingsProfile || createDefaultSmartSettingsProfile();
  const selectedMode = gameSettings ? (gameSettings as any).selectedMode || 'standard' : 'standard';
  const isTeamMode = isTeamModeSelection(selectedMode);

  const [pendingProfile, setPendingProfile] = safeUseState<SmartSettingsProfile | null>(null);
  const [pendingPlan, setPendingPlan] = safeUseState<SmartSettingsPlan | null>(null);
  const [pendingRiskAssessment, setPendingRiskAssessment] = safeUseState<TransitionRiskAssessment | null>(null);
  const [isTransitionModalOpen, setIsTransitionModalOpen] = safeUseState<boolean>(false);

  const applyProposedProfileAndPlan = (targetProfile: SmartSettingsProfile, extraChanges?: SmartSettingsChange[]) => {
    const plan = typeof generateSmartSettingsPlan === 'function' ? generateSmartSettingsPlan(targetProfile, gameSettings, isLiveMatch) : null;
    if (plan && extraChanges?.length) {
      for (const change of extraChanges) {
        if (!plan.changes.some(c => c.settingKey === change.settingKey && c.proposedValue === change.proposedValue)) {
          plan.changes.push(change);
        }
      }
    }
    const risk = evaluateTransitionRisk(currentProfile, targetProfile, plan || undefined);

    if (risk.isHighRisk) {
      const slimmed = slimHighRiskTransitionPlan(plan, targetProfile, risk.risks);
      setPendingProfile(targetProfile);
      setPendingPlan(slimmed);
      setPendingRiskAssessment({
        ...risk,
        affectedSettingsCount: slimmed?.changes?.length ?? risk.affectedSettingsCount
      });
      setIsTransitionModalOpen(true);
    } else {
      if (onUpdateProfile) onUpdateProfile(targetProfile);
      if (onApplyPlan && plan) onApplyPlan(plan);
    }
  };

  const handleConfirmTransition = () => {
    const profileToApply = pendingProfile;
    const planToApply = pendingPlan;
    const risksToApply = pendingRiskAssessment?.risks;
    setPendingProfile(null);
    setPendingPlan(null);
    setPendingRiskAssessment(null);
    setIsTransitionModalOpen(false);
    try {
      const slimmed = slimHighRiskTransitionPlan(planToApply, profileToApply, risksToApply);
      if (slimmed && onApplyPlan) {
        onApplyPlan(slimmed);
      } else if (profileToApply && onUpdateProfile) {
        onUpdateProfile(profileToApply);
      }
    } catch (err) {
      console.error('[MajorTransition] Failed to apply high-risk settings transition', err);
    }
  };

  const handleCancelTransition = () => {
    setPendingProfile(null);
    setPendingPlan(null);
    setPendingRiskAssessment(null);
    setIsTransitionModalOpen(false);
  };

  const handleUpdate = (updater: Partial<SmartSettingsProfile>) => {
    const updated: SmartSettingsProfile = {
      ...currentProfile,
      ...updater,
      experienceStyle: 'custom',
      customOverridesDetected: true,
      activePresetId: 'custom'
    };
    applyProposedProfileAndPlan(updated);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = typeof getPresetById === 'function' ? getPresetById(presetId) : undefined;
    const updated: SmartSettingsProfile = preset
      ? { ...preset.profile, activePresetId: presetId }
      : { ...currentProfile, activePresetId: presetId };
    applyProposedProfileAndPlan(updated);
  };

  const handleNav = (tab: string, section?: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(tab, section);
    }
  };

  return (
    <div className="game-experience-director-panel space-y-4 sm:space-y-6">
      <MajorTransitionConfirmationModal
        isOpen={isTransitionModalOpen}
        riskAssessment={pendingRiskAssessment}
        pendingProfile={pendingProfile}
        pendingPlan={pendingPlan}
        onConfirm={handleConfirmTransition}
        onCancel={handleCancelTransition}
        isDark={isDark}
        isRetro={isRetro}
      />

      {/* Row 1: Summary (Card 1) & Presets (Card 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          <CurrentExperienceSummaryCard
            profile={currentProfile}
            gameSettings={gameSettings}
            isLiveMatch={isLiveMatch}
            isDark={isDark}
            isRetro={isRetro}
          />
        </div>
        <div className="lg:col-span-2">
          <ExperienceQuickPresetsCard
            activePresetId={currentProfile.activePresetId}
            onSelectPreset={handleSelectPreset}
            lockedCategories={currentProfile.lockedCategories}
            lockedSettingKeys={currentProfile.lockedSettingKeys}
            isDark={isDark}
            isRetro={isRetro}
          />
        </div>
      </div>

      <div className={`p-4 rounded-xl border ${isRetro ? 'bg-amber-900/60 border-amber-700' : isDark ? 'bg-slate-800/90 border-slate-700' : 'bg-white border-slate-300'}`}>
        <div className="font-bold text-sm mb-1">Game Assistant</div>
        <div className="text-xs opacity-75 mb-3">One control for recommendations, warnings, and turn help. Advanced Co-Pilot, Guardian, and Auto Mode stay below.</div>
        <div className="flex flex-wrap gap-2">
          {(['off', 'guide', 'assist', 'copilot', 'autonomous'] as AssistanceLevel[]).map(level => {
            const current = mapAssistanceLevelFromProfile(currentProfile, gameSettings);
            return (
              <button
                key={level}
                type="button"
                onClick={() => {
                  const next = applyAssistanceLevelToProfile(currentProfile, level);
                  applyProposedProfileAndPlan(next);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                  current === level ? 'bg-indigo-700 border-indigo-400 text-white' : 'border-slate-600 opacity-80'
                }`}
              >
                {ASSISTANCE_LEVEL_LABELS[level]}
              </button>
            );
          })}
        </div>
        <div className="text-[11px] mt-2 opacity-70">{ASSISTANCE_LEVEL_BLURBS[mapAssistanceLevelFromProfile(currentProfile, gameSettings)]}</div>
      </div>

      {(() => {
        const outcomes = mapGedOutcomePreferences(currentProfile, gameSettings);
        const applyOutcome = (patch: Parameters<typeof mapGedOutcomesToProfilePatch>[0]) => {
          const mapped = mapGedOutcomesToProfilePatch(patch);
          const nextProfile = { ...currentProfile, ...mapped.profile };
          const extra: SmartSettingsChange[] = [];
          if (mapped.settings?.economyReserveStrength && mapped.settings.economyReserveStrength !== gameSettings?.economyReserveStrength) {
            extra.push({
              settingKey: 'economyReserveStrength',
              category: 'economy',
              previousValue: gameSettings?.economyReserveStrength,
              proposedValue: mapped.settings.economyReserveStrength,
              sourcePreference: 'Game Assistant Economy Safety',
              reason: 'Experience outcome: Economy Safety',
              safetyStatus: 'safe'
            });
          }
          applyProposedProfileAndPlan(nextProfile, extra);
        };
        const chip = (active: boolean) => `px-2 py-1 rounded text-[11px] font-semibold border ${active ? 'bg-sky-700 border-sky-400 text-white' : 'border-slate-600 opacity-80'}`;
        return (
          <div className={`p-4 rounded-xl border ${isRetro ? 'bg-amber-900/60 border-amber-700' : isDark ? 'bg-slate-800/90 border-slate-700' : 'bg-white border-slate-300'}`}>
            <div className="font-bold text-sm mb-1">Experience outcomes</div>
            <div className="text-xs opacity-75 mb-3">Ordinary controls. Low-level weights stay in Advanced Settings.</div>
            <div className="space-y-2 text-xs">
              <div>
                <div className="opacity-70 mb-1">Opponent Challenge</div>
                <div className="flex flex-wrap gap-1">
                  {(['relaxed', 'balanced', 'aggressive', 'ruthless'] as OpponentChallengeOutcome[]).map(v => (
                    <button key={v} type="button" className={chip(outcomes.opponentChallenge === v)} onClick={() => applyOutcome({ opponentChallenge: v })}>{v}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="opacity-70 mb-1">Comeback Assistance</div>
                <div className="flex flex-wrap gap-1">
                  {(['off', 'subtle', 'moderate', 'strong'] as ComebackAssistanceOutcome[]).map(v => (
                    <button key={v} type="button" className={chip(outcomes.comebackAssistance === v)} onClick={() => applyOutcome({ comebackAssistance: v })}>{v}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="opacity-70 mb-1">Economy Safety</div>
                <div className="flex flex-wrap gap-1">
                  {(['free', 'balanced', 'conservative'] as EconomySafetyOutcome[]).map(v => (
                    <button key={v} type="button" className={chip(outcomes.economySafety === v)} onClick={() => applyOutcome({ economySafety: v })}>{v}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="opacity-70 mb-1">Automation</div>
                <div className="flex flex-wrap gap-1">
                  {(['manual', 'assisted', 'mostly_automatic'] as AutomationPreference[]).map(v => (
                    <button key={v} type="button" className={chip(outcomes.automation === v || (v === 'assisted' && outcomes.automation === 'recommendations'))} onClick={() => applyOutcome({ automation: v })}>{v.replace(/_/g, ' ')}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="opacity-70 mb-1">Explanations</div>
                <div className="flex flex-wrap gap-1">
                  {(['minimal', 'normal', 'detailed'] as ExplanationDetailOutcome[]).map(v => (
                    <button key={v} type="button" className={chip(outcomes.explanations === v)} onClick={() => applyOutcome({ explanations: v })}>{v}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Row 2: Card 3 (Auto Mode), Card 4 (Co-Pilot AI), Card 5 (Guardian AI) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AutoModeCard
          profile={currentProfile}
          gameSettings={gameSettings}
          onChangeAutomation={level => {
            const targetLevel: AutonomyLevel = level === 'manual' ? 'off' : level === 'assisted' ? 'assist' : level === 'mostly_automatic' ? 'supervised_auto' : 'recommend';
            const mapped = mapAutonomyLevelToPermission(targetLevel);
            handleUpdate({
              automation: level,
              autoModeEnabled: mapped.autoModeEnabled,
              autoModePermissionMode: mapped.permissionMode
            });
          }}
          onToggleAutoMode={enabled => {
            const targetLevel: AutonomyLevel = enabled ? 'recommend' : 'off';
            const mapped = mapAutonomyLevelToPermission(targetLevel);
            handleUpdate({
              automation: mapped.automation,
              autoModeEnabled: mapped.autoModeEnabled,
              autoModePermissionMode: mapped.permissionMode
            } as any);
          }}
          onChangeAutonomyLevel={level => {
            const mapped = mapAutonomyLevelToPermission(level);
            handleUpdate({
              automation: mapped.automation,
              autoModeEnabled: mapped.autoModeEnabled,
              autoModePermissionMode: mapped.permissionMode
            } as any);
          }}
          onChangePrimaryGoal={goal => {
            handleUpdate({ autoModePrimaryGoal: goal } as any);
          }}
          onOpenAdvancedAutoMode={() => handleNav('automation', 'autoMode.main')}
          isDark={isDark}
          isRetro={isRetro}
        />
        <CoPilotAiCard
          profile={currentProfile}
          gameSettings={gameSettings}
          onChangeCoPilotMode={mode => handleUpdate({ coPilotMode: mode as any })}
          onOpenAdvancedCoPilot={() => handleNav('aiTeams', 'aiTeams.coPilot')}
          selectedMode={selectedMode}
          isDark={isDark}
          isRetro={isRetro}
        />
        <GuardianAiCard
          profile={currentProfile}
          gameSettings={gameSettings}
          onChangeGuardianLevel={level => handleUpdate({ guardianLevel: level as any })}
          onOpenAdvancedGuardian={() => handleNav('aiTeams', 'aiTeams.coPilot')}
          isDark={isDark}
          isRetro={isRetro}
        />
      </div>

      {/* Row 3: Card 6 (Rival AI), Card 7 (Team AI) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RivalAiChallengeFairnessCard
          profile={currentProfile}
          gameSettings={gameSettings}
          onChangeIntelligence={intel => handleUpdate({ aiIntelligence: intel })}
          onChangeFairness={fairness => handleUpdate({ aiFairness: fairness })}
          onOpenAdvancedRivalAi={() => handleNav('aiTeams', 'aiTeams.difficulty')}
          isDark={isDark}
          isRetro={isRetro}
        />
        <TeamAiCard
          profile={currentProfile}
          gameSettings={gameSettings}
          onChangeTeamCoordination={coord => handleUpdate({ teamCoordination: coord })}
          onOpenAdvancedTeamAi={() => handleNav('aiTeams', 'aiTeams.teamMode')}
          isTeamMode={isTeamMode}
          isDark={isDark}
          isRetro={isRetro}
        />
      </div>

      {/* Row 3.5: Ask Game AI Card (R1 & R3) */}
      <AskGameAiCard
        profile={currentProfile}
        gameSettings={gameSettings}
        onToggleAskGameAi={handleToggleAskGameAi}
        onOpenAskGame={onOpenAskGame}
        onNavigateToSection={handleNav}
        askAI={askAI}
        isDark={isDark}
        isRetro={isRetro}
      />

      {/* Row 4: Card 8 (Pace, Randomness, Guidance, Complexity) */}
      <PaceRandomnessGuidanceComplexityCard
        profile={currentProfile}
        gameSettings={gameSettings}
        onChangePace={pace => handleUpdate({ gamePace: pace })}
        onChangeRandomness={rng => handleUpdate({ randomness: rng })}
        onChangeGuidance={guidance => handleUpdate({ guidance: guidance })}
        onChangeComplexity={complexity => handleUpdate({ complexity: complexity })}
        isDark={isDark}
        isRetro={isRetro}
      />

      {/* Row 5: Card 9 (Natural Language Intent Box) */}
      <NaturalLanguageIntentBox
        profile={currentProfile}
        gameSettings={gameSettings}
        onApplyIntent={intent => {
          if (typeof intent === 'object' && intent !== null) {
            const updated: SmartSettingsProfile = {
              ...currentProfile,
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
            if (intent.targetDimensions && typeof intent.targetDimensions.askGameAiUiEnabled === 'boolean') {
              updated.askGameAiUiEnabled = intent.targetDimensions.askGameAiUiEnabled;
            }
            if (onUpdateProfile) onUpdateProfile(updated);
            if (onApplyPlan && typeof generateSmartSettingsPlan === 'function') {
              onApplyPlan(generateSmartSettingsPlan(updated, gameSettings, isLiveMatch));
            }
          }
        }}
        onApplyPlan={onApplyPlan}
        isLiveMatch={isLiveMatch}
        isDark={isDark}
        isRetro={isRetro}
      />

      {/* Row 6: Card 10 (Contextual Entry Points) */}
      <ContextualAdvancedSettingsEntryPointsCard
        onNavigateToSection={handleNav}
        isDark={isDark}
        isRetro={isRetro}
      />
    </div>
  );
};


// 12. GameExperienceScreen
export const GameExperienceScreen: React.FC<GameExperienceScreenProps> = ({
  profile,
  gameSettings,
  onUpdateProfile,
  onApplyPlan,
  isLiveMatch = false,
  onOpenAdvancedSettings,
  isDark = true,
  isRetro = false,
  settingsIntelligence = null
}) => {
  const currentProfile = profile || gameSettings?.smartSettingsProfile || createDefaultSmartSettingsProfile();
  const [isPreviewOpen, setIsPreviewOpen] = React.useState<boolean>(false);

  const currentPlan = React.useMemo<SmartSettingsPlan>(() => {
    if (!isPreviewOpen) {
      return {
        planId: 'plan-idle',
        timestamp: 0,
        profile: currentProfile,
        changes: [],
        conflicts: [],
        autoModeBoundaries: {},
        fairnessSummary: '',
        summary: ''
      };
    }
    try {
      if (typeof generateSmartSettingsPlan === 'function') {
        return generateSmartSettingsPlan(currentProfile, gameSettings, isLiveMatch);
      }
    } catch (err) {
      console.error('[GameExperienceScreen] generateSmartSettingsPlan failed', err);
    }
    return {
      planId: 'plan-fallback',
      timestamp: Date.now(),
      profile: currentProfile,
      changes: [],
      conflicts: [],
      autoModeBoundaries: {},
      fairnessSummary: 'Standard fairness policy',
      summary: 'No changes proposed'
    };
  }, [currentProfile, gameSettings, isLiveMatch, isPreviewOpen]);

  const handleDimensionChange = (key: keyof SmartSettingsProfile, value: any) => {
    if (!onUpdateProfile) return;
    onUpdateProfile({
      ...currentProfile,
      [key]: value,
      experienceStyle: 'custom',
      customOverridesDetected: true,
      activePresetId: 'custom'
    });
  };

  const handleSelectPreset = (presetId: string) => {
    if (!onUpdateProfile) return;
    onUpdateProfile({ ...currentProfile, activePresetId: presetId });
  };

  const handleApplyIntent = (intent: ParsedGameExperienceIntent | string) => {
    if (!onUpdateProfile) return;
    if (typeof intent === 'object' && intent !== null) {
      const updated: SmartSettingsProfile = {
        ...currentProfile,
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
    }
  };

  const screenBgClass = isRetro
    ? 'bg-amber-950 text-amber-100'
    : isDark
    ? 'bg-slate-900 text-slate-100'
    : 'bg-slate-50 text-slate-900';

  const titleClass = isRetro
    ? 'text-amber-200'
    : isDark
    ? 'text-white'
    : 'text-slate-900';

  const subtitleClass = isRetro
    ? 'text-amber-300/80'
    : isDark
    ? 'text-slate-400'
    : 'text-slate-600';

  const advBtnClass = isRetro
    ? 'bg-amber-900 hover:bg-amber-800 border-amber-700 text-amber-200'
    : isDark
    ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
    : 'bg-slate-200 hover:bg-slate-300 border-slate-300 text-slate-800';

  return (
    <div className={`game-experience-screen flex-1 p-3 sm:p-6 overflow-y-auto space-y-4 sm:space-y-6 ${screenBgClass}`}>
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b ${isRetro ? 'border-amber-800' : isDark ? 'border-slate-800' : 'border-slate-200'}`}>
        <div>
          <h2 className={`text-xl font-bold flex items-center gap-2 ${titleClass}`}>
            <span>🎮 Game Experience Director</span>
          </h2>
          <p className={`text-xs mt-1 ${subtitleClass}`}>
            Configure player-facing experience dimensions, select presets, or use natural language intent.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-colors shadow"
          >
            Preview Plan ({Array.isArray(currentPlan?.changes) ? currentPlan.changes.length : 0})
          </button>
          {onOpenAdvancedSettings && (
            <button
              type="button"
              onClick={() => onOpenAdvancedSettings && onOpenAdvancedSettings()}
              className={`px-4 py-2 rounded-lg border font-semibold text-xs transition-colors ${advBtnClass}`}
            >
              ⚙️ Open Advanced Settings
            </button>
          )}
        </div>
      </div>

      {settingsIntelligence && (
        <InlineRenderErrorBoundary fallbackTitle="Settings Intelligence could not render">
          <SettingsIntelligencePanel binding={settingsIntelligence} isDark={isDark} />
        </InlineRenderErrorBoundary>
      )}

      <InlineRenderErrorBoundary fallbackTitle="Game Experience Director crashed after applying Autonomous">
      <GameExperienceDirectorPanel
        profile={currentProfile}
        gameSettings={gameSettings}
        onUpdateProfile={onUpdateProfile}
        onApplyPlan={onApplyPlan}
        onNavigateToSection={(tab, section) => {
          if (onOpenAdvancedSettings) onOpenAdvancedSettings(tab, section);
        }}
        isLiveMatch={isLiveMatch}
        isDark={isDark}
        isRetro={isRetro}
      />
      </InlineRenderErrorBoundary>

      <DirectorAuthorityControls
        profile={currentProfile}
        onToggleCategoryLock={cat => {
          if (!onUpdateProfile) return;
          const currentCats = currentProfile.lockedCategories || [];
          const updatedCats = currentCats.includes(cat)
            ? currentCats.filter(c => c !== cat)
            : [...currentCats, cat];
          onUpdateProfile({ ...currentProfile, lockedCategories: updatedCats });
        }}
        isDark={isDark}
        isRetro={isRetro}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ManualOverrideReview
          profile={currentProfile}
          currentSettings={gameSettings}
          onRevertAllOverrides={() => {
            if (!onUpdateProfile) return;
            const activePreset = typeof getPresetById === 'function' ? getPresetById(currentProfile.activePresetId || 'balanced_default') : undefined;
            if (activePreset) {
              onUpdateProfile({ ...activePreset.profile, manualOverrides: [] });
            }
          }}
          isDark={isDark}
          isRetro={isRetro}
        />
        <LockedSettingsReview
          profile={currentProfile}
          onUnlockAll={() => {
            if (!onUpdateProfile) return;
            onUpdateProfile({ ...currentProfile, lockedCategories: [], lockedSettingKeys: [] });
          }}
          isDark={isDark}
          isRetro={isRetro}
        />
      </div>

      <ExperiencePlanPreview
        plan={currentPlan}
        isOpen={isPreviewOpen}
        onApplyPlan={plan => {
          if (onApplyPlan) onApplyPlan(plan);
          setIsPreviewOpen(false);
        }}
        onClose={() => setIsPreviewOpen(false)}
        isLiveMatch={isLiveMatch}
      />
    </div>
  );
};

class InlineRenderErrorBoundary extends React.Component<
  { children?: React.ReactNode; fallbackTitle?: string },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error('[InlineRenderErrorBoundary]', error);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="p-4 m-3 rounded-lg border border-rose-700 bg-slate-950 text-rose-300 text-sm space-y-2">
          <div className="font-bold text-white">{this.props.fallbackTitle || 'This panel crashed'}</div>
          <pre className="text-xs text-slate-300 whitespace-pre-wrap">{this.state.error.message}{'\n'}{this.state.error.stack}</pre>
        </div>
      );
    }
    return this.props.children as React.ReactElement;
  }
}

// 13. SettingsExperienceShell
export const SettingsExperienceShell: React.FC<SettingsExperienceShellProps> = ({
  isOpen = true,
  onClose,
  gameSettings,
  onUpdateSettings,
  profile,
  onUpdateProfile,
  onApplyPlan,
  uiState,
  updateUiState,
  isLiveMatch = false,
  initialTab = 'experience',
  children,
  renderAdvanced,
  settingsIntelligence = null,
  onSimpleSettingChange,
  matchMode = null,
  matchIsV101 = null
}) => {
  // V9.6 (SECTION 20AN): Settings opens on the Simple view; Game Experience and Advanced are one click away.
  const [viewMode, setViewMode] = React.useState<'simple' | 'experience' | 'advanced'>(
    initialTab === 'advanced' || (uiState?.settingsActiveTab && uiState.settingsActiveTab !== 'home' && uiState.settingsActiveTab !== 'experience')
      ? 'advanced'
      : (initialTab === 'experience' ? 'simple' : initialTab)
  );

  React.useEffect(() => {
    if (
      isOpen &&
      uiState?.settingsActiveTab &&
      uiState.settingsActiveTab !== 'home' &&
      uiState.settingsActiveTab !== 'experience'
    ) {
      setViewMode('advanced');
    }
  }, [isOpen, uiState?.settingsActiveTab]);
  const modalRef = React.useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = React.useRef<HTMLElement | null>(null);

  const currentProfile = profile || gameSettings?.smartSettingsProfile || createDefaultSmartSettingsProfile();

  const handleClose = React.useCallback(() => {
    if (onClose) onClose();
    if (updateUiState) updateUiState({ showSettings: false });
  }, [onClose, updateUiState]);

  // Keep the newest close handler in a ref so the key listener below never
  // has to re-bind (and therefore never re-runs the autofocus) just because
  // the parent passed a fresh inline arrow function.
  const handleCloseRef = React.useRef(handleClose);
  React.useEffect(() => { handleCloseRef.current = handleClose; }, [handleClose]);
  const settingsPressOnBackdropRef = React.useRef<boolean | null>(null); // V10.1 (SECTION 20BF): where the last pointer press began (null: no press seen, e.g. a keyboard-made click)

  // Autofocus: runs ONCE per open. Depending on the close callback here is
  // what made every keystroke in the search box bounce focus to the first
  // tab button.
  React.useEffect(() => {
    if (!isOpen) return;
    previouslyFocusedElementRef.current = document.activeElement as HTMLElement | null;

    const opener = previouslyFocusedElementRef.current;
    if (modalRef.current) {
      // preventScroll is essential: without it the browser scrolls the focused
      // element into view, which is what made the modal open scrolled to the
      // middle of the page.
      const focusOpts = { preventScroll: true } as FocusOptions;

      // Target the settings search box specifically. Matching a bare
      // input[type="text"] picked up whichever free-text field happened to
      // come first in the DOM (the Natural Language Intent box).
      const searchField = modalRef.current.querySelector<HTMLElement>('[data-settings-search]');
      const focusables = modalRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (searchField) {
        searchField.focus(focusOpts);
      } else if (focusables.length > 0) {
        focusables[0].focus(focusOpts);
      } else {
        modalRef.current.focus(focusOpts);
      }
    }

    return () => {
      if (opener && typeof opener.focus === 'function') {
        try { opener.focus({ preventScroll: true } as FocusOptions); } catch (_) { opener.focus(); }
      }
    };
  }, [isOpen]);

  // Always open (and switch tabs) at the top. Scroll position otherwise
  // survives from whatever the previous content did.
  React.useEffect(() => {
    if (!isOpen || !modalRef.current) return;
    const scrollers = modalRef.current.querySelectorAll<HTMLElement>(
      '.game-experience-screen, [data-settings-scroll]'
    );
    scrollers.forEach(el => {
      el.scrollTop = 0;
      if (typeof el.scrollTo === 'function') {
        el.scrollTo({ top: 0 });
      }
    });
  }, [isOpen, viewMode]);

  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault?.();
        handleCloseRef.current();
      } else if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter(el => !el.hasAttribute('disabled'));

        if (focusables.length === 0) return;

        const firstElement = focusables[0];
        const lastElement = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement || !modalRef.current.contains(document.activeElement)) {
            e.preventDefault?.();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement || !modalRef.current.contains(document.activeElement)) {
            e.preventDefault?.();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // V11.0 (SECTION 20BN): with the layered Settings on, ⭐ Essentials takes the Simple view's place and the five goal groups the Advanced view's.
  const v113On = v113LayersOn(gameSettings);
  const v113Group = v113ActiveGroup(uiState);
  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Settings and Experience Director Shell"
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      style={{ zIndex: globalUISurfaceManager.getZIndex("settings_hub") }}
      onPointerDown={(e) => { settingsPressOnBackdropRef.current = e.target === e.currentTarget; }}
      onClick={(e) => {
        // V10.1 (SECTION 20BF): a slider drag that ends over the backdrop fires a click on it; the hub closes only when the press also began on the backdrop.
        const pressedOnBackdrop = settingsPressOnBackdropRef.current;
        settingsPressOnBackdropRef.current = null;
        if (v101BackdropClickCloses(pressedOnBackdrop, e.target === e.currentTarget)) handleClose();
      }}
    >
      {(() => {
        const activeTheme = uiState?.theme || 'system';
        const sysDark = (() => {
          try {
            return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
              ? window.matchMedia('(prefers-color-scheme: dark)').matches
              : true;
          } catch {
            return true;
          }
        })();
        const isDark = resolveIsDarkSurface(activeTheme, sysDark); // V9.9 (SECTION 20AU): Retro is a dark surface
        const isRetro = activeTheme === 'retro';
        const v99Shell = v99SettingsShellClasses(isDark, isRetro); // V9.9 (SECTION 20AU): the window chrome follows Retro too
        const modalBgClass = isRetro
          ? 'bg-amber-900 border-amber-700 text-amber-100'
          : isDark
          ? 'bg-slate-900 border-slate-700 text-white'
          : 'bg-white border-slate-200 text-slate-900';
        const navBgClass = isRetro
          ? 'border-amber-700 bg-amber-950 text-amber-100'
          : isDark
          ? 'border-slate-700 bg-slate-950 text-white'
          : 'border-slate-200 bg-slate-50 text-slate-900';
        return (
          <div
            className={`${modalBgClass} border rounded-xl max-w-5xl w-full flex flex-col overflow-hidden shadow-2xl h-[calc(100dvh-1.5rem)] max-h-[calc(100dvh-1.5rem)] my-auto`}
            style={{ height: 'calc(100dvh - 1.5rem)', maxHeight: 'calc(100dvh - 1.5rem)' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Top Header Navigation */}
            <div className={`flex justify-between items-center px-3 sm:px-6 py-2 sm:py-4 border-b shrink-0 ${navBgClass}`}>
              <div className="flex items-center gap-3">
                <div className={`flex p-1 rounded-lg border ${v99Shell.switcher}`}>
                  <button
                    type="button"
                    onClick={() => { setViewMode('simple'); if (v113On && updateUiState) updateUiState({ v113Group: 'essentials', v113GroupTab: uiState?.settingsActiveTab || 'home' }); /* V11.0 (SECTION 20BN) */ }}
                    className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                      (v113On ? viewMode !== 'experience' && v113Group === 'essentials' : viewMode === 'simple') // V11.0 (SECTION 20BN): with the layers on the button lights by group
                        ? 'bg-sky-600 text-white shadow'
                        : v99Shell.tabIdle
                    }`}
                    data-testid="settings-view-simple"
                  >
                    {v113On ? '⭐ Essentials' : '✨ Simple'}{/* V11.0 (SECTION 20BN) */}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('experience')}
                    className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                      viewMode === 'experience'
                        ? 'bg-sky-600 text-white shadow'
                        : v99Shell.tabIdle
                    }`}
                    data-testid={v116ClassicOn(gameSettings) ? undefined : "settings-view-experience"} /* V11.0 (SECTION 20BM): Find Anything's "Game Experience" result presses this button. V11.0 (SECTION 20BU): none in the classic layout (V10.1 had none) */
                  >
                    🎮 Game Experience
                  </button>
                  <button
                    type="button"
                    onClick={() => { setViewMode('advanced'); if (v113On && v113Group === 'essentials' && updateUiState) updateUiState({ v113Group: 'match', v113GroupTab: uiState?.settingsActiveTab || 'home' }); /* V11.0 (SECTION 20BN) */ }}
                    className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                      (v113On ? viewMode !== 'experience' && v113Group !== 'essentials' : viewMode === 'advanced') // V11.0 (SECTION 20BN): with the layers on the button lights by group
                        ? 'bg-sky-600 text-white shadow'
                        : v99Shell.tabIdle
                    }`}
                    data-testid={v116ClassicOn(gameSettings) ? undefined : "settings-view-advanced"} /* V11.0 (SECTION 20BN): a test id for the layered view's "All settings". V11.0 (SECTION 20BU): none in the classic layout (V10.1 had none) */
                  >
                    {v113On ? '🗂️ All settings' : '⚙️ Advanced Settings'}{/* V11.0 (SECTION 20BN) */}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className={`px-3 py-1 rounded transition-colors text-xs font-bold ${v99Shell.close}`}
              >
                ✕
              </button>
            </div>

        {/* V9.9 (SECTION 20AT): what "saving" means here — said once, for all three views. */}
        <div className={`px-4 py-1.5 text-[11px] leading-snug border-b shrink-0 ${v99Shell.note}`} data-testid="v99-settings-saved-note">
          💾 {SETTINGS_SAVED_NOTE}{isLiveMatch ? null : <span className="hidden sm:inline"> {SETTINGS_MENU_NOTE}</span>}{v101LiveRuleLockActive() && <span data-testid="v101-rule-lock-note"> 🔒 Victory Goal, Game Length and Difficulty: {V101_RULE_LOCK_REASON}</span>}{/* V10.1 (SECTION 20BD) */}
        </div>

        {/* Content Body */}
        {viewMode === 'simple' && gameSettings && !v113On /* V11.0 (SECTION 20BN): the layered view shows ⭐ Essentials instead */ ? (
          <SimpleSettingsPanel
            settings={gameSettings}
            onChange={(key, value) => { if (onSimpleSettingChange) onSimpleSettingChange(key, value); else if (onUpdateSettings) onUpdateSettings(prev => ({ ...prev, ...({ [key]: value } as unknown as Partial<GameSettingsState>) })); }}
            onShowAll={() => setViewMode('advanced')}
            isDark={isDark}
            isRetro={isRetro}
            matchMode={matchMode}
            matchIsV101={matchIsV101}
          />
        ) : viewMode === 'experience' ? (
          <InlineRenderErrorBoundary fallbackTitle="Game Experience crashed after applying settings">
          <GameExperienceScreen
            profile={currentProfile}
            gameSettings={gameSettings}
            onUpdateProfile={onUpdateProfile}
            onApplyPlan={onApplyPlan}
            isLiveMatch={isLiveMatch}
            settingsIntelligence={settingsIntelligence}
            onOpenAdvancedSettings={(tab, section) => {
              setViewMode('advanced');
              if (updateUiState) {
                updateUiState({
                  showSettingsHub: true,
                  settingsActiveTab: (tab as any) || 'home',
                  pendingSettingsNavigation: section ? { sectionId: section } : null
                });
              }
            }}
            isDark={isDark}
            isRetro={isRetro}
          />
          </InlineRenderErrorBoundary>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <ExperienceStatusHeader
              profile={currentProfile}
              gameSettings={gameSettings}
              onSwitchToExperience={() => setViewMode('experience')}
              uiState={uiState}
            />
            {settingsIntelligence?.snapshot && (currentProfile.interfaceLevel === 'advanced' || currentProfile.interfaceLevel === 'expert') && (
              <div className="px-3 sm:px-6 pt-2 shrink-0 max-h-[40vh] overflow-y-auto">
                <SettingsIntelligenceAnnotations snapshot={settingsIntelligence.snapshot} level={currentProfile.interfaceLevel} isDark={isDark} />
              </div>
            )}
            <AdvancedSettingsContainer
              profile={currentProfile}
              gameSettings={gameSettings}
              uiState={uiState}
              updateUiState={updateUiState}
            >
              {typeof renderAdvanced === 'function' ? renderAdvanced() : children}
            </AdvancedSettingsContainer>
          </div>
        )}
          </div>
        );
      })()}
    </div>
  );
};


export interface SectionFinderProps {
  onSelectSection?: (sectionId: string, tab: string) => void;
  className?: string;
}

export const SectionFinderComponent: React.FC<SectionFinderProps> = ({ onSelectSection, className }) => {
  const [sectionSearchQuery, setSectionSearchQuery] = useState('');
  const [selectedTabFilter, setSelectedTabFilter] = useState<string>('all');

  const filteredSections = useMemo(() => {
    const q = sectionSearchQuery.trim();
    return SETTINGS_HUB_SECTION_INDEX.filter(section => {
      if (selectedTabFilter !== 'all' && section.tab !== selectedTabFilter) {
        return false;
      }
      if (!q) return true;
      const entry: SettingsHubSearchEntry = {
        id: section.id,
        sectionId: section.id,
        sectionTitle: section.title,
        title: section.title,
        label: section.title,
        tab: section.tab,
        tags: section.tags,
        chips: section.chips,
        isSection: true,
        keywords: `${section.id} ${section.title} ${section.tags.join(' ')} ${section.keywords || ''} ${section.fieldKeys.join(' ')}`,
        category: section.tab
      };
      return evalSettingsSearchFilter(entry, q, 'all');
    });
  }, [sectionSearchQuery, selectedTabFilter]);

  return (
    <div className={`section-finder-container ${className || ''}`}>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <input
          type="text"
          placeholder="Find settings section..."
          value={sectionSearchQuery}
          onChange={e => setSectionSearchQuery(e.target.value)}
          className="px-3 py-1.5 text-xs bg-gray-800 text-white rounded border border-gray-700 w-full sm:w-64"
        />
        <select
          value={selectedTabFilter}
          onChange={e => setSelectedTabFilter(e.target.value)}
          className="px-2 py-1.5 text-xs bg-gray-800 text-white rounded border border-gray-700"
        >
          <option value="all">All Categories ({SETTINGS_HUB_SECTION_INDEX.length})</option>
          {SETTINGS_HUB_TAB_ORDER.map(tab => (
            <option key={tab} value={tab}>
              {SETTINGS_HUB_TAB_LABELS[tab] || tab}
            </option>
          ))}
        </select>
      </div>

      <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
        {filteredSections.map(sec => (
          <button
            key={sec.id}
            onClick={() => onSelectSection?.(sec.id, sec.tab)}
            className="w-full text-left px-2.5 py-1.5 text-xs bg-gray-900 hover:bg-gray-800 rounded flex items-center justify-between transition-colors border border-gray-800"
          >
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-200">{sec.title}</span>
              <span className="text-[10px] text-gray-500 font-mono">({sec.fieldKeys.length} fields)</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="px-1.5 py-0.5 text-[9px] bg-blue-900 text-blue-200 rounded font-semibold">
                {SETTINGS_HUB_TAB_LABELS[sec.tab as SettingsHubTabId] || sec.tab}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// TASK 14 & 15: SETTINGS SEARCH RESULT CARDS & SAFE INLINE EDITING
// ============================================================================

// ============================================================================
// TASK 14 & 15: SETTINGS SEARCH RESULT CARDS & SAFE INLINE EDITING
// ============================================================================

export interface SettingsSearchResultCardProps {
  entry: SettingsHubSearchEntry;
  gameSettings: GameSettingsState;
  draftSettings?: Partial<GameSettingsState> | null;
  onUpdateSetting: (key: keyof GameSettingsState, value: any) => void;
  onOpenSection: (tab: SettingsHubTabId, sectionId: string, fieldKey?: string) => void;
  depReport?: any;
  themeStyles: any;
}

export const SettingsSearchResultCard: React.FC<SettingsSearchResultCardProps> = ({
  entry,
  gameSettings,
  draftSettings,
  onUpdateSetting,
  onOpenSection,
  depReport,
  themeStyles
}) => {
  const keyStr = (entry.key || entry.id) as keyof GameSettingsState;
  const section = SETTINGS_HUB_SECTION_INDEX.find(s => s.id === entry.id || s.fieldKeys.includes(keyStr));
  const meta = SETTINGS_HUB_FIELD_META[keyStr as string];

  const currentSettingsObj = (draftSettings && Object.keys(draftSettings).length > 0)
    ? { ...gameSettings, ...draftSettings }
    : gameSettings;

  const defaultVal = DEFAULT_GAME_SETTINGS[keyStr];
  const curVal = currentSettingsObj ? (currentSettingsObj as any)[keyStr] : undefined;
  const isModified = defaultVal !== undefined && curVal !== undefined && (typeof settingsValuesEqual === 'function' ? !settingsValuesEqual(curVal, defaultVal) : curVal !== defaultVal);
  const isSmartManaged = Boolean(entry.isSmartManaged || (typeof isSmartSettingsManagedKey === 'function' && isSmartSettingsManagedKey(keyStr as string)));
  const isInert = Boolean(depReport && depReport.violations && depReport.violations.some((v: any) => v.settingKey === keyStr));
  const isConflicted = Boolean(depReport && depReport.conflicts && depReport.conflicts.some((c: any) => c.settingA === keyStr || c.settingB === keyStr));
  const isDraftUnsaved = Boolean(draftSettings && draftSettings[keyStr] !== undefined && (typeof settingsValuesEqual === 'function' ? !settingsValuesEqual(draftSettings[keyStr], gameSettings[keyStr]) : draftSettings[keyStr] !== gameSettings[keyStr]));

  const breadcrumbTab = SETTINGS_HUB_TAB_LABELS[entry.tab] || entry.tab;
  const breadcrumbSection = section?.title || entry.category || 'General';
  const label = entry.label || meta?.label || String(keyStr);
  const description = entry.description || meta?.description || section?.keywords || '';

  const valType = typeof defaultVal;
  const isBoolean = valType === 'boolean';
  const isOption = (keyStr as string) === 'winCondition' || (keyStr as string) === 'teamBrainModeV63' || (keyStr as string) === 'teamOverviewDensity' || (keyStr as string) === 'settingsCategoryNavigationMode' || (keyStr as string) === 'teamModeAiDifficultyPreset';
  const isNumber = valType === 'number' && !entry.isSection;
  const isComplex = entry.isSection || (typeof curVal === 'object' && curVal !== null && !Array.isArray(curVal));

  return (
    <div className={`p-2 sm:p-2.5 rounded-lg border ${themeStyles.border || 'border-slate-700'} bg-black/40 hover:bg-black/60 transition-all flex flex-col gap-1.5 shadow-sm text-xs`}>
      {/* Top Bar: Breadcrumb Trail & State Badges */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 text-[11px] font-medium opacity-80 text-sky-300 truncate max-w-[65%]">
          <span className="truncate">{breadcrumbTab}</span>
          <span>›</span>
          <span className="truncate">{breadcrumbSection}</span>
          {label !== breadcrumbSection && (
            <>
              <span>›</span>
              <span className="font-bold text-white truncate">{label}</span>
            </>
          )}
        </div>

        {/* State Badges */}
        <div className="flex flex-wrap items-center gap-1 shrink-0">
          {isModified && (
            <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              Modified
            </span>
          )}
          {isDraftUnsaved && (
            <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
              Unsaved Draft
            </span>
          )}
          {isSmartManaged && (
            <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">
              Smart Managed
            </span>
          )}
          {isInert && (
            <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-600/30 text-amber-200 border border-amber-600/50">
              Inert Warning
            </span>
          )}
          {isConflicted && (
            <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-red-500/20 text-red-300 border border-red-500/40">
              Conflict
            </span>
          )}
          {entry.advancedOnly && (
            <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-slate-700 text-slate-300 border border-slate-600">
              Advanced
            </span>
          )}
        </div>
      </div>

      {/* Main Row: Title, Description, Inline Control & Jump to Setting Button */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
        <div className="flex-1 min-w-0 pr-2">
          <div className="font-bold text-slate-100 flex items-center gap-1.5 text-xs truncate">
            <span className="truncate">{label}</span>
            <span className="text-[10px] font-mono opacity-50 font-normal shrink-0">({String(keyStr)})</span>
            <V99NoEffectChip settingKey={String(keyStr)} />{/* V10.1 (SECTION 20BG): a search result for a setting nothing reads says so, like its section does */}
          </div>
          {description && (
            <p className="text-[11px] opacity-75 line-clamp-1 mt-0.5">{description}</p>
          )}
        </div>

        {/* Inline Controls & Jump to Setting Button */}
        <div className="flex items-center gap-2 shrink-0">
          {isBoolean && (
            <button
              type="button"
              onClick={() => onUpdateSetting(keyStr, !curVal)}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all shadow ${
                curVal
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/30'
                  : 'bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600'
              }`}
            >
              {curVal ? 'ON' : 'OFF'}
            </button>
          )}

          {isOption && (
            <select
              value={String(curVal)}
              onChange={(e) => onUpdateSetting(keyStr, e.target.value)}
              disabled={v101LiveRuleLockReason(keyStr as string) !== null} title={v101LiveRuleLockReason(keyStr as string) ?? undefined} /* V10.1 (SECTION 20BD): locked while a V10.1 match runs */
              className="rounded px-1.5 py-0.5 text-[11px] font-semibold bg-slate-800 border border-slate-600 text-white max-w-[130px]"
            >
              {(keyStr as string) === 'winCondition' && WIN_METRIC_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{WIN_METRIC_LABELS[opt] || opt}</option>
              ))}
              {(keyStr as string) === 'teamBrainModeV63' && TEAM_BRAIN_MODE_OPTIONS_V63.map(mode => (
                <option key={mode} value={mode}>{TEAM_BRAIN_MODE_LABELS_V63[mode] || mode}</option>
              ))}
              {(keyStr as string) === 'teamOverviewDensity' && ['comfortable', 'compact'].map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
              {(keyStr as string) === 'settingsCategoryNavigationMode' && ['full', 'collapsed_active', 'compact', 'current_only', 'category_dropdown', 'hidden'].map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
              {(keyStr as string) === 'teamModeAiDifficultyPreset' && TEAM_MODE_AI_DIFFICULTY_PRESET_OPTIONS.map(d => (
                <option key={d} value={d}>{TEAM_MODE_AI_DIFFICULTY_PRESET_CONFIG[d]?.label || d}</option>
              ))}
            </select>
          )}

          {isNumber && !isOption && (
            <input
              type="number"
              value={curVal ?? 0}
              onChange={(e) => { if (e.target.value.trim() === '' || !Number.isFinite(Number(e.target.value))) return; onUpdateSetting(keyStr, Number(e.target.value)); /* V10.1 (SECTION 20BG): this edit is live now, so an emptied box is ignored instead of writing 0 */ }}
              disabled={v101LiveRuleLockReason(keyStr as string) !== null} title={v101LiveRuleLockReason(keyStr as string) ?? undefined} /* V10.1 (SECTION 20BD): locked while a V10.1 match runs */
              className="w-16 px-1.5 py-0.5 text-[11px] font-semibold bg-slate-800 border border-slate-600 rounded text-white"
            />
          )}

          {/* Jump to Setting 📍 Button */}
          <button
            type="button"
            onClick={() => onOpenSection(entry.tab, section?.id || entry.id, String(keyStr))}
            className="px-2.5 py-1 rounded text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow transition-all flex items-center gap-1 shrink-0"
            title="Jump to Setting in Main Workspace"
          >
            <span>Jump to Setting 📍</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// TASK 16: UNSAVED INTERFACE PREVIEW MODAL (DRAFT VS APPLIED SETTINGS)
// ============================================================================


// ============================================================================
// SETTINGS HUB PRESET MANAGER & IMPORT / EXPORT ENGINE
// ============================================================================

export interface CustomSettingsPreset {
  id: string;
  name: string;
  description: string;
  category: 'builtin' | 'custom';
  createdAt?: number;
  /** V10.1 (SECTION 20BG): true for a preset saved by V10.1: `settings` then holds only what differs from the defaults (everything else means "the default"). Absent = a whole copy, applied as before. */
  sparse?: boolean;
  settings: Partial<GameSettingsState>;
}

export const BUILT_IN_CUSTOM_SETTINGS_PRESETS: CustomSettingsPreset[] = [
  {
    id: 'builtin_default',
    name: 'Default / Balanced',
    description: 'Puts every game setting back to its factory default. Your look, sound, accessibility and interface-level choices are kept unless you tick the box at the top.', // V10.1 (SECTION 20BG): says what it does
    category: 'builtin',
    settings: { ...DEFAULT_GAME_SETTINGS }
  },
  {
    id: 'builtin_fast_ai_performance',
    name: 'Performance & Fast AI',
    description: 'A 14-day game with the UX Assist Pack and the simplified action bar switched on.', // V10.1 (SECTION 20BG): says what it sets
    category: 'builtin',
    settings: {
      totalDays: 14,
      simplifiedActionBarEnabled: true,
      uxAssistPackEnabled: true
    }
  },
  {
    id: 'builtin_deep_simulation',
    name: 'High Realism & Deep AI',
    description: 'Advanced loans, credit scores and decision transparency on, daily action limits on, and the Team Brain set to Expert.', // V10.1 (SECTION 20BG): says what it sets (it sets no governance or AI-difficulty switch)
    category: 'builtin',
    settings: {
      advancedLoansEnabled: true,
      creditScoreEnabled: true,
      teamBrainModeV63: 'expert_team',
      actionLimitsEnabled: true,
      decisionTransparencyEnabled: true
    }
  },
  {
    id: 'builtin_competitive_mp',
    name: 'Competitive Multiplayer',
    description: 'Win by most money, daily action limits on and the full game activity ledger on. It does not change AI fairness or difficulty.', // V10.1 (SECTION 20BG): says what it sets
    category: 'builtin',
    settings: {
      winCondition: 'money',
      actionLimitsEnabled: true,
      gameActivityLedgerEnabled: true
    }
  },
  {
    id: 'builtin_casual_solo',
    name: 'Casual Solo / Relaxed',
    description: 'The win-condition coach and UX Assist Pack on and daily action limits off. It does not change AI difficulty.', // V10.1 (SECTION 20BG): says what it sets
    category: 'builtin',
    settings: {
      winConditionCoachEnabled: true,
      uxAssistPackEnabled: true,
      actionLimitsEnabled: false
    }
  }
];

export const CUSTOM_SETTINGS_PRESETS_STORAGE_KEY = 'antigravity_custom_settings_presets_v1';
let memoryPresetCache: CustomSettingsPreset[] = [];
let presetSeqCounter = 0;

export function getCustomSettingsPresets(storageOverride?: V99StorageLike | null): CustomSettingsPreset[] { // V10.1 (SECTION 20BG): optional storage so tests (and a refused write) can be exercised
  try {
    const storage = storageOverride !== undefined ? storageOverride : (typeof localStorage !== 'undefined' ? localStorage : (typeof window !== 'undefined' ? window.localStorage : null));
    if (storage) {
      const raw = storage.getItem(CUSTOM_SETTINGS_PRESETS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // V9.9 (SECTION 20AT): only entries that really are presets (a hand-edited or foreign list no longer breaks the manager).
        // V10.1 (SECTION 20BG): a preset this browser refused to store still shows for this session (merged by id), instead of vanishing after the "Saved" message.
        if (Array.isArray(parsed)) return v101MergeSessionPresets(v99UsableCustomPresets(parsed as CustomSettingsPreset[]), memoryPresetCache);
      }
    }
  } catch (err) {
    console.error('Failed to load custom settings presets:', err);
  }
  return memoryPresetCache;
}
/** V10.1 (SECTION 20BG): the save that tells the truth. `stored` is false when the browser refused the write (blocked or full storage): the preset then lives for this session only. Only the settings that differ from the defaults are kept (a whole copy was about 38 KB per preset). */
export function saveCustomSettingsPresetChecked(name: string, description: string, settings: GameSettingsState, storageOverride?: V99StorageLike | null): { preset: CustomSettingsPreset; stored: boolean } {
  const storage = storageOverride !== undefined ? storageOverride : v99BrowserStorage();
  const customPresets = getCustomSettingsPresets(storage);
  const newPreset: CustomSettingsPreset = {
    id: `custom_preset_${Date.now()}_${++presetSeqCounter}`,
    name: name.trim() || 'Custom Preset',
    description: description.trim() || 'User-created custom settings preset',
    category: 'custom',
    createdAt: Date.now(),
    sparse: true,
    settings: v101PresetDeltaFromDefaults(settings)
  };
  const updated = [newPreset, ...customPresets];
  memoryPresetCache = updated;
  const stored = v99WriteJson(storage, CUSTOM_SETTINGS_PRESETS_STORAGE_KEY, updated);
  if (!stored) { v101NoteSessionOnlyPreset(newPreset.id); console.error('Failed to save custom settings preset: this browser would not store it (kept for this session only).'); }
  return { preset: newPreset, stored };
}

export function clearCustomSettingsPresetsCache(): void {
  memoryPresetCache = [];
  v101ForgetSessionPreset(null); // V10.1 (SECTION 20BG): nothing is left to merge back
  try {
    const storage = typeof localStorage !== "undefined" ? localStorage : (typeof window !== "undefined" ? window.localStorage : null);
    if (storage) {
      storage.removeItem(CUSTOM_SETTINGS_PRESETS_STORAGE_KEY);
    }
  } catch (err) {}
}

export function deleteCustomSettingsPreset(presetId: string): boolean {
  const customPresets = getCustomSettingsPresets();
  const filtered = customPresets.filter(p => p.id !== presetId);
  memoryPresetCache = filtered;
  v101ForgetSessionPreset(presetId); // V10.1 (SECTION 20BG): a deleted preset is not merged back
  try {
    const storage = typeof localStorage !== 'undefined' ? localStorage : (typeof window !== 'undefined' ? window.localStorage : null);
    if (storage) {
      storage.setItem(CUSTOM_SETTINGS_PRESETS_STORAGE_KEY, JSON.stringify(filtered));
    }
    return true;
  } catch (err) {
    console.error('Failed to delete custom settings preset:', err);
    return false;
  }
}

export function exportSettingsToJson(settings: GameSettingsState, presetName?: string): string {
  const payload = {
    version: '7.3',
    timestamp: new Date().toISOString(),
    presetName: presetName || 'Australia Game settings',
    settingsCount: Object.keys(settings).length,
    settings: settings
  };
  return JSON.stringify(payload, null, 2);
}

export function importSettingsFromJson(jsonString: string): { success: boolean; settings?: Partial<GameSettingsState>; error?: string; diffCount?: number; repaired?: string[] } {
  try {
    const parsed = JSON.parse(jsonString);
    const targetSettings = parsed.settings || parsed;
    if (!targetSettings || typeof targetSettings !== 'object') {
      return { success: false, error: 'Invalid settings format: root object is empty or invalid.' };
    }
    const validatedSettings: Partial<GameSettingsState> = {};
    let diffCount = 0;
    const defaultKeys = Object.keys(DEFAULT_GAME_SETTINGS);
    for (const key of Object.keys(targetSettings)) {
      if (defaultKeys.includes(key)) {
        validatedSettings[key as keyof GameSettingsState] = targetSettings[key];
        diffCount++;
      }
    }
    // V9.9 (SECTION 20AT): a recognised name is not enough — a value of the wrong kind (totalDays: "abc" made the match
    // endless, "Day 3 / NaN") is left out and a core number outside its range is brought into it; both are reported.
    const v99Checked = sanitizeSettingsPatch(validatedSettings);
    (Object.keys(validatedSettings) as (keyof GameSettingsState)[]).forEach(key => { delete validatedSettings[key]; });
    Object.assign(validatedSettings, v99Checked.settings);
    if (validatedSettings.autoModeSettings) {
      validatedSettings.autoModeSettings = sanitizeAutoModeGlobalSettings(validatedSettings.autoModeSettings);
    }
    if (typeof validatedSettings.autoModeEnabled !== 'boolean') {
      validatedSettings.autoModeEnabled = false;
    }
    if (diffCount === 0) {
      return { success: false, error: 'No recognized game settings keys found in JSON file.' };
    }
    return { success: true, settings: validatedSettings, diffCount, repaired: v99Checked.repaired };
  } catch (err: any) {
    return { success: false, error: `JSON Parse Error: ${err?.message || 'Malformed JSON content'}` };
  }
}

// --- SETTINGS PRESET MANAGER MODAL COMPONENT ---

export interface SettingsPresetManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSettings: GameSettingsState;
  onApplyPresetSettings: (presetSettings: Partial<GameSettingsState>, presetName: string, options?: { includeProfile?: boolean }) => void; // V10.1 (SECTION 20BG): the caller confirms and applies; includeProfile is the opt-in for look, sound and accessibility settings
  themeStyles: any;
}

export const SettingsPresetManagerModal: React.FC<SettingsPresetManagerModalProps> = ({
  isOpen,
  onClose,
  currentSettings,
  onApplyPresetSettings,
  themeStyles
}) => {
  const [customPresets, setCustomPresets] = React.useState<CustomSettingsPreset[]>(() => getCustomSettingsPresets());
  const [selectedPresetId, setSelectedPresetId] = React.useState<string>('builtin_default');
  const [newPresetName, setNewPresetName] = React.useState<string>('');
  const [newPresetDesc, setNewPresetDesc] = React.useState<string>('');
  const [showSaveForm, setShowSaveForm] = React.useState<boolean>(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [toastIsWarning, setToastIsWarning] = React.useState<boolean>(false); // V10.1 (SECTION 20BG): a refused save is shown as a warning, not as "Saved"
  const [includeProfile, setIncludeProfile] = React.useState<boolean>(false); // V10.1 (SECTION 20BG): off = a preset leaves look, sound and accessibility alone

  if (!isOpen) return null;

  const allPresets = [...BUILT_IN_CUSTOM_SETTINGS_PRESETS, ...customPresets];
  const activePreset = allPresets.find(p => p.id === selectedPresetId) || allPresets[0];

  const handleApply = (preset: CustomSettingsPreset) => {
    // V10.1 (SECTION 20BG): the preset is not applied here any more. The caller shows what would change (a count, a warning in a running match) and applies it once the player confirms.
    onApplyPresetSettings(v101PresetEffectiveSettings(preset), preset.name, { includeProfile });
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;
    const saved = saveCustomSettingsPresetChecked(newPresetName, newPresetDesc, currentSettings); // V10.1 (SECTION 20BG): says whether the browser really stored it
    const created = saved.preset;
    setCustomPresets(getCustomSettingsPresets());
    setSelectedPresetId(created.id);
    setNewPresetName('');
    setNewPresetDesc('');
    setShowSaveForm(false);
    setToastIsWarning(!saved.stored);
    setToastMessage(v101PresetSaveMessage(created.name, saved.stored));
    setTimeout(() => setToastMessage(null), saved.stored ? 3000 : 8000);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Delete custom preset "${name}"?`)) {
      deleteCustomSettingsPreset(id);
      setCustomPresets(getCustomSettingsPresets());
      if (selectedPresetId === id) setSelectedPresetId('builtin_default');
    }
  };

  return (
    <div className="fixed inset-0 z-[1050] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-sky-500/40 rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden text-slate-100">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2 font-bold text-lg text-sky-400">
            <span>🎨 Settings Preset Manager</span>
            <span className="text-xs px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold border border-sky-500/30">
              {allPresets.length} Presets Available
            </span>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded">✕</button>
        </div>

        {toastMessage && (
          <div className={`mx-4 mt-3 p-2.5 rounded text-xs font-semibold flex items-center gap-2 ${toastIsWarning ? 'bg-amber-500/20 border border-amber-500/40 text-amber-200' : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'}`} role="status" data-testid="v101-preset-toast">
            <span>{toastIsWarning ? '⚠️' : '✅'} {toastMessage}</span>
          </div>
        )}

        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          <label className="flex items-start gap-2 text-xs text-slate-300" data-testid="v101-preset-include-profile">
            <input type="checkbox" checked={includeProfile} onChange={e => setIncludeProfile(e.target.checked)} className="mt-0.5" />
            <span>Also change my look, sound, accessibility and layout settings. {V101_PRESET_PROFILE_NOTE}</span>
          </label>{/* V10.1 (SECTION 20BG): the opt-in; off by default */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Select Preset</span>
            <button
              type="button"
              onClick={() => setShowSaveForm(!showSaveForm)}
              className="px-3 py-1 text-xs font-bold rounded bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-1"
            >
              <span>{showSaveForm ? 'Cancel Save' : '💾 Save Current Configuration as Preset'}</span>
            </button>
          </div>

          {showSaveForm && (
            <form onSubmit={handleSaveCustom} className="p-3.5 bg-slate-950 rounded-lg border border-sky-500/30 space-y-3">
              <h4 className="text-xs font-bold text-sky-300 uppercase">Create New Custom Preset</h4>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Preset Name (e.g. Competitive 2v2 Speedrun)"
                  value={newPresetName}
                  onChange={e => setNewPresetName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded text-xs bg-slate-900 border border-slate-700 text-white"
                  required
                />
                <textarea
                  placeholder="Preset Description / Notes..."
                  value={newPresetDesc}
                  onChange={e => setNewPresetDesc(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-1.5 rounded text-xs bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowSaveForm(false)} className="px-3 py-1 text-xs rounded bg-slate-800 text-slate-300">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1 text-xs font-bold rounded bg-emerald-600 hover:bg-emerald-500 text-white">
                  Save Preset
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allPresets.map(preset => {
              const isSelected = preset.id === selectedPresetId;
              return (
                <div
                  key={preset.id}
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected ? 'bg-sky-950/40 border-sky-400 ring-1 ring-sky-400' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm text-slate-100">{preset.name}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                        preset.category === 'builtin' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      }`}>
                        {preset.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mb-3 line-clamp-2">{preset.description}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/5 pt-2.5 mt-1">
                    <span className="text-[11px] text-slate-500">{v101PresetCountLine(preset, currentSettings, includeProfile)}</span>{/* V10.1 (SECTION 20BG): the real number of changes from where you are now (it said how many settings the preset stores) */}
                    <div className="flex items-center gap-1.5">
                      {preset.category === 'custom' && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDelete(preset.id, preset.name); }}
                          className="px-2 py-1 text-[11px] rounded bg-red-950/40 text-red-400 hover:bg-red-900/60 border border-red-900/40"
                        >
                          Delete
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleApply(preset); }}
                        className="px-3 py-1 text-xs font-bold rounded bg-sky-600 hover:bg-sky-500 text-white"
                      >
                        Apply Preset
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-4 border-t border-white/10 flex justify-end gap-2 bg-slate-950">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// --- SETTINGS IMPORT / EXPORT MODAL COMPONENT ---

export interface SettingsImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSettings: GameSettingsState;
  onApplyImportedSettings: (imported: Partial<GameSettingsState>) => void;
  themeStyles: any;
}

export const SettingsImportExportModal: React.FC<SettingsImportExportModalProps> = ({
  isOpen,
  onClose,
  currentSettings,
  onApplyImportedSettings,
  themeStyles
}) => {
  const [activeTab, setActiveTab] = React.useState<'export' | 'import'>('export');
  const [importJsonText, setImportJsonText] = React.useState<string>('');
  const [importResult, setImportResult] = React.useState<{ success: boolean; settings?: Partial<GameSettingsState>; error?: string; diffCount?: number; repaired?: string[] } | null>(null);
  const [copyFeedback, setCopyFeedback] = React.useState<boolean>(false);

  if (!isOpen) return null;

  const exportJsonStr = exportSettingsToJson(currentSettings);

  const handleCopyExport = () => {
    navigator.clipboard.writeText(exportJsonStr);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2500);
  };

  const handleDownloadExport = () => {
    const blob = new Blob([exportJsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `antigravity_settings_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); // V10.1 (SECTION 20BK): added to the page and revoked after a delay
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), V101_DOWNLOAD_REVOKE_MS);
  };

  const handleValidateImport = () => {
    const res = importSettingsFromJson(importJsonText);
    setImportResult(res);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        setImportJsonText(text);
        setImportResult(importSettingsFromJson(text));
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-[1050] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-sky-500/40 rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden text-slate-100">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <h3 className="font-bold text-lg text-sky-400">📥 Import &amp; Export All Settings</h3>
            <div className="flex bg-slate-800 rounded p-0.5 border border-slate-700">
              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className={`px-3 py-1 text-xs font-bold rounded ${activeTab === 'export' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                📤 Export Settings
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('import')}
                className={`px-3 py-1 text-xs font-bold rounded ${activeTab === 'import' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                📥 Import Settings
              </button>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded">✕</button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {activeTab === 'export' ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-300">
                Copy or download your complete current game configuration as JSON.
              </p>
              <div className="relative">
                <textarea
                  readOnly
                  value={exportJsonStr}
                  rows={14}
                  className="w-full p-3 font-mono text-xs bg-slate-950 border border-slate-800 rounded-lg text-sky-300 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCopyExport}
                  className="px-4 py-2 rounded text-xs font-bold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 flex items-center gap-1.5"
                >
                  <span>{copyFeedback ? '✅ Copied to Clipboard!' : '📋 Copy JSON'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadExport}
                  className="px-4 py-2 rounded text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-1.5"
                >
                  <span>💾 Download JSON File</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                <label className="block text-xs font-bold text-sky-300">Option 1: Upload Settings JSON File</label>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-bold file:bg-sky-600 file:text-white hover:file:bg-sky-500"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-sky-300">Option 2: Paste Settings JSON Content</label>
                <textarea
                  value={importJsonText}
                  onChange={e => { setImportJsonText(e.target.value); setImportResult(null); }}
                  placeholder="Paste settings JSON here..."
                  rows={8}
                  className="w-full p-3 font-mono text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleValidateImport}
                  className="px-4 py-1.5 rounded text-xs font-bold bg-sky-700 hover:bg-sky-600 text-white"
                >
                  Validate JSON Format
                </button>
              </div>

              {importResult && (
                <div className={`p-3.5 rounded-lg border text-xs space-y-2 ${importResult.success ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' : 'bg-red-950/40 border-red-500/40 text-red-200'}`}>
                  {importResult.success ? (
                    <div>
                      <div className="font-bold flex items-center gap-1 text-emerald-400">
                        <span>✅ Validated JSON schema successfully!</span>
                      </div>
                      <p className="mt-1">Found <strong>{importResult.diffCount}</strong> recognized setting keys to apply.</p>
                      {/* V9.9 (SECTION 20AT): say so when some values could not be used. */}
                      {importResult.repaired && importResult.repaired.length > 0 && (
                        <p className="mt-1 text-amber-300" data-testid="v99-import-repaired">⚠️ {describeRepairedSettings(importResult.repaired)}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (importResult.settings) {
                            onApplyImportedSettings(importResult.settings);
                            onClose();
                          }
                        }}
                        className="mt-3 px-4 py-2 font-bold rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        Apply Imported Settings Now
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="font-bold text-red-400">❌ Import Validation Failed</div>
                      <p className="mt-1">{importResult.error}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/10 flex justify-end bg-slate-950">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};


export interface UnsavedInterfacePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameSettings: GameSettingsState;
  draftSettings: Partial<GameSettingsState>;
  onApplyChanges: () => void;
  onDiscardDrafts: () => void;
  onDiscardSingleField: (key: keyof GameSettingsState) => void;
  themeStyles: any;
  depReport?: any;
}

export const UnsavedInterfacePreviewModal: React.FC<UnsavedInterfacePreviewModalProps> = ({
  isOpen,
  onClose,
  gameSettings,
  draftSettings,
  onApplyChanges,
  onDiscardDrafts,
  onDiscardSingleField,
  themeStyles,
  depReport
}) => {
  if (!isOpen) return null;

  const modifiedKeys = (Object.keys(draftSettings) as (keyof GameSettingsState)[]).filter(k => {
    const cur = gameSettings[k];
    const draft = draftSettings[k];
    return draft !== undefined && (typeof settingsValuesEqual === 'function' ? !settingsValuesEqual(cur, draft) : cur !== draft);
  });

  return (
    <div className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/40 rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[calc(100dvh-2rem)] overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-amber-950/40">
          <div className="flex items-center gap-2 font-bold text-lg text-amber-300">
            <span>🛡️ Unsaved Interface Preview</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-500/30 font-semibold">
              {modifiedKeys.length} Setting{modifiedKeys.length !== 1 ? 's' : ''} Modified
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded text-sm transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Diff List Body */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {modifiedKeys.length === 0 ? (
            <div className="text-sm opacity-75 py-8 text-center">No unsaved draft changes pending.</div>
          ) : (
            modifiedKeys.map(keyStr => {
              const meta = SETTINGS_HUB_FIELD_META[keyStr as string];
              const section = SETTINGS_HUB_SECTION_INDEX.find(s => s.fieldKeys.includes(keyStr));
              const appliedVal = gameSettings[keyStr];
              const draftVal = draftSettings[keyStr];

              const defaultVal = DEFAULT_GAME_SETTINGS[keyStr];
              const isResetToDefault = (typeof settingsValuesEqual === 'function' ? settingsValuesEqual(draftVal, defaultVal) : draftVal === defaultVal);

              const isInert = Boolean(depReport && depReport.violations && depReport.violations.some((v: any) => v.settingKey === keyStr));
              const isConflicted = Boolean(depReport && depReport.conflicts && depReport.conflicts.some((c: any) => c.settingA === keyStr || c.settingB === keyStr));

              return (
                <div key={String(keyStr)} className="p-3 rounded-lg border border-slate-700 bg-black/40 flex flex-col gap-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-1.5">
                    <div className="font-bold text-sm text-sky-300">
                      {meta?.label || section?.title || String(keyStr)}
                      <span className="text-[10px] font-mono opacity-50 font-normal ml-2">({String(keyStr)})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isResetToDefault ? (
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          Reset to Default
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Custom Edit
                        </span>
                      )}
                      {isInert && (
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-600/30 text-amber-200 border border-amber-600/50">
                          Inert Warning
                        </span>
                      )}
                      {isConflicted && (
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                          Conflict Rule
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onDiscardSingleField(keyStr)}
                        className="px-2 py-0.5 rounded text-[11px] bg-slate-700 hover:bg-slate-600 text-slate-300 transition"
                        title="Revert draft change for this field"
                      >
                        Revert
                      </button>
                    </div>
                  </div>

                  {/* Side-by-Side Comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div className="p-2 rounded bg-slate-800/80 border border-slate-700">
                      <span className="text-[11px] font-semibold text-slate-400 block mb-1">Applied (Current Baseline):</span>
                      <div className="font-mono text-xs text-red-300 break-all">
                        {typeof appliedVal === 'object' ? JSON.stringify(appliedVal) : String(appliedVal)}
                      </div>
                    </div>
                    <div className="p-2 rounded bg-amber-950/40 border border-amber-500/30">
                      <span className="text-[11px] font-semibold text-amber-300 block mb-1">Draft (Unsaved Preview):</span>
                      <div className="font-mono text-xs text-emerald-300 break-all">
                        {typeof draftVal === 'object' ? JSON.stringify(draftVal) : String(draftVal)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 bg-slate-950">
          <button
            type="button"
            onClick={onDiscardDrafts}
            className="px-4 py-2 rounded text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            Discard All Drafts
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
            >
              Continue Editing
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyChanges();
                onClose();
              }}
              className="px-4 py-2 rounded text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow transition"
            >
              Apply All Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface UnsavedInterfacePreviewBannerProps {
  currentSettings: GameSettingsState;
  savedSettings: GameSettingsState;
  onApplyChanges?: () => void;
  onResetUnsaved?: () => void;
  onOpenDiffModal?: () => void;
  className?: string;
}

export const UnsavedInterfacePreviewBannerComponent: React.FC<UnsavedInterfacePreviewBannerProps> = ({
  currentSettings,
  savedSettings,
  onApplyChanges,
  onResetUnsaved,
  onOpenDiffModal,
  className
}) => {
  const dirtyChanges = useMemo(() => {
    const keys = Object.keys(currentSettings) as (keyof GameSettingsState)[];
    return keys.filter(k => {
      const cur = currentSettings[k];
      const sav = savedSettings[k];
      return typeof settingsValuesEqual === 'function' ? !settingsValuesEqual(cur, sav) : cur !== sav;
    });
  }, [currentSettings, savedSettings]);

  if (dirtyChanges.length === 0) {
    return null;
  }

  return (
    <div className={`bg-amber-950/90 border border-amber-500/50 text-amber-100 px-4 py-2.5 rounded-lg flex flex-wrap items-center justify-between gap-2 shadow-lg ${className || ''}`}>
      <div className="flex items-center space-x-2">
        <span className="text-amber-400 font-bold">⚠️ Unsaved Preview Changes</span>
        <span className="text-xs text-amber-200 font-semibold">
          ({dirtyChanges.length} setting{dirtyChanges.length > 1 ? 's' : ''} modified in draft)
        </span>
      </div>
      <div className="flex items-center space-x-2">
        {onOpenDiffModal && (
          <button
            type="button"
            onClick={onOpenDiffModal}
            className="px-2.5 py-1 text-xs bg-amber-700/80 hover:bg-amber-600 text-white rounded font-semibold transition-colors flex items-center gap-1"
          >
            <span>👁️ Preview Diffs</span>
          </button>
        )}
        <button
          type="button"
          onClick={onResetUnsaved}
          className="px-2.5 py-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-200 rounded font-medium transition-colors"
        >
          Discard Draft
        </button>
        <button
          type="button"
          onClick={onApplyChanges}
          className="px-3 py-1 text-xs bg-amber-600 hover:bg-amber-500 text-white rounded font-semibold transition-colors shadow"
        >
          Apply Changes
        </button>
      </div>
    </div>
  );
};

export const SettingsSectionFinder = SectionFinderComponent;


