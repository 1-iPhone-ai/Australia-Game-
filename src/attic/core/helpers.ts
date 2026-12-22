// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
export const SETTINGS_HUB_FIELD_METADATA = SETTINGS_HUB_FIELD_META;


export function drawGameRandomChoice<T>(
  array: readonly T[],
  domain?: RngScopeDomain,
  mode: RandomnessMode = 'deterministic'
): T {
  if (!array || array.length === 0) return (array ? array[0] : undefined) as T;
  const rand = drawGameRandom(domain, mode);
  const index = Math.floor(rand * array.length);
  return array[Math.min(index, array.length - 1)];
}


export function drawGameRandomInt(
  min: number,
  max: number,
  domain?: RngScopeDomain,
  mode: RandomnessMode = 'deterministic'
): number {
  const rand = drawGameRandom(domain, mode);
  return Math.floor(min + rand * (max - min + 1));
}


export interface ReplayDrawValidationResult {
  valid: boolean;
  status: 'valid' | 'missing' | 'additional' | 'reordered' | 'mismatched' | 'exhausted';
  totalExpected: number;
  totalRecorded: number;
  divergenceIndex?: number;
  divergenceDetails?: string;
  mismatches: Array<{
    index: number;
    expected: RecordedRandomDraw;
    actual?: RecordedRandomDraw;
    reason: string;
  }>;
}


export function validateReplayRandomDraws(
  expectedDraws: RecordedRandomDraw[],
  actualDraws: RecordedRandomDraw[]
): ReplayDrawValidationResult {
  const mismatches: ReplayDrawValidationResult['mismatches'] = [];
  const expectedCount = expectedDraws ? expectedDraws.length : 0;
  const actualCount = actualDraws ? actualDraws.length : 0;

  if (expectedCount === 0 && actualCount === 0) {
    return { valid: true, status: 'valid', totalExpected: 0, totalRecorded: 0, mismatches: [] };
  }

  if (expectedCount > 0 && actualCount === 0) {
    return {
      valid: false,
      status: 'missing',
      totalExpected: expectedCount,
      totalRecorded: 0,
      divergenceIndex: 0,
      divergenceDetails: `All expected random draws missing during replay: expected ${expectedCount}, got 0`,
      mismatches: [{
        index: 0,
        expected: expectedDraws[0],
        reason: 'Random draw queue missing completely'
      }]
    };
  }

  const minCount = Math.min(expectedCount, actualCount);

  for (let i = 0; i < minCount; i++) {
    const exp = expectedDraws[i];
    const act = actualDraws[i];

    if (exp.id && act.id && exp.id !== act.id) {
      mismatches.push({
        index: i,
        expected: exp,
        actual: act,
        reason: `ID mismatch at index ${i}: expected '${exp.id}', actual '${act.id}'`
      });
    } else if (exp.system && act.system && exp.system !== act.system) {
      mismatches.push({
        index: i,
        expected: exp,
        actual: act,
        reason: `System domain mismatch at index ${i}: expected '${exp.system}', actual '${act.system}'`
      });
    } else if (Math.abs(exp.value - act.value) > 1e-6) {
      mismatches.push({
        index: i,
        expected: exp,
        actual: act,
        reason: `Value mismatch at index ${i}: expected ${exp.value}, actual ${act.value}`
      });
    } else if (exp.seq !== undefined && act.seq !== undefined && exp.seq !== act.seq) {
      mismatches.push({
        index: i,
        expected: exp,
        actual: act,
        reason: `Draw sequence reordered at index ${i}: expected seq ${exp.seq}, actual seq ${act.seq}`
      });
    }
  }

  if (mismatches.length > 0) {
    const first = mismatches[0];
    return {
      valid: false,
      status: first.reason.includes('reordered') ? 'reordered' : 'mismatched',
      totalExpected: expectedCount,
      totalRecorded: actualCount,
      divergenceIndex: first.index,
      divergenceDetails: first.reason,
      mismatches
    };
  }

  if (actualCount < expectedCount) {
    return {
      valid: false,
      status: 'exhausted',
      totalExpected: expectedCount,
      totalRecorded: actualCount,
      divergenceIndex: actualCount,
      divergenceDetails: `Exhausted random draws during replay: expected ${expectedCount}, got ${actualCount}`,
      mismatches: [{
        index: actualCount,
        expected: expectedDraws[actualCount],
        reason: `Random draw queue exhausted at index ${actualCount}`
      }]
    };
  }

  if (actualCount > expectedCount) {
    return {
      valid: false,
      status: 'additional',
      totalExpected: expectedCount,
      totalRecorded: actualCount,
      divergenceIndex: expectedCount,
      divergenceDetails: `Additional unexpected random draws generated during replay: expected ${expectedCount}, got ${actualCount}`,
      mismatches: [{
        index: expectedCount,
        expected: actualDraws[expectedCount],
        reason: `Additional unexpected draw at index ${expectedCount}`
      }]
    };
  }

  return {
    valid: true,
    status: 'valid',
    totalExpected: expectedCount,
    totalRecorded: actualCount,
    mismatches: []
  };
}


function getActiveRngScope(): RngScopeDomain | null {
  return globalRngRegistry.activeRngScope;
}


function setRngStreamState(domain: RngScopeDomain, state: Partial<RngStreamState>): void {
  let targetDomain: RngScopeDomain | undefined = domain;
  if (!globalRngRegistry.streams[targetDomain]) {
    const lower = String(domain).toLowerCase();
    targetDomain = (Object.keys(globalRngRegistry.streams) as RngScopeDomain[]).find(
      d => d.toLowerCase() === lower
    );
  }
  const key = targetDomain || domain;
  if (globalRngRegistry.streams[key]) {
    globalRngRegistry.streams[key] = { ...globalRngRegistry.streams[key], ...state };
  }
}

export function reseedMasterRng(seed: number): void {
  globalRngRegistry.reseedMaster(seed);
}


interface RngStreamController {
  nextFloat: () => number;
  nextInt: (min: number, max: number) => number;
  choice: <T>(arr: readonly T[]) => T;
  nextRange: (min: number, max: number) => number;
  getState: () => RngStreamState;
}


export function getRngStream(domain: RngScopeDomain): RngStreamController {
  return {
    nextFloat: () => drawGameplayRandom(domain),
    nextInt: (min: number, max: number) => Math.floor(min + drawGameplayRandom(domain) * (max - min + 1)),
    choice: <T,>(arr: readonly T[]) => drawGameplayRandomChoice(domain, arr),
    nextRange: (min: number, max: number) => min + drawGameplayRandom(domain) * (max - min),
    getState: () => getRngStreamState(domain)
  };
}


export function nextReplayEventId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.replayEvent += 1;
  return `${matchId}:replayevt:${counters.replayEvent}`;
}


export function generateDeterministicId(
  stateOrPrefix?: GameState | ExtendedGameState | string | DeterministicCounters,
  prefixOrState?: string | GameState | ExtendedGameState
): string {
  if (stateOrPrefix !== undefined && prefixOrState !== undefined) {
    return nextDeterministicId(stateOrPrefix, prefixOrState);
  }
  if (stateOrPrefix !== undefined) {
    return nextDeterministicId(stateOrPrefix);
  }
  return nextDeterministicId();
}


function nextApprovalId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.approval += 1;
  return `${matchId}:approval:${counters.approval}`;
}


function nextTreasuryRequestId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.treasuryRequest += 1;
  return `${matchId}:treasury:${counters.treasuryRequest}`;
}


interface TeamBrainScoreBreakdownV63 {
  money: number;
  risk: number;
  team: number;
  support: number;
  travel: number;
  challenge: number;
  resource: number;
  sabotage: number;
  control: number;
  comeback: number;
  totalDelta: number;
  reasons: string[];
}


interface FeatureDescriptor {
  id: string;
  label: string;
  description: string;
  scopeTags: SettingScopeTag[];
  affects: SettingAffectsKind;
  effectKind: SettingEffectKind;
}


export function getEffectiveModalSizeMode(surfaceId: string, settings?: GameSettingsState): ModalSizeMode {
  const modalSettings = sanitizeModalSizeSettings(settings?.modalSizeSettings);
  return modalSettings.surfaceSizeOverrides[surfaceId] || modalSettings.globalSizeMode || 'standard';
}


export function getModalSizeClasses(mode: ModalSizeMode): { container: string; body: string } {
  switch (mode) {
    case 'compact':
      return {
        container: 'max-w-[480px] w-full max-h-[50vh]',
        body: 'max-h-[calc(50vh-120px)] overflow-y-auto break-words'
      };
    case 'wide':
      return {
        container: 'max-w-[900px] w-full max-h-[calc(100dvh-2rem)]',
        body: 'max-h-[calc(85vh-120px)] overflow-y-auto break-words'
      };
    case 'fullscreen':
      return {
        container: 'w-screen h-screen max-w-none max-h-none rounded-none',
        body: 'h-[calc(100vh-120px)] overflow-y-auto break-words'
      };
    case 'standard':
    default:
      return {
        container: 'max-w-[640px] w-full max-h-[70vh]',
        body: 'max-h-[calc(70vh-120px)] overflow-y-auto break-words'
      };
  }
}


export function sanitizeUiRescueSettings(input: unknown): UiRescueSettings {
  return sanitizeRescueSettings(input);
}


export function resetSafeAreaPreviewSettings(settings?: GameSettingsState): GameSettingsState {
  const base = settings || DEFAULT_GAME_SETTINGS;
  return {
    ...base,
    safeAreaPreviewSettings: createDefaultSafeAreaPreviewSettings(),
  };
}


// --- 8. Unified Modal Wrapper Component ---
export interface UnifiedModalWrapperProps {
  surfaceId: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  gameSettings?: GameSettingsState;
  children: React.ReactNode;
  footer?: React.ReactNode;
  headerExtra?: React.ReactNode;
  customSizeMode?: ModalSizeMode;
}


export function parseExperienceIntentText(text: string): ParsedGameExperienceIntent {
  return parseMultiClauseExperienceIntent(text);
}


export function recommendSmartSettingsProfile(matchSetup: any): { recommendedProfile: SmartSettingsProfile; reason: string; presetId?: string } {
  if (!matchSetup) {
    const defaultPreset = getPresetById('balanced_default')!;
    return {
      recommendedProfile: defaultPreset.profile,
      reason: 'No match setup provided; defaulting to Balanced Default preset.',
      presetId: defaultPreset.id
    };
  }

  if (matchSetup.preferencePresetId) {
    const preset = getPresetById(matchSetup.preferencePresetId);
    if (preset) {
      return {
        recommendedProfile: preset.profile,
        reason: `Recommending profile matching specified preset '${preset.label}'.`,
        presetId: preset.id
      };
    }
  }

  if (matchSetup.isNewPlayer || matchSetup.playerExperienceLevel === 'beginner') {
    const preset = getPresetById('new_player_guided')!;
    return {
      recommendedProfile: preset.profile,
      reason: 'Recommending New Player Guided profile for beginner players.',
      presetId: preset.id
    };
  }

  if (matchSetup.gameMode === 'coop' || matchSetup.gameMode === 'team_vs_team') {
    const preset = getPresetById('team_tactician')!;
    return {
      recommendedProfile: preset.profile,
      reason: 'Recommending Team Tactician profile for team-based match setups.',
      presetId: preset.id
    };
  }

  if (matchSetup.difficulty === 'hard' || matchSetup.difficulty === 'expert') {
    const preset = getPresetById('competitive_fair')!;
    return {
      recommendedProfile: preset.profile,
      reason: 'Recommending Competitive Fair profile for high-difficulty matches.',
      presetId: preset.id
    };
  }

  const defaultPreset = getPresetById('balanced_default')!;
  return {
    recommendedProfile: defaultPreset.profile,
    reason: 'Recommending Balanced Default profile for general match setup.',
    presetId: defaultPreset.id
  };
}

