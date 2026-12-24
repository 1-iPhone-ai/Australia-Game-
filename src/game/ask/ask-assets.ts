// <imports> written by `npm run imports`: do not edit this block
import { MIND_ASSET } from '../../mind/assets';
import { atlasCash, atlasList, atlasMany, atlasPlus } from '../play/atlas-quotes';
import { atlasRegionName } from '../play/atlas-view';
import { type AtlasAsset, atlasAssets, atlasPriceKept } from '../play/atlas-assets';
import { type AskRequest } from './ask-request';
import { askButton, askDo, askFacts, askHead, askOffers, askRow, type AskSaid, askShort, type AskTable, askText } from './ask-parts';
// </imports>
// ============================================================================
// ASK: BUSINESSES UNDER THE OLDER RULE
// ============================================================================
// Every business with its price, what it pays, and its button: which one to buy, or whether the one somebody named is
// still worth it. A contested map has businesses of another kind (ask-contest.ts).
// ============================================================================

export function askSayAssets(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { aim } = scene, kept = atlasPriceKept(s, aim), all = atlasAssets(s, kept), open = all.filter(x => !x.own), mine = all.filter(x => x.own), theirs = alone ? [] : all.filter(x => x.theirs);
  const cash = Math.floor(s.sides[0].cash), named = r.region === null ? null : all.find(x => x.region === r.region) ?? null, one = named ?? open.find(x => cash - x.price >= MIND_ASSET.keep) ?? open.find(x => cash >= x.price) ?? open[0] ?? null;
  const nights = s.rules.totalDays - s.day, points = s.rules.goal === 'challenges' && !aim, short = one !== null && !one.own && cash < one.price;
  const comes = (x: AtlasAsset): string => (kept ? `${atlasCash(x.all)} until the end` : `${atlasCash(Math.abs(x.gain))} ${x.gain >= 0 ? 'more' : 'less'} than it costs`);
  const rows = open.filter(x => x !== one).map(x => askRow(`${x.name}, ${atlasRegionName(s, x.region)}`, `${atlasCash(x.price)}, about ${atlasCash(x.nightly)} a night: ${comes(x)}`, scene.wait === '' && !s.over ? askShort(c, { t: 'invest', region: x.region }, 'Buy') : undefined));
  const pays = one !== null && !one.own && one.gain > 0 && !points && !aim?.tour, button = pays && scene.wait === '' && !s.over ? [askButton(c, { t: 'invest', region: one.region })] : [], sum = (list: readonly AtlasAsset[]): string => atlasCash(list.reduce((n, x) => n + x.nightly, 0));
  const title = !one ? 'Every business is yours already.' : one.own ? `${one.name} is yours: about ${atlasCash(one.nightly)} a night.` : aim?.tour ? `Not in this race: ${one.name} needs ${one.nights > 0 ? `about ${atlasMany(one.nights, 'night')}` : 'more nights than are left'} to earn its price.`
    : points ? 'Not for the result: points decide this match, not money.' : one.gain <= 0 ? `${named ? `${one.name} does` : 'They do'} not earn the price back any more: ${atlasMany(nights, 'night')} left.` 
    : !named && short ? `None yet: the cheapest costs ${atlasCash(Math.min(...open.map(x => x.price)))}, and you have ${atlasCash(cash)}.` : `${one.name}: about ${atlasPlus(one.gain)} until the end${kept ? '' : ', its price counted'}.`;
  const about = !one || one.own ? '' : `${one.name} in ${atlasRegionName(s, one.region)} costs ${atlasCash(one.price)} and pays about ${atlasCash(one.nightly)} a night from tonight${one.nights > 0 && !kept ? `: it has earned its price after about ${atlasMany(one.nights, 'night')}, and ${nights} are left` : ''}.`;
  const when = !pays || s.over ? '' : short ? (named ? ` You are ${atlasCash(one.price - cash)} short of it.` : '') : !aim && cash - one.price < MIND_ASSET.keep ? ` I would wait until about ${atlasCash(MIND_ASSET.keep)} stay in hand after it, so that stakes and fares are covered.` : '';
  return {
    title,
    blocks: [
      ...(mine.length > 0 || theirs.length > 0 ? [askFacts([mine.length > 0 ? askRow('Yours', `${atlasList(mine.map(x => x.name))}, about ${sum(mine)} a night`) : null, theirs.length > 0 ? askRow(`${foe}'s`, atlasList(theirs.map(x => x.name))) : null])] : []),
      ...(about === '' ? [] : [askText(`${about}${when}`)]), ...(button.length > 0 ? [askDo(button)] : []),
      askText(`${alone ? 'You can own one in every region' : 'Each of you can own one in every region'}, bought from anywhere. It pays every night, more with your level; season and weather move it a little.${kept ? ' Net worth counts, so its price is not lost.' : ' The price does not come back.'}`),
      ...(rows.length > 0 ? [askHead(one && !one.own ? 'The others' : 'To buy'), askFacts(rows)] : [])
    ],
    offers: [...button, ...askOffers(rows)], next: ['What should I do now?', 'Which plan is best?', alone ? 'How do I win?' : 'Am I winning?']
  };
}
