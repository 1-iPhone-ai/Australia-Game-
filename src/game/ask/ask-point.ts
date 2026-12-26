// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasBlock, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { kernelChapterOn, kernelCopy, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  KERNEL_SPACE, kernelActionsLeft, kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelExtraPrice, kernelFare, kernelHolder, kernelIncome,
  kernelMoveActions, kernelRefusal, kernelStakeLimit, kernelStakeToTake,
} from '../../kernel/play';
import { kernelFaded } from '../../kernel/night';
import { kernelExpect } from '../../kernel/expect';
import { MIND_STEADY } from '../../mind/forage';
import { mindIf } from '../../mind/news';
import { mindFits } from '../../mind/notes';
import { atlasCash, atlasList, atlasMany, atlasOffer, atlasPlus, atlasSales, atlasStakes, atlasValue } from '../play/atlas-quotes';
import { atlasRemark } from '../play/atlas-rival';
import {
  atlasBagWorth, atlasChance, atlasGoalWords, atlasLead, atlasOpen, atlasPoints, atlasRecipes, atlasRegionName, atlasStepsOf, atlasSum, atlasTake,
  atlasWorth,
} from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import {
  askButton, askCounts, askCountsMoney, askDo, askFacts, askHead, askLower, askMapped, askMoneyOf, askOffers, askPlayed, askPriceIn, askRow, type AskSaid,
  askSaleIn, askShort, askSite, type AskTable, askText, askTrend, askTries, askTrip, askUpper, askVerb, askWhere,
} from './ask-parts';
import { askWaysBack } from './ask-moves';
import { ASK_BELIEVES } from './ask-match';
import { askLandPrices } from './ask-map';
import { askEasy, askFades } from './ask-contest';
import { askHolds, askMissing, askPays, askThreat } from './ask-land';
import { askOnly } from './ask-replies';
import { askLowFare } from './ask-plain';
import { askMeansIt } from './ask-everyday';
import { type AskAngle, askFirstly } from './ask-angles';
import { askAbout } from './ask-answers';
// </imports>
// ============================================================================
// ASK: THE POINT OF THE QUESTION
// ============================================================================
// Many questions carry something along that wants an answer of its own: "... if the Scientist is there", "I thought 300
// was the minimum", "if it's regions that count, why ...", "how much more, so that it is safe", "can I grab all three".
// Each reply here takes up that point in its title. They stand in the table of `ask-angles.ts` like the other direct
// replies, and say nothing when the words or the match do not fit.
// ============================================================================

const ASK_HOW_MANY: Readonly<Record<string, number>> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
/** "4 wool and 1 coal": how many of a good the sentence names, or null. */
function askUnitsOf(words: string, name: string): number | null {
  for (const word of name.toLowerCase().split(' ')) {
    const found = word.length < 3 ? null : words.match(new RegExp(` (\\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten) (?:x |units? of |pieces? of |more )?(?:\\w+ )?${word.replace(/s$/, '')}(?:s|es)? `));
    if (found) return ASK_HOW_MANY[found[1]!] ?? Number(found[1]);
  }
  return null;
}
/** "3 Wool and 2 Coal" */
const askUnits = (c: AskTable, list: readonly (readonly [number, number])[]): string => atlasList(list.map(([good, n]) => `${n} ${c.s.rules.tables.goods[good]}`));
/** A region as it will be when the season has turned and another one has the star. */
const askNextPay = (s: KernelState, region: number): number => kernelIncome({ ...s, chapter: s.chapter + 1, star: region === 0 ? 1 : 0 }, region);

// ---- The other side ---------------------------------------------------------------------------------------------------

/** "Should I really go to Darwin if the Scientist is there?" */
export const askAboutItThere: AskAngle = side => {
  const { c, r, said, has } = side, { s, foe } = c, it = s.sides[1].region, to = r.region ?? (c.best?.t === 'travel' ? c.best.to : null);
  if (s.over || to === null || !askMeansIt(side) || !has(/ (if|when|while|although|though|since|because|with|but|even|and|now that) /) || !has(/ (is|are|was|being|standing|sitting|waiting|already|goes|comes|also) (\w+ ){0,2}(there|here) | (there|here) (already|now|too|as well) | in the same (region|place|state) /)) return null;
  if (it !== to) return askFirstly(said, `${foe} is not there now: it is in ${atlasRegionName(s, it)}.`);
  return askFirstly(said, s.rules.contest?.shared ? `${foe} is there now, so it is a race: what it wins first is closed to you until the season turns.` : s.rules.goal === 'regions' ? `${foe} is there now. That closes no site for you, but it can answer a stake of yours the same evening.` : `It makes no difference that ${foe} is there: each side has its own sites.`);
};

/** "He says he is after NT, QLD and WA. Which one is he really going for?" */
export const askAboutWhichOfThem: AskAngle = side => {
  const { c, r, said, has } = side, { s, scene, foe } = c, named = [...new Set(r.regions)]; if (s.over || named.length < 2 || !askMeansIt(side) || !has(/ (which|what|where|who|or|really|next|one|first|likely|likeliest) /) || has(/ (i|me|my|we) (\w+ )?(go|travel|fly|take|back|hold|defend|skip|buy|build|get|grab) /) || !has(/ (going|go|goes|after|heading|headed|wants?|aims?|aiming|next|target\w*|coming|come|comes|visit\w*|show up|shows up|move|moves|moving|travel\w*|mean|means|serious) /)) return null;
  const it = s.sides[1].region, of = (i: number): number => scene.heading.find(h => h.region === i)?.chance ?? 0, list = [...named].sort((a, b) => of(b) - of(a)), top = list[0]!, second = list[1]!, claim = scene.words?.claim ?? null, land = atlasByInfluence(s);
  return askOnly(said, of(top) < 0.05 ? `None of them next: ${named.includes(it) ? `${foe} is in ${atlasRegionName(s, it)} now and` : foe} is more likely to stay or to go elsewhere.` : `${atlasRegionName(s, top)}: ${atlasPercent(of(top))} likely next${of(second) >= 0.05 ? `, ahead of ${atlasRegionName(s, second)} with ${atlasPercent(of(second))}` : ', the others hardly'}.`,
    askFacts([...list.map(i => askRow(atlasRegionName(s, i), `${i === it ? `${foe} is there now` : of(i) < 0.005 ? 'not expected there next' : `${atlasPercent(of(i))} likely to go there next`}${land ? `; you ${s.sides[0].influence[i]}, ${foe} ${s.sides[1].influence[i]}` : ''}`)), claim && claim.moves > 0 ? askRow('What it says', `${claim.fit} of ${claim.moves} moves since day ${claim.day} fit it`) : null]),
    askText(`That is read from what everybody can see: where ${foe} stands, its cash and what it can win there. Its plans are hidden from me, too.`));
};

/** How the moves of a rival fitted what it had announced before: one entry for each announcement that a later one replaced. */
function askOldClaims({ s, scene }: AskTable): Array<{ readonly day: number; readonly text: string; readonly moves: number; readonly fit: number }> {
  const aims = (scene.words?.said ?? []).filter(remark => remark.kind === 'aim'), first = scene.past.first; if (!first) return [];
  return aims.slice(0, -1).map((remark, n) => {
    const until = aims[n + 1]!.day; let at = first.sides[1].region, moves = 0, fit = 0;
    for (const { day, out } of scene.past.moves) {
      if (out.seat !== 1) continue;
      if (out.move.t === 'travel') at = out.move.to;
      if (day < remark.day || day >= until || out.actions <= 0) continue;
      const x = { ...s, sides: [s.sides[0], { ...s.sides[1], region: at }] } as KernelState;
      moves++; if (mindFits(x, 1, out.move, remark.aim, remark.star)) fit++;
    }
    return { day: remark.day, text: atlasRemark(s, remark), moves, fit };
  });
}
/** "Bluff?", on a day on which it has only just said something: how true were its words before? */
export const askAboutOldWords: AskAngle = ({ c, said, has }) => {
  const { s, scene, foe } = c, claim = scene.words?.claim; if (s.over || !claim || claim.moves >= 3 || claim.aim === 'shadow' || !has(ASK_BELIEVES)) return null;
  const now = (scene.words?.said ?? []).filter(remark => remark.kind === 'aim').pop(), old = askOldClaims(c).filter(x => x.moves >= 3); if (!now || old.length === 0) return null;
  const same = old.filter(x => x.text === atlasRemark(s, now)).pop(), one = same ?? old[old.length - 1]!, share = one.fit / one.moves;
  return askFirstly(said, `${share >= 0.6 ? 'Probably true' : share >= 0.3 ? 'Half true, if it is like before' : 'Rather a bluff'}: ${same ? `it said the same on day ${one.day}` : `what it said on day ${one.day} was different`}, and ${one.fit} of its ${one.moves} moves then fitted.`, askText(`${foe} has only just said it, so nothing shows yet from today.`));
};

/** "How do you stop a Businessman once he is snowballing? He owns 3 businesses and I have none." */
export const askAboutStopping: AskAngle = ({ c, said, has }) => {
  const { s, foe, alone } = c, { contest } = s.rules; if (alone || s.over || !contest || contest.owners < 1 || contest.lead <= 0 || !has(/ (business|businesses|companies|shops?|owns|owned|snowball\w*|income|richer|empire) /) || !has(/ (stop|stopping|beat|beating|slow|break|counter|against|hold back|bring down|snowball\w*|compete|keep up) /)) return null;
  const theirs = askMapped(s).filter(i => s.owners[i] === 1), pay = atlasSum(theirs.map(i => s.levels[i] * kernelBusinessPay(s, i, 1))), lands = askPays(s, 1);
  const shops = atlasMany(theirs.length, 'business', 'businesses');
  return askFirstly(said, theirs.length === 0 ? (lands > 0 ? `${foe} owns no business. Its ${atlasCash(lands)} a night come from regions, and those can be taken.` : `${foe} owns no business and holds no region: all it earns comes from its sites.`)
    : lands === 0 ? `Its ${theirs.length === 1 ? 'business stays with it and pays' : `${shops} stay with it and pay`} ${atlasCash(pay)} a night. What you can do is keep it out of the regions.` : `Take its regions: they bring ${foe} ${atlasCash(lands)} a night. Its ${theirs.length === 1 ? 'business pays' : `${shops} pay`} ${pay < lands ? 'only ' : ''}${atlasCash(pay)}, and nobody can take ${theirs.length === 1 ? 'that' : 'those'}.`);
};

// ---- Hope, safety and several regions at once ---------------------------------------------------------------------------

const ASK_HOPE = / (any|a|some|no|one) (\w+ )?(line|way|path|route|plan|play|chance|hope|scenario|move) (\w+ ){0,4}(wins?|winning|win this|win it|works?|left|saves?) | anything (that )?(still )?(wins|saves|works) | (gone|lost|over|dead|doomed|hopeless|decided) (already|yet|now|for good|by now) | (already|as good as|basically|pretty much|is it|is this|am i|completely) (\w+ )?(gone|lost|over|dead|hopeless|doomed|decided|screwed|cooked|toast|finished) | (still|even) (winnable|possible|doable) /;
/** "Is there a line that actually wins this, or is it gone already?" */
export const askAboutWinnable: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, alone } = c, now = scene.ahead.chance; if (alone || s.over || scene.aim || scene.wait !== '' || now === null || !has(ASK_HOPE)) return null;
  const best = askWaysBack(c, { ...r, kind: 'recover', about: '' }).ways[0]!, then = best.said.chance ?? now, here = atlasChance(now), back = r.kind === 'recover' ? said : askAbout(c, r, 'recover');
  return { ...back, title: now >= 0.5 ? `It is far from lost: you win ${here} of the time from here.` : then - now >= 0.02 ? `It is not lost: “${best.name}” wins ${atlasChance(then)} of the time from here, playing on as before ${here}.` : `It is ${now >= 0.1 ? 'not lost yet' : 'nearly lost'}: you win ${here} of the time from here, and no other way to play does much better.` };
};

/** "He is only 10 bucks behind me in Adelaide. How much more do I need so that it's safe?" */
export const askAboutSafeSum: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone } = c, t = s.rules.tables; if (alone || s.over || !has(/ (how much|how many|how big|enough|what (do|should|must|would) i (have to |need to |need |want to )?(put|pay|stake|add|bet|spend)) /) || !has(/ (safe|safely|secure|untouchable|out of reach|behind me|not (take|get|grab|steal) (it|that|them|this)( back| off me)?|not lose (it|that|this)) /)) return null;
  const mine = askMapped(s).filter(i => kernelHolder(s, i) === 0), region = r.region !== null ? r.region : mine.length === 1 ? mine[0]! : mine.includes(s.sides[0].region) ? s.sides[0].region : null; if (region === null) return null;
  const name = atlasRegionName(s, region);
  if (atlasByInfluence(s)) {
    const { most, after } = askThreat(c, region), { lead, push } = s.rules.contest!, need = Math.max(0, lead - after);
    return askFirstly(said, need === 0 ? `Nothing more for now: ${foe} can add ${most} at most in one turn, and you would still hold ${name}.` : `${need} more influence in ${name}: then nothing ${foe} can do in one turn ${mine.includes(region) ? 'ends your hold' : 'takes it from you'}.`, askText(`A backing adds ${push}, once a day, and every site you win there 1.`));
  }
  if (s.rules.goal !== 'regions') return null;
  const own = s.stakes[region]!, its = s.stakes[t.regions.length + region]!, cash = Math.floor(s.sides[1].cash), have = Math.floor(s.sides[0].cash), need = Math.max(mine.includes(region) ? 0 : atlasTake(s, region), Math.ceil(its + cash - own));
  return askFirstly(said, need <= 0 ? `Nothing more: ${foe} has only ${atlasCash(cash)} and cannot pay for ${name} now.` : need <= have ? `${atlasCash(need)} more: then ${foe} could not take ${name} even with all its cash.` : `No sum you have makes it safe: ${mine.includes(region) ? '' : `${atlasCash(atlasTake(s, region))} ${atlasTake(s, region) <= have ? 'takes it' : 'would take it'}, but `}${foe} has ${atlasCash(cash)} and can beat any stake of yours there.`,
    askFacts([askRow('Staked there', `you ${atlasCash(own)}, ${foe} ${atlasCash(its)}`), mine.includes(region) ? askRow('With $300 more of yours', `${foe} needs ${atlasCash(kernelStakeToTake(s, 1, region) + 300)}`) : null]),
    askText(`Every dollar you add makes it a dollar dearer, and ${foe} does not give all it has for one region. Only the last evening counts, so keep something for that day.`));
};

/** "Nobody has Tassie, Canberra or Brisbane. Can I grab all three?" */
export const askAboutGrabbing: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, foe, alone } = c, { contest } = s.rules, land = atlasByInfluence(s), here = s.sides[0].region;
  if (s.over || scene.wait !== '' || scene.aim || (!land && s.rules.goal !== 'regions') || !has(/ (can|could|able|possible|enough|manage|should|how|let|want|gonna|will|just|why not) /) || !has(/ (get|grab|take|hold|claim|snatch|have|own|win|collect|go for|pick up|sweep) /) || askMeansIt({ c, r, said, has })) return null;
  if (!has(/ (all|both|every|each|them|three|two|3|2|4|four|rest) /) && !(r.regions.length >= 2 && has(/ (doable|possible|enough|manage|want|like) /) && !has(/ (or|versus|vs|than|instead|which) /))) return null;
  const named = [...new Set(r.regions)].filter(i => kernelHolder(s, i) !== 0), all = named.length >= 2 ? named : r.regions.length === 0 && has(/ (free|empty|unclaimed|nobody|no one|unowned|neutral|left|open) /) ? askMapped(s).filter(i => kernelHolder(s, i) === null) : []; if (all.length < 2 || all.length > 5) return null;
  const x = kernelCopy(s), fare = (from: number, to: number): number => { if (from === to) return 0; x.sides[0].region = from; return kernelFare(x, 0, to); };
  const cash = Math.floor(s.sides[0].cash), price = kernelBackingPrice(s, 0), needs = (i: number): number => (land ? Math.ceil(askMissing(s, i).hold / Math.max(1, contest!.push)) * price : atlasTake(s, i));
  // The order in which most of them can be paid for; among equals the cheapest.
  let order: readonly number[] = all, top = [-1, Infinity, Infinity];
  const walk = (path: readonly number[], rest: readonly number[], cost: number, paid: readonly [number, number], at: number): void => {
    if (rest.length === 0) { const [n, sum] = paid; if (n > top[0]! || (n === top[0] && (sum < top[1]! || (sum === top[1] && cost < top[2]!)))) { top = [n, sum, cost]; order = path; } return; }
    for (const to of rest) { const sum = cost + fare(at, to) + needs(to); walk([...path, to], rest.filter(i => i !== to), sum, sum <= cash ? [paid[0] + 1, sum] : paid, to); }
  };
  walk([], all, 0, [0, 0], here);
  const left = Math.floor(Math.min(99, kernelActionsLeft(s, 0))), steps = order.map((region, n) => { const from = n === 0 ? here : order[n - 1]!, hold = land ? askMissing(s, region).hold : 0, backs = land ? Math.ceil(hold / Math.max(1, contest!.push)) : 1; return { region, trip: fare(from, region), hold, backs, stake: land ? backs * price : atlasTake(s, region), actions: (from === region ? 0 : 1) + backs }; });
  const total = atlasSum(steps.map(step => step.trip + step.stake)), actions = atlasSum(steps.map(step => step.actions)), daily = Math.max(1, s.rules.actions[0]);
  let end = s.day, free = left; const next = (): void => { end++; free = daily; }, press = (): void => { if (free < 1) next(); free--; }; // a region is backed once a day
  for (const step of steps) { for (let n = step.backs; n < step.actions; n++) press(); for (let n = 0; n < step.backs; n++) { if (n > 0) next(); press(); } }
  const days = end - s.day, late = end >= s.rules.totalDays;
  let sum = 0; const stride = order[0] !== here && kernelMoveActions(s, 0, { t: 'travel', to: order[0]! }) === 0 ? 1 : 0, fit = steps.filter(step => (sum += step.trip + step.stake) <= cash), whole = all.length === 2 ? 'both' : `all ${all.length}`, first = order[0]!;
  const button = askButton(c, first === here ? (land ? { t: 'back', region: here } : { t: 'stake', region: here, amount: atlasTake(s, here) }) : { t: 'travel', to: first });
  return {
    ...askOnly(said, late ? `Not any more: ${whole} take ${atlasMany(actions, 'action')}, and the match ends on day ${s.rules.totalDays - 1}.` : total <= cash ? `You could: ${whole} cost ${atlasCash(total)} with the trips and take ${atlasMany(actions - stride, 'action')}${days > 0 ? `, so until day ${end}` : ''}.` : `Not ${whole} with ${atlasCash(cash)}: they cost ${atlasCash(total)} with the trips.${fit.length > 0 ? ` You could pay for ${fit.length === 1 ? 'one' : fit.length}: ${atlasList(fit.map(step => atlasRegionName(s, step.region)))}, ${atlasCash(atlasSum(fit.map(step => step.trip + step.stake)))}.` : ''}`,
      askFacts(steps.map(step => askRow(atlasRegionName(s, step.region), `${step.trip > 0 ? `the trip ${atlasCash(step.trip)}, then ` : ''}${land ? `${step.hold} more influence${step.backs > 0 ? `: ${step.backs === 1 ? 'one backing' : `${step.backs} backings, one a day`}` : ''}` : `${atlasCash(step.stake)} takes it`}`))),
      askText(alone ? 'Nobody can take them away again.' : land ? `Each one pays you from the evening on which you lead by ${contest!.lead} there. ${foe} can do the same, so what you leave behind needs a lead that lasts.` : `They stay yours only until ${foe} stakes more there: it has ${atlasCash(Math.floor(s.sides[1].cash))}. What counts is who holds them on the last evening.`), askDo([button])),
    offers: [button]
  };
};

/** "The plan says hold NSW for $20? I thought 300 was the minimum." */
export const askAboutLittleStake: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone } = c; if (s.over || s.rules.contest || r.region === null || kernelHolder(s, r.region) === 0 || !has(/ (only|just|minimum|min|least|thought|cheap|little|few|low|why|how come|really|enough|less) /)) return null;
  const own = s.stakes[r.region]!, its = alone ? 0 : s.stakes[s.rules.tables.regions.length + r.region]!, need = atlasTake(s, r.region); if (own <= 0) return null;
  return askFirstly(said, its >= own ? `Stakes add up: you have ${atlasCash(own)} there already, and ${atlasCash(need)} more beats the ${atlasCash(its)} of ${foe}.` : `Stakes add up: you have ${atlasCash(own)} there already, and ${atlasCash(need)} more makes the ${atlasCash(REGION_MIN_CONTROL_STAKE)} that a region needs.`, askText(`Where you have staked nothing yet, ${atlasCash(REGION_MIN_CONTROL_STAKE)} is the least.`));
};

// ---- What counts, and what the money is for -----------------------------------------------------------------------------

/** "If it's regions that count in the end, why on earth are you sending me on a wine tour?" */
export const askAboutWhyMoney: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, foe, alone, best } = c, { goal } = s.rules, t = s.rules.tables; if (s.over || scene.aim || scene.wait !== '' || (goal !== 'regions' && goal !== 'challenges') || best?.t !== 'challenge' || !has(/ (why|what for|how come|what is the point) /) || !has(/ (regions?|points?|money|cash|territory|land) /) || !has(/ (counts?|counted|counting|decides?|decided|matters?|goal|about|win|wins|only) /)) return null;
  const aim = r.kind === 'because' && r.about === 'aim' ? said : askAbout(c, r, 'because/aim'), offer = atlasOffer(s, best.site, c.bet), name = atlasSiteAs(t.sites[best.site].name);
  if (goal === 'challenges') return { ...aim, title: `For the points, too: ${name} brings ${atlasMany(atlasPoints(s, best.site), 'point')} when it works, and the money for the next stakes.` };
  const land = askLandPrices(s)[0], cash = Math.floor(s.sides[0].cash), its = Math.floor(s.sides[1].cash);
  return { ...aim, title: `Because money takes regions: the ${atlasCash(offer.prize)} from there ${offer.prize >= REGION_MIN_CONTROL_STAKE ? 'would pay for one' : 'go into the next stake'}.`, blocks: [
    askText(`Regions change hands from evening to evening, and only the last one counts. Until then the fuller purse decides who can stake more${alone ? '' : `: you have ${atlasCash(cash)}, ${foe} ${atlasCash(its)}`}.`),
    ...(land ? [askFacts([askRow('The cheapest region now', `${atlasRegionName(s, land.i)}: ${atlasCash(land.cost)}${land.i === s.sides[0].region ? '' : ' with the trip'}`)])] : []), ...aim.blocks] };
};

/** "Surely there's something better to do with 38k?" */
export const askAboutIdleCash: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, bet } = c, t = s.rules.tables, { contest } = s.rules, cash = Math.floor(s.sides[0].cash), here = s.sides[0].region, most = Math.max(...t.sites.map((_, k) => kernelStakeLimit(s, 0, k)));
  if (s.over || scene.aim || scene.wait !== '' || cash < 5 * most || (!contest && s.rules.goal === 'regions') || !has(/ (money|cash|dollars?|\d+k?|spend|spending|invest|use|rich|sitting|idle|better) /) || !has(/ (do|doing|use|using|spend|spending|invest|investing|buy|buys|better|idle|sitting|rich|loads|pile|plenty|too much|put) /) || (r.amounts.length > 0 && r.amounts[0]! < 5 * most) || has(/ (save|saving|keep|stop|loan|loans|borrow|borrowing|why|how come|back|talking|counts?|matters?|decides?|does the (money|cash)) /)) return null;
  const nights = s.rules.totalDays - s.day, kept = s.rules.goal === 'netWorth', shops = contest && contest.owners > 0 ? askMapped(s).filter(i => s.owners[i] !== 1 && s.levels[i] < contest.owners).map(i => ({ i, price: kernelBusinessPrice(s, i, 0), pay: kernelBusinessPay(s, i, 0), fare: i === here ? 0 : kernelFare(s, 0, i) })).map(x => ({ ...x, net: x.pay * nights - (kept ? 0 : x.price) - x.fare })).filter(x => x.net > 0).sort((a, b) => b.net - a.net).slice(0, 3) : [];
  const top = t.sites.flatMap((_, k) => (s.sides[0].closed[k] ? [] : [atlasOffer(s, k, bet).worth])).sort((a, b) => b - a)[0] ?? 0, price = s.rules.extraAllowed && s.sides[0].bought < s.rules.extraMax ? kernelExtraPrice(s, 0) : null;
  const rows = [...shops.map(x => askRow(t.business[x.i].name, `${atlasCash(x.price)}, pays ${atlasCash(x.pay)} a night: ${atlasPlus(x.net)} until the end${x.fare > 0 ? ', fare counted' : ''}`, askShort(c, x.i === here ? { t: 'invest', region: x.i } : { t: 'travel', to: x.i }, x.i === here ? 'Buy it' : 'Travel'))), price === null ? null : askRow('One more action today', `${atlasCash(price)}${askCountsMoney(s) ? `; the best open site is worth ${atlasPlus(top)} on average` : ''}`)];
  const shown = rows.filter((row): row is AtlasRow => row !== null);
  return { ...askFirstly(said, `Your actions are what is short, not your money: a site takes ${atlasCash(most)} at most now.`, ...(shown.length > 0 ? [askHead('What money can still buy'), askFacts(shown)] : [])), offers: [...(said.offers ?? []), ...askOffers(shown)] };
};

/** "Quick cash", in a match that counts something else */
export const askAboutQuickCash: AskAngle = ({ c, said, has }) => {
  const { s, scene, bet } = c, t = s.rules.tables; if (s.over || scene.wait !== '' || scene.aim || askCountsMoney(s) || has(/ (points?|regions?) /)) return null;
  const list = atlasOpen(s, s.sides[0].region).map(site => atlasOffer(s, site, bet)).sort((a, b) => b.worth - a.worth), top = list[0]; if (!top || top.worth <= 0) return null;
  const rows = list.filter(offer => offer.worth > 0).slice(0, 4).map(offer => askRow(t.sites[offer.site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, worth ${atlasPlus(offer.worth)} on average`, askShort(c, offer.move, 'Try it'))), bag = atlasSales(s).length > 0 ? atlasBagWorth(s) : 0;
  return { ...askOnly(said, `${askUpper(atlasSiteAs(t.sites[top.site].name))} brings most money here: ${atlasPlus(top.worth)} on average.`, askFacts([...rows, bag > 0 ? askRow('Your bag', `sells for ${atlasCash(bag)} here, without an action`) : null]), askText(`${askUpper(askCounts(c))}, so money is only a means here.${c.best && !(c.best.t === 'challenge' && c.best.site === top.site) ? ` For the match itself I would begin with this: ${askLower(askButton(c, c.best).title)}.` : ''}`)), offers: askOffers(rows) };
};

/** "$2,500 for ONE extra action, who pays that?" */
export const askAboutExtraWorth: AskAngle = ({ c, said, has }) => {
  const { s, scene, alone } = c, now = scene.ahead.chance; if (s.over || alone || scene.aim || scene.wait !== '' || now === null || !s.rules.limited || !s.rules.extraAllowed || !has(/ (who|worth|really|ever|stupid|crazy|insane|rip ?off|waste|wasted|expensive|dear|steep|pricey|too much|sense|pays?|paid|good idea|deal|seriously|serious|kidding|joking|joke|robbery|wow|lol|makes? sense|useful|bother) /) || has(/ (how much|how many|second|third|next one) | why (?!would|should) /) || has(/ (he|she|it|they|rival) (\w+ )?(buy|buys|bought|pays|paid) /)) return null;
  const without = scene.foresee(s, { ...MIND_STEADY, extra: 99 }).chance; if (without === null) return null;
  const less = Math.round(now * 100) - Math.round(without * 100), price = atlasCash(kernelExtraPrice(s, 0));
  return askFirstly(said, less >= 2 ? `It can pay: with the ones I would buy you win ${atlasChance(now)} of the time, without any only ${atlasChance(without)}.` : less <= -2 ? `Not for you now: without any you win ${atlasChance(without)} of the time, with them ${atlasChance(now)}.` : `It hardly matters now: you win ${atlasChance(now)} of the time with the ones I would buy, and ${atlasChance(without)} without any.`, askText(`${price} is only worth it for a good site that would stay untried today. I buy one when it brings clearly more than its price on average.`));
};

/** "If I buy the Winery, does it count for the net worth, or are these 2600 just gone?" */
export const askAboutPriceKept: AskAngle = ({ c, r, said, has }) => {
  const { s } = c, { contest } = s.rules, words = ` ${r.words} `, meant = (r.kind === 'region' && r.about === 'business') || has(/ (business|businesses|investment|investments) /) || s.rules.tables.business.some(one => one.name !== '' && words.includes(` ${one.name.toLowerCase()} `)); if (s.over || !contest || contest.owners < 1 || !meant || !has(/ (gone|lost|lose|wasted|keep|stay|stays|net worth|disappear\w*|burned|burnt|see it again|refund\w*) /) && !(r.about !== 'payoff' && has(/ (get|got|have|see|want) (\w+ ){0,6}back /)) || !has(/ (buy|buying|bought|price|cost|costs|\d+k?|money|invest|invested|business|net worth) /)) return null;
  const region = askWhere(c, r), one = s.rules.tables.business[region]; if (s.owners[region] === 1 || s.levels[region] >= contest.owners) return null;
  const price = kernelBusinessPrice(s, region, 0), pay = kernelBusinessPay(s, region, 0), nights = s.rules.totalDays - s.day, need = Math.ceil(price / Math.max(1, pay));
  return askFirstly(said, s.rules.goal === 'netWorth' ? `It counts: the ${atlasCash(price)} stay in your net worth, and ${one.name} pays ${atlasCash(pay)} a night on top.` : need > nights ? `The ${atlasCash(price)} would be gone: ${one.name} needs ${atlasMany(need, 'night')} to earn them back, and ${nights === 1 ? 'one is' : `${nights} are`} left.` : `The ${atlasCash(price)} are spent: this match counts ${atlasGoalWords(s)}. ${one.name} has to earn them back, which takes ${atlasMany(need, 'night')}; ${nights} are left.`);
};

/** "What if I skip the Surf School upgrade and go for the Mining Outpost first, before he gets it?" */
export const askAboutTwoBusinesses: AskAngle = ({ c, r, said }) => {
  const { s, scene, foe, alone } = c, { contest } = s.rules, t = s.rules.tables, words = ` ${r.words} `; if (s.over || !contest || contest.owners < 1 || scene.wait !== '') return null;
  const named = t.business.flatMap((one, i) => (one.name !== '' && words.includes(` ${one.name.toLowerCase()} `) && s.owners[i] !== 1 && s.levels[i] < contest.owners ? [i] : [])); if (named.length < 2) return null;
  const nights = s.rules.totalDays - s.day, kept = s.rules.goal === 'netWorth', here = s.sides[0].region;
  const list = named.slice(0, 3).map(i => { const price = kernelBusinessPrice(s, i, 0), pay = kernelBusinessPay(s, i, 0), fare = i === here ? 0 : kernelFare(s, 0, i), trial = askPlayed(c, '', [...askTrip(s, i), { t: 'invest', region: i }], true); return { i, name: t.business[i].name, step: s.owners[i] === 0, price, pay, fare, net: pay * nights - (kept ? 0 : price) - fare, trial }; }).sort((a, b) => b.net - a.net), [top, other] = list as [typeof list[number], typeof list[number]];
  const race = alone ? undefined : list.filter(x => !x.step && x.i !== here).map(x => ({ ...x, chance: scene.heading.find(h => h.region === x.i)?.chance ?? 0 })).sort((a, b) => b.chance - a.chance)[0], label = (x: typeof top): string => `${x.step ? 'one more step of ' : ''}${x.name}`;
  const rows = list.map(x => askRow(x.name, `${x.step ? 'one more step for ' : ''}${atlasCash(x.price)}${x.fare > 0 ? ` and ${atlasCash(x.fare)} for the trip` : ''}, pays ${atlasCash(x.pay)} a night: ${atlasPlus(x.net)} until the end${x.trial.said && x.trial.said.chance !== null ? `; ${atlasChance(x.trial.said.chance)} to win` : ''}`, askShort(c, x.i === here ? { t: 'invest', region: x.i } : { t: 'travel', to: x.i }, x.i === here ? 'Buy it' : 'Travel')));
  return {
    ...askOnly(said, `${askUpper(label(top))} first: ${atlasPlus(top.net)} until the end, against ${atlasPlus(other.net)} for ${label(other)}.`, askFacts(rows),
      askText(`${race ? `Only one side can own a business: ${foe} ${s.sides[1].region === race.i ? `is in ${atlasRegionName(s, race.i)} now` : race.chance < 0.05 ? `is hardly expected in ${atlasRegionName(s, race.i)} next` : `goes to ${atlasRegionName(s, race.i)} next ${atlasPercent(race.chance)} of the time`}. ` : ''}${c.best && !(c.best.t === 'invest' && c.best.region === top.i) ? `Of everything you can do now, I would begin with this: ${askLower(askButton(c, c.best).title)}.` : ''}`.trim() || 'Both are open to you.')),
    offers: askOffers(rows)
  };
};

// ---- Nights, seasons and the win chance -------------------------------------------------------------------------------

/** "What does backing actually do? I don't get any money for it." */
export const askAboutWhatBackingDoes: AskAngle = ({ c: { s }, said, has }) => {
  const { contest } = s.rules; if (!contest || contest.lead <= 0 || has(/ (should|which|where|when|costs?|price|how much|how many|how often|twice|again|fade|fades) /) || !has(/ (what|why|how|explain|point|use|meaning) (\w+ ){0,4}back(ing)? (\w+ ){0,3}(do|does|for|mean|means|work|works|bring|brings|get|give|gives|good|help|helps|change|changes) | (point|use|good|meaning|benefit) (of|in) back(ing)? | explain backing | (what|anything) (\w+ ){0,3}(get|gain|win|earn|have) (\w+ ){0,3}(from|out of|by|for|of) back(ing)? /)) return null;
  const price = kernelBackingPrice(s, 0);
  return askFirstly(said, `It adds ${contest.push} to your influence there: a region in which you lead by ${contest.lead} is yours, and pays you every night.`, askText(`It takes an action${price > 0 ? ` and ${atlasCash(price)}` : ' and, as this character, no money'}, once a day in each region, and you have to be there.`));
};

/** "What happens to my $1,000 a night when day 7 is over?" */
export const askAboutAfterSeason: AskAngle = ({ c, r, said, has }) => {
  const { s, foe } = c, { contest } = s.rules, day = contest && contest.lead > 0 && !s.over ? askFades(s) : null;
  if (!contest || day === null || has(/ (before or after|which first|in what order) /) || !has(/ (after|when|once|from|then|next) (\w+ ){0,4}(day \d+|season|week|star|fades?|halves|turns?) | (day \d+|season|star) (is|gets|has|goes) (\w+ )?(over|gone|away|done|passed|finished|moves|moved) /) || !has(/ (night|nights|nightly|pay|pays|paid|income|money|get|earn|keep|lose|mine|\d+k?) /)) return null;
  const mine = askHolds(s, 0), region = r.region !== null && mine.includes(r.region) ? r.region : mine.find(i => r.amounts.some(sum => Math.abs(sum - kernelIncome(s, i)) < 1)) ?? (has(/ star /) && mine.includes(s.star) ? s.star : mine.length === 1 ? mine[0] : undefined);
  const left = (seat: KernelSeat, i: number): number => kernelFaded(s.sides[seat].influence[i]!, contest.keep), lasts = (i: number): boolean => left(0, i) - left(1, i) >= contest.lead;
  if (region === undefined) { if (mine.length === 0) return null; const stay = mine.filter(lasts); return askFirstly(said, `From day ${day} on ${stay.length === 0 ? 'nothing, as it stands now: half of your influence fades' : `${atlasCash(atlasSum(stay.map(i => askNextPay(s, i))))} a night for ${atlasList(stay.map(i => atlasRegionName(s, i)))}`}, instead of ${atlasCash(askPays(s, 0))} now.`); }
  const name = atlasRegionName(s, region), then = askNextPay(s, region), holds = lasts(region);
  return askFirstly(said, holds ? `From day ${day} on ${name} pays you ${atlasCash(then)} a night: ${s.star === region ? 'the star moves on, but every region pays more then' : 'every region pays more in a new season'}.` : `From day ${day} on nothing, as it stands now: half of all influence fades, and your lead in ${name} is too small then.`,
    askFacts([askRow('Influence then', `you ${left(0, region)}, ${foe} ${left(1, region)}: ${holds ? 'still yours' : left(1, region) - left(0, region) >= contest.lead ? `${foe} holds it` : 'nobody holds it'}`), askRow(`Until day ${day - 1}`, `${atlasCash(kernelIncome(s, region))} a night, as now`)]));
};

/** "Why do I lose money every night? I didn't even do anything." */
export const askAboutNightLoss: AskAngle = ({ c, said, has }) => {
  const { s, scene } = c, night = scene.past.nights.at(-1); if (s.over || !night || !has(/ (lose|losing|lost|less|drains?|disappear\w*|gone|taken|costs?|cost|missing) /) || !has(/ (every|each|per|the|at|over|a|by) (single )?nights? | overnight | nightly | (every|each) morning /)) return null;
  const { cash, interest } = night.sides[0], round = Math.round(cash), title = round >= 1 ? `The nights cost you nothing: the last one brought you ${atlasCash(round)}.` : round > -1 ? 'The nights cost you nothing: the last one left your cash as it was.' : `The last night cost you ${atlasCash(-round)}${interest > 0 ? `: ${atlasCash(interest)} of interest on your loans` : ''}.`;
  const day = s.day - 1, spent = atlasSum(scene.past.moves.filter(x => x.day === day && x.out.seat === 0).map(({ out }) => out.cash));
  return askFirstly(said, title, ...(round > -1 && spent < 0 ? [askText(`What did cost you money was the day before: ${askMoneyOf(scene.past.moves.filter(x => x.day === day), 0)}.`)] : []), askText('A night only takes money for loans. Everything else goes for stakes that were lost, trips and what you buy.'));
};

/** The win chance step by step: last evening, this morning, now. */
export const askAboutChanceSteps: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, alone, foe } = c, now = scene.ahead.chance, { evening, dawn } = scene.past; if (alone || s.over || scene.aim || now === null || !evening || !dawn || !has(/ (chances?|percent\w*|%|probability|win rate|odds of winning) | \d+% /) || !has(/ (down|up|fell|fall|fallen|falls|drop\w*|tank\w*|rose|rise|risen|jump\w*|went|goes|gone|chang\w*|lower|higher|less|crash\w*|plummet\w*|sank|sink) | \d+% (\w+ ){0,2}(yesterday|before|earlier|last night|last evening|this morning) .*\d+/)) return null;
  const was = scene.foresee(evening).chance, woke = scene.foresee(dawn).chance; if (was === null || woke === null) return null;
  const p = (n: number): number => Math.round(100 * n), change = p(now) - p(was), night = p(woke) - p(was), today = p(now) - p(woke), [from, to] = (` ${r.words} `.match(/\b\d+\b/g) ?? []).map(Number);
  if (Math.abs(change) < 2) return from === undefined || to === undefined ? null : askFirstly(said, `Since last evening it hardly moved: ${atlasChance(was)} then, ${atlasChance(now)} now.`);
  const mainly = Math.abs(night) > Math.abs(today), turned = askSeasonTurned(c), lost = scene.past.holds.filter(x => x.day === s.day && x.out === null), names = (seat: KernelSeat): string => atlasList(lost.filter(x => x.had === seat).map(x => atlasRegionName(s, x.region)));
  const moves = scene.past.moves.filter(x => x.day === s.day && x.out.seat === 0), tries = moves.filter(x => x.out.move.t === 'challenge'), worst = tries.filter(x => !x.out.won).sort((a, b) => a.out.cash - b.out.cash)[0];
  const claims = has(/ (down|fell|fall|fallen|falls|drop\w*|tank\w*|lower|less|crash\w*|plummet\w*|sank|sink) /) || (from !== undefined && to !== undefined && to < from) ? -1 : has(/ (up|rose|rise|risen|higher) /) ? 1 : 0, other = claims * change < 0;
  const overnight = [turned ? 'a new season began, half of all influence faded, and stakes, prizes and pay went up' : '', names(0) ? `you lost ${names(0)}` : '', names(1) ? `${foe} lost ${names(1)}` : ''].filter(x => x !== '');
  const day = tries.length === 0 ? '' : `${tries.filter(x => x.out.won).length} of ${tries.length} attempts won${worst && worst.out.move.t === 'challenge' ? `; the lost stake at ${atlasSiteAs(s.rules.tables.sites[worst.out.move.site].name)} was ${atlasCash(-worst.out.cash)}` : ''}`;
  return askFirstly(said, other ? `Since last evening it ${change > 0 ? 'rose' : 'fell'}: from ${atlasChance(was)} to ${atlasChance(now)}.` : mainly ? `It ${night > 0 ? 'rose' : 'fell'} overnight, from ${atlasChance(was)} to ${atlasChance(woke)}${Math.abs(today) >= 2 ? `. Today’s moves brought it ${Math.sign(today) === Math.sign(night) ? 'on' : 'back'} to ${atlasChance(now)}` : ', not by your moves'}.` : `It ${today > 0 ? 'rose' : 'fell'} by today’s moves: ${atlasChance(woke)} this morning, ${atlasChance(now)} now.`, askFacts([askRow('Last evening', atlasChance(was)), askRow('This morning', `${atlasChance(woke)}${overnight.length > 0 ? `: ${overnight.join('; ')}` : Math.abs(night) >= 2 ? ': new weather, new prices and the night’s pay' : ''}`), askRow('Now', `${atlasChance(now)}${day === '' ? '' : `: ${day}`}`)]));
};
/** True when this morning began a new season in which influence faded. */
const askSeasonTurned = ({ s }: AskTable): boolean => s.rules.contest !== null && s.day > 1 && kernelChapterOn(s.rules, s.day) !== kernelChapterOn(s.rules, s.day - 1);

// ---- Goods, trips and the Co-Pilot --------------------------------------------------------------------------------------

/** "I've got 4 wool and 1 coal, can I make something with that?" */
export const askAboutPartsInHand: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, t = s.rules.tables, words = ` ${r.words} `; if (s.over || r.goods.length === 0 || !has(/ (make|making|craft|crafting|build|building|do|use|turn|enough|recipe|combine) /)) return null;
  const typed = [...new Set(r.goods)].map(g => ({ g, n: askUnitsOf(words, t.goods[g]) })); if (!typed.some(x => x.n !== null)) return null;
  const have = (g: number): number => typed.find(x => x.g === g)?.n ?? Math.floor(s.sides[0].goods[g]), names = atlasList(typed.map(x => t.goods[x.g]));
  const list = t.recipes.map(recipe => ({ recipe, name: t.goods[recipe.output], lacks: recipe.inputs.flatMap(([g, n]) => (have(g) < n ? [[g, n - have(g)] as const] : [])), fits: recipe.inputs.filter(([g]) => typed.some(x => x.g === g)).length })).filter(x => x.fits > 0).sort((a, b) => atlasSum(a.lacks.map(x => x[1])) - atlasSum(b.lacks.map(x => x[1])) || b.fits - a.fits), top = list[0];
  if (!top) return askOnly(said, `Nothing is made out of ${names}: they can only be sold.`, askText('Selling uses no action.'));
  const missing = atlasSum(top.lacks.map(x => x[1])), all = atlasRecipes(s, scene.wait), real = typed.some(x => x.n !== null && x.n > Math.floor(s.sides[0].goods[x.g])), rows = list.slice(0, 3).map(x => askRow(x.name, `takes ${askUnits(c, x.recipe.inputs)}, sells for ${atlasCash(askPriceIn(s, s.sides[0].region, x.recipe.output))} here${x.lacks.length > 0 ? `; missing: ${askUnits(c, x.lacks)}` : '; you would have it all'}`, all.find(one => one.row.label === x.name)?.row.move));
  const bag = s.sides[0].goods.flatMap((n, g) => (n >= 1 ? [[g, Math.floor(n)] as const] : []));
  const plain = askFirstly(said, ''), told = (title: string, ...blocks: AtlasBlock[]): AskSaid => (has(/ (make|making|craft|crafting|build|building|recipe) /) ? askOnly(said, title, ...blocks) : { ...plain, title, blocks: [...blocks, ...plain.blocks] });
  return { ...told(missing === 0 ? `Enough for ${top.name}: it takes ${askUnits(c, top.recipe.inputs)}.` : `Not quite: for ${top.name} ${askUnits(c, top.lacks)} ${missing === 1 ? 'is' : 'are'} missing.`, askFacts([...rows, real ? askRow('In your bag now', bag.length === 0 ? 'nothing' : askUnits(c, bag.slice(0, 5))) : null]), askText('Each kind of part you buy takes one action, however many of it, and making it takes one more.')), offers: askOffers(rows) };
};

/** "Where do opals sell well, and is it worth flying there only for that?" */
export const askAboutSellTrip: AskAngle = ({ c, r, said, has }) => {
  const { s } = c, t = s.rules.tables, here = s.sides[0].region, good = r.good; if (s.over || good === null || !has(/ (fly|flying|travel\w*|trip|trips|go|going|drive|detour|worth it) /) || !has(/ (only|just|for (that|this|it|them)|worth|detour|extra) /) || !has(/ (sell|sells|selling|sold|price|prices|pay|pays|get rid|offload) /)) return null;
  const name = t.goods[good], best = askMapped(s).map(i => ({ i, price: askPriceIn(s, i, good) })).sort((a, b) => b.price - a.price)[0]!, now = askPriceIn(s, here, good), more = best.price - now, units = Math.floor(s.sides[0].goods[good]!);
  if (best.i === here || more < 1) return askFirstly(said, `No need to go anywhere: nobody pays more for ${name} than ${atlasRegionName(s, here)} does, ${atlasCash(now)} each.`);
  const fare = kernelFare(s, 0, best.i), gain = units > 0 ? askSaleIn(s, best.i, good) - askSaleIn(s, here, good) : 0, enough = Math.ceil(fare / more);
  return askFirstly(said, units > 0 && gain > fare ? `Worth it: your ${units} bring ${atlasCash(gain)} more in ${atlasRegionName(s, best.i)} than here, and the trip costs ${atlasCash(fare)}.` : units > 0 ? `Not only for that: your ${units} bring ${atlasCash(gain)} more in ${atlasRegionName(s, best.i)} than here, and the trip costs ${atlasCash(fare)}.` : `Not only for that: in ${atlasRegionName(s, best.i)} one brings ${atlasCash(more)} more than here, and the trip costs ${atlasCash(fare)}.`, askText(`${enough <= KERNEL_SPACE ? `Only from about ${enough} of them on the trip pays by itself.` : 'No bag is large enough to make the trip pay by itself.'} When you go there anyway, sell them there.`));
};

/** "Prices are rubbish today. Sell my leather anyway, or wait?" */
export const askAboutWaitToSell: AskAngle = ({ c, r, said, has }) => {
  const { s } = c, t = s.rules.tables, good = r.good; if (s.over || good === null || t.crafted[good] || t.basePrice[good]! <= 0 || !has(/ (wait|waiting|later|anyway|tomorrow|rubbish|low|bad|crap|poor|better price|recover|hang on|hold on|terrible) /) || (r.about === 'trend' && !has(/ (wait|waiting|sell|selling|dump|hang on|hold on|keep) /))) return null;
  const name = t.goods[good], now = askPriceIn(s, s.sides[0].region, good), usual = t.basePrice[good]!, trend = askTrend(s), low = now < 0.97 * usual;
  return askFirstly(said, !low ? `${now > 1.1 * usual ? 'Sell now' : 'There is nothing to wait for'}: ${askVerb(name, 'brings')} ${atlasCash(now)} here, and ${atlasCash(usual)} is usual.` : `Sell when you can use the money today: ${askVerb(name, 'brings')} ${atlasCash(now)} here instead of the usual ${atlasCash(usual)}.`, askText(`The market is ${trend.word} until day ${trend.until}, then it takes a new direction. Money in your hand can be staked today, goods in the bag cannot.`));
};

/** "Can I just let the Co-Pilot finish this, or could it still mess it up?" */
export const askAboutPilotRisk: AskAngle = ({ c, said, has }) => {
  const { s, scene, alone } = c, now = scene.ahead.chance; if (s.over || scene.wait !== '' || !has(/ (mess|messes|ruin|ruins|screw|blow|lose|loses|waste|wreck|break|safe|safely|trust|risk|risky|reliable|wrong|stupid|dumb|throw|botch) /) || has(/ (do not|without|never) (\w+ )?(lose|losing|blow|waste|wasting|risk|risking|mess) | what (is|does) (this |the |a )?copilot /)) return null;
  return alone || now === null ? askFirstly(said, 'It plays exactly what I would recommend, and stops at the limits you set.') : askFirstly(said, now >= 0.9 ? `Hardly: it plays what I would do, and that way you win ${atlasChance(now)} of the time from here.` : `It can be unlucky like you: it plays what I would do, and that way you win ${atlasChance(now)} of the time from here.`);
};

/** "I thought the Scientist gets one sure win a day. Why did I just lose then?" */
export const askAboutSureUsed: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, { talents, ability } = s.sides[0].who, t = s.rules.tables; if (talents.sure <= 0 || !has(/ (sure (win|wins|thing|bet|one)|certain (win|one)|win (for )?(sure|certain)|guaranteed?|always wins?|calculate odds) /) || !has(/ (lose|lost|losing|fail|failed|fails|did not win|not work|did not work) /)) return null;
  const tries = askTries(scene.past, 0), lost = tries.filter(x => !x.won && (r.site === null || x.site === r.site)).pop(); if (!lost) return null;
  const used = scene.past.moves.filter(x => x.day === lost.day && x.out.seat === 0 && x.out.move.t === 'challenge' && x.out.move.ability).pop(), site = t.sites[lost.site], sure = used?.out.move.t === 'challenge' ? used.out.move.site : null, when = lost.day === s.day ? 'today’s certain win' : `the certain win of day ${lost.day}`;
  return askFirstly(said, site.difficulty > talents.sure ? `${askUpper(atlasSiteAs(site.name))} is too hard for it: only sites of ${askEasy(talents.sure)} are certain. It was an ordinary attempt, at ${atlasPercent(lost.chance)}.` : sure !== null && sure !== lost.site ? `${askUpper(atlasSiteAs(site.name))} was an ordinary attempt, at ${atlasPercent(lost.chance)}: ${when} went to ${atlasSiteAs(t.sites[sure].name)}.` : `${ability} works once a day. ${askUpper(atlasSiteAs(site.name))} was an ordinary attempt, at ${atlasPercent(lost.chance)}.`);
};
/** "Best opening as the Explorer?" */
const askAboutOpening: AskAngle = ({ c, r, has }) => (!c.s.over && has(/ (opening|openings|best start|good start|start off|starting strategy|early game|open (as|with|the (match|game))|how to open) /) && !has(/ (gambit|hours) /) ? askAbout(c, r, 'explain/ability') : null);

// ---- Where they belong --------------------------------------------------------------------------------------------------

/** "4 days left and I'm 2k up. Do I just sit on it?", "it won't let me do anything any more" */
const askAboutSitting: AskAngle = ({ c, r, has }) => (!c.s.over && !has(/ when /) && has(/ (sit|sitting) (on|tight|back|here) | (coast|coasting|relax|chill|lean back|take it easy) /) ? askAbout(c, r, 'standing/catch') : null);
const askAboutNotLet: AskAngle = ({ c, r, has }) => (has(/ (let|letting|allow|allowing) me (to )?(do|press|click|move|play) (anything|any|a thing|nothing) | nothing (works|happens|responds|reacts) | (frozen|froze|unresponsive) /) ? askAbout(c, r, 'facts/stuck') : null);

/** "How many times must I back Canberra until it is mine?" is a question about taking it. */
const askAboutUntilMine: AskAngle = ({ c, r, has }) => (has(/ how (many|much|often) .*(until|till|before|to (get|own|take|hold|have)) .*(mine|yours?|own|hold|it|flips?|take) /) ? askAbout(c, r, 'region/take') : null);

/** Each reply with the topics in which it can come up. It is asked before the other direct replies of a topic. */
/** "Three of these are 100%: grab them all today?" The sure win comes once a day; after it the others are back at their own odds. */
const askAboutAllSure: AskAngle = ({ c, r, said, has }) => {
  const { s, bet, scene } = c, side = s.sides[0], { sites } = s.rules.tables; if (s.over || scene.wait !== '' || side.who.talents.sure < 1 || side.abilityLeft < 1 || !has(/ (all|both|each of|every one|them|these|those) /) || has(/ (why|did|lost|failed) /) || !(r.percent === 100 || has(/ (100|hundred|certain|sure|guaranteed) /))) return null;
  const list = atlasOpen(s, side.region).map(site => atlasOffer(s, site, bet)).filter(x => x.chance > 0.995); if (list.length < 2) return null;
  const later = kernelCopy(s); later.sides[0].abilityLeft = 0;
  const all = list.map(x => { const then = atlasOffer(later, x.site, bet); return { x, then: then.chance, adds: atlasWorth(s, x) - atlasWorth(later, then) }; }).sort((a, b) => b.adds - a.adds), [first, ...others] = all, low = Math.min(...others.map(x => x.then)), high = Math.max(...others.map(x => x.then)), left = Math.max(0, Math.floor(Math.min(99, kernelActionsLeft(s, 0))));
  const rows = all.map(({ x, then }, i) => askRow(sites[x.site].name, i === 0 ? '100%, tried first' : `100% now, ${atlasPercent(then)} once the sure win is used`, i === 0 ? askShort(c, x.move, 'Try it') : undefined));
  return { ...askOnly(said, `Only the first of them is certain: after it the other${others.length > 1 ? 's are' : ' is'} back at ${atlasPercent(low) === atlasPercent(high) ? atlasPercent(low) : `${atlasPercent(low)} to ${atlasPercent(high)}`}.`, askFacts(rows), askText(`${side.who.ability} makes one attempt a day certain and comes back every morning. It adds most at ${atlasSiteAs(sites[first.x.site].name)}, so begin there. Every attempt takes an action, and you have ${left} left today${left < all.length ? `: not enough for all ${all.length}` : ''}.`)), offers: askOffers(rows) };
};

/** "I am $3,000 in front: should I still risk the sharks, or wait?" What the attempt does to the chance of winning the match. */
const askAboutRiskAhead: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, bet, alone } = c, now = scene.ahead.chance; if (alone || s.over || scene.aim || scene.wait !== '' || now === null || !has(/ (ahead|in front|lead|leading|winning|up by|behind|trailing) /) || !has(/ (risk|risky|risking|gamble|dare|safe|go for|try|still) /)) return null;
  const site = askSite(c, r); if (site === null || s.sides[0].closed[site]) return null;
  const offer = atlasOffer(s, site, bet), won = mindIf(s, offer.move, true), lost = mindIf(s, offer.move, false), up = won && scene.foresee(won).chance, down = lost && scene.foresee(lost).chance; if (typeof up !== 'number' || typeof down !== 'number') return null;
  const takes = atlasWorth(s, offer) > 0 && offer.chance * up + (1 - offer.chance) * down > now - 0.015, name = atlasSiteAs(s.rules.tables.sites[site].name);
  return askFirstly(said, `${takes ? 'Still worth the risk' : 'Not worth the risk'}: you win ${atlasPercent(now)} of the time now, ${atlasPercent(up)} if ${name} works, ${atlasPercent(down)} if not.`);
};

/** "The plan says three sites, then Darwin, then Uluru, but I only have 3 moves": where the missing ones come from. */
const askAboutPlanFits: AskAngle = ({ c, said, has }) => {
  const { s, scene } = c; if (s.over || scene.wait !== '' || !s.rules.limited || !has(/ (moves?|actions?|turns?) /) || !has(/ (only|just|but) (\w+ ){0,3}(have|got|get|left) | (how|does|can|would) (\w+ ){0,6}(fit|work|possible|go together) | too many | more than /) || !has(/ (plan|plans|steps|planned|planning) /)) return null;
  const moves = atlasStepsOf(scene).today.map(step => step.move), left = Math.floor(kernelActionsLeft(s, 0)), x = kernelCopy(s), free: string[] = []; let takes = 0, bought = 0, price = 0;
  for (const move of moves) {
    if (kernelRefusal(x, 0, move) !== null) continue;
    const n = kernelMoveActions(x, 0, move); takes += n; if (move.t === 'extra') { bought++; price += kernelExtraPrice(x, 0); }
    if (n === 0 && move.t === 'travel') free.push('your first trip of a day takes none'); if (n === 0 && move.t === 'sell' && !free.includes('selling takes none')) free.push('selling takes none');
    kernelExpect(x, 0, move, { v: [0, 0], strict: true });
  }
  if (takes === 0) return null;
  const buys = bought > 0 ? `the plan buys ${bought === 1 ? 'one more action' : `${bought} more actions`} for ${atlasCash(price)}` : '', why = [buys, ...free].filter(one => one !== '');
  return why.length === 0 ? askFirstly(said, `It takes ${atlasMany(takes, 'action')}, and you have ${left} left today.`) : askFirstly(said, `It fits: ${atlasList(why)}.`, askText(`The steps of today take ${atlasMany(takes, 'action')}: you have ${left} left${bought > 0 ? ` and buy ${bought}` : ''}.`));
};

/** "Craft whatever I can and sell the rest": what the bag makes as it is, and what the rest would bring. */
const askAboutCraftBag: AskAngle = ({ c, said, has }) => {
  const { s, scene } = c, { goods } = s.rules.tables; if (s.over || scene.wait !== '' || !has(/ (whatever|everything|anything|all|what) (that )?(i|we) (can|have|got|own|carry) /) || !has(/ (craft|crafting|make|making|build) /)) return null;
  const ready = atlasRecipes(s, scene.wait).filter(x => x.ready), bag = s.sides[0].goods.flatMap((n, g) => (n >= 1 ? [goods[g]] : [])), worth = atlasBagWorth(s), sells = has(/ (sell|flog|offload|dump|rest) /) && worth > 0, sale = askRow('Sell everything', `${atlasPlus(worth)}, without an action`, askShort(c, { t: 'sell', good: 0, units: 1 }, 'Sell'));
  if (bag.length === 0) return askFirstly(said, 'Your bag is empty: there is nothing to make or to sell.');
  if (ready.length > 0) return { ...askFirstly(said, `Ready to make: ${atlasList(ready.map(x => x.row.label))}${sells ? '. Sell what is left after that' : ''}.`, askFacts([...ready.map(x => x.row), ...(sells ? [sale] : [])])), offers: askOffers([...ready.map(x => x.row), ...(sells ? [sale] : [])]) };
  return { ...askFirstly(said, `Nothing can be made from your ${atlasList(bag.slice(0, 3))} alone${sells ? `. Sold here: ${atlasPlus(worth)}` : ''}.`, ...(sells ? [askFacts([sale])] : []), askText('With parts that you buy:')), offers: [...(sells ? askOffers([sale]) : []), ...(said.offers ?? [])] };
};

/** "I have 3 regions and they only have 1, so I am winning, right?" Only where regions are what counts. */
const askAboutLandLead: AskAngle = ({ c, said, has }) => {
  const { s, scene, foe, alone } = c, { goal } = s.rules; if (alone || s.over || scene.aim || goal === 'regions' || !has(/ (regions?|states?|territor\w+) /) || !has(/ (winning|ahead|in front|leading|lead|win) /) || has(/ (need|needs|how many|enough|if|should|which|where|take|get) /)) return null;
  const lead = Math.round(atlasLead(s, scene.rival)), { chance } = scene.ahead, own = askHolds(s, 0), its = askHolds(s, 1), pays = (list: readonly number[]): string => atlasCash(atlasSum(list.map(i => kernelIncome(s, i))));
  return askFirstly(said, `Regions do not decide this match, ${atlasGoalWords(s)} ${goal === 'challenges' ? 'do' : 'does'}: ${lead === 0 ? 'you are level' : `${lead > 0 ? 'you are' : `${foe} is`} ahead by ${atlasValue(s, Math.abs(lead))}`}${chance === null ? '' : `, and you win ${atlasPercent(chance)} of the time`}.`, ...(s.rules.contest ? [askText(`Regions pay for it, though: your ${own.length} bring ${pays(own)} a night, ${foe}’s ${its.length} bring ${pays(its)}.`)] : []));
};

/** "If I lose this, can I even afford to leave Tasmania?" The fare after a lost stake. */
const askAboutFareAfterLoss: AskAngle = ({ c, r, said, has }) => {
  const { s, bet, scene } = c, here = s.sides[0].region, place = r.region ?? here; if (s.over || scene.aim?.tour || scene.wait !== '' || !has(/ (lose|lost|losing|fail|fails|goes wrong|does not work) /) || !has(/ (afford|leave|leaving|get out|get off|get away|fly out|stuck|stranded|fare|flight|enough) /)) return null;
  const x = place === here ? s : mindIf(s, { t: 'travel', to: place }, true), low = x && askLowFare(x); if (!x || !low) return null;
  const cash = Math.floor(x.sides[0].cash), stake = Math.min(cash, place === here ? bet : atlasStakes(x, null).bet), left = cash - stake, spare = Math.floor((cash - low.fare) / 10) * 10, name = atlasRegionName(s, place), first = place === here ? '' : `the trip leaves you ${atlasCash(cash)}, `;
  return askFirstly(said, `${left >= low.fare ? 'You could' : 'Not at once'}: ${first}a lost stake of ${atlasCash(stake)} ${first === '' ? 'leaves you' : 'makes it'} ${atlasCash(left)}, and leaving ${name} costs ${atlasCash(low.fare)}.`, askText(left >= low.fare ? `After that ${atlasCash(left - low.fare)} would be left for the next stake.` : `You would have to work (${atlasCash(V101_WORK_WAGE)} an action), sell goods or borrow first.${spare >= MINIMUM_WAGER ? ` With a stake of ${atlasCash(spare)} at most the way out stays paid.` : ''}`));
};

const ASK_POINTS: ReadonlyArray<readonly [angle: AskAngle, topics: string]> = [
  [askAboutAllSure, 'site/both site/wait site/sure site/max site/easy site/again explain/ceiling explain/ability compare/moves'],
  [askAboutRiskAhead, 'site/wait'],
  [askAboutPlanFits, 'plan/today plan/ explain/plan facts/actions explain/actions move/left'],
  [askAboutCraftBag, 'do/craft goods/craft goods/with explain/craft'],
  [askAboutLandLead, 'standing/catch standing/ standing/good standing/need standing/when why/chance why/line facts/goal explain/both'],
  [askAboutFareAfterLoss, 'region/go region/fare region/cheap region/about region/stay move/travel do/travel site/lose whatif/lose whatif/travel facts/worst recover/ standing/ facts/cash'],
  [askAboutUntilMine, 'region/back region/influence region/worth'],
  [askAboutNotLet, 'site/closed site/max explain/asks move/left because/not'],
  [askAboutSitting, 'recover/risk recover/ whatif/nothing do/end standing/ standing/good why/ plan/stop plan/without move/ move/safe'],
  [askAboutTwoBusinesses, 'compare/moves region/business region/payoff rival/site loan/invest others/ explain/turns whatif/nothing move/spend'],
  [askAboutSureUsed, 'site/sure site/lose because/lost explain/ability explain/ceiling explain/character last/ why/luck explain/luck why/mistake'],
  [askAboutOpening, 'plan/ plan/win plan/today explain/game explain/character facts/new'],
  [askAboutWhichOfThem, 'rival/coming rival/next rival/said rival/where rival/why rival/site compare/moves region/stop region/which'],
  [askAboutOldWords, 'rival/said'],
  [askAboutItThere, 'region/go region/about region/take region/which region/cheap do/travel rival/follow rival/where compare/moves whatif/travel move/travel explain/meet'],
  [askAboutStopping, 'region/against region/kick region/stop region/since loan/invest rival/threat rival/how standing/catch recover/ rival/site'],
  [askAboutSafeSum, 'region/safe region/take region/who region/influence region/stop region/back standing/need rival/coming site/stake'],
  [askAboutGrabbing, 'region/which region/take region/cheap region/who region/stop region/against region/go compare/moves standing/target standing/need plan/ whatif/stake facts/before facts/season region/safe standing/'],
  [askAboutLittleStake, 'region/take region/which region/stop explain/stake explain/plan explain/number site/stake site/max plan/ because/ because/not because/how region/fare region/go'],
  [askAboutWhyMoney, 'because/ because/not because/aim because/how facts/goal facts/money explain/worth'],
  [askAboutPriceKept, 'region/business region/payoff loan/invest explain/networth explain/investments money/'],
  [askAboutIdleCash, 'move/spend move/left facts/money facts/cash loan/invest plan/stop region/business region/payoff'],
  [askAboutQuickCash, 'move/earn'],
  [askAboutExtraWorth, 'whatif/extra'],
  [askAboutWhatBackingDoes, 'region/back region/pay region/influence region/worth explain/stake'],
  [askAboutAfterSeason, 'explain/night region/pay region/fade region/star region/payoff region/safe facts/season facts/before'],
  [askAboutNightLoss, 'money/night money/ last/night why/ why/problem'],
  [askAboutChanceSteps, 'why/line why/chance why/luck why/mistake why/problem'],
  [askAboutPartsInHand, 'goods/craft goods/with explain/craft goods/worth'],
  [askAboutSellTrip, 'goods/where goods/worth goods/sell goods/there region/go'],
  [askAboutWaitToSell, 'goods/sell goods/keep goods/worth goods/low goods/trend'],
  [askAboutPilotRisk, 'handover/on handover/limits explain/copilot handover/status'],
  [askAboutWinnable, 'standing/ standing/good standing/catch standing/need why/ why/chance why/line plan/odds plan/win plan/ recover/ site/risk site/bother compare/own compare/plans others/']
];
export const askPointed = (topic: string): readonly AskAngle[] => ASK_POINTS.flatMap(([angle, topics]) => (` ${topics} `.includes(` ${topic} `) ? [angle] : []));
