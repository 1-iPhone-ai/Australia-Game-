// <imports> written by `npm run imports`: do not edit this block
import { type AtlasMove } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { kernelRise, type KernelSeat } from '../../kernel/state';
import { kernelAsked } from '../../kernel/decisions';
import { kernelActionsLeft, kernelBackedToday, kernelBusinessPrice, kernelFare, kernelGoalValue, kernelHolder, type KernelMove, kernelRefusal } from '../../kernel/play';
import { mindDecide } from '../../mind/contend';
import { atlasCash, atlasList, atlasMany, atlasOffer, type AtlasOffer, atlasPlus, atlasValue } from '../play/atlas-quotes';
import { atlasAbout, atlasActions, atlasChance, atlasLead, atlasNamed, atlasOpen, atlasPoints, atlasRegionName, atlasStepsOf, atlasSum, atlasWorth } from '../play/atlas-view';
import { atlasByInfluence, atlasOptionName } from '../play/atlas-contest';
import { ASK_PLACES } from './ask-words';
import {
  askButton, askCountsMoney, askDo, askExtraPay, askFacts, askFails, askFare, askLower, askMapped, askMoneyOf, askMoneyRows, askNextSeason, askRow,
  askStanding, askText, askWhere,
} from './ask-parts';
import { ASK_PILOT } from './ask-moves';
import { askMeanSays } from './ask-versus';
import { askHolds, askMissing } from './ask-land';
import { askForEver } from './ask-asides';
import { askOnly } from './ask-replies';
import { askSeat } from './ask-past';
import { askAboutReserve, askPrice } from './ask-plain';
import { type AskAngle, askFirstly } from './ask-angles';
import { askAbout } from './ask-answers';
// </imports>
// ============================================================================
// ASK: QUESTIONS ABOUT THIS VERY MOMENT
// ============================================================================
// "It only has $229, is it finished?", "closed till when?", "if I back it now, is it mine?", "which of its regions is the
// weakest?" People ask such things with the map in front of them. Everything here is worked out from the position itself.
// Like the other direct replies these stand in the table of `ask-angles.ts`, and say nothing when the words or the match
// do not fit.
// ============================================================================

const ASK_OTHER = / (he|she|they|him|her|them|his|their|rivals?|opponents?|enemy|tourist|businessman|explorer|scientist) /;

// ---- How things stand ------------------------------------------------------------------------------------------------

/** "He only has $229, is he finished?" */
export const askAboutFinished: AskAngle = ({ c: { s, scene, foe, alone }, said, has }) => {
  const { ahead } = scene; if (alone || s.over || ahead.chance === null || !has(ASK_OTHER) || !has(/ (finished|done for|toast|dead|beaten|out of (it|the (game|race|match))|no chance|hopeless|history|harmless|still (dangerous|a danger|a threat|in it)) /) || has(/ (am|are) (i|we) | (i|we) (am|are) /)) return null;
  const left = 1 - ahead.chance;
  return askFirstly(said, left < 0.03 ? `As good as: ${foe} wins ${atlasChance(left)} of the time from here.` : `Not yet: ${foe} still wins ${atlasChance(left)} of the time from here, and is likely to end with ${atlasAbout(s, ahead.end[1])}.`);
};

/** "It has 35 thousand and I have 9, does that matter?" in a match that counts something else */
export const askAboutOnlyMeans: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, foe, alone } = c; if (s.over || alone || scene.aim || askCountsMoney(s) || !(r.amounts.length > 0 || has(/ (money|cash|dollars?|bucks|rich\w*|thousand|wealth\w*|poor\w*) /)) || !has(/ (matters?|care|important|decides?|counts?|bad|worry|worried|problem|means?|behind|losing|lose) /) || has(/ (points?|influence|why) /)) return null;
  const by = Math.round(atlasLead(s, foe)), what = s.rules.goal === 'regions' ? 'region' : 'point';
  return askOnly(said, `Money does not decide this match. ${s.rules.goal === 'regions' ? 'The regions held at the end do' : 'Points do'}, and there you ${by === 0 ? `are level with ${foe}` : `are ${atlasMany(Math.abs(by), what)} ${by > 0 ? 'ahead' : 'behind'}`}.`, askFacts([
    askRow('You', `${atlasValue(s, Math.floor(kernelGoalValue(s, 0, s.rules.goal)))}, ${atlasCash(Math.floor(s.sides[0].cash))} in hand`), askRow(foe, `${atlasValue(s, Math.floor(kernelGoalValue(s, 1, s.rules.goal)))}, ${atlasCash(Math.floor(s.sides[1].cash))} in hand`)
  ]), askText(`Money still helps on the way: it pays for stakes, trips and extra actions. It only decides when ${s.rules.goal === 'regions' ? 'both hold as many regions' : 'the points are equal'}. ${askStanding(c)}`));
};

/** "Seven percent?! What went wrong?" */
export const askAboutWentWrong: AskAngle = ({ c, r, has }) => {
  const { s, scene, alone } = c, { ahead } = scene, mine = r.percent !== null && ahead.chance !== null && Math.abs(ahead.chance * 100 - r.percent) < 1; if (alone || s.over || r.site !== null || (r.percent !== null && !mine) || !has(/ (what|where|how|why) .*(go|goes|went|going|gone) wrong | (how|why) .*(get|got|become|became|end up|fall|fell|fallen) .*(so|this|that) (bad|badly|low|far|behind|poor) | how did (this|that|it) happen /)) return null;
  return ahead.now[0] < ahead.now[1] || (ahead.chance !== null && ahead.chance < 0.4) ? askAbout(c, r, 'why/') : null;
};

/** "How many points can it still get?" */
export const askAboutStillToCome: AskAngle = side => {
  const { c, said, has } = side, { s, scene, foe, alone } = c, t = s.rules.tables; if (s.over || s.rules.goal !== 'challenges' || scene.aim || !has(/ how many (more |other )?points? /) || !has(/ (can|could|will|would|still|left|possible|get|make|reach) /) || has(/ (need|behind|ahead|bring|brings|worth|does|each|per|site|day) /)) return null;
  const seat = alone ? 0 : askSeat(side), { ahead } = scene, you = seat === 0, more = Math.max(0, Math.round(ahead.end[seat] - ahead.now[seat])), open = t.sites.flatMap((_, k) => (s.sides[seat].closed[k] ? [] : [atlasPoints(s, k)])), day = askNextSeason(s);
  return askOnly(said, `${you ? 'You are' : `${foe} is`} likely to win about ${more} more, and to end with ${atlasAbout(s, ahead.end[seat])}.`, askFacts([
    askRow(`Open for ${you ? 'you' : foe} now`, `${atlasMany(open.length, 'site')} with ${atlasMany(atlasSum(open), 'point')} together`), askRow('Later', day === null ? 'the season does not turn again, so nothing opens any more' : `on day ${day} all sites open again: ${atlasSum(t.sites.map((_, k) => atlasPoints(s, k)))} points a season`), alone || you ? null : askRow('You', `likely about ${Math.max(0, Math.round(ahead.end[0] - ahead.now[0]))} more`)
  ]), askText(`${you ? 'You have' : `${foe} has`} ${s.rules.actions[seat]} actions a day, and more can be bought: that is the real limit, not the sites.`));
};

/** "Where are the most points left?", "only one-point sites left everywhere??" */
export const askAboutPointsLeft: AskAngle = ({ c: { s }, said, has }) => {
  if (s.over || s.rules.goal !== 'challenges' || !has(/ points? /) || !has(/ (left|still|remaining|most|only|everywhere|open|available|biggest|highest|where) /) || !has(/ (where|which|sites?|regions?|states?|places?|everywhere) /) || has(/ (how many|need|he|she|rival|behind|ahead|percentage|odds|better) /)) return null;
  const day = askNextSeason(s), rows = askMapped(s).map(i => { const open = atlasOpen(s, i).map(site => atlasPoints(s, site)); return { i, open, points: atlasSum(open) }; }).filter(x => x.points > 0).sort((a, b) => b.points - a.points || kernelFare(s, 0, a.i) - kernelFare(s, 0, b.i)), all = rows.flatMap(x => x.open);
  if (rows.length === 0) return askOnly(said, day === null ? 'Every site is closed for you until the end.' : `None now: every site is closed for you until day ${day}.`, askText(said.title));
  const same = all.every(n => n === all[0]), top = rows.filter(x => x.points === rows[0].points), here = s.sides[0].region;
  return askOnly(said, same && has(/ (only|just|all|everywhere) /) ? `${atlasMany(all.length, 'site')} ${all.length === 1 ? 'is' : 'are'} open for you now, ${all.length === 1 ? '' : 'each '}worth ${atlasMany(all[0], 'point')}.` : top.length <= 3 ? `${atlasList(top.map(x => atlasRegionName(s, x.i)))}: ${atlasMany(top[0].points, 'point')} ${top.length > 1 ? 'each ' : ''}in ${atlasMany(top[0].open.length, 'open site')}.` : `${top.length} regions have the most: ${atlasMany(top[0].points, 'point')} each.`,
    askFacts(rows.slice(0, 8).map(x => askRow(atlasRegionName(s, x.i), `${atlasMany(x.points, 'point')} in ${atlasMany(x.open.length, 'site')}, ${x.i === here ? 'you are there' : askFare(kernelFare(s, 0, x.i))}`))), askText(day === null ? 'The season does not turn again, so nothing opens any more.' : `On day ${day} the season turns: then all sites open again, those with 2 and 3 points as well.`));
};

/** "It has 5 regions, how many do I need?" where regions decide */
export const askAboutHowManyLand: AskAngle = ({ c: { s, foe, alone }, r, said, has }) => {
  if (s.over || alone || s.rules.goal !== 'regions' || r.region !== null || !has(/ how many /) || !has(/ (need|needs|take|have to|must|enough|to win|required|more) /) || has(/ (influence|wins|backings?|sites?|actions?|days?|does|hold) /)) return null;
  const all = askMapped(s), count = (seat: KernelSeat): number => all.filter(i => kernelHolder(s, i) === seat).length, mine = count(0), its = count(1), free = all.length - mine - its;
  if (mine > its) return askFirstly(said, `More than ${foe} at the end, and you have that now: ${mine} against ${its}.`);
  const steal = Math.floor((its - mine) / 2) + 1, take = its - mine + 1;
  return askFirstly(said, `One more than ${foe} at the end: ${its === 0 ? 'any region would do' : `taking ${steal} of its ${its} would be enough, ${mine + steal} against ${its - steal}`}.`, askText(free === 0 ? 'No region is free now.' : `Regions nobody holds count only for you. With those alone it takes ${take}, and ${free} ${free === 1 ? 'is' : 'are'} free now.`));
};

// ---- This day and the one before -------------------------------------------------------------------------------------

/** "Is it my turn?" */
export const askAboutMyTurn: AskAngle = ({ c: { s, scene, foe }, said, has }) => {
  if (s.over || !has(/ (my|our) (turn|go) /) || !has(/ (is it|is this|is that|now|already|yet|still) /) || has(/ (when|how|end|ends|skip|why) /)) return null;
  const left = Math.floor(Math.min(99, kernelActionsLeft(s, 0)));
  return scene.wait === '' ? askOnly(said, `It is your turn: ${left > 0 ? `${atlasMany(left, 'action')} left today` : 'no action left, so you can end the day'}.`, askText(said.title)) : askFirstly(said, `Not now: ${scene.wait === ASK_PILOT ? 'the Co-Pilot is playing for you' : `${foe} is playing its turn`}.`);
};

/** "Where is my money from yesterday?" */
export const askAboutMyDay: AskAngle = side => {
  const { c, said, has } = side, { s, scene } = c, day = s.day - 1; if (day < 1 || s.over || askSeat(side) === 1 || !has(/ (yesterday|last (night|day|turn)|overnight) /) || !has(/ (money|cash|dollars?|bucks|spend|spent|less|gone|went|earn\w*|made|make|profit) /) || has(/ (he|she|him|rival|opponent|overnight|disappear\w*|missing) | gone | where did /)) return null;
  const night = scene.past.nights.find(n => n.day === s.day), moves = scene.past.moves.filter(m => m.day === day && m.out.seat === 0), rows = [...askMoneyRows(moves, 0), ['The night', Math.round(night?.sides[0].cash ?? 0)] as const].filter(([, n]) => Math.round(n) !== 0), sum = atlasSum(rows.map(([, n]) => n)); if (rows.length === 0) return null;
  const parts = [...rows].sort((a, b) => (sum >= 0 ? b[1] - a[1] : a[1] - b[1])).slice(0, 2).filter(([, n]) => n * sum >= 0).map(([label, n]) => `${askLower(label)} ${atlasPlus(n)}`);
  return askFirstly(said, `Yesterday ${sum >= 0 ? 'brought you' : 'cost you'} ${atlasCash(Math.abs(sum))} in all${parts.length > 0 ? `: ${rows.length > parts.length ? 'mostly ' : ''}${atlasList(parts)}` : ''}.`, askFacts(rows.map(([label, n]) => askRow(label, atlasPlus(n)))));
};

/** "Why did it beat me yesterday?" */
export const askAboutBothDays: AskAngle = ({ c, said, has }) => {
  const { s, scene, foe, alone } = c, { values, moves } = scene.past, at = values.length - 1, day = at; if (alone || at < 1 || s.over || !has(/ (yesterday|last (day|turn|night)) /) || !has(/ (beat|better|more than me|ahead|overtake|overtook|catch|caught|gain\w*|passed|lead|won) /) || !has(ASK_OTHER)) return null;
  const gain = (seat: KernelSeat): number => values[at][seat] - values[at - 1][seat], tell = (seat: KernelSeat): string => askMoneyOf(moves.filter(m => m.day === day), seat) || 'no move that changed the cash';
  return askFirstly(said, `Yesterday ${foe} gained ${atlasAbout(s, gain(1), true)}, and you ${atlasAbout(s, gain(0), true)}.`, askFacts([askRow(foe, tell(1)), askRow('You', tell(0))]));
};

/** "What is the plan for tomorrow?" */
export const askAboutTomorrowsPlan: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  if (s.over || scene.wait !== '' || (r.about !== '' && r.about !== 'today') || !has(/ tomorrows? /) || has(/ (today and|and today|wait|until|till) /) || s.day >= s.rules.totalDays - 1) return null;
  const when = `Day ${s.day + 1}`, steps = atlasStepsOf(scene, 2, 40).steps.filter(step => step.when === when), [first, second] = steps; if (!first) return null;
  return askOnly(said, `Tomorrow I would ${askLower(first.title)}${second ? `, then ${askLower(second.title)}` : ''}.`, { kind: 'log', rows: steps.map(step => (step.detail ? `${step.title} (${step.detail})` : step.title)) }, askText('That is how it looks now, with average luck today. Every result today can still change it, and tomorrow I work it out again.'));
};

/** "How much time does a match take?" */
export const askAboutMatchTime: AskAngle = ({ c: { s }, said, has }) => {
  if (s.over || !has(/ how (much time|long|many (minutes|hours)) /) || !has(/ (match|game|it) /) || !has(/ (take|takes|time|minutes|hours|last|lasts|sitting) /) || has(/ (left|until|till|still|before|influence|event|season|effect|loan|day) /)) return null;
  const last = s.rules.totalDays - 1, left = Math.max(0, last - s.day + 1);
  return askFirstly(said, `The match has ${last} days, ${left} of them left, and you can stop at any time: it is saved and waits for you.`, askText(`There is no clock, and a day has ${s.rules.actions[0]} actions of yours.`), askText('Take as long as you like for a day, and stop whenever you want: the match is saved and waits for you. To be through sooner, let the Co-Pilot play some days.'));
};

// ---- Sites and odds --------------------------------------------------------------------------------------------------

/** "Whale sharks closed till when?" */
export const askAboutReopen: AskAngle = ({ c: { s }, r, said, has }) => {
  const day = askNextSeason(s); if (s.over || r.site === null || !s.sides[0].closed[r.site] || !has(/ (when|till|until|how long|reopen\w*|open\w* (up )?again|come\w* back|available) /)) return null;
  return askFirstly(said, day === null ? 'It stays closed: the season does not turn again in this match.' : `Until day ${day}: then the season turns, and every site opens again.`);
};

/** "The lake says 66%: what is that in dollars on average?" */
export const askAboutAverage: AskAngle = ({ c: { s, bet }, r, said }) => {
  if (s.over || r.site === null || s.sides[0].closed[r.site]) return null;
  const offer = atlasOffer(s, r.site, bet); return offer.chance >= 1 ? null : askFirstly(said, `${atlasPlus(offer.worth)} on average: ${atlasPercent(offer.chance)} of ${atlasCash(offer.prize)}, less ${askFails(offer.chance)} of ${atlasCash(offer.move.stake)}.`);
};

/** "I do not understand the percents" */
export const askAboutPercentSigns: AskAngle = ({ c: { alone, scene }, r, said, has }) => (r.percent !== null || r.site !== null || !has(/ (percents?|percentages?|%) /) || !has(/ (understand|means?|what are|what is|what do|get|explain|confus\w*|read|of what) /) ? null
  : alone || scene.ahead.chance === null ? askFirstly(said, 'The percentage beside a site is your chance to win it.') : askFirstly(said, 'The percentage beside a site is your chance to win it; the one at the top is your chance to win the match.', askText(`The one beside an arrow is how likely ${scene.rival} goes there next.`)));

/** "The Opera House is at 51% and Bondi at 85%: why would I ever do the Opera House?" */
export const askAboutWhyEver: AskAngle = ({ c: { s, bet }, r, said, has }) => {
  const sites = [...new Set(r.sites)].filter(site => !s.sides[0].closed[site]); if (s.over || sites.length < 2 || !has(/ (why|what for|reason|point) /) || !has(/ (ever|would i|should i|would anyone|would anybody|would you|bother|even) /)) return null;
  const [hard, easy] = sites.slice(0, 2).map(site => atlasOffer(s, site, bet)).sort((a, b) => a.chance - b.chance), name = (o: AtlasOffer): string => atlasSiteAs(s.rules.tables.sites[o.site].name); if (hard.chance > easy.chance - 0.02) return null;
  return askFirstly(said, atlasWorth(s, hard) > atlasWorth(s, easy) ? `Because it pays more when it works: ${askMeanSays(s, hard)} on average, against ${askMeanSays(s, easy)}.` : `Only once the better ones are done: ${name(easy)} brings ${askMeanSays(s, easy)} on average, ${name(hard)} ${askMeanSays(s, hard)}.`);
};

/** "Do I still have my free flight today?" */
export const askAboutFreeTrip: AskAngle = ({ c: { s, scene }, said, has }) => {
  if (s.over || scene.wait !== '' || !has(/ free (flight|trip|travel|ticket|ride|fly) | (first|one) (trip|flight) .*free | (flight|trip) (is |be |for )free /)) return null;
  const { who, trips } = s.sides[0]; if (!who.talents.stride) return s.rules.tables ? askFirstly(said, 'Every trip takes an action for you. Only the Explorer’s first trip of a day does not.') : null;
  return askFirstly(said, trips === 0 ? 'You do: your next trip is the first one today, so it takes no action. The fare is still paid.' : 'Not any more: you have made your first trip today, and each further one takes an action.');
};

// ---- Regions, influence and businesses -------------------------------------------------------------------------------

/** "It is coming to me with 81%, should I leave?" */
export const askAboutLeaving: AskAngle = ({ c: { s, foe, alone }, r, said, has }) => {
  if (alone || s.over || !has(ASK_OTHER) || has(/ (follow|following|alone) /) || !has(/ (leave|leaving|go away|get away|run|move|flee|escape|stay|staying|worry|worried|worrying|scared|afraid|care|bad|dangerous|danger|problem|matters?) /) || !has(/ (should|do|does|is|must|can|would|better|am) /)) return null;
  const me = s.sides[0].region, open = atlasOpen(s, me).length; if (s.rules.goal === 'regions' && !s.rules.contest) return null;
  if (!s.rules.contest?.shared) return askFirstly(said, `You can stay: what ${foe} wins there closes nothing for you, and it cannot take your money.`);
  return open === 0 || (r.region !== null && r.region !== me) || s.sides[1].region === me || kernelHolder(s, me) === 0 ? null : askFirstly(said, `Stay for the open sites: ${open} ${open === 1 ? 'is' : 'are'} left here, and what ${foe} wins first is closed for you, too.`);
};

/** "If I back it now, is it mine?" */
export const askAboutThenMine: AskAngle = ({ c, r, said, has }) => {
  const { s, foe } = c, { contest } = s.rules; if (!contest || contest.lead <= 0 || s.over || !has(/ (back|backing) /) || !has(/ (mine|hold it|own it|get it|enough|take it|belongs?) /) || !has(/ (if|when|then|after|does|do|will|is) /) || r.ratio || has(/ (how many|how often|why|get it back|take it back|again) /)) return null;
  const region = askWhere(c, r), name = atlasRegionName(s, region), mine = s.sides[0].influence[region], theirs = s.sides[1].influence[region], then = mine + contest.push; if (kernelBackedToday(s.sides[0], region)) return null;
  if (kernelHolder(s, region) === 0) return askFirstly(said, `${name} is yours already, ${mine} to ${theirs}. Backing it makes that ${then} to ${theirs}.`);
  return askFirstly(said, then - theirs >= contest.lead ? `Then it is yours: ${then} for you against ${theirs}, and a lead of ${contest.lead} holds a region.` : `Not yet: you would have ${then} against ${theirs} for ${foe}, and it takes a lead of ${contest.lead}.`);
};

/** "How long is it mine if I take it?" */
export const askAboutHowLong: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone } = c, { contest } = s.rules; if (s.over || alone || !has(/ (how long|until when|till when|for ever|forever) /) || !has(/ (mine|hold\w*|keep\w*|own\w*|have|stay\w*|last\w*|belong\w*) /) || has(/ (event|surge|festival|loan|season|match|game) /) || said.title.startsWith('Not for ever')) return null;
  const region = askWhere(c, r), text = askText(askForEver(c, region)[1]);
  return contest && contest.lead > 0 ? askFirstly(said, `As long as you lead by ${contest.lead} there, wherever you are.`, text) : askFirstly(said, `Until ${foe} puts a larger stake there.`, text);
};

/** "Which of its regions is the weakest?" */
export const askAboutWeakest: AskAngle = ({ c: { s, alone }, said, has }) => {
  if (alone || s.over || !atlasByInfluence(s) || !has(/ (weak|weakest|easiest|cheapest|quickest|which|closest|soft|softest|vulnerable|least|shakiest) /)) return null;
  const list = askHolds(s, 1).map(i => ({ i, need: askMissing(s, i).end })).sort((a, b) => a.need - b.need), low = list.filter(x => x.need === list[0].need); if (list.length < 2) return null;
  return askFirstly(said, `${low.length > 4 ? `${low.length} are equally weak` : atlasList(low.map(x => atlasRegionName(s, x.i)))}: ${low[0].need} more influence of yours ends its hold${low.length > 1 ? ' in each' : ''}.`);
};

/** "If I win the lake, do I get influence?" */
export const askAboutInfluenceWon: AskAngle = ({ c: { s, foe }, r, said, has }) => {
  if (s.over || !atlasByInfluence(s) || r.site === null || s.sides[0].closed[r.site] || !has(/ (influence|hold|holds|region|mine|closer|points?) /) || !has(/ (win|won|wins|winning|beat|do|try) /)) return null;
  const { region } = s.rules.tables.sites[r.site], mine = s.sides[0].influence[region] + 1, theirs = s.sides[1].influence[region], yours = mine - theirs >= s.rules.contest!.lead && kernelHolder(s, region) !== 0;
  return askFirstly(said, `You get 1 in ${atlasRegionName(s, region)}: then you have ${mine} and ${foe} ${theirs}${yours ? ', and the region is yours' : ''}.`);
};

/** "Does it get points for its regions?" where points decide */
export const askAboutLandPoints: AskAngle = ({ c: { s }, said, has }) => (s.over || s.rules.goal !== 'challenges' || !has(/ points? /) || !has(/ (regions?|states?|holding|holds?|land|backing|influence|territor\w+) /) || !has(/ (get|gets|gives?|brings?|earns?|counts?|worth|for|adds?) /) || has(/ (better|worse|odds|sites?) /) ? null
  : askFirstly(said, s.rules.contest ? `Only money: a region pays ${atlasCash(kernelRise(s.rules, s.rules.contest.income, s.chapter))} a night. Points come from won sites alone.` : 'Nothing: points come from won sites alone, and a region pays nothing in this match.'));

/** "Should I care about backing at all in this match?" */
export const askAboutCaring: AskAngle = ({ c: { s }, r, said, has }) => {
  const { contest } = s.rules; if (s.over || r.region !== null || !has(/ (care|bother|matters?|use|useful|ignore|need|important|pointless|useless|worth) /) || !has(/ (back|backing|regions?|influence|holding|land|states?) /) || !has(/ (at all|in this (match|game)|here|should|do|does|is|are|why|really|can) /) || has(/ (which|how many|tonight|last|nights?|days?|money|cash|points?) /)) return null;
  if (!contest || contest.lead <= 0) return s.rules.goal === 'regions' ? askFirstly(said, 'More than anything: the regions held on the last evening decide this match.') : askFirstly(said, 'Not in this match: a region you hold pays nothing here and does not count.');
  const pay = atlasCash(kernelRise(s.rules, contest.income, s.chapter)), odds = Math.round(contest.ground * 100);
  return askFirstly(said, s.rules.goal === 'regions' ? `More than anything: the regions held on the last evening decide this match, and each pays ${pay} a night.` : s.rules.goal === 'challenges' ? `As a help: a region wins no points, but it pays ${pay} a night and makes your odds there ${odds} points better.` : `They matter: a region pays ${pay} every night and makes your odds there ${odds} points better.`);
};

/** "Harbor Apartments for $3,200, too much?" */
export const askAboutTooDear: AskAngle = ({ c, r, said, has }) => {
  const { s } = c, { contest } = s.rules; if (s.over || !contest || contest.owners <= 0 || !has(/ (too much|too dear|too expensive|expensive|worth|pricey|steep|overpriced|good (deal|price|buy)|afford|now|buy|yet) /)) return null;
  const region = askWhere(c, r), price = kernelBusinessPrice(s, region, 0), cash = Math.floor(s.sides[0].cash); if (cash >= price || s.owners[region] === 1 || s.levels[region] >= contest.owners) return null;
  return askFirstly(said, `${s.rules.tables.business[region].name}, not today: it costs ${atlasCash(price)}, and you have ${atlasCash(cash)}.`);
};

/** "My mine pays $855 even though it holds the region?" */
export const askAboutOwnerPay: AskAngle = ({ c: { s }, said, has }) => {
  const { contest } = s.rules; if (s.over || !contest || contest.owners <= 0 || !has(/ (my|the|his|her|its|a) (own )?(mine|business(es)?|winery|apartments?|station|surf school|lodge|cafe|outpost|mining outpost|lab|shop|company) /) || !has(/ (even (though|if|when)|although|though|still|while|whoever|no matter|when|if|after) /) || !has(/ (holds?|holding|has|owns?|took|takes|taken|region|state|lose|lost) /)) return null;
  return askFirstly(said, 'It does: a business pays its owner every night, whoever holds the region. Nobody can take it away.');
};

/** "What will it pick in the decision?" */
export const askAboutItsChoice: AskAngle = ({ c: { s, foe, alone }, said, has }) => {
  if (alone || s.over || !kernelAsked(s) || s.sides[1].answer !== undefined || !(has(ASK_OTHER) || has(/ it /)) || !has(/ (will|would|going to|does|gonna|might|likely|probably) /) || !has(/ (pick|choose|choice|decide|decision|answer|option|go for|select) /) || has(/ (i|me|my|we) /)) return null;
  const likely = mindDecide(s, 1); return likely?.t === 'decide' ? askFirstly(said, `Probably “${atlasOptionName(s, likely.option)}”: that is worth most to ${foe} as things stand.`, askText('That is my estimate from what both of you can see. Its answer takes nothing away from yours.')) : null;
};

// ---- Trips, the news and money ---------------------------------------------------------------------------------------

/** "Why can I not go to Tasmania?" */
export const askAboutCannotGo: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, side = s.sides[0]; if (s.over || scene.wait !== '' || r.region === null || r.site !== null || has(/ why (do |would |should )?(you |i |we )?not (go|travel|fly|get|visit)? ?/) || !has(/ (why|how come|blocked|grey\w*|gray\w*|will not|wo not|not allowed) /) || !has(/ (can not|cannot|ca not|not (let|go|travel|fly|get|allowed|allow)|blocked|grey\w*|gray\w*) /) || !has(/ (go|travel|fly|get|trip|flight|visit|there) /)) return null;
  const name = atlasRegionName(s, r.region), move: KernelMove = { t: 'travel', to: r.region }, why = kernelRefusal(s, 0, move), button = askButton(c, move); if (r.region === side.region) return askFirstly(said, `You are in ${name} already.`);
  return why !== null ? askFirstly(said, atlasNamed(s, why)) : { title: `You can: the trip to ${name} costs ${askPrice(kernelFare(s, 0, r.region))} and ${atlasActions(s, move)}, and you have ${atlasCash(Math.floor(side.cash))}.`, blocks: [askText('Select the region on the map; the button is in its tab.'), askDo([button])], offers: [button], next: said.next };
};

/** "Sydney to Hobart, what does that cost?" */
export const askAboutBetween: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  const t = s.rules.tables, two = [...new Set(r.regions)], here = s.sides[0].region, called = (region: number): readonly string[] => [t.regions[region].toLowerCase(), atlasRegionName(s, region).toLowerCase(), ...(ASK_PLACES[t.regions[region]] ?? [])];
  if (two.length === 2 && called(two[1]).some(name => has(new RegExp(` from ${name.replace(/[^a-z ]/g, '')} `)))) two.reverse(); // "Canberra, how much is it from Sydney?"
  const [from, to] = two; if (s.over || scene.aim?.tour || from === undefined || to === undefined || from === here || has(/ (or|then|and|both|cheaper|versus|vs|better) /) || !has(/ (from|to|between) /)) return null;
  const fare = kernelFare({ ...s, sides: [{ ...s.sides[0], region: from }, s.sides[1]] }, 0, to);
  return askFirstly(said, `From ${atlasRegionName(s, from)} to ${atlasRegionName(s, to)}: ${askPrice(fare)} today.`, askText(`You are in ${atlasRegionName(s, here)}. From here it is ${askPrice(kernelFare(s, 0, from))} to ${atlasRegionName(s, from)}${to === here ? '' : ` and ${askPrice(kernelFare(s, 0, to))} to ${atlasRegionName(s, to)} directly`}.`));
};

/** "I closed the window with the news. Show it again" */
export const askAboutNewsAgain: AskAngle = ({ said, has }) => {
  if (!has(/ (news|card|window|messages?|pop ?ups?|reports?|summary|notices?) /) || !has(/ (again|back|closed|missed|gone|reopen|reread|where|see|lost|accident\w*|show|disappeared|vanished|repeat) | what (was|did|said) (that|the|this) (\w+ )?(news|card|window|messages?|pop ?ups?|reports?|notices?) /) || has(/ (settings|site|sites|region|save|file|close|closing|shut|hide|always) | did i | just now /)) return null;
  const button: AtlasMove = { key: 'menu:history', title: 'What happened' };
  return { title: 'Under “What happened” in the menu: every day and every message stands there.', blocks: [askDo([button])], offers: [button], next: said.next };
};

/** "Is it better to save money or to spend it?" */
export const askAboutSaving: AskAngle = side => {
  const { c: { s }, said, has } = side, save = '(save|saving|keep|keeping|hoard|hoarding|hold on to|sit on)', use = '(spend|spending|use|using|invest|investing|put)'; if (s.over || s.day >= s.rules.totalDays - 3 || !has(/ (or|than|rather) /) || !(has(new RegExp(` ${save} .* ${use} `)) || has(new RegExp(` ${use} .* ${save} `)))) return null;
  const kept = askAboutReserve({ ...side, has: words => has(words) || words.test(' how much should i keep in reserve ') });
  return askFirstly(kept !== null && typeof kept !== 'string' ? kept : said, 'Spend it: money that lies there brings nothing. Only the next trip and the next stake should stay in hand.');
};

/** "What sells best in Victoria?" */
export const askAboutBestThere: AskAngle = ({ c: { s }, r, said, has }) => {
  if (r.region === null || r.good !== null || !has(/ (what|which) /) || !has(/ (pays?|price|prices|extra|bonus) /) || !has(/ (best|most|well|good|high|highest|dearest|extra|bonus) /) || has(/ (my|mine|i have|carry|carrying) /)) return null;
  const extra = askExtraPay(s, r.region); return extra === '' ? null : askFirstly(said, `${atlasRegionName(s, r.region)} pays more for some goods: ${askLower(extra)}`.slice(0, 137).replace(/[.,;: ]+$/, '') + '.');
};
