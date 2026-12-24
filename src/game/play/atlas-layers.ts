// <imports> written by `npm run imports`: do not edit this block
import { type AtlasLayer } from '../../atlas/types';
import { atlasPercent } from '../../atlas/layout';
import { type KernelState } from '../../kernel/state';
import { kernelFare } from '../../kernel/play';
import { atlasCash, atlasList, atlasOffer } from './atlas-quotes';
import { atlasOpen, atlasRegionName } from './atlas-view';
import { atlasInSight } from './atlas-contest';
import { askEventName, askSaleIn } from '../ask/ask-parts';
import { askEventDoes } from '../ask/ask-days';
// </imports>
// ============================================================================
// WHAT ELSE THE MAP CAN SHOW
// ============================================================================
// Beside the three filters above the map there are four layers in the menu: the best odds, what the bag sells for, the
// fares, and the regions where something is going on. Each gives every region one of five shades and a few words. A layer
// reads the match and nothing else: it changes neither the day, nor the dice, nor the region that is open.
// ============================================================================

export type AtlasExtraLayer = Exclude<AtlasLayer, 'hold' | 'value' | 'rival'>;
/** The layers of the menu: their names, and what they answer. */
export const ATLAS_EXTRA_LAYERS: readonly (readonly [layer: AtlasExtraLayer, title: string, detail: string])[] = [
  ['odds', 'Best odds', 'Your best chance in every region'],
  ['goods', 'What your goods sell for', 'The whole bag, region by region'],
  ['fares', 'Fares', 'What a trip costs from where you are'],
  ['events', 'Events', 'Where something is going on, now or soon']
];
/** The layer when it is one of the menu's, otherwise null. */
export const atlasExtraLayer = (layer: AtlasLayer): AtlasExtraLayer | null => (layer === 'hold' || layer === 'value' || layer === 'rival' ? null : layer);

/** For every region of the match a shade from 0 to 4, the words on the map, and those for somebody who does not see it. */
export interface AtlasLayerView { readonly title: string; readonly text: string; readonly shades: readonly number[]; readonly words: readonly string[]; readonly spoken: readonly string[] }
/** From which chance on a region gets the next shade. */
const ATLAS_ODDS_SHADES = [0.25, 0.4, 0.55, 0.7] as const;

/** What is going on in a region, until when, and what it does there; or ''. */
export function atlasEventLine(s: KernelState, region: number): string {
  const event = s.over ? undefined : s.events.find(one => one.region === region);
  if (!event) return '';
  const left = Math.max(1, Math.ceil(event.left)), does = askEventDoes(s, event);
  return `${askEventName(event)}, until ${left === 1 ? 'tonight' : `the end of day ${s.day + left - 1}`}${does === '' ? '' : `: ${does}`}.`;
}

export function atlasLayerView(s: KernelState, layer: AtlasExtraLayer, bet: number): AtlasLayerView {
  const { regions } = s.rules.tables, here = s.sides[0].region, title = ATLAS_EXTRA_LAYERS.find(([key]) => key === layer)![1], step = (share: number): number => Math.max(0, Math.min(4, Math.floor(share * 4.99)));
  const view = (text: string, rows: readonly (readonly [shade: number, words: string, spoken: string])[]): AtlasLayerView => ({ title, text, shades: rows.map(row => row[0]), words: rows.map(row => row[1]), spoken: rows.map(row => row[2]) });
  switch (layer) {
    case 'odds': return view('Your best chance at an open site. The darker, the better.', regions.map((_, r) => {
      const open = atlasOpen(s, r), best = Math.max(0, ...open.map(site => atlasOffer(s, site, bet).chance));
      return open.length === 0 ? [0, '', ''] : [ATLAS_ODDS_SHADES.filter(least => best >= least).length, atlasPercent(best), `your best chance there ${atlasPercent(best)}`];
    }));
    case 'goods': {
      const worth = regions.map((_, r) => askSaleIn(s, r, null)), low = Math.min(...worth), high = Math.max(...worth), same = Math.round(high) === Math.round(low);
      if (high < 1) return view('Your bag is empty. Every trip finds something to sell.', regions.map(() => [0, '', '']));
      return view(same ? 'Everything in your bag brings the same in every region today.' : 'What everything in your bag brings there today. The darker, the more.', worth.map(n => [same ? 2 : step((n - low) / (high - low)), atlasCash(n), `your goods sell for ${atlasCash(n)} there`]));
    }
    case 'fares': {
      const fares = regions.map((_, r) => (r === here ? 0 : kernelFare(s, 0, r))), top = Math.max(1, ...fares);
      return view(`A trip from ${atlasRegionName(s, here)} today. The darker, the cheaper.`, fares.map((fare, r) => [step(1 - fare / top), r === here ? 'here' : fare > 0 ? atlasCash(fare) : 'free', r === here ? '' : `a trip there ${fare > 0 ? `costs ${atlasCash(fare)}` : 'is free'}`]));
    }
    case 'events': {
      const ahead = atlasInSight(s), names = [...s.events.map(event => `${askEventName(event)}${event.region >= 0 ? ` in ${atlasRegionName(s, event.region)}` : ''}`), ...ahead.flatMap(({ day, event }) => (event ? [`${askEventName(event)}${event.region >= 0 ? ` in ${atlasRegionName(s, event.region)}` : ''} from day ${day}`] : []))];
      return view(names.length > 0 ? `${atlasList(names)}.` : `Nothing is going on in any region${s.rules.forecast > 0 ? ', and nothing is in sight' : ' today'}.`, regions.map((_, r) => {
        const now = s.events.find(event => event.region === r), soon = ahead.find(({ event }) => event?.region === r);
        return now ? [4, 'now', atlasEventLine(s, r).replace(/\.$/, '')] : soon ? [2, `day ${soon.day}`, `${askEventName(soon.event!)} from day ${soon.day}`] : [0, '', ''];
      }));
    }
  }
}
