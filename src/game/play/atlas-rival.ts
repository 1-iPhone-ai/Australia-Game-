// <imports> written by `npm run imports`: do not edit this block
import { type AtlasBlock, type AtlasPlan } from '../../atlas/types';
import { type KernelState } from '../../kernel/state';
import { MIND_LANDS_OF, type MindAim } from '../../mind/campaign';
import { type MindClaim, type MindRemark } from '../../mind/notes';
import { type KernelWords } from './kernel-play';
import { atlasList } from './atlas-quotes';
import { atlasRegionName } from './atlas-view';
// </imports>
// The rival in words: what it says, and what everybody could see it do since. Both come from its notes (mind/notes.ts), and
// the two are always told apart: a claim may be a bluff, a count is a count. Whether it is one is not told anywhere.

const ATLAS_LAND_NAMES: Readonly<Partial<Record<MindAim, string>>> = { east: 'the east coast', southeast: 'the south-east', south: 'the south', west: 'the west', north: 'the north' };

/** What each character says when it announces a campaign: `{land}` = the part of the map, `{regions}` = its regions, `{star}` = the star region. */
const ATLAS_AIM_WORDS: Readonly<Record<string, Readonly<Record<'land' | 'income' | 'shadow' | 'star' | 'sprint', string>>>> = {
  Tourist: {
    land: 'This season I’m touring {land}: {regions}.', income: 'I’m putting my winnings into places that pay every night.', shadow: 'Wherever you go, I’m coming too.',
    star: 'All eyes are on {star}. So are mine.', sprint: 'No more shopping. From here on I just collect prizes.'
  },
  Businessman: {
    land: 'I’m buying into {land}: {regions}.', income: 'Income first: I’m after whatever pays every night.', shadow: 'You find the good places, I take them over.',
    star: '{star} pays double. I’m going for it.', sprint: 'No new investments. From now on only cash counts.'
  },
  Explorer: {
    land: '{Land} is mine this season: {regions}.', income: 'I’m settling down where it pays every night.', shadow: 'I’m right behind you. Where you lead, I follow.',
    star: 'I’m setting out for {star}.', sprint: 'I’m travelling light now: no more building.'
  },
  Scientist: {
    land: 'My notes favour {land}: {regions}.', income: 'The numbers say income: I’m buying what pays every night.', shadow: 'I’m studying you. Where you build, I block.',
    star: 'All my figures point to {star}.', sprint: 'Building no longer pays back. I’m playing for cash.'
  }
};

/** A remark in the rival's own words. Every name and number in it is one of the remark's facts. */
export function atlasRemark(s: KernelState, remark: MindRemark): string {
  const name = (r: number): string => atlasRegionName(s, r);
  switch (remark.kind) {
    case 'aim': {
      const words = ATLAS_AIM_WORDS[s.sides[1].who.name] ?? ATLAS_AIM_WORDS.Explorer, land = MIND_LANDS_OF[remark.aim], part = ATLAS_LAND_NAMES[remark.aim] ?? '';
      const text = words[land ? 'land' : remark.aim as 'income' | 'shadow' | 'star' | 'sprint'];
      return text.replace('{Land}', part.replace(/^./, letter => letter.toUpperCase())).replace('{land}', part).replace('{regions}', atlasList((land ?? []).map(name))).replace('{star}', remark.star >= 0 ? name(remark.star) : 'the star region');
    }
    case 'habit': {
      const seen = `${remark.hits} of your last ${remark.trips} trips`;
      return remark.road.by === 'coast' ? `You follow the coast: ${seen}. I’ll be there first.` : remark.road.by === 'home' ? `You keep going to ${name(remark.road.region)}: ${seen}. I’ll be waiting.` : `You keep coming after me: ${seen}. Good to know.`;
    }
    case 'grudge': return `You took ${name(remark.region)} from me. I’m coming back for it.`;
    default: return `You said ${name(remark.region)}, and you never went. I’ll remember that.`;
  }
}

/** The same with its name in front, as it stands in a list of news. */
export const atlasRivalSays = (s: KernelState, remark: MindRemark): string => `${s.sides[1].who.name}: “${atlasRemark(s, remark)}”`;

/** What everybody could see since the rival announced its campaign. */
export function atlasSeen(claim: MindClaim, today: number): string {
  const { aim, day, moves, fit } = claim, where = MIND_LANDS_OF[aim] ? 'there' : aim === 'star' ? 'in that region' : aim === 'shadow' ? 'where you stood or led' : aim === 'income' ? 'backing or buying' : 'trips and challenges';
  return moves === 0 ? (today <= day ? 'Nothing yet: it has just said so.' : `Nothing yet since day ${day}.`) : `${fit} of ${moves} ${moves === 1 ? 'move' : 'moves'} ${where} since day ${day}.`;
}

/** The regions its last announcement names. */
export const atlasClaimed = (claim: MindClaim | null | undefined): readonly number[] => (!claim ? [] : MIND_LANDS_OF[claim.aim] ?? (claim.aim === 'star' && claim.star >= 0 ? [claim.star] : []));

/** What it says and what it did since, side by side. Nothing here says which of the two to believe. */
export function atlasSaysAndDoes(s: KernelState, words: KernelWords | null | undefined): readonly AtlasBlock[] {
  const said = words?.claim ? words.said.filter(remark => remark.kind === 'aim').pop() : undefined;
  return said ? [{ kind: 'facts', rows: [{ key: 'says', label: 'It says', text: `“${atlasRemark(s, said)}”` }, { key: 'seen', label: 'It did', text: atlasSeen(words!.claim!, s.day) }] }] : [];
}

/** Telling the rival where you go next, true or not. Null where it would take no notice. */
export function atlasTelling(s: KernelState, words: KernelWords | null | undefined): AtlasPlan['fold'] {
  if (!words?.listens || s.over) return undefined;
  const rival = s.sides[1].who.name, { told } = words, last = told[told.length - 1], kept = told.filter(x => x.kept === true).length, done = told.filter(x => x.kept !== null).length;
  const now = last?.kept === null ? `You said ${atlasRegionName(s, last.region)} on day ${last.day}. ` : '', record = done > 0 ? ` So far you kept ${kept} of ${done}.` : '';
  return {
    title: `Tell ${rival} where you go next`,
    blocks: [
      { kind: 'text', text: `${now}${rival} may count on it, today and tomorrow. Nobody makes you go, but it remembers a broken word.${record}` },
      { kind: 'moves', rows: s.rules.tables.regions.map((_, r) => r).filter(r => r !== s.sides[0].region).map(r => ({ key: `tell:${r}`, title: atlasRegionName(s, r), spoken: `Tell ${rival}: ${atlasRegionName(s, r)}`, style: 'plain' as const })) }
    ]
  };
}
