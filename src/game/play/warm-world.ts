// <imports> written by `npm run imports`: do not edit this block
import { initializeLivingRegions, type LRInputs } from '../world/living-regions';
import { initializeRegionalFactions, type RFInputs } from '../world/factions';
import { buildNationalSystemsInputs, computeNationalSystems } from '../world/national-systems';
import { buildIndustriesInputs, computeIndustriesSupplyChains } from '../world/industries';
import { buildInfraNetworkInputs, computeStrategicInfrastructureNetworks } from '../world/infrastructure';
import { buildNationalDevelopmentInputs, computeNationalDevelopment } from '../world/development-strategy';
import { buildInnovationInputs, computeInnovationCapabilities, innovationCapabilityModifiers } from '../world/innovation';
import { buildSystemicRiskInputs, computeSystemicRisk } from '../world/resilience';
import { buildNationalPriorityInputs, computeNationalPriorities } from '../world/national-priorities';
import { buildEconomicGeographyInputs, computeEconomicGeography } from '../world/economic-geography';
import { buildWorkforceInputsFromGameState, computeNationalWorkforce } from '../world/workforce-engine';
import { buildStateCapacityInputs, computeNationalStateCapacity } from '../world/state-capacity';
import { buildPublicFinanceInputs, computeNationalPublicFinance } from '../world/public-finance';
import { buildHouseholdEconomyInputs, computeNationalHouseholdEconomy } from '../world/households';
import { kernelRecord } from '../../kernel/tables';
// </imports>

// ============================================================================
// SECTION 24O: THE COUNTRY'S SYSTEMS, ONCE BEFORE THEY COUNT (V12.0)
// ============================================================================
// A match in the Nation or Full mode begins with twelve national systems, each made from the ones before it. When they ran for the first time in the same
// breath as the first drawing of the map, the start of the match stood still for more than a tenth of a second. The start page goes through them once in its
// idle time (warm-up.ts), with the country as it stands before a match. The results are thrown away.

/** The country as the start page knows it. */
export interface WarmUpWorld { readonly regions: LRInputs; readonly factions: RFInputs; readonly gameState: Record<string, unknown>; readonly settings: Record<string, unknown>; readonly player: Record<string, unknown> }

/** The first day of all twelve systems, from the land to the households. Every `yield` ends a step. */
export function* warmUpWorld({ regions, factions, gameState, settings, player }: WarmUpWorld): Generator<void, void, void> {
  const { turn } = regions, projects = kernelRecord(gameState.infrastructureProjects), lr = initializeLivingRegions(regions), rf = initializeRegionalFactions({ ...factions, regions: lr }); yield;
  const national = computeNationalSystems(buildNationalSystemsInputs({ turn, lr, projects, crises: [] }), null).state; yield;
  const industries = computeIndustriesSupplyChains(buildIndustriesInputs({ turn, lr, projects, national }), null).state; yield;
  const networks = computeStrategicInfrastructureNetworks(buildInfraNetworkInputs({ turn, projects, national, industries }), null).state; yield;
  const owners = Object.fromEntries(regions.regions.map(r => [r.code, 'neutral' as const])), controllers = Object.fromEntries(regions.regions.map(r => [r.code, null])), made = { turn, national, industries, networks, megaprojects: null, projects };
  const development = computeNationalDevelopment(buildNationalDevelopmentInputs({ ...made, totalDays: 30, lr, contracts: regions.contracts, owners, viewer: { cash: 1000, committedProgramCapital: 0 }, capabilities: null }), null).profile; yield;
  const direction = { primary: development.primaryDirection, secondary: development.secondaryDirection };
  const innovation = computeInnovationCapabilities(buildInnovationInputs({ ...made, lr, contracts: regions.contracts, direction, applied: innovationCapabilityModifiers(null) }), null).state; yield;
  const risks = buildSystemicRiskInputs({ ...made, innovation, direction, crises: [], stability: null, viewer: player }), systemic = computeSystemicRisk(risks, null).state; yield;
  const priorities = computeNationalPriorities(buildNationalPriorityInputs({ turn, sr: risks, systemic, development, projects, controllers, actors: [{ id: 'player', name: 'You', isHuman: true }, { id: 'ai', name: 'Rival', isHuman: false }], strategies: { player: null } }), null).state; yield;
  const geography = computeEconomicGeography(buildEconomicGeographyInputs({ ...made, lr, development, innovation, systemic, priorities, factions: rf, contracts: {}, controllers, deposits: {}, standing: {}, viewerId: 'player', fogOfWar: false, strategy: null }), null).state; yield;
  const workforce = computeNationalWorkforce(buildWorkforceInputsFromGameState({ turn, player, gameState, economicGeography: geography, systemicRisk: systemic, nationalPriorities: priorities })).state; yield;
  const all = { turn, viewerId: 'player', gameState, gameSettings: settings, player, livingRegions: lr, regionalFactions: rf, nationalSystems: national, industries, infraNetworks: networks, megaprojects: null, nationalDevelopment: development, innovation, systemicRisk: systemic, nationalPriorities: priorities, economicGeography: geography, workforce };
  const stateCapacity = computeNationalStateCapacity(buildStateCapacityInputs({ ...all, persisted: null }), null).state; yield;
  const publicFinance = computeNationalPublicFinance(buildPublicFinanceInputs({ ...all, stateCapacity, persisted: null }), null).state; yield;
  computeNationalHouseholdEconomy(buildHouseholdEconomyInputs({ ...all, stateCapacity, publicFinance }));
}
