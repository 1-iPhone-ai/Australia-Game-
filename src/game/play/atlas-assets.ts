// <imports> written by `npm run imports`: do not edit this block
import { type AtlasRegionPanel } from '../../atlas/types';
import { atlasRegionKnown } from '../../atlas/panels';
import { type KernelState } from '../../kernel/state';
import { kernelAssetYield, kernelBusinessPay, type KernelMove, kernelMoveActions, kernelOwnsAsset } from '../../kernel/play';
import { atlasCash, atlasMany } from './atlas-quotes';
import { atlasMoveRow, atlasRegionName, type AtlasScene } from './atlas-view';
import { type AtlasAim } from './atlas-aim';
// </imports>
// ============================================================================
// V12.0 THE ATLAS: BUSINESSES UNDER THE OLDER RULE
// ============================================================================
// With "Businesses you can buy" switched on there is one in every region, each side can own its own, and buying one needs
// no trip. (A contested map has businesses of another kind: atlas-contest.ts.) What they pay is told as an average:
// season, weather and the owner's level move it a little every night.
// ============================================================================

/** A business for the player: its price, what it pays a night, what all nights until the end bring, and what stays of that after its price. */
export interface AtlasAsset {
  readonly region: number;
  readonly name: string;
  readonly price: number;
  readonly nightly: number;
  readonly all: number;
  /** In a match for net worth the price keeps counting, so all of it is gain. */
  readonly gain: number;
  /** After this many nights it has earned its price; 0 = not before the end. */
  readonly nights: number;
  readonly own: boolean;
  readonly theirs: boolean;
}
const atlasRound = (n: number, to: number): number => Math.round(n / to) * to;
export function atlasAsset(s: KernelState, region: number, kept = s.rules.goal === 'netWorth'): AtlasAsset {
  const { name, cost: price } = s.rules.tables.business[region], left = s.rules.totalDays - s.day, all = kernelAssetYield(s, 0, region);
  // What the last nights pay falls away one by one: the first number of nights that brings the price back.
  let nights = 0;
  if (all >= price) { const later = { ...s, day: s.day }; while (nights < left && all - kernelAssetYield(later, 0, region) < price) { nights++; later.day++; } }
  return { region, name, price, nightly: atlasRound(kernelBusinessPay(s, region, 0), 5), all: atlasRound(all, 50), gain: atlasRound(all, 50) - (kept ? 0 : price), nights, own: kernelOwnsAsset(s.sides[0], region), theirs: kernelOwnsAsset(s.sides[1], region) };
}
/** Every business there is, the best purchase first and the player's own last. Empty when the rule is off. */
export const atlasAssets = (s: KernelState, kept?: boolean): AtlasAsset[] => (s.rules.assets ? s.rules.tables.regions.flatMap((id, r) => (atlasRegionKnown(id) && s.rules.tables.business[r].cost > 0 ? [atlasAsset(s, r, kept)] : [])) : []).sort((a, b) => Number(a.own) - Number(b.own) || b.gain - a.gain || a.price - b.price);

/** Whether the price of a business is lost or keeps counting, in this match or for the goals of this scenario. */
export const atlasPriceKept = (s: KernelState, aim: AtlasAim | null | undefined): boolean => (aim ? aim.kind === 'scenario' && aim.goals.some(goal => goal.type === 'netWorth' && !goal.extra) : s.rules.goal === 'netWorth');

/** What a purchase comes to, as the end of a sentence: ", $4,350 until the end: $1,750 more than it costs." */
export function atlasAssetPays(s: KernelState, x: AtlasAsset, aim: AtlasAim | null | undefined): string {
  if (aim?.tour) return `, but it takes ${x.nights > 0 ? `about ${atlasMany(x.nights, 'night')}` : 'longer than this match'} to earn its price, and the race is shorter.`;
  if (aim) return atlasPriceKept(s, aim) ? '. Its price keeps counting as net worth.' : x.nights > 0 ? `, and has earned its price after about ${atlasMany(x.nights, 'night')}.` : ', too little to earn its price before the end.';
  if (s.rules.totalDays - s.day <= 1) return atlasPriceKept(s, aim) ? ', once. Its price keeps counting.' : `, once: ${atlasCash(x.price - x.nightly)} less than it costs.`;
  const all = `, ${atlasCash(x.all)} until the end`;
  return atlasPriceKept(s, aim) ? `${all}. Its price keeps counting.` : `${all}: ${atlasCash(Math.abs(x.gain))} ${x.gain >= 0 ? 'more' : 'less'} than it costs.${s.rules.goal === 'challenges' ? ' Points decide this match, not money.' : ''}`;
}

/** The business of a region in its tab: what it pays, whose it is, and the button to buy it. Null when the rule is off. */
export function atlasAssetGroup({ s, rival, wait, aim }: Pick<AtlasScene, 's' | 'rival' | 'wait' | 'aim'>, region: number): AtlasRegionPanel['more'][number] | null {
  if (!s.rules.assets || !(s.rules.tables.business[region]?.cost > 0)) return null;
  const x = atlasAsset(s, region), key = `invest:${region}`, move: KernelMove = { t: 'invest', region }, actions = kernelMoveActions(s, 0, move), owned = atlasAssets(s).filter(one => one.own);
  const row = x.own ? { key, label: x.name, text: `Yours. It pays about ${atlasCash(x.nightly)} a night.` } : atlasMoveRow(s, wait, key, x.name, `Pays about ${atlasCash(x.nightly)} a night from tonight${atlasAssetPays(s, x, aim)}${s.rules.limited ? ` It takes ${actions > 0 ? atlasMany(actions, 'action') : 'no action'}.` : ''}`, [move], `Buy, ${atlasCash(x.price)}`);
  const together = owned.length > 1 ? ` You own ${owned.length}: about ${atlasCash(owned.reduce((sum, one) => sum + one.nightly, 0))} a night together.` : '';
  return { key: 'business', title: 'Business', note: `${rival === '' ? 'You can own one in every region' : `You and ${rival} can each own one in every region`}, bought from anywhere.${x.theirs && rival !== '' ? ` ${rival} has its own here.` : ''}${together}`, rows: [row] };
}

/** Why the adviser wants to buy it. */
export function atlasAssetReason(s: KernelState, region: number, aim: AtlasAim | null | undefined): string {
  const x = atlasAsset(s, region), idle = aim || s.rules.goal === 'netWorth' ? '' : ' Stakes are limited, so cash beyond them would lie idle.';
  return `The business of ${atlasRegionName(s, region)} costs ${atlasCash(x.price)} and pays about ${atlasCash(x.nightly)} a night from tonight, wherever you are${atlasAssetPays(s, x, aim)}${idle}`;
}
