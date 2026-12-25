// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef } from 'react';
import { useCallback } from '../core/use-callback';
import { createDefaultAutoModeGlobalSettings, DEFAULT_GAME_SETTINGS, V115_CONTESTED_LABEL } from '../data/default-settings';
import { type TeamBrainModeV63, type UISurfaceDefinition } from '../core/helpers';
import { type GameSettingsState } from '../saves/save-load-replay';
import { getTeamBrainPresetSettingsV63, normalizeTeamBrainModeV63 } from '../rules/actions-and-reducer';
import { sanitizeAutoModeGlobalSettings } from '../rival/decision-systems';
import { SETTINGS_HUB_SECTION_INDEX } from '../assistants/guardian';
import { globalUISurfaceManager } from './shared-parts';
import { type AutoModeGlobalSettings } from '../assistants/team-oversight';
import { EXPERIENCE_MODE_OPTION_BY_ID, EXPERIENCE_SYSTEM_BY_ID, EXPERIENCE_SYSTEM_REGISTRY, type ExperienceSystemId, resolveExperienceMode } from '../advice/experience-modes';
import { V99_SETTINGS_HUB_SECTION_TITLE } from '../data/foundations-v99';
import { V100_SETTINGS_HUB_SECTION_TITLE } from '../data/foundations-v100';
import { V101_SETTINGS_HUB_SECTION_TITLE } from '../data/foundations-v101';
import { V101_LOCKED_RULE_KEYS, V101_RULE_LOCK_REASON } from '../rules/match-rules-and-endings';
import { v101DialogProps, v101DialogTitleId, type V101SurfaceFlagEntry } from './play-screen-v101';
import {
  V110_SETTING_PARENTS, v110AfterPaint, v110FindAvailability, type V110FindContext, type V110FindEntry, v110FindIndex, type V110FindNeeds,
  type V110FindRoute, type V110FindRouter, v110KeyWords, v110Normalize, v110Press, v110RouteWhere, v110RunRoute, v110ScrollTo,
} from './find-anything';
import { V113_TEAMS_MASTER_KEY, V113_TEAMS_SOLO_SECTIONS, type V113GroupId, v113GroupMeta, v113GroupOfKey, v113HomeOf, v113LayersOn, v113TeamsOpen } from './settings-layers';
import { v113LayeredEntry, v113SettingLabel } from './find-anything-words';
import { V116_UI, v116OnClass } from './one-look';
// </imports>
// ============================================================================
// SECTION 20BP: V11.0 WHAT'S IN THE GAME — ONE CARD FOR EVERY OPTIONAL FEATURE, WITH ITS REAL SWITCH (UX-4)
// ============================================================================
// Package UX-4. Off by default: one profile setting, whatsInTheGameEnabled, read with === true. Off = the game exactly as V11.0
// delivered it after UX-3, plus this switch's own row (Settings › Interface & Accessibility › 🧩 What's in the game). On:
//   the page   🧩 What's in the game, a window with an id of its own (whats_in_the_game): one card for each of the 101 optional
//              features the map marks "card:" in §7 (109 switch keys), under the five goal groups, with an All / On / Off filter and a
//              count of what is on.
//   a card     the feature's name from the shared label table (v113SettingLabel: a card with one switch is named by that switch; the
//              eight cards with two switches have a feature name in the same table), one plain sentence, whether it is on, its real
//              switch (it writes through the very call its control in Settings makes), what it needs (a parent switch, an experience
//              mode, Team Mode, a match), each need marked met or not, a link to its home in Settings and, while it is on, its window.
//   gates      team features follow the layered Settings' Teams gate (a Team Mode match or Competitive AI on). There is no Show
//              inactive here: none of the 109 switches is one of the settings with no effect.
//   reach      the main menu, the More menu (and the full action bar), the Settings group bar, Find Anything (every card is a result;
//              "features" and "what's in the game" open the page) and the switch's own row.
// No default changes; how a match plays never changes (rules stamp 1010). Nothing here reads the clock or draws a random number. The
// national systems' cards are built from EXPERIENCE_SYSTEM_REGISTRY. Suite v114wg (runV114WhatsInTheGameSelfTests, SECTION 20BQ).
// ============================================================================

// ---- The switch -----------------------------------------------------------------------------------------------------------------
export const V114_SECTION_ID = 'interface.whatsInTheGame';
export const V114_SECTION_TITLE = "🧩 What's in the game";
export const V114_LABEL = "What's in the game";
export const V114_DESCRIPTION = "One page with a card for every optional feature: what it does, whether it is on, its switch, what it needs and where it lives in Settings. Open it from the main menu, the More menu, the Settings group bar or Find Anything. A switch on a card is the same switch as in Settings, and nothing about how a match plays changes.";
export const V114_SURFACE_ID = 'whats_in_the_game';
/** True only when the page is switched on (a real true; anything else, including a missing value, is off). */
export function v114PageOn(settings: { readonly whatsInTheGameEnabled?: unknown; readonly classicLayoutV101?: unknown } | null | undefined): boolean {
  return settings?.whatsInTheGameEnabled === true && settings?.classicLayoutV101 !== true; // V11.0 (SECTION 20BU): the classic layout holds it off (its stored value is kept)
}
/** The switch's section keys, for its SettingsSection (the hub index's own list). */
export function v114SectionFieldKeys(): (keyof GameSettingsState)[] {
  return SETTINGS_HUB_SECTION_INDEX.find(s => s.id === V114_SECTION_ID)?.fieldKeys || ['whatsInTheGameEnabled'];
}

// ---- The shared label table: UX-4's entries ---------------------------------------------------------------------------------------
/**
 * UX-4's entries in the one label table (v113SettingLabel reads them first). The two pairs of twins get two labels each (the switch
 * keeps its name, its companion gets its own); the two settings whose title was their key in words get real labels; the new switch
 * has its own; and the eight cards with two switches each get one feature name, filed as 'feature:<card id>' (a card with one switch
 * is named by its switch, so a card, its Settings row and its Find Anything result always agree).
 */
export const V114_SETTING_LABELS: Readonly<Record<string, string>> = {
  teamBrainTravelDiscipline: 'Travel Discipline Strength',
  conflictControlSettings: 'Floating UI Conflict Control Options',
  autoModeEnabled: 'Auto Mode Master Switch',
  directiveBudgetEnabled: 'Directive Budget Limit',
  whatsInTheGameEnabled: V114_LABEL,
  'feature:state_infrastructure': 'State Infrastructure',
  'feature:expeditions_relics': 'Expeditions & Relics',
  'feature:crises': 'Dynamic Crises',
  'feature:campaign_mode': 'Campaign Mode',
  'feature:guardian_ai': 'Guardian AI',
  'feature:team_os': 'Team Intelligence OS',
  'feature:team_overseer': 'Team AI Overseer',
  'feature:ops_auditor': 'AI Operations Auditor',
};

// ---- An id for the page (map §4) --------------------------------------------------------------------------------------------------
/** The page's window, spread into UI_SURFACE_REGISTRY: a function declaration (hoisted), reading nothing but literals, because the
 *  registry is built long before this section. Tier 6 like Settings (the page draws one step above it); decisions (tier 7) stay above. */
export function v114SurfaceRegistryAdditions(): Record<string, UISurfaceDefinition> {
  return { whats_in_the_game: { id: 'whats_in_the_game', name: "What's in the Game", tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true } };
}
/** The row the surface manager's table gains while the page is switched on. */
export const V114_TRACKED_WINDOW_ROWS: ReadonlyArray<V101SurfaceFlagEntry> = [{ flags: ['showWhatsInTheGame'], surfaceId: 'whats_in_the_game' }];
/** What Escape clears for the page (spread into the Escape handler's map; inert while the page is off, since nothing opens it). */
export const V114_ESCAPE_FLAGS: Readonly<Record<string, string>> = { whats_in_the_game: 'showWhatsInTheGame' };
/** The surface manager's flag table: the very same array while the page is off; with it on, the page's row is added once. */
export function v114SurfaceFlagTable(base: ReadonlyArray<V101SurfaceFlagEntry>, on: boolean): ReadonlyArray<V101SurfaceFlagEntry> {
  if (!on || base.some(row => row.surfaceId === V114_SURFACE_ID)) return base;
  return [...base, ...V114_TRACKED_WINDOW_ROWS];
}
/** The interface state the play screen hands the surface manager: the very same object while the page is off. */
export function v114SyncState<T extends object>(uiState: T, settings: { readonly whatsInTheGameEnabled?: unknown } | null | undefined): T | (T & { v114SurfaceIds: true }) {
  return v114PageOn(settings) ? { ...uiState, v114SurfaceIds: true as const } : uiState;
}

// ---- The cards: what a card is -------------------------------------------------------------------------------------------------------
type V114IsAny<T> = 0 extends (1 & T) ? true : false;
/** The settings that are switches (a boolean value): every card switch is one of these, checked by the compiler. */
export type V114SwitchKey = { [K in keyof GameSettingsState]-?: V114IsAny<GameSettingsState[K]> extends true ? never : NonNullable<GameSettingsState[K]> extends boolean ? K : never }[keyof GameSettingsState];
let v114BooleanKeyCache: Set<string> | null = null;
function v114BooleanKeys(): Set<string> {
  if (!v114BooleanKeyCache) v114BooleanKeyCache = new Set(Object.entries(DEFAULT_GAME_SETTINGS).filter(([, value]) => typeof value === 'boolean').map(([key]) => key));
  return v114BooleanKeyCache;
}
/** True for a key whose default is a switch (a boolean). */
export function isV114SwitchKey(key: unknown): key is V114SwitchKey {
  return typeof key === 'string' && v114BooleanKeys().has(key);
}
/** How a switch reads as on: the way its own control in Settings shows it ('truthy' = shown ON when set at all, 'true' = only a real
 *  true, 'notFalse' = on unless it is a real false, as the national checkboxes and the Team OS switches read). */
export type V114Reading = 'truthy' | 'true' | 'notFalse';
/** How a card's switch writes: the very call its control in Settings makes (or, where its only control is in a window, that window's). */
export type V114Write =
  | { via: 'tracked'; title: string; flip: V114Reading }      // trackedSetGameSettings('direct_player_change', title, prev => ({ ...prev, key: <flipped prev[key]> }))
  | { via: 'checkbox'; title: string }                      // a checkbox: trackedSetGameSettings(title, prev => ({ ...prev, key: e.target.checked })) — the opposite of what it shows
  | { via: 'pair'; title: string; with: V114SwitchKey }     // the scenario switches that move together: both keys take !prev[key]
  | { via: 'set'; label: string; section: string }          // updateGameSetting(key, !shown, { settingLabel: label, section })
  | { via: 'raw' }                                          // setGameSettings(prev => ({ ...prev, key: !shown })) — the Guardian AI Center window's checkboxes
  | { via: 'simple' }                                       // ⭐ Essentials' control: wp8SimpleSettingChange(key, !shown)
  | { via: 'teamBrain' }                                    // Team Brain's toggle: a Team Brain mode through applyTeamBrainModeToSettings ('Settings Hub')
  | { via: 'autoMode' }                                     // the Auto Mode master toggle: autoModeSettings.enabled and .autoModeEnabled ('Auto Mode Settings')
  | { via: 'persistentMemory' }                             // the persistent memory switch: its own consent and storage flow (handlePersistentMemoryToggle)
  | { via: 'none'; verdict: 'no-control' | 'reset-only' };  // no control anywhere: shown read-only, like Settings' "Set by presets"
export interface V114SwitchSpec {
  key: V114SwitchKey;
  read: V114Reading;
  write: V114Write;
  /** With the layered Settings on, the control in the setting's home writes this way instead (⭐ Essentials' two safety switches). */
  layered?: V114Write;
}
/** What a feature needs to work. A 'switch' or 'experience' need lists the switches Settings only offers once it is met (gates). */
export type V114Need =
  | { kind: 'switch'; key: V114SwitchKey; read: V114Reading; gates: readonly V114SwitchKey[] }
  | { kind: 'experience'; gates: readonly V114SwitchKey[] } // the Nation or Full experience (Settings hides the national switches in Explorer)
  | { kind: 'guardian' }       // the Guardian itself switched on (Guardian AI Center)
  | { kind: 'teamMode' }       // a Team Mode match
  | { kind: 'rival' }          // a match against a rival
  | { kind: 'loansForPlayer' } // bank loans open to you, not only to the AI
  | { kind: 'v101Match' }      // a match that plays by the V10.1 rules
  | { kind: 'matchStart' }     // takes effect when a match starts
  | { kind: 'note'; text: string }; // an event, a place or the browser: said, not checked
/** The window a feature opens while it is on: a Find Anything place (its route and needs), or a route of its own. */
export type V114Window = { place: string } | { route: V110FindRoute; title: string; needs?: V110FindNeeds };
export interface V114Card {
  id: string;
  /** The card's name in the map (§7 "card:"), kept as search words. */
  map: string;
  switches: readonly V114SwitchSpec[];
  sentence: string;
  needs: readonly V114Need[];
  window?: V114Window;
  /** Only for the two cards whose home is ⭐ Essentials (not one of the five goal groups): the goal group they are filed under. */
  group?: V113GroupId;
  /** The national system's entry in EXPERIENCE_SYSTEM_REGISTRY (its icon). */
  system?: ExperienceSystemId;
}

// ---- The cards: data (the map's 101, §7; the national systems from EXPERIENCE_SYSTEM_REGISTRY) ---------------------------------------
const v114T = (title: string, flip: V114Reading = 'truthy'): V114Write => ({ via: 'tracked', title, flip });
const v114Sw = (key: V114SwitchKey, write: V114Write, read: V114Reading = 'truthy', layered?: V114Write): V114SwitchSpec => (layered ? { key, read, write, layered } : { key, read, write });
const v114Note = (text: string): V114Need => ({ kind: 'note', text });
const v114Place = (place: string): V114Window => ({ place });
const V114_NEED_TEAM: V114Need = { kind: 'teamMode' };
const V114_NEED_RIVAL: V114Need = { kind: 'rival' };
const V114_NEED_START: V114Need = { kind: 'matchStart' };
const V114_NO_CONTROL: V114Write = { via: 'none', verdict: 'no-control' };
const V114_RESET_ONLY: V114Write = { via: 'none', verdict: 'reset-only' };
// The section titles the Settings controls write with (their own trackedSetGameSettings / updateGameSetting arguments).
const V114_RULES = '🎰 Challenge Rules';
const V114_EXPANSIONS = 'Gameplay Expansions';
const V114_SCENARIO = '📜 Scenario Mode & Presets';
const V114_STANDING = '🏛️ Regional Standing';
const V114_TERRITORIES = '🏝️ External Territories';
const V114_TEAM_BRAIN = 'Team Brain';
const V114_ADAPTIVE = '🤖 Adaptive AI (Comeback Mode)';
const V114_UX_ASSIST = 'Interface → UX Assist Features';
const V114_AI_SURFACES = 'Interface → AI Assistant Surfaces';
/** The national systems' switches in Settings › Match Variety (the checkbox titles), their map names and their sentences. */
const V114_NATIONAL: Readonly<Record<string, { map: string; title: string; sentence: string }>> = {
  nationalSystemsEnabled: { map: 'National Systems & Networks', title: '🇦🇺 National Systems', sentence: 'Regions share freight, energy, water, trade and digital capacity, so bottlenecks and dependencies between them matter.' },
  industriesEnabled: { map: 'Industries & Supply Chains', title: '🏭 Industries & Supply Chains', sentence: 'Shows which industries depend on which regions, with the shortages, surpluses and supply chains between them.' },
  infraNetworksEnabled: { map: 'Strategic Infrastructure Networks', title: '🕸 Strategic Infrastructure Networks', sentence: 'Infrastructure projects join up into corridors and networks, with weak points and gateways to look after.' },
  megaprojectsEnabled: { map: 'National Megaprojects', title: '🏗 National Megaprojects', sentence: 'Adds rare national programs built in stages from many projects, with proposals, shared funding and design choices.' },
  nationalDevelopmentEnabled: { map: 'National Development Strategy', title: '🧭 National Development', sentence: 'Describes what kind of Australia your choices are building, with its direction, strengths and exposures, and gives no bonuses.' },
  innovationEnabled: { map: 'Innovation & Emerging Capabilities', title: '🔬 Innovation & Capabilities', sentence: 'New capabilities grow out of the research, industry and networks you build, with no tech tree to follow.' },
  systemicRiskEnabled: { map: 'Resilience & Systemic Risk', title: '🛡 Resilience & Systemic Risk', sentence: 'Shows dependencies, single points of failure and how shocks could cascade, without adding crises of its own.' },
  nationalPrioritiesEnabled: { map: 'Dynamic National Priorities', title: '🇦🇺 National Priorities', sentence: 'Shows what Australia needs or could make the most of right now, which you may choose to support.' },
  economicGeographyEnabled: { map: 'Regional Competition & Economic Geography', title: '🗺️ Economic Geography', sentence: 'Gives each region an economic role, with clusters and the trade-offs of building everything in one place.' },
  workforceHumanCapitalEnabled: { map: 'Workforce, Skills & Human Capital', title: '👷 Workforce & Human Capital', sentence: 'Adds regional pools of skilled workers that projects compete for, with training and migration.' },
  stateCapacityEnabled: { map: 'Adaptive Governance & State Capacity', title: '🏛️ Adaptive Governance & State Capacity', sentence: 'Tracks how much the country can deliver at once and how well its regions work together.' },
  publicFinanceEnabled: { map: 'Public Finance & National Budget', title: '💰 Public Finance & Fiscal Capacity', sentence: 'Adds a national budget with revenue, commitments, upkeep, emergency reserves and a five-turn outlook.' },
  householdsEnabled: { map: 'Households & Living Standards', title: '🏠 Households & Living Standards', sentence: 'Tracks how households are doing, from housing pressure to access to essentials, which feeds back into demand.' },
};
/** The national systems' cards, built on EXPERIENCE_SYSTEM_REGISTRY: one per national system with a switch of its own, in the
 *  registry's order (Strategic Capital Allocation has no switch, so no card). Settings shows these checkboxes only outside Explorer,
 *  and the twelve sub-systems are greyed out while National Systems is off; the cards do the same. */
function v114NationalCards(): V114Card[] {
  return EXPERIENCE_SYSTEM_REGISTRY.filter(def => def.family === 'national').flatMap(def => {
    const key = def.settingKey;
    if (!isV114SwitchKey(key)) return [];
    const row = V114_NATIONAL[key];
    if (!row) return [];
    const needs: V114Need[] = [{ kind: 'experience', gates: [key] }];
    if (key !== 'nationalSystemsEnabled') needs.push({ kind: 'switch', key: 'nationalSystemsEnabled', read: 'notFalse', gates: [key] });
    if (key === 'megaprojectsEnabled') needs.push({ kind: 'switch', key: 'stateInfrastructureEnabled', read: 'truthy', gates: [] });
    return [{ id: `national_${def.id}`, map: row.map, switches: [v114Sw(key, { via: 'checkbox', title: row.title }, 'notFalse')], sentence: row.sentence, needs, system: def.id }];
  });
}
/** Every card, in the map's order. */
export const V114_CARDS: readonly V114Card[] = [
  // Play & content
  { id: 'challenge_approaches', map: 'Challenge approaches', switches: [v114Sw('challengeApproachesEnabled', v114T(V114_RULES))], sentence: 'Every challenge offers two or three ways to try it, each with its own odds, reward and cost of failure, and regions remember how you treat them.', needs: [], window: v114Place('screen:challenges_modal') },
  { id: 'more_challenges', map: 'More challenges', switches: [v114Sw('expandedChallengeContentEnabled', v114T(V114_RULES))], sentence: "Adds 132 hand-written challenges across the eight regions, on a rotating board of four per region that you can scout ahead.", needs: [], window: v114Place('screen:challenges_modal') },
  { id: 'procedural_challenges', map: 'Procedural challenges', switches: [v114Sw('proceduralChallengesEnabled', v114T(V114_RULES))], sentence: "Tops up a region's challenge board with generated challenges once its hand-written ones are used up for the season.", needs: [], window: v114Place('screen:challenges_modal') },
  { id: 'dynamic_wagers', map: 'Dynamic wagers', switches: [v114Sw('dynamicWagerEnabled', v114T(V114_RULES))], sentence: "The largest wager you can place grows with a challenge's difficulty instead of staying in the fixed $50 to $500 range.", needs: [], window: v114Place('screen:challenges_modal') },
  { id: 'double_or_nothing', map: 'Double or Nothing', switches: [v114Sw('doubleOrNothingEnabled', v114T(V114_RULES))], sentence: 'After you win a challenge you can risk the reward for a chance to double it.', needs: [v114Note('Offered right after you win a challenge')] },
  { id: 'equipment_shop', map: 'Equipment Shop', switches: [v114Sw('equipmentShopEnabled', v114T(V114_EXPANSIONS))], sentence: 'Shops in some regions sell gear with lasting travel, experience and challenge bonuses.', needs: [v114Note('The 🛒 Shop button appears in regions that have a shop')], window: v114Place('screen:shop_modal') },
  { id: 'regional_investments', map: 'Regional Investments', switches: [v114Sw('investmentsEnabled', v114T(V114_EXPANSIONS))], sentence: 'You can buy properties that pay you a little income every day.', needs: [], window: v114Place('screen:investments_modal') },
  { id: 'sabotage', map: 'Sabotage', switches: [v114Sw('sabotageEnabled', v114T(V114_EXPANSIONS))], sentence: 'You can pay to hinder your rival, and the rival can do the same to you.', needs: [V114_NEED_RIVAL], window: v114Place('screen:sabotage_modal') },
  { id: 'bank_loans', map: 'Bank loans', switches: [v114Sw('advancedLoansEnabled', v114T('🏦 Advanced Loans'))], sentence: "Adds a bank with four sizes of loan, while credit scores, refinancing and loan events are switches of their own beside it.", needs: [{ kind: 'loansForPlayer' }], window: v114Place('screen:advanced_loans_modal') },
  { id: 'negotiations', map: 'Negotiations', switches: [v114Sw('negotiationMode', v114T('Negotiations'))], sentence: 'Regions and cash change hands through proposals both sides agree to, instead of deposit bidding.', needs: [V114_NEED_RIVAL], window: v114Place('screen:negotiation_center') },
  { id: 'regional_contracts', map: 'Regional contracts', switches: [v114Sw('regionalContractsEnabled', v114T(V114_STANDING))], sentence: 'Regions post delivery contracts that pay a bounty when you meet their quota.', needs: [], window: v114Place('screen:regional_contracts_modal') },
  { id: 'state_infrastructure', map: 'State infrastructure', switches: [v114Sw('stateInfrastructureEnabled', v114T(V114_STANDING)), v114Sw('infrastructureEnabled', V114_NO_CONTROL, 'notFalse')], sentence: 'You can fund infrastructure projects in a state for lasting regional bonuses.', needs: [{ kind: 'switch', key: 'infrastructureEnabled', read: 'notFalse', gates: [] }], window: v114Place('screen:infrastructure_projects_modal') },
  { id: 'expeditions_relics', map: 'Expeditions & relics', switches: [v114Sw('expeditionsRelicsEnabled', v114T(V114_TERRITORIES)), v114Sw('expeditionModeEnabled', V114_NO_CONTROL)], sentence: 'Adds expeditions to new places and ancient relics you can find and equip.', needs: [], window: v114Place('screen:expeditions_relics_modal') },
  { id: 'external_territories', map: 'External territories', switches: [v114Sw('externalTerritoriesEnabled', v114T(V114_TERRITORIES))], sentence: "Opens eight offshore places, from Lord Howe Island to the Antarctic Territory, that you can travel to once you meet their conditions.", needs: [] },
  { id: 'regional_standing', map: 'Regional standing', switches: [v114Sw('regionalStandingEnabled', v114T(V114_STANDING))], sentence: 'Each region rates you from Hostile to Honored, and your standing changes what you gain and pay there.', needs: [] },
  { id: 'fog_of_war', map: 'Fog of war', switches: [v114Sw('fogOfWarEnabled', v114T(V114_SCENARIO))], sentence: "The INTELLIGENCE tab predicts the rival only from what you could have seen, but the PLAY screen hides nothing and the rival still reads your cash.", needs: [], window: v114Place('screen:fog_of_war_intel_modal') },
  { id: 'what_if', map: 'What-If timelines', switches: [v114Sw('whatIfTimelinesEnabled', v114T('🛡️ Replay Safety'))], sentence: 'Lets you branch off an earlier moment of a match and compare how it could have gone.', needs: [v114Note('Branches come from a replay recording')], window: v114Place('screen:what_if_timelines_modal') },
  { id: 'crises', map: 'Crises', switches: [v114Sw('dynamicCrisesEnabled', { via: 'pair', title: V114_SCENARIO, with: 'dynamicCrisisChainsEnabled' }), v114Sw('dynamicCrisisChainsEnabled', { via: 'pair', title: V114_SCENARIO, with: 'dynamicCrisesEnabled' })], sentence: 'Crises build up over several turns and get worse unless someone deals with them.', needs: [], window: v114Place('screen:crisis_management_modal') },
  { id: 'campaign_mode', map: 'Campaign mode', switches: [v114Sw('campaignModeEnabled', { via: 'pair', title: V114_SCENARIO, with: 'campaignEngineEnabled' }), v114Sw('campaignEngineEnabled', { via: 'pair', title: V114_SCENARIO, with: 'campaignModeEnabled' })], sentence: "Shows the first chapter of a story campaign and tracks its objectives during a match, but the later chapters do not open in this version.", needs: [], window: v114Place('screen:campaign_progression_modal') },
  { id: 'career', map: 'Career progression', switches: [v114Sw('careerProgressionEnabled', v114T(V114_SCENARIO))], sentence: "Adds a window with a career level and achievements, but nothing you do in a match adds to them in this version.", needs: [], window: v114Place('screen:career_progression_modal') },
  { id: 'ai_rivalry', map: 'AI rivalry', switches: [v114Sw('aiRivalryEnabled', v114T(V114_SCENARIO))], sentence: "Nothing in a match uses this switch in this version, and the 🤝 Diplomacy window works whether it is on or off.", needs: [V114_NEED_RIVAL], window: v114Place('screen:ai_rivalry_modal') },
  { id: 'story_decisions', map: 'Story decisions (Narrative Engine)', switches: [v114Sw('narrativeEngineEnabled', v114T(V114_SCENARIO))], sentence: 'Story moments ask you to make choices during a match.', needs: [{ kind: 'v101Match' }, v114Note('The choices appear by themselves during a match')] },
  { id: 'scenario_mode', map: 'Scenario mode', switches: [v114Sw('scenarioModeEnabled', v114T(V114_SCENARIO))], sentence: 'Plays a preset scenario with a fixed seed, set starting cash and objectives of its own.', needs: [], window: v114Place('screen:campaign_select_modal') },
  { id: 'dynamic_situations', map: 'Dynamic situations', switches: [v114Sw('v93ContentEnabled', { via: 'checkbox', title: '🎲 Match Variety' }, 'notFalse')], sentence: 'Contracts, decisions, events and crises turn up as the match goes on.', needs: [], window: v114Place('screen:intel_situations') },
  { id: 'match_shape', map: 'Secret objectives & Final Stretch', switches: [v114Sw('matchShapeEnabled', { via: 'checkbox', title: '🎯 Match Shape' }, 'true')], sentence: 'Each side draws two secret objectives worth points at the end, the side behind gets a boost, and the match ends with a high-stakes Final Stretch.', needs: [V114_NEED_RIVAL, V114_NEED_START] },
  { id: 'contested_rules', map: V115_CONTESTED_LABEL, switches: [v114Sw('contestedRules', { via: 'set', label: V115_CONTESTED_LABEL, section: 'Gameplay → Contested Australia' })], sentence: 'You and the rival share one map, fight for its sites and hold regions that pay every night.', needs: [V114_NEED_RIVAL, V114_NEED_START] },
  { id: 'long_rivalry', map: 'The Long Rivalry (campaign)', switches: [v114Sw('rivalryCampaignEnabled', v114T('🗺️ The Long Rivalry'))], sentence: 'An eight-chapter campaign against one rival who remembers every chapter.', needs: [v114Note('Start it from the main menu with New Campaign')] },
  { id: 'rival_races', map: 'Rival Races', switches: [v114Sw('rivalRacesEnabled', v114T(V100_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: 'Every few days a public race opens, such as first to win a challenge in a named state, and whoever wins it, you or the rival, takes the prize.', needs: [V114_NEED_RIVAL] },
  { id: 'daily_fixed', map: 'Daily Challenge (fixed rules)', switches: [v114Sw('dailyFixedRulesEnabled', v114T(V101_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: "Today's Daily Seed match always uses the same character, length, goal and rival, so best scores compare fairly.", needs: [{ kind: 'switch', key: 'matchJournalEnabled', read: 'true', gates: [] }, V114_NEED_START] },
  ...v114NationalCards(),
  // Your rival
  { id: 'rival_personality', map: 'Rival personality', switches: [v114Sw('opponentPersonalityEnabled', { via: 'checkbox', title: '🗣️ Opponent Personality' }, 'true')], sentence: 'The rival talks from what it remembers about you and shows what it is thinking in an Opponent panel.', needs: [V114_NEED_RIVAL] },
  { id: 'rival_taunts', map: 'Rival taunts', switches: [v114Sw('adaptiveAiTauntsEnabled', v114T(V114_ADAPTIVE))], sentence: "The rival sends you a short message after some of its turns, most often when it is well ahead.", needs: [V114_NEED_RIVAL] },
  { id: 'special_abilities', map: 'Rival special abilities', switches: [v114Sw('aiSpecialAbilitiesEnabled', v114T('AI Difficulty'))], sentence: "In team matches the rivals may use their characters' special abilities, as a single rival always does.", needs: [V114_NEED_RIVAL] },
  { id: 'rival_recap', map: 'Rival Recap', switches: [v114Sw('rivalRecapEnabled', v114T(V101_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: "After the rival's turn, a card lists what it did and why, with the cash each move made or lost.", needs: [V114_NEED_RIVAL] },
  { id: 'adaptive_ai', map: 'Adaptive AI', switches: [v114Sw('adaptiveAiEnabled', v114T(V114_ADAPTIVE))], sentence: "In Team Mode an AI team that falls behind takes bigger risks, while the one-on-one rival announces the change and plays the same moves.", needs: [V114_NEED_RIVAL] },
  { id: 'ai_memory', map: 'AI memory', switches: [v114Sw('aiMemoryEnabled', v114T('🧠 AI Memory'))], sentence: "In Team Mode the AI players remember what happened in this match and let it nudge their choices, while a one-on-one rival plays the same without it.", needs: [] },
  { id: 'persistent_memory', map: 'Persistent AI memory', switches: [v114Sw('aiPersistentMemoryEnabled', { via: 'persistentMemory' })], sentence: 'Keeps rival profiles on this device so new matches start from what earlier ones taught them.', needs: [v114Note('It asks for your OK first, and needs browser storage that works')] },
  { id: 'strategy_lab', map: 'AI Strategy Lab', switches: [v114Sw('aiStrategyLabEnabled', v114T('AI Strategy Lab'))], sentence: 'Lets you change how much the AI values each part of a move when it scores its options.', needs: [] },
  { id: 'algorithm_builder', map: 'AI Algorithm Builder', switches: [v114Sw('aiAlgorithmBuilderEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Lets you build your own AI decision algorithm from safe, ready-made building blocks.', needs: [] },
  // Safety & records
  { id: 'autosave', map: 'Autosave & Resume', switches: [v114Sw('matchRecoveryEnabled', v114T(V99_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true', { via: 'simple' })], sentence: 'Keeps a recovery copy of your match in this browser every turn and offers Resume match on the main menu.', needs: [v114Note("Uses this browser's storage")], group: 'tools' },
  { id: 'leave_warning', map: 'Leave-site warning', switches: [v114Sw('warnBeforeUnloadEnabled', v114T(V99_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true', { via: 'simple' })], sentence: 'The browser asks before a reload or a closed tab throws away what you played since your last save.', needs: [], group: 'tools' },
  { id: 'match_journal', map: 'Match Journal & Daily Seed', switches: [v114Sw('matchJournalEnabled', v114T(V99_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: 'Remembers your finished matches on this device, adds Rematch to the end screen and offers a daily seed.', needs: [v114Note("Uses this browser's storage")] },
  { id: 'turn_digest', map: 'Turn Digest', switches: [v114Sw('turnDigestEnabled', v114T(V99_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: "After the rival's turn, one card sums up what changed instead of a pile of notifications.", needs: [] },
  { id: 'day_summary', map: 'Day summary screen', switches: [v114Sw('showDayTransition', v114T('🎮 Core Gameplay'))], sentence: 'Shows a short summary screen between days.', needs: [] },
  { id: 'replay_recording', map: 'Replay recording', switches: [v114Sw('aiReplayRecordingEnabled', v114T('AI Difficulty'))], sentence: 'Records the match so you can watch it again in the Replay Studio.', needs: [], window: v114Place('screen:replay_viewer') },
  { id: 'activity_ledger', map: 'Activity Ledger', switches: [v114Sw('gameActivityLedgerEnabled', v114T('📜 Game Activity Ledger'))], sentence: 'Keeps a running record of the match, with its decisions, actions, approvals and setting changes.', needs: [], window: v114Place('screen:activity_ledger') },
  { id: 'decision_transparency', map: 'Decision transparency', switches: [v114Sw('decisionTransparencyEnabled', v114T('🔍 Decision Transparency'))], sentence: 'Shows why the AI made each decision and what its score was made of.', needs: [] },
  { id: 'post_match_debrief', map: 'Post-match debrief', switches: [v114Sw('postMatchDebriefEnabled', v114T('📊 Post-Match Debrief Analytics'))], sentence: 'When a match ends, a five-card debrief shows the turning points, the mistakes and how each side played.', needs: [v114Note('Shown when a match ends')] },
  // Helpers & screen
  { id: 'guardian_ai', map: 'Guardian AI', switches: [v114Sw('showGuardianFloatingButton', { via: 'raw' }), v114Sw('enableGuardianSidePanelAccess', { via: 'raw' })], sentence: 'Puts the Guardian, which warns you before risky moves, one tap away as a floating button or a side panel.', needs: [{ kind: 'guardian' }], window: v114Place('screen:guardian_ai_center') },
  { id: 'ai_command_center', map: 'AI Command Center', switches: [v114Sw('aiCommandCenterUiEnabled', { via: 'set', label: 'AI Command Center UI', section: V114_AI_SURFACES })], sentence: 'Adds the AI Command Center, a dashboard for the AI systems in your match, which Alt+C opens.', needs: [], window: v114Place('screen:ai_command_center_modal') },
  { id: 'ask_drawer', map: 'Ask the Game AI drawer', switches: [v114Sw('askGameAiUiEnabled', { via: 'set', label: 'Ask the Game AI UI', section: V114_AI_SURFACES })], sentence: 'Adds a floating Ask button and a drawer where you can ask the game questions in plain words.', needs: [], window: v114Place('action:ask_drawer') },
  { id: 'ai_tuning_lab', map: 'AI Tuning Lab', switches: [v114Sw('aiTuningLabUiEnabled', { via: 'set', label: 'AI Tuning Lab UI', section: V114_AI_SURFACES })], sentence: 'Adds the AI Tuning Lab, where you evolve and compare AI opponents and pick one to play against.', needs: [], window: v114Place('screen:ai_tuning_lab') },
  { id: 'human_automation', map: 'Human automation', switches: [v114Sw('humanAutomationEnabled', v114T('🤖 Human Player Automation'))], sentence: 'Lets you write rules that take an action for you at the start of your turn when a trigger you chose is met.', needs: [], window: v114Place('screen:human_automation_dashboard') },
  { id: 'auto_mode', map: 'Auto Mode', switches: [v114Sw('autoModeEnabled', { via: 'autoMode' })], sentence: 'Watches how the match is going and recommends adjustments that keep it close, or applies them if you allow it.', needs: [], window: { route: { kind: 'ui', patch: { showAutoModeActivityPanel: true } }, title: 'Auto Mode activity', needs: { match: true } } },
  { id: 'ux_assist', map: 'UX Assist Pack', switches: [v114Sw('uxAssistPackEnabled', { via: 'set', label: 'UX Assist Pack', section: V114_UX_ASSIST })], sentence: 'Turns on a set of usability helpers, such as a simpler action bar and explanations for buttons you cannot use yet.', needs: [] },
  { id: 'interactive_map', map: 'Interactive map', switches: [v114Sw('interactiveMapEnabled', { via: 'set', label: 'Interactive Map', section: V114_UX_ASSIST })], sentence: 'Lets you inspect regions on the map and see more clearly where you can travel.', needs: [v114Note('Works while UX Assist Pack is on, or when the Guided interface level supplies it')] },
  { id: 'win_coach', map: 'Win-condition coach', switches: [v114Sw('winConditionCoachEnabled', { via: 'set', label: 'Win-Condition Coach', section: V114_UX_ASSIST })], sentence: 'Shows who is ahead, by how much, how long is left and what to focus on.', needs: [v114Note('Works while UX Assist Pack is on, or when the Guided interface level supplies it')] },
  { id: 'settings_presets', map: 'Settings presets', switches: [v114Sw('settingsPresetsEnabled', { via: 'set', label: 'Settings Presets', section: V114_UX_ASSIST })], sentence: 'Adds preset cards to Settings and a Reset to Classic button.', needs: [], window: v114Place('screen:settings_preset_manager') },
  { id: 'pipeline_inspector', map: 'AI Action Pipeline Inspector', switches: [v114Sw('aiPipelineInspectorEnabled', v114T('🔬 AI Action Pipeline Inspector'))], sentence: 'Follows one AI decision through every stage from algorithm to execution, without changing it.', needs: [v114Note('Its map button appears in Team Mode; the LAB card works in any match')], window: v114Place('screen:ai_pipeline_inspector') },
  { id: 'diag2', map: 'DIAG-2 overlay', switches: [v114Sw('diag2OverlayEnabled', v114T('🧪 DIAG-2 Overlay'))], sentence: 'Shows a developer telemetry panel on screen and writes turn events to the browser console.', needs: [] },
  { id: 'balance_lab', map: 'Balance Lab', switches: [v114Sw('balanceLabEnabled', { via: 'set', label: 'Balance Lab Enabled', section: 'Balance Lab' })], sentence: 'Turns on the Balance Lab, which tracks game balance and runs test simulations.', needs: [v114Note('Its tools are on the Balance Lab tab of the Activity Ledger window')], window: v114Place('screen:activity_ledger') },
  // Classic switches (compatibility)
  { id: 'classic_rules', map: 'Classic rules (V10.0)', switches: [v114Sw('classicRulesV100', v114T(V101_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: "New matches play by the V10.0 rules for the Resource Market, challenge payouts, the rival's costs and mid-match rule changes.", needs: [V114_NEED_START] },
  { id: 'classic_rival', map: 'Classic rival (V9.9)', switches: [v114Sw('classicRivalV99', v114T(V100_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: 'The rival plays as it did in V9.9: it often picks a weaker move at random and gets no win-streak bonus.', needs: [V114_NEED_RIVAL] },
  { id: 'classic_toasts', map: 'Classic sticky toasts', switches: [v114Sw('classicStickyToasts', v114T(V99_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: 'Routine notifications stay on screen until you dismiss them, as they did before V9.9.', needs: [] },
  { id: 'classic_layout', map: 'Classic play-screen layout', switches: [v114Sw('classicPlayScreenLayout', v114T(V99_SETTINGS_HUB_SECTION_TITLE, 'true'), 'true')], sentence: 'Brings back the floating turn pill and floating quick-actions bar from before V9.9.', needs: [] },
  // Team Mode
  { id: 'team_mode_systems', map: 'Team Mode AI systems', switches: [v114Sw('teamModeAiSystemsEnabled', { via: 'set', label: 'Team Mode AI Systems', section: V114_UX_ASSIST })], sentence: 'Turns on the AI system profiles that exist only in Team Mode.', needs: [V114_NEED_TEAM] },
  { id: 'team_competitive_ai', map: 'Team Competitive AI', switches: [v114Sw('teamCompetitiveAiEnabled', v114T(V114_TEAM_BRAIN))], sentence: "Makes the other team features on this page available, while by itself it seldom changes what the AI players do.", needs: [V114_NEED_TEAM] },
  { id: 'team_brain', map: 'Team Brain', switches: [v114Sw('teamBrainV63Enabled', { via: 'teamBrain' })], sentence: "Adds weight for teamwork, support, pressure and comebacks to the team AI's choices, though it seldom changes the move an AI makes.", needs: [V114_NEED_TEAM] },
  { id: 'team_os', map: 'Team Intelligence OS', switches: [v114Sw('teamIntelligenceOsEnabled', v114T('Team Intelligence 2.0', 'notFalse'), 'notFalse'), v114Sw('teamOsEnemyEnabled', v114T('Team Intelligence 2.0', 'notFalse'), 'notFalse')], sentence: 'An operating system for AI teams that plans their missions, roles and tasks.', needs: [V114_NEED_TEAM], window: { route: { kind: 'layer', layer: 'lab', anchor: '[data-testid="team-os-inspector"]' }, title: 'Team Intelligence inspector', needs: { match: true } } },
  { id: 'economy_governor', map: 'Team Economy Governor', switches: [v114Sw('teamEconomyGovernorEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Each AI teammate handles money carefully for the stage of the match, and risky spending needs a check first.', needs: [V114_NEED_TEAM] },
  { id: 'team_treasury', map: 'Team Treasury', switches: [v114Sw('teamTreasuryEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Each team gets a shared cash pool with contributions, a reserve and funding requests.', needs: [V114_NEED_TEAM] },
  { id: 'team_overseer', map: 'Team AI Overseer', switches: [v114Sw('teamAiOverseerSystemEnabled', v114T(V114_TEAM_BRAIN)), v114Sw('teamAiOverseerDashboardEnabled', V114_RESET_ONLY)], sentence: "An overseer watches the AI team and reports on a page of its own, though it seldom changes the move an AI makes.", needs: [V114_NEED_TEAM], window: v114Place('screen:overseer_dashboard') },
  { id: 'ops_auditor', map: 'AI Operations Auditor', switches: [v114Sw('teamAiAuditorSystemEnabled', v114T(V114_TEAM_BRAIN)), v114Sw('teamAiAuditorDashboardEnabled', v114T(V114_TEAM_BRAIN))], sentence: "Checks the AI team's actions for problems, records incidents and can recover from them.", needs: [V114_NEED_TEAM], window: v114Place('screen:auditor_dashboard') },
  { id: 'governance', map: 'Governance control surface', switches: [v114Sw('governanceControlSurfaceEnabled', v114T('Governance'))], sentence: 'Teams vote on decisions with weighted votes and thresholds, and you can veto.', needs: [V114_NEED_TEAM] },
  { id: 'strategic_command', map: 'Strategic command', switches: [v114Sw('teamAiStrategicCommandEnabled', v114T(V114_TEAM_BRAIN))], sentence: "Writes objectives, roles and budgets for the AI team on the Overseer page, though they seldom change the move an AI makes.", needs: [V114_NEED_TEAM], window: v114Place('screen:overseer_dashboard') },
  { id: 'action_bank', map: 'Shared action bank', switches: [v114Sw('teamActionBankEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Teammates pool a few bonus actions each day so whoever needs one most can use it.', needs: [V114_NEED_TEAM] },
  { id: 'action_lending', map: 'Action lending', switches: [v114Sw('teamAiActionLendingEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'A teammate can hand an unused action to another who has a clearly better use for it.', needs: [V114_NEED_TEAM] },
  { id: 'action_overrides', map: 'AI action overrides', switches: [v114Sw('teamAiActionOverridesEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'AI players in Team Mode can buy extra actions, the way you can.', needs: [V114_NEED_TEAM] },
  { id: 'action_sequences', map: 'Teammate action sequences', switches: [v114Sw('teamAiActionSequencesEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'You can build an ordered plan of actions and hand it to your AI teammate.', needs: [V114_NEED_TEAM] },
  { id: 'plan_commitment', map: 'Plan commitment', switches: [v114Sw('teamAiPlanCommitmentEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'A team can commit to a plan over several turns instead of reacting one action at a time.', needs: [V114_NEED_TEAM] },
  { id: 'threat_targeting', map: 'Threat targeting', switches: [v114Sw('teamAiThreatTargetingEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'The enemy AI aims its pressure at whichever of you is most dangerous, not always at you.', needs: [V114_NEED_TEAM] },
  { id: 'endgame', map: 'Endgame acceleration', switches: [v114Sw('teamAiEndgameAccelerationEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'In the final stretch of a match, AI teams go after the win condition harder.', needs: [V114_NEED_TEAM] },
  { id: 'emergency', map: 'Emergency actions', switches: [v114Sw('teamAiEmergencyActionsEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'A team in trouble can declare an emergency and take one decisive action to recover, and you are always told.', needs: [V114_NEED_TEAM] },
  { id: 'initiative', map: 'Team initiative', switches: [v114Sw('teamInitiativeEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Good teamwork fills a team meter that can be spent on small tactical boosts.', needs: [V114_NEED_TEAM] },
  { id: 'combo', map: 'Combo bonuses', switches: [v114Sw('teamComboBonusesEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Teammates who chain actions that help each other earn a small score bonus.', needs: [V114_NEED_TEAM] },
  { id: 'cash_vault', map: 'Ratcheting cash vault', switches: [v114Sw('teamCashVaultEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Each AI teammate keeps protected savings that count toward its wealth but cannot be spent, so bad luck cannot wipe it out.', needs: [V114_NEED_TEAM] },
  { id: 'perf_sync2', map: 'Teammate performance sync 2.0', switches: [v114Sw('teammatePerformanceSync2Enabled', v114T(V114_TEAM_BRAIN))], sentence: 'AI teammates learn which decisions have actually made them money and lean into what works.', needs: [V114_NEED_TEAM] },
  { id: 'parallel_planning', map: 'Parallel planning', switches: [v114Sw('parallelAiPlanningEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Every AI plans its first move of a round from the same snapshot, so teammates do not get in each other\'s way.', needs: [V114_NEED_TEAM] },
  { id: 'action_approval', map: 'AI action approval', switches: [v114Sw('aiActionApprovalEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Your AI teammate proposes each action and waits for your approval before it acts.', needs: [V114_NEED_TEAM] },
  { id: 'action_requirements', map: 'Action requirements', switches: [v114Sw('actionRequirementsEnabled', v114T(V114_TEAM_BRAIN))], sentence: 'Every AI action must pass rules you set, such as cash or odds limits, before it runs.', needs: [V114_NEED_TEAM] },
];

// ---- Reading a card --------------------------------------------------------------------------------------------------------------------
/** The keys a card covers, in its order. */
export function v114CardKeys(card: V114Card): V114SwitchKey[] { return card.switches.map(spec => spec.key); }
/** A card's name, from the shared label table: its switch's label, or (two switches) its feature name. */
export function v114CardName(card: V114Card): string {
  return card.switches.length > 1 ? v113SettingLabel(`feature:${card.id}`) : v113SettingLabel(card.switches[0].key);
}
/** The goal group a card is filed under: its first switch's home group (the two ⭐ Essentials cards say which goal group they join). */
export function v114CardGroup(card: V114Card): V113GroupId {
  if (card.group) return card.group;
  const group = v113GroupOfKey(card.switches[0].key);
  return group && group !== 'essentials' ? group : 'tools';
}
/** A team feature: homed in Teams & automation, not one of the three solo sections, and not the Competitive AI master switch itself. */
export function v114IsTeamCard(card: V114Card): boolean {
  const key = card.switches[0].key;
  if (key === V113_TEAMS_MASTER_KEY || v114CardGroup(card) !== 'teams') return false;
  const home = v113HomeOf(key);
  return !(home && V113_TEAMS_SOLO_SECTIONS.includes(home));
}
/** A switch's value as its control shows it. */
export function v114ReadSwitch(settings: GameSettingsState, key: V114SwitchKey, read: V114Reading): boolean {
  const value = settings[key];
  return read === 'true' ? value === true : read === 'notFalse' ? value !== false : Boolean(value);
}
/** Whether a card's switch is on (Auto Mode's is the master toggle Settings shows: autoModeSettings.autoModeEnabled). */
export function v114SwitchOn(settings: GameSettingsState, spec: V114SwitchSpec): boolean {
  if (spec.write.via === 'autoMode') return settings.autoModeSettings?.autoModeEnabled === true;
  return v114ReadSwitch(settings, spec.key, spec.read);
}
/** A feature is on when any of its switches that can be changed is on. */
export function v114CardOn(card: V114Card, settings: GameSettingsState): boolean {
  return card.switches.some(spec => spec.write.via !== 'none' && v114SwitchOn(settings, spec));
}
/** Everything a card needs: the parent switches Settings waits for (V110_SETTING_PARENTS, the map's "shown when … on"), then its own. */
export function v114CardNeeds(card: V114Card): V114Need[] {
  const parents: Array<Extract<V114Need, { kind: 'switch' }>> = [];
  card.switches.forEach(spec => (V110_SETTING_PARENTS[spec.key] || []).forEach(parent => {
    if (!isV114SwitchKey(parent)) return;
    const at = parents.findIndex(need => need.key === parent);
    if (at < 0) parents.push({ kind: 'switch', key: parent, read: 'truthy', gates: [spec.key] });
    else if (!parents[at].gates.includes(spec.key)) parents[at] = { ...parents[at], gates: [...parents[at].gates, spec.key] };
  }));
  const own = card.needs.filter(need => !(need.kind === 'switch' && parents.some(p => p.key === need.key)));
  return [...parents, ...own];
}
/** The switches a need holds back until it is met. */
export function v114NeedGates(need: V114Need): readonly V114SwitchKey[] {
  return need.kind === 'switch' || need.kind === 'experience' ? need.gates : [];
}

// ---- What the page shows -----------------------------------------------------------------------------------------------------------
/** Facts about the match a need is checked against (the main component hands them in). */
export interface V114Facts {
  gameMode: string;
  /** A Team Mode match is selected (the Teams gate reads this, as the layered Settings does). */
  teamMode: boolean;
  /** The match is against a rival. */
  competitive: boolean;
  /** The running match plays by the V10.1 rules. */
  v101Match: boolean;
  /** A running V10.1 match has locked its rules (V101_LOCKED_RULE_KEYS). */
  rulesLocked: boolean;
}
export type V114NeedStatus = 'met' | 'unmet' | 'info';
export interface V114NeedView { text: string; status: V114NeedStatus }
/** One need in words, and whether it is met now ('info' when it cannot be checked here, e.g. on the main menu). */
export function v114NeedView(need: V114Need, settings: GameSettingsState, facts: V114Facts): V114NeedView {
  const inMatch = facts.gameMode === 'game';
  const check = (ok: boolean, met: string, unmet: string): V114NeedView => ({ text: ok ? met : unmet, status: ok ? 'met' : 'unmet' });
  switch (need.kind) {
    case 'switch': {
      const label = v113SettingLabel(need.key);
      return check(v114ReadSwitch(settings, need.key, need.read), `${label} is on`, `Needs ${label} on`);
    }
    case 'experience': {
      const mode = resolveExperienceMode(settings);
      return check(mode !== 'explorer', `Experience: ${EXPERIENCE_MODE_OPTION_BY_ID[mode].label}`, 'Needs the Nation or Full experience (Experience is Explorer now)');
    }
    case 'guardian': return check(settings.guardianAiSettings?.enabled === true, 'The Guardian is on', 'Needs the Guardian switched on (Guardian AI Center)');
    case 'loansForPlayer': return check(settings.advancedLoansAccessMode !== 'ai_only', 'Bank loans are open to you', 'Needs bank loans open to you (they are set to the AI only)');
    case 'teamMode': return inMatch ? check(facts.teamMode, 'This is a Team Mode match', 'Needs a Team Mode match') : { text: 'Works in Team Mode matches', status: 'info' };
    case 'rival': return inMatch ? check(facts.competitive, 'This match has a rival', 'Needs a match against a rival') : { text: 'Works in matches against a rival', status: 'info' };
    case 'v101Match': return inMatch ? check(facts.v101Match, 'This match plays by the V10.1 rules', 'Needs a match that plays by the V10.1 rules') : { text: 'Works in matches that play by the V10.1 rules', status: 'info' };
    case 'matchStart': return { text: inMatch ? 'This match keeps going as it started: a change takes effect when your next match starts' : 'Takes effect when a match starts', status: 'info' };
    default: return { text: need.text, status: 'info' };
  }
}
/** The lock note a card shows while a running match locks one of its rules (V101_LOCKED_RULE_KEYS; no card's switch is one today). */
export function v114LockNote(keys: readonly string[], facts: V114Facts): string | null {
  return facts.rulesLocked && keys.some(key => V101_LOCKED_RULE_KEYS.includes(key)) ? V101_RULE_LOCK_REASON : null;
}
export interface V114SwitchView {
  key: V114SwitchKey;
  label: string;
  /** The key the card shows (Auto Mode's master toggle lives in autoModeSettings). */
  shown: string;
  on: boolean;
  readOnly: boolean;
  verdict: 'no-control' | 'reset-only' | null;
  disabled: boolean;
  reason: string;
  /** The unmet need (its index in the card's needs) that holds the switch back, or -1. The card lists it once; the greyed switch points at it (aria-describedby). */
  reasonNeed: number;
}
export interface V114LinkView { label: string; where: string; available: boolean; reason: string }
export interface V114CardView {
  id: string;
  name: string;
  icon: string;
  sentence: string;
  group: V113GroupId;
  on: boolean;
  /** On, and nothing it needs is missing. */
  ready: boolean;
  team: boolean;
  switches: V114SwitchView[];
  needs: V114NeedView[];
  notes: string[];
  settings: V114LinkView | null;
  window: V114LinkView | null;
}
/** The Find Anything result for a card's first switch, as Settings shows it now (its new home while the layered Settings is on). */
export function v114SettingsEntry(card: V114Card, settings: GameSettingsState, index: readonly V110FindEntry[]): V110FindEntry | null {
  const base = index.find(entry => entry.id === `setting:${card.switches[0].key}`);
  return base ? v113LayeredEntry(base, settings) : null;
}
/** The window a card opens (a Find Anything place, or the card's own route), as a result the availability check understands. */
export function v114WindowEntry(card: V114Card, index: readonly V110FindEntry[]): V110FindEntry | null {
  const w = card.window;
  if (!w) return null;
  if ('place' in w) return index.find(entry => entry.id === w.place) || null;
  return { id: `window:${card.id}`, kind: 'screen', title: w.title, where: v110RouteWhere(w.route), route: w.route, keywords: '', ...(w.needs ? { needs: w.needs } : {}), order: -1 };
}
function v114Link(entry: V110FindEntry, label: string, ctx: V110FindContext): V114LinkView {
  const availability = v110FindAvailability(entry, ctx);
  return { label, where: entry.where, available: availability.available, reason: availability.available ? '' : availability.reason };
}
/** One card as the page shows it now. */
export function v114CardView(card: V114Card, settings: GameSettingsState, facts: V114Facts, ctx: V110FindContext, index: readonly V110FindEntry[]): V114CardView {
  const needs = v114CardNeeds(card).map(need => ({ need, view: v114NeedView(need, settings, facts) }));
  const on = v114CardOn(card, settings);
  const switches: V114SwitchView[] = card.switches.map(spec => {
    const holdingIndex = needs.findIndex(n => n.view.status === 'unmet' && v114NeedGates(n.need).includes(spec.key));
    const holding = holdingIndex >= 0 ? needs[holdingIndex] : undefined;
    const readOnly = spec.write.via === 'none';
    return {
      key: spec.key, label: v113SettingLabel(spec.key), shown: spec.write.via === 'autoMode' ? 'autoModeSettings.autoModeEnabled' : spec.key,
      on: v114SwitchOn(settings, spec), readOnly, verdict: spec.write.via === 'none' ? spec.write.verdict : null,
      disabled: readOnly || Boolean(holding), reason: holding ? holding.view.text : '', reasonNeed: holdingIndex,
    };
  });
  const notes: string[] = [];
  const lock = v114LockNote(v114CardKeys(card), facts);
  if (lock) notes.push(lock);
  if (card.switches.some(spec => spec.write.via === 'pair')) notes.push('These two switches move together, as they do in Settings.');
  if (card.group && v113HomeOf(card.switches[0].key) === 'v113.essentials') notes.push('Also on ⭐ Essentials › Keep my match safe.');
  if (card.switches.some(spec => spec.write.via === 'autoMode')) notes.push('This is the Auto Mode master switch in Settings; experience plans set autoModeEnabled.');
  const settingsEntry = v114SettingsEntry(card, settings, index);
  const windowEntry = on ? v114WindowEntry(card, index) : null;
  const system = card.system ? EXPERIENCE_SYSTEM_BY_ID[card.system] : undefined;
  return {
    id: card.id, name: v114CardName(card), icon: system ? system.icon : '', sentence: card.sentence, group: v114CardGroup(card), on,
    ready: on && needs.every(n => n.view.status !== 'unmet'), team: v114IsTeamCard(card), switches, needs: needs.map(n => n.view), notes,
    settings: settingsEntry ? v114Link(settingsEntry, settingsEntry.route.kind === 'settings' ? '⚙️ Settings' : `Go to ${v110RouteWhere(settingsEntry.route)}`, ctx) : null,
    window: windowEntry ? v114Link(windowEntry, `Open ${windowEntry.title}`, ctx) : null,
  };
}
export type V114Filter = 'all' | 'on' | 'off';
export function v114Filter(value: unknown): V114Filter { return value === 'on' || value === 'off' ? value : 'all'; }
/** The five goal groups, in the order Settings shows them (⭐ Essentials is not one of them). */
export const V114_GOAL_GROUPS: readonly V113GroupId[] = ['match', 'rival', 'teams', 'help', 'tools'];
export interface V114GroupView { id: V113GroupId; icon: string; label: string; goal: string; cards: V114CardView[]; on: number; total: number }
export interface V114PageView { filter: V114Filter; focus: string; groups: V114GroupView[]; on: number; total: number; teamsOpen: boolean; teamsHidden: number }
export interface V114PageInput {
  settings: GameSettingsState;
  facts: V114Facts;
  filter: unknown;
  focus: unknown;
  ctx: V110FindContext;
  index?: readonly V110FindEntry[];
}
/** The whole page: the cards the Teams gate and the filter let through, grouped, with their counts. A card asked for by Find
 *  Anything (focus) is shown whatever the gate or the filter says, as Settings' search shows a hit in its home. */
export function v114BuildPage(input: V114PageInput): V114PageView {
  const index = input.index || v110FindIndex();
  const filter = v114Filter(input.filter);
  const focus = typeof input.focus === 'string' ? input.focus : '';
  const teamsOpen = v113TeamsOpen(input.settings, input.facts.teamMode);
  const all = V114_CARDS.map(card => v114CardView(card, input.settings, input.facts, input.ctx, index));
  const shown = all.filter(view => teamsOpen || !view.team || view.id === focus);
  const passes = (view: V114CardView) => view.id === focus || filter === 'all' || (filter === 'on') === view.on;
  const groups = V114_GOAL_GROUPS.map(id => {
    const meta = v113GroupMeta(id);
    const mine = shown.filter(view => view.group === id);
    return { id, icon: meta.icon, label: meta.label, goal: meta.goal, cards: mine.filter(passes), on: mine.filter(view => view.on).length, total: mine.length };
  });
  return { filter, focus, groups, on: shown.filter(view => view.on).length, total: shown.length, teamsOpen, teamsHidden: all.length - shown.length };
}

// ---- Writing a card's switch: the call its control in Settings makes ---------------------------------------------------------------
/** What a card writes through: the game's own setters, handed in by the main component. */
export interface V114Writers {
  /** trackedSetGameSettings('direct_player_change', title, patch) */
  tracked: (title: string, patch: (prev: GameSettingsState) => GameSettingsState) => void;
  /** updateGameSetting(key, value, { settingLabel: label, section, source: 'direct_player_change' }) */
  set: (key: V114SwitchKey, value: boolean, label: string, section: string) => void;
  /** setGameSettings(prev => patch(prev)) */
  raw: (patch: (prev: GameSettingsState) => GameSettingsState) => void;
  /** wp8SimpleSettingChange(key, value) — ⭐ Essentials' handler */
  simple: (key: V114SwitchKey, value: boolean) => void;
  /** handlePersistentMemoryToggle() — persistent memory's consent and storage flow */
  persistentMemory: () => void;
}
/** A settings object with one switch changed (a typed write: the key is a switch, the value a boolean). */
export function v114WithSwitch(prev: GameSettingsState, key: V114SwitchKey, value: boolean): GameSettingsState {
  const next: GameSettingsState = { ...prev };
  next[key] = value;
  return next;
}
/** A switch flipped the way its control flips it: !value, value !== true, or value === false. */
export function v114Flip(value: boolean | undefined, flip: V114Reading): boolean {
  return flip === 'true' ? value !== true : flip === 'notFalse' ? value === false : !value;
}
/** Team Brain's toggle (toggleTeamBrainEnabled in Settings): the mode it moves to. */
export function v114TeamBrainNextMode(settings: GameSettingsState): TeamBrainModeV63 {
  return settings.teamBrainV63Enabled ? 'classic' : settings.teamBrainModeV63 === 'classic' ? 'classic_plus' : settings.teamBrainModeV63;
}
/** applyTeamBrainModeToSettings's write: the mode and its preset, through 'Settings Hub'. */
export function v114TeamBrainPatch(mode: TeamBrainModeV63): (prev: GameSettingsState) => GameSettingsState {
  const normalizedMode = normalizeTeamBrainModeV63(mode);
  return prev => ({ ...prev, teamBrainModeV63: normalizedMode, ...getTeamBrainPresetSettingsV63(normalizedMode) });
}
/** The Auto Mode master toggle's write (AutoModeSimplePanel, 'Auto Mode Settings'): enabled and autoModeEnabled together, sanitized. */
export function v114AutoModeToggle(prev: GameSettingsState): GameSettingsState {
  const currentAuto: AutoModeGlobalSettings = prev.autoModeSettings || createDefaultAutoModeGlobalSettings();
  const before: AutoModeGlobalSettings = { ...currentAuto };
  const turningOn = !before.autoModeEnabled;
  const updatedAuto: AutoModeGlobalSettings = { ...before, enabled: turningOn, autoModeEnabled: turningOn, autoModeOnboardingComplete: before.autoModeOnboardingComplete };
  return { ...prev, autoModeSettings: sanitizeAutoModeGlobalSettings(updatedAuto) };
}
/** Flips a card's switch through the very call its control makes (with the layered Settings on, the call of the control in its home). */
export function v114FlipSwitch(spec: V114SwitchSpec, settings: GameSettingsState, w: V114Writers, layered: boolean): void {
  const write = layered && spec.layered ? spec.layered : spec.write;
  const key = spec.key;
  const shown = v114SwitchOn(settings, spec);
  switch (write.via) {
    case 'tracked': { const flip = write.flip; w.tracked(write.title, prev => v114WithSwitch(prev, key, v114Flip(prev[key], flip))); return; }
    case 'checkbox': { const next = !shown; w.tracked(write.title, prev => v114WithSwitch(prev, key, next)); return; }
    case 'pair': { const other = write.with; w.tracked(write.title, prev => { const nextVal = !prev[key]; return v114WithSwitch(v114WithSwitch(prev, key, nextVal), other, nextVal); }); return; }
    case 'set': w.set(key, !shown, write.label, write.section); return;
    case 'raw': { const next = !shown; w.raw(prev => v114WithSwitch(prev, key, next)); return; }
    case 'simple': w.simple(key, !shown); return;
    case 'teamBrain': w.tracked('Settings Hub', v114TeamBrainPatch(v114TeamBrainNextMode(settings))); return;
    case 'autoMode': w.tracked('Auto Mode Settings', v114AutoModeToggle); return;
    case 'persistentMemory': w.persistentMemory(); return;
    default: return;
  }
}

// ---- Find Anything: every card is a result, and the page is one too ---------------------------------------------------------------
export const V114_PAGE_FIND_ID = 'screen:whats_in_the_game';
export const V114_FEATURE_FIND_PREFIX = 'feature:';
/** The page's result and one result per card, appended after the rest of the index (only while the page is switched on). A card's
 *  result carries no setting key, so typing a key still finds that setting first. */
export function v114FindEntries(firstOrder: number): V110FindEntry[] {
  const page: V110FindEntry = {
    id: V114_PAGE_FIND_ID, kind: 'screen', title: V114_LABEL, where: 'Main menu, More and the Settings group bar', route: { kind: 'ui', patch: { showWhatsInTheGame: true, v114Focus: '' } },
    keywords: v110Normalize('whats in the game what is in the game features feature list all features optional features every feature switches overview catalogue catalog discover'),
    surfaceId: V114_SURFACE_ID, order: firstOrder,
  };
  const cards = V114_CARDS.map((card, i): V110FindEntry => {
    const name = v114CardName(card);
    const group = v113GroupMeta(v114CardGroup(card));
    return {
      id: `${V114_FEATURE_FIND_PREFIX}${card.id}`, kind: 'feature', title: name, where: `🧩 What's in the game › ${group.icon} ${group.label}`,
      route: { kind: 'ui', patch: { showWhatsInTheGame: true, v114Focus: card.id, v114Filter: 'all' } },
      keywords: v110Normalize(`${name} ${card.map} feature what s in the game ${card.sentence} ${card.switches.map(spec => `${v113SettingLabel(spec.key)} ${v110KeyWords(spec.key)} ${spec.key}`).join(' ')}`),
      order: firstOrder + 1 + i,
    };
  });
  return [page, ...cards];
}
const V114_INDEX_CACHE = new WeakMap<readonly V110FindEntry[], V110FindEntry[]>();
/** The index with the page and the cards appended (built once per base index). */
export function v114IndexWithFeatures(base: readonly V110FindEntry[]): V110FindEntry[] {
  const cached = V114_INDEX_CACHE.get(base);
  if (cached) return cached;
  const merged = [...base, ...v114FindEntries(base.length)];
  V114_INDEX_CACHE.set(base, merged);
  return merged;
}
/** The index Find Anything searches: the very same array while the page is off; with it on, the page and its cards are in it too. */
export function v114IndexFor(base: readonly V110FindEntry[], settings: { readonly whatsInTheGameEnabled?: unknown } | null | undefined): readonly V110FindEntry[] {
  return v114PageOn(settings) ? v114IndexWithFeatures(base) : base;
}
/** "features", "what's in the game" and their everyday forms: they lift the page (and, while it is off, its switch) to the top. */
export const V114_FIND_PHRASES: readonly string[] = ['features', 'feature', 'feature list', 'all features', 'optional features', 'what s in the game', 'whats in the game', 'what is in the game', 'what s in this game'];
export const V114_FIND_TARGETS: readonly string[] = [V114_PAGE_FIND_ID, 'setting:whatsInTheGameEnabled'];
function v114PhraseQuery(query: string): string { return v110Normalize(query).replace(/\?/g, ' ').replace(/\s+/g, ' ').trim(); }
/** True when the query is one of the page's phrases (Ask does not jump ahead of the page for them). */
export function v114IsPagePhrase(query: string): boolean {
  const q = v114PhraseQuery(query);
  return Boolean(q) && (V114_FIND_PHRASES.includes(q) || (q.length >= 4 && 'features'.startsWith(q)));
}
/** The result the page's phrases stand for (Find Anything gives it the everyday-word boost): the page while it is in the index
 *  (the page is on), else the switch that turns it on. */
export function v114SynonymTargets(query: string, index: readonly V110FindEntry[] = []): string[] {
  const q = v114PhraseQuery(query);
  if (!q) return [];
  const padded = ` ${q} `;
  if (!(V114_FIND_PHRASES.some(phrase => padded.includes(` ${phrase} `)) || (q.length >= 4 && 'features'.startsWith(q)))) return [];
  return [index.some(entry => entry.id === V114_PAGE_FIND_ID) ? V114_FIND_TARGETS[0] : V114_FIND_TARGETS[1]];
}

// ---- The page --------------------------------------------------------------------------------------------------------------------------
export interface V114Theme { card: string; border: string; button: string; buttonSecondary: string; success: string; shadow: string; text?: string; textMuted?: string }
export interface V114ViewProps {
  view: V114PageView;
  theme: V114Theme;
  zIndex: number;
  /** v101DialogProps('whats_in_the_game', trapFocus): role, aria-modal, labelled-by, focus in on open and back on close. */
  dialogProps: React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onClose: () => void;
  onFilter: (filter: V114Filter) => void;
  onToggle: (cardId: string, key: V114SwitchKey) => void;
  onSettings: (cardId: string) => void;
  onOpen: (cardId: string) => void;
}
export function v114CardDomId(cardId: string): string { return `v114-card-${cardId}`; }
const V114_NEED_MARK: Readonly<Record<V114NeedStatus, string>> = { met: '✓', unmet: '○', info: 'ℹ' };
/** One card, drawn from plain elements (no hooks, no child components, so a test can walk it without a renderer). */
function v114CardNode(c: V114CardView, p: V114ViewProps): React.ReactElement {
  const t = p.theme;
  const domId = v114CardDomId(c.id);
  const status = !c.on ? 'Off' : c.ready ? 'On' : 'On · not active yet';
  const statusClass = !c.on ? t.buttonSecondary : c.ready ? v116OnClass(t.success) : 'bg-amber-500 text-black'; // V11.0 (SECTION 20BT): the ON state reads 4.5:1 or better
  return (
    <article key={c.id} id={domId} aria-labelledby={`${domId}-name`} data-testid={domId} data-on={c.on ? 'true' : 'false'} className={`${t.border} ${V116_UI.card} ${p.view.focus === c.id ? V116_UI.selected : ''}` /* V11.0 (SECTION 20BT): the shared look */}>
      <div className="flex items-start justify-between gap-2">
        <h4 id={`${domId}-name`} className={V116_UI.name}>{c.icon ? `${c.icon} ` : ''}{c.name}</h4>
        <span className={`${V116_UI.chip} shrink-0 ${statusClass}` /* V11.0 (SECTION 20BT): the shared look */} data-testid={`v114-status-${c.id}`}>{status}</span>
      </div>
      <p className={`${V116_UI.body} opacity-90` /* V11.0 (SECTION 20BT): the shared look */}>{c.sentence}</p>
      <div className="space-y-1.5">
        {c.switches.map(s => (
          <div key={s.key} className="flex items-center justify-between gap-2 flex-wrap" data-setting-key={s.key}>
            <div className="min-w-0 text-xs"><span className="font-semibold">{s.label}</span> <span className="font-mono opacity-75 break-all">{s.shown}</span>{/* V11.0 (SECTION 20BT): the shared look */}</div>
            {s.readOnly ? (
              <span className="text-xs opacity-80 shrink-0" data-testid={`v114-readonly-${s.key}`}>{s.on ? 'On' : 'Off'} · {s.verdict === 'reset-only' ? 'only a reset changes it' : 'set by presets'}</span>
            ) : (
              <button type="button" aria-pressed={s.on} aria-label={`${s.label}: ${s.on ? 'on' : 'off'}`} disabled={s.disabled} title={s.reason || undefined}
                aria-describedby={s.disabled && s.reasonNeed >= 0 ? `${domId}-need-${s.reasonNeed}` : undefined}
                onClick={() => p.onToggle(c.id, s.key)} data-testid={`v114-switch-${s.key}`}
                className={`${V116_UI.buttonSmall} shrink-0 ${V116_UI.focus} ${V116_UI.disabled} ${s.on ? v116OnClass(t.success) : t.buttonSecondary}` /* V11.0 (SECTION 20BT): the ON state reads 4.5:1 or better */}>{s.on ? 'ON' : 'OFF'}</button>
            )}
          </div>
        ))}
      </div>
      {c.needs.length > 0 ? (
        <ul className="text-[11px] space-y-0.5" aria-label={`What ${c.name} needs`} data-testid={`v114-needs-${c.id}`}>
          {c.needs.map((n, i) => <li key={i} id={`${domId}-need-${i}`} className={n.status === 'unmet' ? 'font-semibold' : 'opacity-80'} data-status={n.status}><span aria-hidden="true">{V114_NEED_MARK[n.status]} </span>{n.text}</li>)}
        </ul>
      ) : null}
      {c.notes.map((note, i) => <div key={i} role="note" className="text-[11px] opacity-80">{note}</div>)}
      <div className="flex items-center gap-2 flex-wrap pt-1">
        {c.settings ? (
          <button type="button" onClick={() => p.onSettings(c.id)} disabled={!c.settings.available} title={c.settings.available ? c.settings.where : c.settings.reason}
            className={`${t.buttonSecondary} ${V116_UI.buttonSmall} ${V116_UI.focus} ${V116_UI.disabled}` /* V11.0 (SECTION 20BT): the shared look */} data-testid={`v114-settings-${c.id}`}>{c.settings.label}</button>
        ) : null}
        {c.window ? (
          <button type="button" onClick={() => p.onOpen(c.id)} disabled={!c.window.available} title={c.window.available ? undefined : c.window.reason}
            className={`${t.button} text-white ${V116_UI.buttonSmall} ${V116_UI.focus} ${V116_UI.disabled}` /* V11.0 (SECTION 20BT): the shared look */} data-testid={`v114-open-${c.id}`}>{c.window.label}</button>
        ) : null}
      </div>
      {c.settings ? <div className="text-[11px] opacity-80" data-testid={`v114-where-${c.id}`}>{/* V11.0 (SECTION 20BT): the shared look */}{c.settings.where}{c.settings.available ? '' : ` · ${c.settings.reason}`}</div> : null}
      {c.window && !c.window.available ? <div className="text-[11px] opacity-80" data-testid={`v114-open-reason-${c.id}`}>{/* V11.0 (SECTION 20BT): the shared look */}{c.window.reason}</div> : null}
    </article>
  );
}
/** 🧩 What's in the game: a labelled dialog with the filter, the five goal groups and their cards (plain elements only). */
export function V114WhatsInTheGameView(p: V114ViewProps): React.ReactElement {
  const v = p.view;
  const t = p.theme;
  const filterButton = (id: V114Filter, label: string, count: number): React.ReactElement => (
    <button key={id} type="button" role="radio" aria-checked={v.filter === id} onClick={() => p.onFilter(id)} data-testid={`v114-filter-${id}`}
      className={`${V116_UI.segment} ${V116_UI.focus} ${v.filter === id ? `${t.button} text-white` : t.buttonSecondary}` /* V11.0 (SECTION 20BT): the shared look */}>{label} <span className="font-normal">{count}</span>{/* V11.0 (SECTION 20BT): the count at full strength (4.5:1 or better in every theme) */}</button>
  );
  return (
    <div className="fixed inset-0 flex items-start justify-center p-3 sm:p-4 pt-[5vh] bg-black/60" style={{ zIndex: p.zIndex }} data-testid="v114-backdrop"
      onMouseDown={e => { if (e.target === e.currentTarget) p.onClose(); }}>
      <div {...p.dialogProps} onKeyDown={p.onKeyDown} className={`${t.card} ${t.text || ''} ${t.border} border rounded-xl w-full max-w-5xl ${t.shadow} flex flex-col max-h-[90dvh] overflow-hidden`} data-testid="v114-page">
        <div className="flex items-start justify-between gap-3 px-4 pt-3 pb-2 border-b border-current border-opacity-10">
          <div className="min-w-0">
            <h2 id={v101DialogTitleId(V114_SURFACE_ID)} className={V116_UI.title}>🧩 What's in the game</h2>{/* V11.0 (SECTION 20BT): the shared look */}
            <p className={`${V116_UI.meta} ${t.textMuted || 'opacity-80'}` /* V11.0 (SECTION 20BT): the shared look */} data-testid="v114-count">{v.on} of {v.total} features are on. A switch on a card is the same switch as in Settings.</p>
          </div>
          <button type="button" onClick={p.onClose} aria-label="Close What's in the game" className={`${t.buttonSecondary} ${V116_UI.icon} ${V116_UI.focus}` /* V11.0 (SECTION 20BT): the shared look */} data-testid="v114-close">✕</button>
        </div>
        <div className="px-4 py-2 flex items-center gap-2 flex-wrap">
          <span className={`${V116_UI.meta} font-semibold` /* V11.0 (SECTION 20BT): the shared look */} id="v114-filter-label">Show</span>
          <div role="radiogroup" aria-labelledby="v114-filter-label" className={`flex ${t.border} border rounded overflow-hidden`} data-testid="v114-filter">
            {filterButton('all', 'All', v.total)}{filterButton('on', 'On', v.on)}{filterButton('off', 'Off', v.total - v.on)}
          </div>
        </div>
        <div className="overflow-y-auto px-4 pb-4 space-y-5" data-testid="v114-groups">
          {v.groups.map(g => (
            <section key={g.id} aria-labelledby={`v114-group-${g.id}`} data-testid={`v114-group-${g.id}`}>
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <h3 id={`v114-group-${g.id}`} className={V116_UI.heading}>{g.icon} {g.label}</h3>
                <span className={`${V116_UI.meta} opacity-80` /* V11.0 (SECTION 20BT): the shared look */} data-testid={`v114-group-count-${g.id}`}>{g.on} of {g.total} on</span>
              </div>
              <p className={`${V116_UI.meta} opacity-80 mb-2` /* V11.0 (SECTION 20BT): the shared look */}>{g.goal}</p>
              {g.id === 'teams' && !v.teamsOpen && v.teamsHidden > 0 ? (
                <div role="note" className={`${t.border} border border-dashed rounded-lg p-2 mb-2 text-xs`} data-testid="v114-teams-gate">
                  👥 {v.teamsHidden} more team features appear while a Team Mode match is running or Competitive AI is on (its card is below).
                </div>
              ) : null}
              {g.cards.length === 0 ? <div className={`${V116_UI.meta} opacity-80` /* V11.0 (SECTION 20BT): the shared look */}>Nothing here with this filter.</div> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{g.cards.map(c => v114CardNode(c, p))}</div>
              )}
            </section>
          ))}
        </div>
        <div className={V116_UI.foot}>{/* V11.0 (SECTION 20BT): the shared look */}Esc closes · ⚙️ Settings opens a feature's home · Every switch is the same switch as in Settings</div>
      </div>
    </div>
  );
}

// ---- The ways in ---------------------------------------------------------------------------------------------------------------------------
/** The main menu's button (drawn only while the page is switched on). */
export function V114MenuButton({ onOpen, className }: { onOpen: () => void; className: string }): React.ReactElement {
  return <button type="button" onClick={onOpen} className={className} data-testid="v114-menu-button" title={V114_DESCRIPTION}>🧩 What's in the game</button>;
}
/** The More menu's entry (and the full action bar's), shaped like the Leave match entry beside it. */
export function V114MoreEntry({ onOpen, className, testId }: { onOpen: () => void; className: string; testId?: string }): React.ReactElement {
  return (
    <button type="button" onClick={onOpen} className={className} title="Every optional feature, with its switch" data-testid={testId || 'v114-more-entry'}>
      <span>🧩</span>
      <span>What's in the game</span>
    </button>
  );
}
/** The Settings group bar's button (the layered Settings; drawn only while the page is switched on). */
export function V114NavButton({ onOpen, className }: { onOpen: () => void; className: string }): React.ReactElement {
  return <button type="button" onClick={onOpen} className={`${V116_UI.buttonSmall} whitespace-nowrap shrink-0 ${V116_UI.focus} ${className}` /* V11.0 (SECTION 20BT): the shared look */} data-testid="v114-nav-button" title="Every optional feature, with its switch">🧩 What's in the game</button>;
}
/** The body of Settings › Interface & Accessibility › 🧩 What's in the game: the switch's own row, and Open while it is on. */
export function V114SettingsBody({ on, onToggle, onOpen, onClassName, offClassName, canOpen }: { on: boolean; onToggle: () => void; onOpen: () => void; onClassName: string; offClassName: string; canOpen?: boolean /* V11.0 (SECTION 20BU): false while the classic layout holds the page off */ }): React.ReactElement {
  return (
    <div className="space-y-3 text-xs" data-testid="v114-settings">
      <div id="settings-field-whatsInTheGameEnabled" data-setting-key="whatsInTheGameEnabled" className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">{V114_LABEL}</div>
          <div className="opacity-75">{V114_DESCRIPTION} (On by default)</div>{/* V11.0 (SECTION 20BU): on by default (UX-6) */}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {on && canOpen !== false ? <button type="button" onClick={onOpen} className={`px-3 py-2 rounded font-semibold ${offClassName}`} data-testid="v114-settings-open">Open</button> : null}{/* V11.0 (SECTION 20BU): no Open while the classic layout holds the page off */}
          <button type="button" id="v114-setting-whatsInTheGameEnabled" data-testid="v114-setting-whatsInTheGameEnabled" aria-pressed={on} aria-label={`${V114_LABEL}: ${on ? 'on' : 'off'}`}
            onClick={onToggle} className={`px-4 py-2 rounded font-semibold ${on ? onClassName : offClassName}`}>{on ? 'ON' : 'OFF'}</button>
        </div>
      </div>
    </div>
  );
}

// ---- Wiring it into the game --------------------------------------------------------------------------------------------------------
export interface V114HookProps {
  settings: GameSettingsState;
  /** uiState.showWhatsInTheGame */
  open: boolean;
  /** uiState.v114Filter */
  filter: unknown;
  /** uiState.v114Focus: the card Find Anything asked for */
  focus: unknown;
  facts: V114Facts;
  /** Find Anything's own context and router (the main component hands the same objects to both). */
  findContext: V110FindContext;
  router: Omit<V110FindRouter, 'afterPaint' | 'scrollTo' | 'press'>;
  writers: V114Writers;
  theme: V114Theme;
  trapFocus: boolean;
  updateUiState: (patch: Record<string, unknown>) => void;
}
export interface V114Handle { on: boolean; open: (cardId?: string) => void; node: React.ReactElement | null }
/**
 * What's in the game for the AustraliaGame component: the page (while open) and the open() its buttons call. Off (whatsInTheGameEnabled
 * not true): open() does nothing and nothing is rendered.
 */
export function useV114WhatsInTheGame(p: V114HookProps): V114Handle {
  const on = v114PageOn(p.settings);
  const visible = on && p.open;
  const latest = useRef(p);
  latest.current = p;
  const focus = typeof p.focus === 'string' ? p.focus : '';
  const open = useCallback((cardId?: string) => {
    const cur = latest.current;
    if (!v114PageOn(cur.settings)) return;
    cur.updateUiState(cardId ? { showWhatsInTheGame: true, v114Focus: cardId, v114Filter: 'all' } : { showWhatsInTheGame: true, v114Focus: '' });
  }, []);
  useEffect(() => {
    if (!visible || !focus) return undefined;
    v110AfterPaint(() => { v110ScrollTo(`#${v114CardDomId(focus)}`); });
    return undefined;
  }, [visible, focus]);

  if (!visible) return { on, open, node: null };

  const index = v110FindIndex();
  const view = v114BuildPage({ settings: p.settings, facts: p.facts, filter: p.filter, focus: p.focus, ctx: p.findContext, index });
  const router: V110FindRouter = { ...p.router, afterPaint: v110AfterPaint, scrollTo: v110ScrollTo, press: v110Press };
  const close = () => p.updateUiState({ showWhatsInTheGame: false, v114Focus: '' });
  const cardOf = (cardId: string) => V114_CARDS.find(card => card.id === cardId) || null;
  const onToggle = (cardId: string, key: V114SwitchKey) => {
    const card = cardOf(cardId);
    const spec = card ? card.switches.find(s => s.key === key) : undefined;
    const shown = view.groups.flatMap(g => g.cards).find(c => c.id === cardId)?.switches.find(s => s.key === key);
    if (!card || !spec || !shown || shown.disabled) return;
    v114FlipSwitch(spec, p.settings, p.writers, v113LayersOn(p.settings));
  };
  const go = (entry: V110FindEntry | null, closeSettings: boolean) => {
    if (!entry) return;
    const availability = v110FindAvailability(entry, p.findContext);
    if (!availability.available) { p.router.notify(availability.reason); return; }
    p.updateUiState(closeSettings ? { showWhatsInTheGame: false, v114Focus: '', showSettings: false } : { showWhatsInTheGame: false, v114Focus: '' });
    v110RunRoute(entry.route, router);
  };
  const onSettings = (cardId: string) => {
    const card = cardOf(cardId);
    const entry = card ? v114SettingsEntry(card, p.settings, index) : null;
    go(entry, Boolean(entry && entry.route.kind !== 'settings')); // a window or the LAB: Settings gets out of its way
  };
  const onOpen = (cardId: string) => {
    const card = cardOf(cardId);
    go(card && v114CardOn(card, p.settings) ? v114WindowEntry(card, index) : null, true);
  };
  const dialogProps = v101DialogProps(V114_SURFACE_ID, p.trapFocus);
  const trap = dialogProps.onKeyDown;
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (trap) trap(e);
  };
  const node = (
    <V114WhatsInTheGameView
      view={view}
      theme={p.theme}
      zIndex={globalUISurfaceManager.getZIndex(V114_SURFACE_ID) + 1}
      dialogProps={{ ...dialogProps, onKeyDown: undefined }}
      onKeyDown={onKeyDown}
      onClose={close}
      onFilter={filter => p.updateUiState({ v114Filter: filter })}
      onToggle={onToggle}
      onSettings={onSettings}
      onOpen={onOpen}
    />
  );
  return { on, open, node };
}

