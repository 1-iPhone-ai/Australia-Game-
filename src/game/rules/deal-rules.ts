// <imports> written by `npm run imports`: do not edit this block
import { ADJACENT_REGIONS, REGIONAL_RESOURCES, REGIONS, WIN_METRIC_PROFILES } from '../data/regions-challenges-goods';
import { getResourceMarketPrice, type Proposal } from '../data/types';
import { v120PlanningRival } from '../data/foundations-v120';
// </imports>
// ============================================================================
// DEALS BETWEEN THE TWO SIDES (V12.0)
// ============================================================================
// In negotiation mode a region changes hands for a payment. What the rival counts a region worth and from which price on it agrees
// stands here, so that its answer and what the map says about it beforehand come from the same numbers.
// ============================================================================

/** Who pays for a deal and gets the region: the one who made the offer, except for a counter-offer that asks for more. */
export const proposalPayer = (p: Pick<Proposal, 'from' | 'payer'>): 'player' | 'ai' => p.payer ?? (p.from === 'ai' ? 'ai' : 'player');

/**
 * Four faults of V11.0's deals are repaired for matches that begin now (scenarios had no deals before):
 * a counter-offer that asked for more made the rival pay; a region that nobody held was paid for but not held afterwards;
 * the rival looked into its own purse to see whether the player could pay; and it made the same offer twice and paid twice.
 */
export const dealsRepaired = (match: { readonly rulesVersion?: unknown; readonly selectedMode?: unknown }): boolean => v120PlanningRival(Number(match.rulesVersion) || 0) || match.selectedMode === 'scenario';

/** Offers that are still open or agreed, and pay for a region their payer holds already or has asked for before, bring nothing: these are the ones to leave out. */
export const dealAsked = (proposals: readonly Pick<Proposal, 'from' | 'payer' | 'status' | 'region'>[], payer: 'player' | 'ai'): ReadonlySet<string> => new Set(proposals.filter(p => (p.status === 'pending' || p.status === 'accepted') && proposalPayer(p) === payer).map(p => p.region));

export type DealStyle = 'aggressive' | 'defensive' | 'economic' | 'balanced';
/** How a character bargains. Everybody can read it on its card. */
export const dealStyle = (strategy: unknown): DealStyle => (strategy === 'challenge-focused' ? 'aggressive' : strategy === 'exploration-focused' ? 'defensive' : strategy === 'money-focused' ? 'economic' : 'balanced');

/** What the rival counts a region worth: its goods, its sites and its neighbours. */
export function dealRegionValue(regionCode: string): number {
  const region = REGIONS[regionCode];
  if (!region) return 300;
  const resourceBase = (REGIONAL_RESOURCES[regionCode] || []).reduce((sum, resource) => sum + getResourceMarketPrice(resource), 0);
  const challengeBase = (region.challenges || []).reduce((sum: any, challenge: any) => sum + Math.floor(challenge.reward * 120), 0);
  const adjacency = ((ADJACENT_REGIONS as Record<string, string[]>)[regionCode] || []).length * 70;
  return Math.floor(220 + (resourceBase * 0.95) + (challengeBase * 0.35) + adjacency);
}

/** The share of that worth from which on it agrees, before its feelings about the other side (they move it by a fifth at most). */
export function dealThreshold(goal: string, style: DealStyle, lacksRegions: boolean, holdsIt: boolean): number {
  const profile = WIN_METRIC_PROFILES[goal as keyof typeof WIN_METRIC_PROFILES]?.negotiation, bonus = profile?.needsRegionAcceptBonus ?? 0;
  let share = profile?.acceptThreshold ?? 0.8;
  if (style === 'aggressive') share -= 0.1;
  if (style === 'defensive') share += 0.12;
  if (style === 'economic') share += 0.08;
  if (lacksRegions && bonus > 0) share -= bonus;
  if (holdsIt) share += 0.16;
  return share;
}
