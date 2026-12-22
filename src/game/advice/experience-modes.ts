// <imports> written by `npm run imports`: do not edit this block
import { type GameSettingsState } from '../saves/save-load-replay';
// </imports>
// ============================================================================
// SECTION 20AG: V9.6 EXPERIENCE MODES — TWO GAMES, ONE FOCUSED SCREEN
// ----------------------------------------------------------------------------
// The travel/challenge game and the national-economy simulation used to compete
// for the same HUD, menus, inspectors and notifications. This section gives the
// match ONE top-level `experienceMode` setting and ONE visibility gate:
//
//   explorer  (default)  challenges, travel, trade, crafting, sabotage, loans,
//                        characters, the rival AI and teams. Every national
//                        system (V10.0–V10.13) is hidden from all menus,
//                        inspectors, HUD lines and notifications, and its
//                        per-turn processing is skipped.
//   nation               the reverse emphasis: challenges still exist, but the
//                        HUD, objectives and event feed foreground the
//                        national systems.
//   full                 the exact V9.5 behaviour (everything on, V9 ordering).
//
// Rules this section guarantees:
//   • `isSystemVisible(systemId, settings)` is THE gate. The main component, the
//     reducer, the Guardian evaluators, the Co-Pilot rankings and the pure
//     input builders all call it instead of re-deriving mode checks.
//   • A settings object WITHOUT the key resolves to 'full'. Pre-V9.6 saves,
//     replay headers and partial test fixtures therefore keep every system on.
//     Only DEFAULT_GAME_SETTINGS carries the explicit 'explorer' default, so a
//     fresh match starts focused and an old match loses nothing.
//   • Existing per-system flags (`nationalSystemsEnabled`, `industriesEnabled`,
//     …) keep working unchanged inside 'nation' and 'full'; explorer simply
//     wins over them.
//   • No randomness. Nothing here touches AI memory or canonical state.
// ============================================================================

/** The three ways a match can be experienced. Persisted in GameSettingsState.experienceMode. */
export type ExperienceMode = 'explorer' | 'nation' | 'full';

export const EXPERIENCE_MODES: readonly ExperienceMode[] = ['explorer', 'nation', 'full'] as const;

/** What a settings object lacking the key means: pre-V9.6 content, everything on. */
export const LEGACY_EXPERIENCE_MODE: ExperienceMode = 'full';

export function isExperienceMode(value: unknown): value is ExperienceMode {
  return value === 'explorer' || value === 'nation' || value === 'full';
}

/** Coerce an unknown value (save file, import, URL) to a mode, with an explicit fallback. */
export function coerceExperienceMode(value: unknown, fallback: ExperienceMode): ExperienceMode {
  return isExperienceMode(value) ? value : fallback;
}

/** Anything that looks like settings: GameSettingsState, a partial fixture, `{}`, null. */
export type ExperienceSettingsLike = { readonly [key: string]: unknown } | null | undefined;

/**
 * Resolve the live mode. A MISSING or invalid key means 'full' so that every
 * pre-V9.6 save, replay header, scenario fixture and `{}` settings bag keeps
 * its systems on. DEFAULT_GAME_SETTINGS sets 'explorer' explicitly.
 */
export function resolveExperienceMode(settings: ExperienceSettingsLike): ExperienceMode {
  if (!settings || typeof settings !== 'object') return LEGACY_EXPERIENCE_MODE;
  return coerceExperienceMode(settings.experienceMode, LEGACY_EXPERIENCE_MODE);
}

/** Every gameplay system the gate knows about. Explorer systems are always visible. */
export type ExperienceSystemId =
  // Explorer layer (visible in every mode)
  | 'challenges' | 'travel' | 'trade' | 'crafting' | 'shop' | 'sabotage' | 'loans' | 'characters' | 'aiOpponent' | 'teams'
  // National layer (hidden in explorer)
  | 'nationalSystems' | 'industries' | 'infraNetworks' | 'megaprojects' | 'nationalDevelopment' | 'innovation'
  | 'systemicRisk' | 'nationalPriorities' | 'economicGeography' | 'capitalAllocation' | 'workforce'
  | 'stateCapacity' | 'publicFinance' | 'households';

export type ExperienceSystemFamily = 'explorer' | 'national';

export interface ExperienceSystemDefinition {
  readonly id: ExperienceSystemId;
  readonly family: ExperienceSystemFamily;
  readonly label: string;
  readonly icon: string;
  /** Existing per-system flag (V10.x). `null` for systems with no flag of their own. */
  readonly settingKey: keyof GameSettingsState | null;
  /** The section that implements it, for diagnostics. */
  readonly section: string;
}

export const EXPERIENCE_SYSTEM_REGISTRY: readonly ExperienceSystemDefinition[] = [
  { id: 'challenges', family: 'explorer', label: 'Challenges', icon: '🎯', settingKey: null, section: '7' },
  { id: 'travel', family: 'explorer', label: 'Travel', icon: '🧭', settingKey: null, section: '7' },
  { id: 'trade', family: 'explorer', label: 'Trade & markets', icon: '💱', settingKey: null, section: '8' },
  { id: 'crafting', family: 'explorer', label: 'Crafting', icon: '🛠', settingKey: null, section: '7' },
  { id: 'shop', family: 'explorer', label: 'Shop', icon: '🛒', settingKey: null, section: '7' },
  { id: 'sabotage', family: 'explorer', label: 'Sabotage', icon: '🕵️', settingKey: null, section: '7' },
  { id: 'loans', family: 'explorer', label: 'Loans', icon: '🏦', settingKey: null, section: '8' },
  { id: 'characters', family: 'explorer', label: 'Characters & mastery', icon: '👤', settingKey: null, section: '7' },
  { id: 'aiOpponent', family: 'explorer', label: 'Rival AI', icon: '🤖', settingKey: null, section: '9' },
  { id: 'teams', family: 'explorer', label: 'Teams', icon: '🤝', settingKey: null, section: '8' },
  { id: 'nationalSystems', family: 'national', label: 'National Systems & Networks', icon: '🇦🇺', settingKey: 'nationalSystemsEnabled', section: '20S' },
  { id: 'industries', family: 'national', label: 'Industries & Supply Chains', icon: '🏭', settingKey: 'industriesEnabled', section: '20T' },
  { id: 'infraNetworks', family: 'national', label: 'Strategic Infrastructure Networks', icon: '🕸', settingKey: 'infraNetworksEnabled', section: '20U' },
  { id: 'megaprojects', family: 'national', label: 'National Megaprojects', icon: '🏗', settingKey: 'megaprojectsEnabled', section: '20V' },
  { id: 'nationalDevelopment', family: 'national', label: 'National Development Strategy', icon: '🧭', settingKey: 'nationalDevelopmentEnabled', section: '20W' },
  { id: 'innovation', family: 'national', label: 'Innovation & Emerging Capabilities', icon: '🔬', settingKey: 'innovationEnabled', section: '20X' },
  { id: 'systemicRisk', family: 'national', label: 'Resilience & Systemic Risk', icon: '🛡', settingKey: 'systemicRiskEnabled', section: '20Y' },
  { id: 'nationalPriorities', family: 'national', label: 'Dynamic National Priorities', icon: '📌', settingKey: 'nationalPrioritiesEnabled', section: '20Z' },
  { id: 'economicGeography', family: 'national', label: 'Regional Competition & Economic Geography', icon: '🗺️', settingKey: 'economicGeographyEnabled', section: '20AA' },
  { id: 'capitalAllocation', family: 'national', label: 'Strategic Capital Allocation', icon: '💹', settingKey: null, section: '20AB' },
  { id: 'workforce', family: 'national', label: 'Workforce, Skills & Human Capital', icon: '👷', settingKey: 'workforceHumanCapitalEnabled', section: '20AC' },
  { id: 'stateCapacity', family: 'national', label: 'Adaptive Governance & State Capacity', icon: '🏛️', settingKey: 'stateCapacityEnabled', section: '20AD' },
  { id: 'publicFinance', family: 'national', label: 'Public Finance & Fiscal Capacity', icon: '💰', settingKey: 'publicFinanceEnabled', section: '20AE' },
  { id: 'households', family: 'national', label: 'Households & Living Standards', icon: '🏠', settingKey: 'householdsEnabled', section: '20AF' }
] as const;

export const EXPERIENCE_SYSTEM_BY_ID: Readonly<Record<ExperienceSystemId, ExperienceSystemDefinition>> = EXPERIENCE_SYSTEM_REGISTRY.reduce(
  (acc, def) => { acc[def.id] = def; return acc; },
  {} as Record<ExperienceSystemId, ExperienceSystemDefinition>
);

/**
 * THE gate. True when the system may be shown (menus, inspectors, HUD lines,
 * notifications) and may process its turn.
 *
 *   explorer systems → always true.
 *   national systems → mode !== 'explorer'
 *                      AND nationalSystemsEnabled !== false
 *                      AND the system's own flag !== false (when it has one).
 *
 * In 'full' this is exactly the pre-V9.6 `xEnabled !== false && nationalSystemsEnabled !== false`
 * expression every call site used, so full mode changes nothing.
 */
export function isSystemVisible(systemId: ExperienceSystemId, settings: ExperienceSettingsLike): boolean {
  const def = EXPERIENCE_SYSTEM_BY_ID[systemId];
  if (!def) return false;
  if (def.family === 'explorer') return true;
  if (resolveExperienceMode(settings) === 'explorer') return false;
  const bag: { readonly [key: string]: unknown } = settings && typeof settings === 'object' ? settings : {};
  if (bag.nationalSystemsEnabled === false) return false;
  if (def.settingKey && bag[def.settingKey] === false) return false;
  return true;
}

/**
 * Mode-only gate for surfaces that V9.5 showed regardless of per-system flags or of the live-match state
 * (LAB inspectors render a disabled body, the map lists persisted programs, the post-match debrief reads refs).
 * Explorer hides them; Nation and Full keep the exact V9.5 behaviour.
 */
export function nationalLayerShown(settings: ExperienceSettingsLike): boolean {
  return resolveExperienceMode(settings) !== 'explorer';
}

/** Whether the per-system national checkboxes make sense to show in the settings hub. */
export function nationalSystemsConfigurable(settings: ExperienceSettingsLike): boolean {
  return nationalLayerShown(settings);
}

/** World Reaction sourceSystem values emitted by the national systems (V10.0–V10.13). */
export const NATIONAL_SOURCE_SYSTEMS: ReadonlySet<string> = new Set<string>([
  'national_systems', 'industries', 'infrastructure_networks', 'megaprojects', 'national_development', 'innovation', 'systemic_risk',
  'national_priorities', 'economic_geography', 'strategic_capital', 'regional_workforce', 'human_capital_depth', 'capability_staffing',
  'workforce_engine', 'workforce_delivery', 'workforce_concentration', 'state_capacity', 'public_administration', 'public_finance', 'households'
]);

export function isNationalSystemSource(sourceSystem: unknown): boolean {
  return typeof sourceSystem === 'string' && NATIONAL_SOURCE_SYSTEMS.has(sourceSystem);
}

/**
 * Explorer drops World Reaction events produced by the national systems before they reach the decision-card feed
 * (they describe systems that are off; persisted ones from an older save would otherwise linger). Nation and Full
 * keep every event — emphasis is applied by nationalEventFlag, not by removal.
 */
export function applyExperienceModeToWorldEvents<T extends { sourceSystem: string }>(events: readonly T[], settings: ExperienceSettingsLike): T[] {
  if (experienceEmphasis(settings) === 'explorer') return events.filter(e => !isNationalSystemSource(e.sourceSystem));
  return [...events];
}

/**
 * The V9 cohesion feed's `national` flag (SECTION 20L adds +15 to MAJOR events carrying it). V9.5 set it for
 * nation/market subjects only; Nation mode also sets it for national-system events so they outrank personal ones.
 */
export function nationalEventFlag(subjectType: unknown, sourceSystem: unknown, settings: ExperienceSettingsLike): boolean {
  if (subjectType === 'nation' || subjectType === 'market') return true;
  return experienceEmphasis(settings) === 'nation' && isNationalSystemSource(sourceSystem);
}

/** Start screen / menu: apply at once. Live match: ask first. Same mode: nothing to do. */
export function shouldConfirmExperienceModeChange(current: ExperienceMode, next: ExperienceMode, gameMode: unknown): 'noop' | 'apply' | 'confirm' {
  if (current === next) return 'noop';
  return gameMode === 'game' ? 'confirm' : 'apply';
}

/**
 * Loaded settings that bypass the save sanitizer (replay branches, checkpoint snapshots, the pure smart-settings
 * loader) still need the legacy rule: no key → 'full'. Never fall back to the live session's mode.
 */
export function normalizeLoadedExperienceMode<T extends { experienceMode?: unknown }>(settings: T): T & { experienceMode: ExperienceMode } {
  return { ...settings, experienceMode: coerceExperienceMode(settings ? settings.experienceMode : undefined, LEGACY_EXPERIENCE_MODE) };
}

/** Which half of the game the HUD, objectives and event feed should put first. */
export type ExperienceEmphasis = 'explorer' | 'nation' | 'balanced';

export function experienceEmphasis(settings: ExperienceSettingsLike): ExperienceEmphasis {
  const mode = resolveExperienceMode(settings);
  return mode === 'full' ? 'balanced' : mode;
}

export interface ExperienceModeOption {
  readonly id: ExperienceMode;
  readonly label: string;
  readonly icon: string;
  readonly tagline: string;
  /** One paragraph shown at new-game time and in the settings hub. */
  readonly description: string;
  /** Short bullet list of what is on. */
  readonly includes: readonly string[];
}

export const EXPERIENCE_MODE_OPTIONS: readonly ExperienceModeOption[] = [
  {
    id: 'explorer',
    label: 'Explorer',
    icon: '🧭',
    tagline: 'Travel, challenges and rivalry. Nothing else on screen.',
    // V10.1 (SECTION 20BE): the description and the includes list below name the shop, sabotage and diplomacy as optional switches (all three are off in a default match), not as part of the match.
    description: 'Cross Australia region by region: take on challenges, trade, craft, borrow and outscore the rival AI alone or in a team (the equipment shop, sabotage and diplomacy are optional switches in Settings, off until you turn them on). The national economy simulation (industries, supply chains, infrastructure networks, megaprojects, public finance, households and the rest) stays completely out of your way — no panels, no inspectors, no national notifications, and no per-turn processing. Recommended for a first match.',
    includes: ['Challenges, travel and trade', 'Crafting and loans (shop, sabotage and diplomacy: optional, in Settings)', 'Characters and mastery', 'Rival AI and teams']
  },
  {
    id: 'nation',
    label: 'Nation',
    icon: '🇦🇺',
    tagline: 'Run the country. Challenges become a means to an end.',
    description: 'Keep every challenge, trade and rivalry mechanic, but put the national systems first: freight, energy, water and digital networks, industries and supply chains, megaprojects, innovation, resilience, national priorities, regional competition, workforce, governance, public finance and households. The HUD, your current objective and the event feed foreground national conditions.',
    includes: ['Everything in Explorer', 'All national systems (industries, supply chains, infrastructure, public finance...)', 'National strips above the decision card', 'National objective and event feed first']
  },
  {
    id: 'full',
    label: 'Full',
    icon: '🗂',
    tagline: 'Everything, in the classic V9 arrangement.',
    description: 'The complete game exactly as it played before experience modes existed: every explorer and national system on, V9 ordering of the HUD and panels, and all thirteen national toggles available in the settings hub. Saves made before V9.6 load into this mode so nothing they were simulating is lost.',
    includes: ['Everything in Explorer and Nation', 'Classic V9.5 HUD and panel order', 'Per-system national toggles in settings']
  }
] as const;

export const EXPERIENCE_MODE_OPTION_BY_ID: Readonly<Record<ExperienceMode, ExperienceModeOption>> = EXPERIENCE_MODE_OPTIONS.reduce(
  (acc, opt) => { acc[opt.id] = opt; return acc; },
  {} as Record<ExperienceMode, ExperienceModeOption>
);

export function experienceModeLabel(mode: ExperienceMode): string {
  const opt = EXPERIENCE_MODE_OPTION_BY_ID[mode];
  return `${opt.icon} ${opt.label}`;
}

/** Copy for the mid-match confirmation dialog. Pure, so the self-tests can pin it. */
export function experienceModeChangeConfirmation(from: ExperienceMode, to: ExperienceMode): { title: string; message: string; confirmText: string } {
  const toOpt = EXPERIENCE_MODE_OPTION_BY_ID[to];
  const fromOpt = EXPERIENCE_MODE_OPTION_BY_ID[from];
  const effect = to === 'explorer'
    ? 'National systems will disappear from the HUD, menus and inspectors and stop processing each turn. Their state is kept in the save, so switching back later resumes where they left off.'
    : from === 'explorer'
      ? 'National systems will appear and resume their per-turn processing from the state stored in this match.'
      : 'Only the ordering of the HUD, objective and event feed changes. Nothing is turned on or off.';
  return {
    title: `Switch to ${toOpt.label} mode?`,
    message: `You are playing in ${fromOpt.label} mode. ${toOpt.tagline} ${effect} This applies immediately and is recorded in the activity ledger.`,
    confirmText: `Switch to ${toOpt.label}`
  };
}

/**
 * Pick the HUD objective. In 'nation' mode a national focus (megaproject stage,
 * emerging capability, systemic-risk watch) outranks the generic objective when
 * one exists; otherwise the generic objective comes first and national focus is
 * the fallback, exactly as V9.5 did.
 */
export function pickExperienceObjective<T>(generic: T | null, national: T | null, settings: ExperienceSettingsLike): T | null {
  if (experienceEmphasis(settings) === 'nation') return national ?? generic;
  return generic ?? national;
}

/** The HUD order of the national PLAY strips relative to the "one clear decision" card. */
export function nationalHudPlacement(settings: ExperienceSettingsLike): 'above' | 'below' | 'hidden' {
  const emphasis = experienceEmphasis(settings);
  if (emphasis === 'explorer') return 'hidden';
  return emphasis === 'nation' ? 'above' : 'below';
}

// ---- Deterministic self-tests (em01–em39, plus b/c variants) ----------------------------------------------------------


