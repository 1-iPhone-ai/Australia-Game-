// <imports> written by `npm run imports`: do not edit this block
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { kernelCopy, type KernelState } from '../../kernel/state';
import { kernelHolder, type KernelMove, kernelMoveCost, kernelRefusal } from '../../kernel/play';
import { kernelExpect, type KernelSpread } from '../../kernel/expect';
import { atlasCash, atlasList, atlasSales, atlasStakes, atlasTens } from './atlas-quotes';
import { atlasBest, atlasNamed, atlasOdds, atlasRegionName, atlasSameMove, type AtlasScene } from './atlas-view';
// </imports>
// Why the plan changed over night (master plan, P10: "It tells you when the plan no longer holds, and why"), for players who looked at it in the evening
// and went along with it. The reason is tried out and not guessed: one thing after the other is put back to what the plan had expected (what the rival
// did, the star region, the weather, the own cash and goods), and what brings yesterday's step back is the reason.

/** The first step of a plan for the next morning. */
export interface AtlasHoped {
  readonly day: number; readonly move: KernelMove; readonly title: string; readonly chance: number; readonly cost: number;
  /** The steps before it: those of the day on which it was planned. */
  readonly after: readonly KernelMove[];
  /** That morning as the plan expected it. */
  readonly state: KernelState;
}
type ReplanPart = 'rival' | 'star' | 'sky' | 'own';
/** From this difference in the odds on, or this many times the fare, a step itself has changed. */
const REPLAN = { odds: 0.05, fare: 1.15 };

/** Where a move takes effect. */
const replanPlace = (s: KernelState, move: KernelMove): number => (move.t === 'challenge' ? s.rules.tables.sites[move.site].region : move.t === 'travel' ? move.to : 'region' in move ? move.region : s.sides[0].region);

/** The adviser's first step on such a morning. Selling comes before everything else and is no step of its own here. */
function replanFirst(s: KernelState, { stake, aim = null }: AtlasScene): KernelMove | null {
  const c = kernelCopy(s), spread: KernelSpread = { v: [0, 0], strict: true };
  for (let k = 0; k < 9; k++) { const move = atlasBest(c, atlasStakes(c, stake).bet, undefined, undefined, true, aim); if (move?.t !== 'sell') return move; for (const sale of atlasSales(c)) kernelExpect(c, 0, sale, spread); }
  return null;
}

/** This morning with some of it as the plan had expected. */
function replanWith(s: KernelState, then: KernelState, parts: readonly ReplanPart[]): KernelState {
  const x = kernelCopy(s), c = kernelCopy(then);
  if (parts.includes('own')) x.sides[0] = c.sides[0];
  if (parts.includes('rival')) { x.sides[1] = c.sides[1]; x.owners = c.owners; x.levels = c.levels; x.stakes = c.stakes; x.sides[0].closed = c.sides[0].closed; x.sides[0].influence = c.sides[0].influence; }
  if (parts.includes('star')) x.star = c.star;
  if (parts.includes('sky')) { x.weather = c.weather; x.events = c.events; x.skies = c.skies; x.prices = c.prices; x.trend = c.trend; }
  return x;
}

/** What the rival did last night in one of these regions, the weightiest first. '' = nothing. */
function replanDeed({ s, past, rival }: AtlasScene, regions: readonly number[]): string {
  const did = past.moves.filter(one => one.out.seat === 1 && one.day === s.day - 1).map(one => one.out);
  for (const r of [...regions, ...did.filter(out => out.took).map(out => replanPlace(s, out.move)), ...did.filter(out => out.move.t !== 'sell').map(out => replanPlace(s, out.move))]) {
    const name = atlasRegionName(s, r), there = did.filter(out => replanPlace(s, out.move) === r), won = there.find(out => out.move.t === 'challenge' && out.won === true)?.move;
    if (there.some(out => out.took) && kernelHolder(s, r) === 1) return `${rival} took ${name} last night`;
    if (won?.t === 'challenge') return `${rival} won ${atlasSiteAs(s.rules.tables.sites[won.site].name)} last night`;
    if (there.some(out => out.move.t === 'back')) return `${rival} backed ${name} last night`;
    if (there.some(out => out.move.t === 'travel') && s.sides[1].region === r) return `${rival} went to ${name} last night`;
  }
  return '';
}

/** `today` = the moves the plan has for today now. '' = the day begins as planned, that step still comes today, or the day has begun already. */
export function atlasReplanned(scene: AtlasScene, today: readonly KernelMove[]): string {
  const { s, past, rival, hoped } = scene, first = today.find(move => move.t !== 'sell');
  if (!hoped || hoped.day !== s.day || !first || s.turn !== 0 || s.sides[0].used > 0 || today.some(move => atlasSameMove(move, hoped.move))) return '';
  const { move, state: then } = hoped, side = s.sides[0], site = move.t === 'challenge' ? move.site : -1, said = (why: string): string => `Yesterday this day was to begin with “${hoped.title}”. ${why}`;
  // The step cannot be made any more.
  const won = site >= 0 && side.closed[site] ? past.winner(site, s.rules.contest?.shared ? undefined : 0) : null, refused = kernelRefusal(s, 0, move);
  if (won) return said(`${won.seat === 1 ? rival || 'The rival' : 'You'} won it on day ${won.day}.`);
  if (refused !== null) return said(replanPlace(s, move) !== side.region && move.t !== 'travel' ? `You are not in ${atlasRegionName(s, replanPlace(s, move))} yet.` : atlasNamed(s, refused));
  // It can, but something else is worth more: what turned it?
  const odds = move.t === 'challenge' ? atlasOdds(s, move)[0] : 1, cost = Math.round(kernelMoveCost(s, 0, move));
  const facts: Readonly<Record<ReplanPart, () => string>> = {
    rival: () => replanDeed(scene, [replanPlace(s, move), replanPlace(s, first)]),
    star: () => (s.star >= 0 ? `${atlasRegionName(s, s.star)} is the star region now` : ''),
    sky: () => (Math.abs(odds - hoped.chance) >= REPLAN.odds ? `its odds are ${atlasPercent(odds)} today, not ${atlasPercent(hoped.chance)}` : move.t === 'travel' && cost >= REPLAN.fare * hoped.cost && cost - hoped.cost >= 50 ? `the trip costs ${atlasCash(cost)} today, not about ${atlasCash(atlasTens(hoped.cost))}` : ''),
    own: () => (Math.abs(side.cash - then.sides[0].cash) >= Math.max(100, then.sides[0].cash / 10) ? `you have ${atlasCash(side.cash)}, not about ${atlasCash(atlasTens(then.sides[0].cash))}` : '')
  };
  const moved: readonly ReplanPart[] = [...(rival === '' ? [] : ['rival' as const]), ...(s.star === then.star ? [] : ['star' as const]), 'sky', 'own'], tries: ReadonlyArray<readonly ReplanPart[]> = [...moved.map(part => [part]), ...moved.slice(1).map(part => [moved[0], part])];
  for (const parts of tries) {
    const back = replanFirst(replanWith(s, then, parts), scene);
    if (back === null || !atlasSameMove(back, move)) continue;
    const told = parts.map(part => facts[part]()).filter(text => text !== '');
    return said(told.length > 0 ? `${atlasList(told).replace(/^./, letter => letter.toUpperCase())}, so something else is worth more now.` : 'Something else is worth more now.');
  }
  return said('Something else is worth more now.');
}
