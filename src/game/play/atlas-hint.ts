// <imports> written by `npm run imports`: do not edit this block
import { type AtlasMove } from '../../atlas/types';
import { kernelRecord } from '../../kernel/tables';
import { kernelChapterOn, type KernelState } from '../../kernel/state';
import { kernelHolder, kernelIncome, type KernelMove, kernelRefusal } from '../../kernel/play';
import { kernelFaded, kernelFadingShare } from '../../kernel/night';
import { atlasList } from './atlas-quotes';
import { atlasRegionId, atlasRegionName } from './atlas-view';
// </imports>
// One line in the morning that nobody asked for (master plan, P10). At most one a day, only about something that is lost tonight and can still be
// kept today, and never what the recommendation says already. tools/lab/hints.mjs counts over whole matches how often it comes true.

export interface AtlasHint {
  /** The same thing is not said on two mornings in a row. */
  readonly key: string;
  readonly text: string;
  /** Leads to the place it is about. */
  readonly move: AtlasMove;
  readonly regions: readonly number[];
}

/** The regions that stop being the player's tonight by the rules alone: influence halves when the season turns. */
function atlasFading(s: KernelState): number[] {
  const { contest, tables } = s.rules, [me, foe] = s.sides;
  if (!contest || s.day >= s.rules.totalDays - 1 || kernelChapterOn(s.rules, s.day + 1) === s.chapter) return [];
  return tables.regions.flatMap((_, r) => (kernelHolder(s, r) === 0 && kernelFaded(me.influence[r], contest.keep) - kernelFaded(foe.influence[r], contest.keep) < contest.lead ? [r] : []));
}
/** The region the rival stands in, when it is the player's and one backing wipes out the lead there. With a larger lead it leaves three times in ten. */
function atlasShaky(s: KernelState): number {
  const { contest } = s.rules, r = s.sides[1].region;
  return contest && kernelHolder(s, r) === 0 && s.sides[0].influence[r] - s.sides[1].influence[r] <= contest.push && kernelRefusal(s, 1, { t: 'back', region: r }) === null ? r : -1;
}

/** What the morning card points out by itself, or null. Only what everybody can see on the map goes into it. */
export function atlasHint(s: KernelState, rival: string): AtlasHint | null {
  if (s.over || rival === '' || !s.rules.contest) return null;
  const fading = atlasFading(s).sort((a, b) => kernelIncome(s, b) - kernelIncome(s, a) || a - b), names = fading.map(r => atlasRegionName(s, r)), show = (r: number): AtlasMove => ({ key: `go:${atlasRegionId(s, r)}`, title: `Show ${atlasRegionId(s, r)}`, spoken: `Show ${atlasRegionId(s, r)}: ${atlasRegionName(s, r)}` });
  if (fading.length > 0) return { key: `fading ${s.day}`, text: `Tonight ${kernelFadingShare(s.rules.contest.keep)} of all influence is gone. Unless you strengthen ${fading.length === 1 ? 'it' : 'them'} today, you lose ${atlasList(names.length > 3 ? [...names.slice(0, 2), `${names.length - 2} more`] : names)}`, move: show(fading[0]), regions: fading };
  const shaky = atlasShaky(s);
  return shaky < 0 ? null : { key: `shaky ${shaky}`, text: `${rival} stands in ${atlasRegionName(s, shaky)}: one backing today, and you no longer hold it`, move: show(shaky), regions: [shaky] };
}

/** The older setting for warnings that nobody asked for keeps its meaning on the map. */
export const atlasHintsWanted = (settings: unknown): boolean => { const set = kernelRecord(settings); return set.aiCommunicationEnabled !== false && set.aiCommunicationProactiveEnabled !== false; };

/** Whether the recommended move takes care of it already: then the hint would only repeat it. */
export function atlasHintDone(s: KernelState, hint: AtlasHint, best: KernelMove | null): boolean {
  const place = best === null ? -1 : best.t === 'travel' ? best.to : best.t === 'back' || best.t === 'invest' ? best.region : best.t === 'challenge' ? s.sides[0].region : -1;
  return hint.regions.every(r => r === place);
}
