// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD } from '../data/regions-challenges-goods';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { kernelRise, type KernelState } from '../../kernel/state';
import { kernelAsked, kernelDecision, kernelDeedCash } from '../../kernel/decisions';
import {
  KERNEL_SPACE, kernelBackingPrice, kernelBusinessPrice, kernelChance, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder, kernelIncome,
  kernelRefusal, kernelStakeLimit, kernelStakeToTake,
} from '../../kernel/play';
import { kernelFadingShare } from '../../kernel/night';
import { type KernelPast } from '../../kernel/chronicle';
import { atlasCash, atlasList, atlasMany, atlasOffer, atlasPlus, atlasValue } from '../play/atlas-quotes';
import { atlasActions, atlasChance, atlasChoices, atlasGoalWords, atlasLead, atlasOpen, atlasRegionId, atlasRegionName, atlasSum, atlasTenths } from '../play/atlas-view';
import { atlasByInfluence, atlasDecisionName, atlasInSight, atlasOptionName } from '../play/atlas-contest';
import {
  askButton, askCountsMoney, askDo, askEventName, askFacts, askLower, askMapped, askNextSeason, askRow, askSite, type AskTable, askText, askTries,
  type AskTry, askUpper,
} from './ask-parts';
import { ASK_SHY, askMain } from './ask-moves';
import { askClosedBy, askFades } from './ask-contest';
import { askEventDoes } from './ask-days';
import { askSeek } from './ask-screen';
import { askMissing } from './ask-land';
import { askIdle } from './ask-outlook';
import { askOnly } from './ask-replies';
import { ASK_ITS, askSeat } from './ask-past';
import { askLowFare, askPrice } from './ask-plain';
import { type AskAngle, askFirstly, askRetitled, type AskSide } from './ask-angles';
import { askAbout } from './ask-answers';
// </imports>
// ============================================================================
// ASK: EVERYDAY QUESTIONS, ANSWERED FIRST
// ============================================================================
// "What day is it?", "who has the star now?", "how do I get back from Tasmania?", "can it see my cash?" The shortest
// questions want the shortest answers. Each reply here says the one thing that was asked in its title, and leaves the
// rest of the topic's answer below. They stand in the table of `ask-angles.ts` like the other direct replies, and say
// nothing when the words or the match do not fit.
// ============================================================================

/** True when the question speaks of the other side. */
export const askMeansIt = ({ c, has }: AskSide): boolean => !c.alone && (has(ASK_ITS) || has(new RegExp(` ${c.foe.toLowerCase()}s? `)));
/** "14 of 20 (70%)" */
const askShareOf = (tries: readonly AskTry[]): string => `${tries.filter(x => x.won).length} of ${tries.length} (${atlasPercent(tries.filter(x => x.won).length / Math.max(1, tries.length))})`;
const askHolderNow = (c: AskTable, region: number): string => { const holder = kernelHolder(c.s, region); return holder === 0 ? 'you hold it' : holder === 1 ? `${c.foe} holds it` : 'nobody holds it'; };

// ---- The day, the season, and what words mean ------------------------------------------------------------------------

/** "What day is it?", "which season are we in?", "what is a season?" */
export const askAboutNow: AskAngle = ({ c, r, said, has }) => {
  const { s } = c, turn = askNextSeason(s); if (s.over) return null;
  if (has(/ what (is a season|are (the )?seasons|does (a )?season (mean|do)) | seasons? means? /)) return askFirstly(said, 'A stretch of seven days: with a new one every site opens again, and odds, prices and fares change.');
  if (has(/ (what|which) season (is it|is this|is now|is today|is on|is running|are we|do we have|have we|now) | what is the season (now |today |right now )?$| season (is it|are we in|is now) /) && !has(/ (best|next|good|better|after|follows?|comes?|coming) /)) return askFirstly(said, `${s.rules.tables.seasons[s.season]}, ${turn === null ? 'until the end' : `until day ${turn - 1}`}.`);
  return has(/ (what|which) (day|date) (is it|is this|is today|are we|is now|now|of) | what is the (day|date) | (day|date) (is it|are we on) | how far (are we|is the match|in are we) /) && !has(/ (best|last|which day was) /) ? askAbout(c, r, 'facts/day') : null;
};

/** "What do you mean by worth?" */
export const askAboutWorthWord: AskAngle = ({ c, r, has }) => (has(/ (worth|average) /) && !has(/ (net|my|i) /) && has(/ (mean|means|meaning|what is) /) ? askAbout(c, r, 'explain/worth') : null);

/** "What does 6:4 mean?" */
export const askAboutRatio: AskAngle = ({ c: { s, foe, alone }, r, said, has }) => {
  const lead = s.rules.contest?.lead ?? 0; if (alone || !r.ratio || lead <= 0 || !has(/ (mean|means|meaning|what|stand|stands) /) || !/^(Percentages are|I do not find)/.test(said.title)) return null;
  const [mine, its] = r.ratio, by = mine - its;
  return askOnly(said, `That is influence: ${mine} yours, ${its} ${foe}’s.`, askText(`A lead of ${lead} holds a region, so ${Math.abs(by) < lead ? 'with that nobody would hold it' : by > 0 ? 'with that it would be yours' : `with that ${foe} would hold it`}. No region stands at these numbers now.`), askText(`A site won adds 1 in its region, a backing ${s.rules.contest!.push}.`));
};

/** "What are points for?" */
export const askAboutPointsFor: AskAngle = ({ c: { s, scene }, said, has }) => {
  if (scene.aim || !has(/ (what|why) .*points? (do|does|for|good for|used for|mean|about|bring) | (do|does|are) (the |my |these )?points? (count|matter|important|useful|do|decide|any use) | (use|point|need|good) (of|are|for|do i) (the |my )?points | what (can|do) i (do|get|buy) (with|for) (the |my )?points /) || has(/ (influence|percent\w*|level|experience) /)) return null;
  return askFirstly(said, s.rules.goal === 'challenges' ? `They decide this match: whoever has more of them after day ${s.rules.totalDays - 1} wins.` : `Nothing in this match: it counts ${atlasGoalWords(s)}, and points would only break a tie at the very end.`, askText('A site you win brings 1 to 3 of them: the harder the site, the more.'));
};

/** "How many points is Kakadu?" in a match that counts something else */
export const askAboutSitePoints: AskAngle = ({ c: { s }, r, said, has }) => (r.site === null || s.rules.goal === 'challenges' || !has(/ points? /) ? null
  : askFirstly(said, `${s.rules.tables.sites[r.site].name}: ${atlasMany(s.rules.tables.sites[r.site].points, 'point')}, but they decide nothing here. This match counts ${atlasGoalWords(s)}.`));

/** "Do businesses count at the end?", "does a region count at the end?" */
export const askAboutCounting: AskAngle = ({ c: { s, scene, foe }, said, has }) => {
  if (scene.aim || !has(/ (count|counts|counted|counting) /) || !has(/ (end|last|finish|final|finally|match|win|winning|result|score) /)) return null;
  const { goal, contest } = s.rules, words = atlasGoalWords(s);
  if (has(/ business(es)? /)) return askRetitled(said, !contest && !s.rules.assets ? `There are none to buy in this match: it counts ${words}.` : goal === 'netWorth' ? 'They do: at their full price, as a part of your net worth.' : `Not by themselves: this match counts ${words}${goal === 'money' ? ', and there only the money they have brought by then' : ''}.`);
  return has(/ (regions?|states?|land|territor\w+) /) && has(/ (do|does|will|would|if) /) ? askRetitled(said, goal === 'regions' ? `They decide it: whoever holds more regions after day ${s.rules.totalDays - 1} wins. ${foe === '' ? '' : `Each one counts the same.`}`.trim() : `Not by themselves: this match counts ${words}${contest ? ', but a region pays its holder every night until then' : ''}.`) : null;
};

// ---- The star and influence ------------------------------------------------------------------------------------------

/** "Who has the star now?", "can I get the star from him?", "how much do I get for the star tonight?" */
export const askAboutStar: AskAngle = ({ c, r, said, has }) => {
  const { s, foe } = c; if (s.over || !s.rules.contest || s.rules.contest.star <= 1 || s.star < 0 || !has(/ stars? /)) return null;
  const name = atlasRegionName(s, s.star), holder = kernelHolder(s, s.star), pay = atlasCash(kernelIncome(s, s.star)), turn = askNextSeason(s);
  if (has(/ (season|seasons|turns?|moves?|moving|next|changes?|later|then) /) && has(/ (what|where|which|when|will|does|do) /) && !has(/ (should|worth|take|get) /)) return askFirstly(said, turn === null ? 'Nowhere any more: it stays until the end.' : `On day ${turn} it moves to another region, drawn by chance: nobody knows before.`);
  if (has(/ (who|whose|anybody|anyone|somebody|someone|nobody) /) || has(/ is (the|a|that) star (region )?(mine|his|hers|its|taken|free|yours) /)) return askFirstly(said, `${askUpper(askHolderNow(c, s.star))} now: ${name}, ${askGripSays(c, s.star)}.`);
  if (has(/ (get|gets|earn|earns|paid|pay|pays|receive|bring|brings|make|makes) /) && has(/ (tonight|this night|how much|per night|a night|right now) /)) return askFirstly(said, holder === 0 ? `${pay} tonight: you hold ${name}, the star region.` : `Nothing as it stands: ${holder === 1 ? `${foe} holds ${name}` : `nobody holds ${name}`}. It would pay you ${pay} a night.`);
  if (r.region !== null && r.region !== s.star) return null; // the topic says where it is instead
  if (holder === 0 && has(/ (get|take|win|grab|have|reach) /) && has(/ (how|can|could|should|possible) /)) return askFirstly(said, `You have it already: ${name} is yours and pays ${pay} a night.`);
  return r.about !== 'take' && has(/ (get|take|win|grab|steal|conquer|have|reach|want) /) && has(/ (how|can|could|should|want|possible) /) ? askAbout(c, { ...r, region: s.star, regions: [s.star] }, 'region/take') : null;
};
const askGripSays = ({ s, foe }: AskTable, region: number): string => `influence ${s.sides[0].influence[region]} yours to ${s.sides[1].influence[region]} ${foe}’s`;

/** "How much influence do I have in Victoria?", "what gives influence?", "why did I lose influence?" */
export const askAboutInfluence: AskAngle = ({ c, r, said, has }) => {
  const { s, foe } = c, { contest } = s.rules, t = s.rules.tables; if (!has(/ influence /)) return null;
  if (!contest || contest.lead <= 0) return r.about === 'influence' || r.amounts.length > 0 ? null : askAbout(c, r, 'region/influence');
  if (s.over) return null;
  const price = kernelBackingPrice(s, 0), day = askFades(s), share = kernelFadingShare(contest.keep);
  if (has(/ (cost|costs|free|pay|price|money|dollars?) /) && has(/ (does|do|is|how much|what|cost|costs) /) && !has(/ (a night|per night|region|regions|worth) /)) return askFirstly(said, price > 0 ? `Backing does: ${atlasCash(price)} and an action for ${contest.push}. A site you win adds 1 at no cost.` : `Not for you: the ${s.sides[0].who.name} backs a region for an action alone. A site you win adds 1.`);
  if (has(/ (why|where|how come|what happened) /) && has(/ (lose|lost|losing|less|gone|down|drop\w*|halved|fade\w*|shrunk|disappear\w*|vanish\w*) /) && r.region === null) return askFirstly(said, s.chapter >= 1 ? `Only the turn of a season takes it away: on day ${s.chapter * 7 + 1} ${share} of all influence faded.` : `Nothing has taken it yet: it only fades when the season turns${day === null ? '' : `, first on day ${day}`}.`, askText(`${foe} cannot take yours: it only adds its own, and that can end your lead in a region.`));
  if (has(/ (give|gives|get|gain|earn|raise|raises|increase\w*|more|bring|brings|add|adds|build) /) && has(/ (what|how|which|where|besides|except|only) /) && !has(/ (how (much|many)|have|need|needs) /) && r.region === null) return askFirstly(said, has(/ (besides|except|other than|apart|without|not backing|only) /) ? `Winning a site does: 1 for each, in its region. Now and then a decision gives some, too.` : `Backing a region adds ${contest.push}, once a day, and every site you win adds 1 in its region.`);
  if (has(/ (do not|not) (hold|own|have|control) | without (holding|owning) | not mine /)) {
    const near = t.regions.map((_, i) => ({ i, need: askMissing(s, i).hold })).filter(x => kernelHolder(s, x.i) !== 0 && s.sides[0].influence[x.i] > 0).sort((a, b) => a.need - b.need)[0];
    return askFirstly(said, `It counts towards the lead of ${contest.lead} that takes the region${near ? `: in ${atlasRegionName(s, near.i)} you need ${near.need} more` : ''}.`);
  }
  if (!has(/ (how (much|many)|my influence|influence (do i|have i|i have|does)|whose influence) /) || has(/ (need|needs|take|takes|cost|costs|worth|until|more|adds?|gives?|when|halv\w+|half|fade\w*|happens?|season|end|turns?|left over|after|tomorrow) /)) return null;
  const all = askMapped(s).filter(i => s.sides[0].influence[i] + s.sides[1].influence[i] > 0), region = r.region;
  if (region !== null) return askFirstly(said, `In ${atlasRegionName(s, region)} you have ${s.sides[0].influence[region]}, and ${foe} has ${s.sides[1].influence[region]}: ${askHolderNow(c, region)}.`);
  const best = [...all].sort((a, b) => s.sides[0].influence[b] - s.sides[0].influence[a])[0], rows = askFacts([...all].sort((a, b) => s.sides[0].influence[b] - s.sides[0].influence[a]).map(i => askRow(atlasRegionName(s, i), `you ${s.sides[0].influence[i]}, ${foe} ${s.sides[1].influence[i]}: ${askHolderNow(c, i)}`)));
  return best === undefined ? askFirstly(said, 'Nobody has any influence yet.') : askFirstly(said, s.sides[0].influence[best] > 0 ? `Most in ${atlasRegionName(s, best)}: ${s.sides[0].influence[best]}, and ${foe} has ${s.sides[1].influence[best]} there.` : 'None yet: win a site or back a region.', rows);
};

/** "Do I still get the money for a region when I leave it?" */
export const askAboutPaidAway: AskAngle = ({ c: { s, foe }, said, has }) => (!s.rules.contest || s.over || said.title.includes('wherever you are') || !has(/ (leave|leaving|left|go away|going away|not there|away from|somewhere else|elsewhere|stay there|be there|in another|move on|moved on) /) || !has(/ (money|paid|pay|pays|get|gets|income|earn|earns|dollars?) /) || has(/ (fare|trip|flight|cost|costs|rival|follow) /) ? null
  : askFirstly(said, 'A region pays whoever holds it, wherever that side is: you need not stay there.', askText(`Holding is a matter of influence alone. It ends when ${foe} makes up your lead, not when you travel.`)));

/** "Many regions, or a few good ones?" */
export const askAboutHowManyGood: AskAngle = ({ c: { s }, said, has }) => {
  const { contest, goal } = s.rules; if (s.over || !has(/ (many|more|several|lots|all) /) || !has(/ (few|one|two|fewer|good ones|best ones|strong|safe) /) || !has(/ (regions?|states?|territor\w+) /) || !has(/ (or|than|better) /)) return null;
  if (goal === 'regions') return askFirstly(said, `Many: at the end every region counts the same${contest && contest.star > 1 ? ', the star region, too' : ''}. One more than the other side is enough.`);
  return contest ? askFirstly(said, `Many: each one pays the same ${atlasCash(kernelRise(s.rules, contest.income, s.chapter))} a night, and only the star region double.`, askText('So take first what needs the least influence, and begin with the star region when it is within reach.')) : askFirstly(said, 'Neither pays: holding a region brings nothing in this match.');
};

/** "When should I back a region?" */
export const askAboutWhenBack: AskAngle = ({ c, r, said, has }) => {
  const { s, foe } = c, { contest } = s.rules; if (s.over || r.region !== null || !has(/ when /) || !has(/ (back|backing|invest|stake) /) || !has(/ (should|do i|to|is it|best|good|worth|does it) /) || !has(/ (regions?|states?|it|one|back|backing) /)) return null;
  if (!contest) {
    if (s.rules.goal !== 'regions') return askFirstly(said, 'Never for the money: holding a region brings nothing in this match.');
    const cash = Math.floor(s.sides[0].cash), free = askMapped(s).filter(i => kernelHolder(s, i) !== 0).map(i => ({ i, need: kernelStakeToTake(s, 0, i) })).filter(x => x.need <= cash).sort((a, b) => a.need - b.need);
    return askFirstly(said, `When a stake takes a region, or puts one of yours out of ${foe}’s reach: the larger stake holds it.`, askFacts(free.slice(0, 5).map(x => askRow(atlasRegionName(s, x.i), `${atlasCash(x.need)} would take it${kernelHolder(s, x.i) === 1 ? ` from ${foe}` : ''}`))), askText(`Stakes stay where they are, and ${foe} answers in the evening: what holds on the last day decides.`));
  }
  const push = contest.push, near = askMapped(s).map(i => ({ i, need: askMissing(s, i).hold })).filter(x => x.need > 0 && x.need <= push), names = atlasList(near.slice(0, 4).map(x => atlasRegionName(s, x.i)));
  return askFirstly(said, near.length > 0 ? `When ${push} more make a region yours, or keep it yours. Now that is ${near.length > 4 ? `true of ${near.length} regions, ${names} among them` : names}.` : `When ${push} more make a region yours, or keep it yours. Now no region is that close.`, askText(`Early in a season is best: it then pays you every night until the season turns. Backing where ${foe} cannot catch up anyway is wasted.`));
};

/** "Why can't I back this region?", "can I back a region from far away?", "what is backing?" */
export const askAboutMayBack: AskAngle = ({ c, r, said, has }) => {
  const { s, scene } = c, { contest } = s.rules, region = r.region ?? s.sides[0].region, name = atlasRegionName(s, region); if (s.over || !has(/ (back|backing|stake|staking|hold|take) /)) return null;
  if (has(/ (far away|from (far|here|away|another|elsewhere|anywhere|a distance)|without (being|going|travell?ing|flying)|remotely|distance|not (be )?there) /) && has(/ (can|could|may|must|possible|have to|need to|do i) /)) return askFirstly(said, `You have to be there: ${contest ? 'a region is backed' : 'a stake is placed'} where you stand, so the trip comes first.`);
  if (contest && has(/ what (is|does|are) (a |the )?back(ing)?( mean| do| for)? $| what (is|does) backing (a region|mean|do) | (explain|meaning of) backing /)) { const price = kernelBackingPrice(s, 0); return askFirstly(said, `You ${price > 0 ? `pay ${atlasCash(price)} and an action` : 'give an action, and as this character no money,'} where you stand, and get ${contest.push} influence there.`, askText(`A lead of ${contest.lead} in influence makes a region yours, and it pays you every night.`)); }
  if (!contest || scene.wait !== '' || !has(/ (cannot|can not|ca not|not allowed|unable|not possible|(does|will|wo) not let|greyed|grayed) /) || !has(/ (back|backing) /)) return null;
  const why = region === s.sides[0].region ? kernelRefusal(s, 0, { t: 'back', region }) : `You are in ${atlasRegionName(s, s.sides[0].region)}, and a region is backed where you stand.`;
  return askFirstly(said, why === null ? `You can: ${name} can be backed now.` : askUpper(why));
};

/** "What does backing cost tomorrow?", "why does it cost more than yesterday?" */
export const askAboutBackingPrice: AskAngle = ({ c: { s }, said, has }) => {
  const { contest } = s.rules; if (s.over || !has(/ (back|backing|backed) /) || !has(/ (cost|costs|price|dearer|expensive|cheaper|much|pay) /) || !has(/ (tomorrow|later|next|yesterday|rise|rises|rose|goes up|go up|gone up|more than|change|changes|why|always|wait|every day) /) || has(/ (get back|pay back) /)) return null;
  if (!contest) return askFirstly(said, 'It has no fixed price here: $300 take a free region, any other needs more than the highest stake on it.');
  const now = kernelBackingPrice(s, 0), turn = askFades(s), next = turn === null ? 0 : kernelBackingPrice({ ...s, chapter: s.chapter + 1 }, 0); if (now <= 0) return askFirstly(said, `Never any money for you: the ${s.sides[0].who.name} backs a region for an action alone.`);
  if (has(/ (why|yesterday) /)) return askFirstly(said, s.chapter >= 1 && s.day === s.chapter * 7 + 1 ? `Because a new season began today: with each one backing costs more, now ${atlasCash(now)}.` : `Its price rises only with the season: ${atlasCash(now)} now${turn === null ? ', until the end' : `, ${atlasCash(next)} from day ${turn} on`}.`);
  return askFirstly(said, turn === s.day + 1 ? `${atlasCash(next)}: tomorrow the season turns, and its price rises from ${atlasCash(now)}.` : `${atlasCash(now)}, as today: it only rises when the season turns${turn === null ? ', and that does not happen any more' : `, on day ${turn}, to ${atlasCash(next)}`}.`);
};

/** "Is backing a region better than a challenge?" */
export const askAboutBackOrTry: AskAngle = ({ c, said, has }) => {
  const { s, scene, bet } = c, here = s.sides[0].region, name = atlasRegionName(s, here); if (!atlasByInfluence(s) || s.over || scene.wait !== '' || !has(/ (back|backing) /) || !has(/ (challenges?|sites?|attempts?|trying|try) /) || !has(/ (better|or|than|rather|instead|versus|vs) /)) return null;
  const all = atlasChoices(s, bet, scene.rival), back = all.find(x => x.move.t === 'back'), site = all.find(x => x.move.t === 'challenge'), refused = kernelRefusal(s, 0, { t: 'back', region: here }), tell = (x: NonNullable<typeof back>): string => (x.move.t === 'challenge' ? atlasSiteAs(s.rules.tables.sites[x.move.site].name) : `backing ${name}`);
  if (!back && !site) return askFirstly(said, 'Neither pays now: go where there is more to win.');
  if (!back || !site) return askFirstly(said, `Now ${tell((back ?? site)!)} is better: ${back ? 'no open site here is worth a stake' : refused !== null ? askLower(refused) : `backing ${name} would bring less than it costs`}.`.replace(/\.\.$/, '.'));
  const first = back.rate > site.rate ? back : site, other = first === back ? site : back;
  return askFirstly(said, Math.abs(back.rate - site.rate) < 0.05 * first.rate ? `Here they are worth about the same: ${tell(back)} and ${tell(site)}.` : `Here ${tell(first)} brings more now than ${tell(other)}.`, askFacts([askRow(askUpper(tell(first)), first.text), askRow(askUpper(tell(other)), other.text)]), askText(`Backing is sure and brings ${s.rules.contest!.push} influence; a site can fail, but pays at once and adds 1. Often the best day has both.`));
};

/** "How many businesses can I have?", "can I afford a business?" */
export const askAboutOwning: AskAngle = ({ c: { s, foe }, said, has }) => {
  const { contest } = s.rules, t = s.rules.tables, side = s.sides[0], cash = Math.floor(side.cash); if (s.over || !contest || contest.owners < 1 || !has(/ business(es)? /)) return null;
  const own = t.regions.filter((_, i) => s.owners[i] === 0).length;
  if (has(/ how many /)) return askFirstly(said, `One in every region, and each can be built up to ${contest.owners} steps. You own ${own} now${foe === '' ? '' : `, ${foe} ${t.regions.filter((_, i) => s.owners[i] === 1).length}`}.`);
  if (!has(/ (afford|enough (money|cash)|rich enough) | can i (even |already |still )?(buy|get|pay for) (a|any|one|some) /)) return null;
  const low = askMapped(s).filter(i => s.owners[i] !== 1 && s.levels[i] < contest.owners).map(i => ({ i, price: kernelBusinessPrice(s, i, 0) })).sort((a, b) => a.price - b.price || Number(b.i === side.region) - Number(a.i === side.region))[0]; if (!low) return askFirstly(said, 'There is none left to buy.');
  return askFirstly(said, `${cash >= low.price ? 'You can' : 'Not yet'}: the cheapest, ${t.business[low.i].name} in ${atlasRegionName(s, low.i)}, costs ${atlasCash(low.price)}, and you have ${atlasCash(cash)}.`);
};

// ---- Decisions and events --------------------------------------------------------------------------------------------

const ASK_DECIDES = / (decisions?|decide|decided|choices?|choose|chose|chosen|answer|answers|options?|pick|picked) /;

/** "What did he choose?" */
export const askAboutItsAnswer: AskAngle = side => {
  const { c, said, has } = side, { s, scene, foe } = c; if (!s.rules.contest || !askMeansIt(side) || !has(ASK_DECIDES) || !has(/ (did|has|chose|chosen|decided|picked|was) /) || has(/ (i|we|my|will|would) /)) return null;
  const last = [...scene.past.moves].reverse().find(({ out }) => out.seat === 1 && out.move.t === 'decide'); if (!last || last.out.move.t !== 'decide' || !last.asked) return askFirstly(said, s.asked && s.asked.day === s.day ? `${foe} has not answered yet: it does so in its own turn.` : `${foe} has not answered any decision yet.`);
  return askFirstly(said, `“${atlasOptionName({ ...s, asked: last.asked }, last.out.move.option)}”, on day ${last.day}: ${atlasDecisionName(s, last.asked)}.`);
};

/** "Will he get the same choice?", "how long do I have to decide?", "can I change my decision?" */
export const askAboutAnswering: AskAngle = side => {
  const { c: { s, foe }, said, has } = side; if (!s.rules.contest || s.over || !has(ASK_DECIDES)) return null;
  const open = kernelAsked(s) !== null, next = s.asked && s.asked.day > s.day ? s.asked : null;
  if (has(/ (same|too|also|as well|both) /) && askMeansIt(side)) return askFirstly(said, `The same question on the same day: ${foe} answers for itself, and neither answer blocks the other.`);
  if (has(/ (change|undo|take back|another|differently|revert|again|reverse) /) && has(/ (can|could|may|possible|allowed|still) /)) return askFirstly(said, 'Not once it is given: an answer takes effect at once.');
  if (has(/ (which|what) (option|choice|one|answer|should|would|do) /) || !has(/ (how long|until when|till when|deadline|expires?|wait|tomorrow|later) | (do|must|have to|need to) i .*(decide|answer|choose|pick) .*(today|now|right away|immediately|at once) /)) return null;
  return askFirstly(said, open ? 'Only today: the question is gone when you end the day.' : next ? `The next one comes on day ${next.day}, and it stands for that day only.` : 'A decision stands for one day only, and none is open now.');
};

/** "Which option gives influence?" while a decision is open */
export const askAboutOption: AskAngle = ({ c, r, has }) => {
  const { s, scene } = c, asked = kernelAsked(s); if (!asked || s.sides[0].answer !== undefined || scene.wait !== '' || !has(/ (which|what) (option|choice|answer|one) /)) return null;
  const said = askAbout(c, r, 'facts/decision'), { options } = kernelDecision(asked), pays = has(/ (money|cash|dollars?|most|pays?) /), wins = has(/ influence /); if (!pays && !wins) return null;
  const good = options.map(({ deed }, option) => ({ option, value: wins ? (deed.here ?? 0) + (deed.there ?? 0) : kernelDeedCash(s, deed) })).filter(x => x.value > 0).sort((a, b) => b.value - a.value), names = good.map(x => `“${atlasOptionName(s, x.option)}”`);
  return askFirstly(said, good.length === 0 ? `None of them ${wins ? 'gives influence' : 'brings money'} today.` : wins ? `${atlasList(names)}: ${good.length === 1 ? `it gives you ${good[0].value}` : 'they do'}.` : `${names[0]}: ${atlasCash(good[0].value)} at once.`);
};

/** "Does the event help him, too?", "is there an event tomorrow?", "should I go to the event?" */
export const askAboutEvents: AskAngle = side => {
  const { c, r, said, has } = side, { s, scene, foe } = c; if (s.over || scene.aim?.tour || !has(/ (events?|festival|boom|drought|bleaching|conference|surge|crisis|party) /)) return null;
  const now = s.events.filter(e => e.left > 0), first = now.find(e => e.region === r.region) ?? now[0];
  if (askMeansIt(side) && has(/ (too|also|as well|both|same|help|helps|only|benefit|benefits|get|gets) /) && !has(/ (region|go|goes|going) /)) return askFirstly(said, `For both of you alike: an event changes the same odds, fares and prices for you and for ${foe}.`);
  if (has(/ (tomorrow|next|soon|coming|will|when|later) /) && !has(/ (end|ends|over|stop|last|until|long|go|affect|help) /) && has(/ (is|will|when|there|any|another|new|expect|next) /)) {
    const seen = atlasInSight(s).filter(sky => sky.event !== null && sky.event !== undefined)[0];
    return askFirstly(said, seen ? `One is in sight: ${askEventName(seen.event!)} in ${atlasRegionName(s, seen.event!.region)}, from day ${seen.day}.` : 'Nobody can know: one morning in five a new one begins somewhere.');
  }
  if (!has(/ (go|going|travel|fly|visit|worth|there) /) || !has(/ (should|shall|worth|better|good|smart|to the) /)) return null;
  if (!first) return askRetitled(r.about === 'event' ? said : askAbout(c, r, 'facts/event'), 'There is none to go to: no event is running now.');
  if (r.about === 'go' && r.region === first.region) return null;
  const trip = askAbout(c, { ...r, region: first.region, regions: [first.region] }, 'region/go');
  return { ...trip, blocks: [askText(`${askEventName(first)}, ${atlasRegionName(s, first.region)}: ${askEventDoes(s, first)}. ${first.price.some(factor => factor && factor !== 1) && !first.chance.some(n => n !== 0) ? 'Its price holds everywhere, so nobody has to go there for it.' : 'That is counted here already.'}`), ...trip.blocks] };
};

// ---- Goods, actions and trips ----------------------------------------------------------------------------------------

/** "Is my bag full?" */
export const askAboutRoom: AskAngle = ({ c: { s }, said, has }) => {
  if (s.over || !has(/ (full|space|room|capacity|fit|fits|places?|slots?|carry|limit|how many) /) || !has(/ (bag|bags|inventory|backpack|carry|goods|items|things) /) || !has(/ (full|space|room|capacity|fit|fits|slots?|limit|more|max|maximum|how many|how much) /) || has(/ (trip|find|bring|worth|sell) /)) return null;
  const held = Math.floor(s.sides[0].held), left = KERNEL_SPACE - held;
  if (has(/ (full of|sell|selling|tomorrow|rid) /)) return null;
  if (has(/ (how many|how much|max|maximum|limit|most) /)) return askFirstly(said, `${KERNEL_SPACE} in all: you carry ${held === 0 ? 'nothing' : held} now${held === 0 ? '' : `, so ${left === 0 ? 'nothing more fits' : `${left} more ${left === 1 ? 'fits' : 'fit'}`} in`}.`);
  return left > 0 && held === 0 ? askRetitled(said, `Not full: it is empty, and holds ${KERNEL_SPACE}.`) : askFirstly(said, left <= 0 ? `It is full: all ${KERNEL_SPACE} places are taken.` : `Not full: ${held} of ${KERNEL_SPACE} places are taken, so ${left} more ${left === 1 ? 'fits' : 'fit'} in.`);
};

/** "Why did the price drop after I sold?" */
export const askAboutOversold: AskAngle = ({ c: { s }, said, has }) => (s.over || !has(/ (sold|sell|selling|sale|sales) /) || !has(/ (drop|dropped|drops|fall|fell|falls|falling|down|lower|less|cheaper|sink\w*|sank|worse) /) || !has(/ (why|after|because|when|each|every|more) /) || !has(/ (price|prices|worth|it|value|pays?) /) || has(/ (he|she|it sold|rival) /) ? null
  : askFirstly(said, 'Because you sold: every unit takes 1% off the price of that good, 25% at most.', askText('It wears off again over the next nights. Selling some today and some tomorrow brings a little more than everything at once.')));

/** "What costs an action?", "what does not cost an action?" */
export const askAboutWhatCosts: AskAngle = ({ c: { s }, said, has }) => {
  if (s.over || !s.rules.limited || !has(/ actions? /) || !has(/ (what|which|anything|something|everything) /) || !has(/ (cost|costs|take|takes|need|needs|free|without) /) || has(/ (how much|price|extra|one more|another|more|left|buy|he|she|rival|lose|lost|waste\w*|unused) /)) return null;
  const stride = Boolean(s.sides[0].who.talents.stride), free = `Selling, borrowing and paying back${stride ? ', and your first trip of the day' : ''}`;
  if (has(/ (not|no|without|free) /)) return askFirstly(said, `${free}. Everything else takes one.`);
  return has(/ (what|which) (\w+ )?(costs?|takes?|uses?|needs?) (an |up |one |my )?actions? | (which|what) (moves?|things?) /) ? askFirstly(said, `One each: a site, a trip, buying a good, making something, wages, ${s.rules.contest ? 'backing a region, buying a business' : 'a stake on a region'}.`, askText(`${free} ${stride ? 'take' : 'take'} none.`)) : null;
};

/** "What does one more action cost?", "why is the second so expensive?", "did he buy extra actions?" */
export const askAboutExtraPrice: AskAngle = side => {
  const { c: { s, scene, foe }, said, has } = side; if (s.over || !s.rules.limited || !s.rules.extraAllowed || !has(/ (actions?|one more|extra|move|moves) /)) return null;
  const its = scene.past.moves.filter(({ out }) => out.seat === 1 && out.move.t === 'extra');
  if (askMeansIt(side) && has(new RegExp(` (he|she|it|they|rival|opponent|${foe.toLowerCase()}) (\\w+ ){0,2}(buy|buys|bought|buying|pay|paid|pays|purchase\\w*) `)) && has(/ (extra|more|additional|another) /) && has(/ (did|does|has|have|do|can|will|is|how) /)) return askFirstly(said, its.length === 0 ? `Not so far. It may, at the same price as you.` : `It has: ${atlasMany(its.length, 'extra action')} so far, for ${atlasCash(-atlasSum(its.map(({ out }) => out.cash)))} in all.`, askText(`${foe} pays what you pay, and only buys one when its next move is worth more than that.`));
  if (askMeansIt(side)) return null;
  if (has(/ (why|how come) /) && has(/ (second|third|next|another|more|each|expensive|dear|dearer|cost|costs|much) /)) return askFirstly(said, 'Each further one on the same day costs half as much again, so that money alone cannot buy a whole day.');
  return has(/ (how much|what (does|do|is|will|would)|price|costs?) /) && has(/ (cost|costs|price|pay|much) /) && !has(/ (worth|should|bring|brings) /) ? askFirstly(said, `${atlasCash(kernelExtraPrice(s, 0))} now, and each further one today costs half as much again.`) : null;
};

/** "How many actions does he have?" */
export const askAboutItsActions: AskAngle = side => {
  const { c: { s, foe }, said, has } = side, [mine, its] = s.rules.actions; if (s.over || !s.rules.limited || askSeat(side) !== 1 || !has(/ (actions?|moves?|turns?) /) || !has(/ (how many|number|as many|more|same) /)) return null;
  return askFirstly(said, `${foe} has ${atlasMany(its, 'action')} a day${its === mine ? ', as you have' : `, and you have ${mine}`}${s.rules.extraAllowed ? '; it may buy more, at the same price as you' : ''}.`);
};

/** "Can I fly for free?" */
export const askAboutCheapest: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  const low = askLowFare(s); if (s.over || scene.aim?.tour || !low || low.fare <= 0 || r.region !== null || !has(/ (free|for nothing|without (paying|money)|costs? nothing|gratis) /) || !has(/ (fly|flying|flights?|trips?|travel\w*|go|ticket|fare) /) || has(/ (first|action) /)) return null;
  return askFirstly(said, `Every trip costs money. The cheapest from here goes to ${atlasRegionName(s, low.to)}: ${atlasCash(low.fare)} today.`);
};

/** "Is it far to Darwin?" */
export const askAboutFar: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  const here = s.sides[0].region; if (s.over || scene.aim?.tour || r.region === null || r.region === here || r.regions.length > 1 || !has(/ (far|near|close|nearby|distance|long way) /) || has(/ (so far|by far|too close|how close is) /)) return null;
  return askFirstly(said, `${s.rules.tables.near[here][r.region] ? 'It is next door' : 'It is not next door'}: the trip to ${atlasRegionName(s, r.region)} costs ${askPrice(kernelFare(s, 0, r.region))} and ${atlasActions(s, { t: 'travel', to: r.region })} today.`);
};

/** "How do I get back from Tasmania?" */
export const askAboutWayBack: AskAngle = ({ c: { s, scene }, r, said, has }) => {
  const island = s.rules.tables.regions.indexOf('TAS'), side = s.sides[0]; if (s.over || scene.aim?.tour || island < 0 || new Set(r.regions).size > 1 || (r.site !== null && s.rules.tables.sites[r.site].region !== island) || (r.region !== island && !(side.region === island && r.region === null)) || !has(/ (back|leave|out|away|return|returning|off|from) /) || !has(/ (from|leave|get off|get out|get away|return|go back|get back|come back) /) || !has(/ (how|what|can|cost|costs|way|price|much) /) || has(/ (take|win) .*back | (sites?|open|won|star|influence|should) /)) return null;
  const there: KernelState = { ...s, sides: [{ ...side, region: island }, s.sides[1]] }, fares = askMapped(s).filter(i => i !== island).map(i => kernelFare(there, 0, i)), low = Math.min(...fares), high = Math.max(...fares), price = low === high ? atlasCash(low) : `${atlasCash(low)} to ${atlasCash(high)}`;
  return askFirstly(said, `By a trip to any region: from Tasmania each of them costs ${low === high ? 'the same, ' : ''}${price} today.`, askText(side.region === island ? `You have ${atlasCash(Math.floor(side.cash))}.` : 'Keep that sum in hand when you go there: without it you would have to work or borrow before you can leave.'));
};

/** "Where are the most open sites?" */
export const askAboutMostOpen: AskAngle = ({ c, r, said, has }) => {
  const { s } = c; if (s.over || r.region !== null || !has(/ (most|many|more|lots|plenty) /) || !has(/ (where|which|what|region|state) /) || !has(/ (open|left|available|unplayed) /) || !has(/ (sites?|challenges?|attempts?|things?|places?) /) || has(/ (points?|money|how many) /)) return null;
  if (r.about !== 'open' || r.scope !== 'map') return askAbout(c, { ...r, scope: 'map' }, 'site/open');
  const all = askMapped(s).map(i => ({ i, n: atlasOpen(s, i).length })).sort((a, b) => b.n - a.n || Number(b.i === s.sides[0].region) - Number(a.i === s.sides[0].region)), top = all.filter(x => x.n === all[0].n); if (top[0].n === 0) return null;
  return askFirstly(said, top.length > 3 ? `${atlasList(top.map(x => atlasRegionId(s, x.i)))}: ${top[0].n === 4 ? 'all four sites are' : `${top[0].n} sites are`} open in each.` : `${atlasList(top.map(x => `${atlasRegionName(s, x.i)}${x.i === s.sides[0].region ? ', where you are' : ''}`))}: ${atlasMany(top[0].n, 'open site')}${top.length > 1 ? ' each' : ''}.`);
};

/** "Where is it best for my character?" */
export const askAboutMyGround: AskAngle = ({ c, said, has }) => {
  const { s, bet } = c, t = s.rules.tables, side = s.sides[0]; if (s.over || !has(/ (where|which (region|state|site|sites|kind|place|places)|what (region|state|site|sites|kind)) /) || !has(/ (best|suits?|good|right|fits?|easiest|better|strong\w*|perfect) /) || !has(/ (character|my (type|kind|abilities|ability|skills|stats|strength|strengths)|for (a|an|the) (tourist|businessman|explorer|scientist)|as (a|an|the) (tourist|businessman|explorer|scientist)) /)) return null;
  const kinds = ['physical', 'social', 'wildlife', 'educational'] as const, names = ['strength', 'charisma', 'luck', 'intelligence'], top = [0, 1, 2, 3].sort((a, b) => side.stats[b] - side.stats[a])[0]!, fits = askMapped(s).flatMap(i => atlasOpen(s, i)).filter(k => t.sites[k].type === kinds[top]).map(k => atlasOffer(s, k, bet)).sort((a, b) => b.chance - a.chance), best = fits[0]; if (!best) return null;
  return askFirstly(said, `At ${kinds[top]} sites: ${names[top]} is your best ability. The best odds now: ${t.sites[best.site].name}, ${atlasPercent(best.chance)}.`, askFacts(fits.slice(0, 4).map(offer => askRow(t.sites[offer.site].name, `${atlasRegionName(s, t.sites[offer.site].region)}: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}`))));
};

// ---- The other side --------------------------------------------------------------------------------------------------

/** What a side did on one day, in one line: "won Tour the Blue Mountains, backed Queensland and went to Victoria". */
export function askDayInShort(s: KernelState, moves: readonly KernelPast[], most = 3): string {
  const t = s.rules.tables, tries = moves.flatMap(({ out }) => (out.move.t === 'challenge' ? [{ site: out.move.site, won: out.won === true }] : [])), won = tries.filter(x => x.won), lost = tries.filter(x => !x.won), at = (kind: 'back' | 'stake' | 'invest'): number[] => [...new Set(moves.flatMap(({ out }) => (out.move.t === kind ? [(out.move as { readonly region: number }).region] : [])))], places = (all: readonly number[]): string => (all.length > 2 ? atlasMany(all.length, 'region') : atlasList(all.map(i => atlasRegionName(s, i))));
  const backed = at('back'), staked = at('stake'), bought = at('invest'), trips = moves.flatMap(({ out }) => (out.move.t === 'travel' ? [out.move.to] : [])), parts = [
    won.length === 1 ? `won ${atlasSiteAs(t.sites[won[0].site].name)}` : won.length > 1 ? `won ${won.length} sites` : '', lost.length === 0 ? '' : won.length === 0 && new Set(lost.map(x => x.site)).size === 1 ? `lost ${lost.length === 1 ? '' : lost.length === 2 ? 'twice ' : `${lost.length} times `}at ${atlasSiteAs(t.sites[lost[0].site].name)}` : `lost ${atlasMany(lost.length, 'attempt')}`,
    backed.length > 0 ? `backed ${places(backed)}` : '', staked.length > 0 ? `staked on ${places(staked)}` : '', bought.length > 0 ? `put money into ${bought.length > 1 ? 'businesses' : t.business[bought[0]].name}` : '', trips.length > 0 ? `went to ${atlasRegionName(s, trips[trips.length - 1])}` : '', moves.some(({ out }) => out.move.t === 'work') ? 'worked for wages' : '',
    ...([['sell', 'sold goods'], ['craft', 'made something'], ['buy', 'bought goods'], ['borrow', 'took a loan'], ['repay', 'paid a loan back'], ['decide', 'answered a decision'], ['cashout', 'gave a region up'], ['extra', 'bought an action']] as const).map(([kind, text]) => (moves.some(({ out }) => out.move.t === kind) ? text : ''))
  ].filter(x => x !== '');
  return atlasList(parts.slice(0, most));
}
/** What one side did on a day, or both, in a line that fits the title: as many things as there is room for. */
export function askDaySays(s: KernelState, start: string, sides: readonly (readonly [string, readonly KernelPast[]])[]): string {
  for (let most = 3; ; most--) { const text = `${start}${sides.map(([who, moves]) => `${who} ${askDayInShort(s, moves, most) || 'made no move'}`).join('; ')}.`; if (text.length <= 135 || most === 1) return text; }
}

/** "Where was he yesterday?" */
export const askAboutItsTrips: AskAngle = side => {
  const { c: { s, scene, foe }, r, said, has } = side; if (!askMeansIt(side) || s.over || !has(/ where /) || !has(/ (was|were|did|has|been|went|gone|came from|come from|coming from) /) || has(/ (money|cash|get|earn|win|won) /)) return null;
  const all = scene.past.moves.filter(({ out }) => out.seat === 1), day = r.day ?? all[all.length - 1]?.day; if (day === undefined || !all.some(move => move.day === day)) return null;
  const to = (moves: typeof all): number[] => moves.flatMap(({ out }) => (out.move.t === 'travel' ? [out.move.to] : [])), was = to(all.filter(move => move.day < day)), from = was.length > 0 ? was[was.length - 1] : scene.past.first?.sides[1].region, trips = to(all.filter(move => move.day === day)); if (from === undefined) return null;
  const name = (i: number): string => atlasRegionName(s, i), when = day === s.day - 1 ? 'yesterday' : day === s.day ? 'today' : `on day ${day}`;
  return askFirstly(said, trips.length === 0 ? `In ${name(from)}, all of day ${day}.` : `${askUpper(when)} ${foe} went from ${name(from)} to ${trips.length > 3 ? `${name(trips[0])} and on, ${trips.length} trips in all` : atlasList(trips.map(name)).replace(' and ', ' and then ')}.`);
};

/** "Which sites can he still do?" */
export const askAboutItsSites: AskAngle = side => {
  const { c: { s, foe }, said, has } = side, t = s.rules.tables, its = s.sides[1]; if (!askMeansIt(side) || s.over || has(/ (i|we|my|me) /) || !has(/ (sites?|challenges?|open|closed) /) || !has(/ (which|what|how many|still|left|open|can|could) /) || has(/ (won|win|wins|take|steal|did|lost) /)) return null;
  const open = askMapped(s).map(i => ({ i, n: t.sitesIn[i].filter(k => !its.closed[k]).length })).filter(x => x.n > 0).sort((a, b) => Number(b.i === its.region) - Number(a.i === its.region) || b.n - a.n), all = atlasSum(open.map(x => x.n));
  return askOnly(said, s.rules.contest?.shared ? `The same as you: ${all} sites are open, for both of you.` : `${all} of ${t.sites.length}: only what ${foe} itself has won is closed to it.`, askFacts(open.map(x => askRow(atlasRegionName(s, x.i), `${x.n} open${x.i === its.region ? `; ${foe} is there now` : ''}`))));
};

/** "Does he win more often than me?", "is he better than me?" */
export const askAboutWhoIsBetter: AskAngle = side => {
  const { c: { s, scene, foe }, said, has } = side; if (!askMeansIt(side) || scene.aim || !has(/ than (i|me|mine|my|he|she|him|her|it|you) | (who|which of us) (is|wins|won|has won) /) || !has(/ (better|stronger|weaker|worse|more often|more|smarter|luckier|best) /) || has(/ (money|cash|pay|pays|region|regions|site|move|plan|points?|actions?|influence|character|what|why|how come|how) /)) return null;
  const mine = askTries(scene.past, 0), its = askTries(scene.past, 1), lead = Math.round(atlasLead(s, scene.rival)); if (mine.length === 0 || its.length === 0) return null;
  const share = (tries: readonly AskTry[]): number => tries.filter(x => x.won).length / tries.length, gap = share(its) - share(mine);
  if (has(/ (win|wins|won|succeed\w*|hit|hits|lucky|luckier) /)) return askFirstly(said, `${Math.abs(gap) < 0.03 ? 'You win about equally often' : gap > 0 ? `${foe} wins more often` : 'You win more often'}: ${foe} ${askShareOf(its)}, you ${askShareOf(mine)}.`);
  return askFirstly(said, `${lead === 0 ? 'You are level now' : lead < 0 ? `So far it does better: ${foe} is ${atlasValue(s, -lead)} ahead` : `So far you do better: you are ${atlasValue(s, lead)} ahead`}.`, askFacts([askRow(`${foe}’s attempts`, `${askShareOf(its)} won`), askRow('Yours', `${askShareOf(mine)} won`)]));
};

/** "Can he see my cash?" */
export const askAboutOpenCards: AskAngle = side => {
  const { c: { foe }, said, has } = side; return !askMeansIt(side) || !has(/ (see|sees|know|knows|look|looks|watch|watches) /) || !has(/ (cash|money|goods|bag|inventory|position|where i am|what i have|wins|regions?) /) || has(/ (plans?|questions?|ask|asking|dice|advice|next|future|think|thinking|you) /) ? null
    : askFirstly(said, `It can, as you can see its own: cash, goods, wins and regions are open to both. ${foe} sees neither your plan nor your questions.`);
};

/** "How much is he ahead?" */
export const askAboutGap: AskAngle = side => {
  const { c: { s, scene, foe, alone }, said, has } = side; if (alone || scene.aim || !has(/ (how (much|far|many)|by what|what is the (gap|difference|lead)) /) || !has(/ (ahead|behind|lead|leads|leading|in front|difference|gap|trail\w*) /) || has(/ (influence|need|needs|region|would|until) /)) return null;
  const [mine, its] = ([0, 1] as const).map(seat => Math.floor(kernelGoalValue(s, seat, s.rules.goal))), lead = mine - its; if (scene.wait !== '' && !s.over) return null;
  return askRetitled(said, lead === 0 ? `Nobody is ahead: both have ${atlasValue(s, mine)}.` : `${lead < 0 ? foe : 'You'} ${lead < 0 ? 'leads' : 'lead'} by ${atlasValue(s, Math.abs(lead))}: ${atlasValue(s, Math.max(mine, its))} against ${atlasValue(s, Math.min(mine, its))}.`, askText(said.title));
};

/** "What if he comes here?" */
export const askAboutIfItComes: AskAngle = side => {
  const { c, r, said, has } = side; if (!askMeansIt(side) || c.s.over || c.scene.aim || !has(/ (what|and) (if|when|happens (if|when)|do i do (if|when)) /) || !has(/ (comes?|goes|moves|arrives?|follows?|travels?|flies|gets) /) || !has(/ (here|to me|to my|after me|same|there|where i am) /)) return null;
  const meet = askAbout(c, r, 'explain/meet'); return { ...said, title: meet.title, blocks: [askText(said.title), ...meet.blocks] };
};

/** "Can we both win the same site?" */
export const askAboutSameSite: AskAngle = ({ c: { s, alone }, said, has }) => (alone || s.over || !has(/ (both|same|two of us|also|too) /) || !has(/ (sites?|challenges?|attempts?) /) || !has(/ (win|wins|do|play|try|take|have) /) || !has(/ (can|could|may|do|possible|allowed) /) || has(/ (day|twice|again|season) /) ? null
  : askFirstly(said, s.rules.contest?.shared ? 'Only one of you: whoever wins a site first closes it to both until the season turns.' : 'You can: each side wins a site for itself, once a season.'));

/** "Do I win if he goes broke?" */
export const askAboutIfItIsRuined: AskAngle = side => (!askMeansIt(side) || side.c.s.over || side.c.scene.aim || !side.has(/ (i|we) (\w+ )?(win|won) | (win|won) (then|if|when) /) || !side.has(/ (broke|bankrupt\w*|runs? out|out of money|no money|zero|goes under|ruined) /) ? null
  : askFirstly(side.said, `You do: ${BANKRUPTCY_STREAK_DAYS} nights in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)} end the match for ${side.c.foe}. It has ${atlasCash(Math.floor(side.c.s.sides[1].cash))} now.`));

/** "Why is he taking so long?", "how do I skip his turn?" */
export const askAboutSkipping: AskAngle = side => {
  const { c, said, has } = side; if (c.old || c.s.over || !askMeansIt(side) || !has(/ (skip|skipping|faster|quicker|quick|speed|slow|slowly|long|waiting|wait|hurry|shorten|watch) /) || !has(/ (turns?|moves?|taking|takes|take|play|plays|playing|day|think|thinking|time|wait|waiting) /) || has(/ (how long (does|will) (it|he|she) (hold|stay)|as long as|region|before me|(wait|waits|waiting) for me|must i|for me) /)) return null;
  const why = has(/ (why|how come) /); // "why is it taking so long?"
  return askFirstly(said, why ? 'So that you can follow its moves, one after the other. “Skip” at the bottom shows only the result.' : 'Press “Skip” at the bottom while it plays: then only the result is shown.', askText(`${why ? '' : 'It plays its moves one after the other so that you can follow them. '}The setting “The rival’s turn” makes that quicker for good, or shows only the result every time.`), askDo([askSeek('Rival turn speed', 'Set the speed of its turn')]));
};

// ---- Sites, stakes and chances ---------------------------------------------------------------------------------------

/** "Why is there a cross on Uluru?", "why is Victoria half pink?" */
export const askAboutSignAt: AskAngle = ({ c, r, said, has }) => {
  const { s, foe, alone, scene } = c, t = s.rules.tables, shared = s.rules.contest?.shared === true, turn = askNextSeason(s), again = turn === null ? 'It stays closed until the end.' : `It opens again on day ${turn}.`;
  if (r.site !== null && has(/ (cross|crosses|ticks?|x|mark|marks|marked|ring|rings|circle|faint|gr[ea]y|crossed) /)) {
    const { name } = t.sites[r.site], won = scene.past.winner(r.site, shared ? undefined : 0);
    return askOnly(said, s.sides[0].closed[r.site] ? `${askUpper(askClosedBy(c, r.site))}: ${won?.seat === 1 ? 'a cross marks what ' + foe + ' has won' : 'a tick marks what you have won'}.` : `There is no cross or tick there now: ${name} is open for you, with a dark ring.`, askText(s.sides[0].closed[r.site] ? `${name} is closed${shared ? ' to both of you' : ' to you'} now. ${again}` : `Your odds there: ${atlasPercent(kernelChance(s, 0, r.site))}.`));
  }
  if (alone || r.region === null || has(/ arrows? /) || !has(/ (pink|magenta|purple|red|striped|stripes?|gold|golden|yellow|sand|sandy|beige|colou?r\w*|shaded|hatched|half) /) || !has(/ (why|what|how come|is|are) /) || has(/ (opals?|jewelry|sell|price) /)) return null;
  const holder = kernelHolder(s, r.region), name = atlasRegionName(s, r.region);
  return askOnly(said, holder === 1 ? `Because ${foe} holds ${name}: its regions are striped magenta.` : holder === 0 ? `Because you hold ${name}: your regions are gold.` : `Nobody holds ${name}: such a region stays in the colour of sand.`, askText(`That is the view “Who holds it”. With the filter “${foe}” the magenta stripes show where it is likely to go next instead, and “Best value” colours where your next attempt is worth most.`));
};

/** "What is that pink arrow with 47%?", "why is the arrow so thick?", "where is the arrow coming from?" */
export const askAboutArrows: AskAngle = ({ c: { s, scene, foe, alone }, said, has }) => {
  if (alone || s.over || scene.aim?.tour || !has(/ arrows? /)) return null;
  const from = atlasRegionName(s, s.sides[1].region), rows = scene.heading.length === 0 ? [] : [askFacts(scene.heading.filter(h => h.chance >= 0.05).slice(0, 4).map(h => askRow(atlasRegionName(s, h.region), atlasPercent(h.chance))))], first = has(/ (thick\w*|thin\w*|fat\w*|big\w*|wide\w*|size) /) ? `The thicker an arrow, the likelier ${foe} is to go there next.` : has(/ (from|start|starts|begin|begins|come|coming|comes) /) ? `They start where ${foe} is now, in ${from}, and point to where it may go next.` : /^(Percentages are|I do not find)/.test(said.title) ? `An arrow shows where ${foe} may go next, and its percentage how likely that is.` : null;
  return first === null ? null : askOnly(said, first, ...rows, askText('That is an estimate from what everybody can see: its own plan stays hidden.'));
};

/** "Why was it 60 yesterday and 50 today?" */
export const askAboutThenAndNow: AskAngle = ({ c, r, has }) => {
  const { s, scene, bet } = c, shares = [...` ${r.words} `.matchAll(/ (\d{1,2})(?:%| percent)?(?= )/g)].map(x => Number(x[1])).filter(n => n >= 5), asked = [...shares, ...(r.percent !== null ? [Math.round(r.percent)] : [])]; if (s.over || r.goods.length > 0 || r.good !== null || asked.length === 0 || !has(/ (yesterday|before|last (evening|night|turn|day)|earlier) /) || !has(/ (today|now|this morning) /)) return null;
  if (scene.ahead.chance !== null && asked.includes(Math.round(scene.ahead.chance * 100))) return askAbout(c, r, 'why/chance');
  const site = r.site ?? atlasOpen(s, r.region ?? s.sides[0].region).map(k => atlasOffer(s, k, bet)).find(offer => asked.includes(Math.round(offer.chance * 100)))?.site ?? null;
  return askAbout(c, { ...r, site }, 'site/changed');
};

/** "Why do you want me to leave when there are sites open?" */
export const askAboutLeavingOpen: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, bet } = c, main = askMain(c), here = s.sides[0].region; if (s.over || scene.aim || scene.wait !== '') return null;
  if (main !== null && main.t !== 'travel' && r.about !== 'stay' && r.region === null && has(/ why (should|must|do|would) (i|we|you want me to) (leave|go away|move on|travel|fly) /)) return askAbout(c, r, 'region/stay'); // nobody has to
  if (main?.t !== 'travel' || (r.region !== null && r.region !== main.to && r.region !== here) || !has(/ (why|should|really|how come) /) || !has(/ (leave|leaving|go away|move on|moving on|travel|fly) /) || !has(/ (open|left|still|unplayed|sites?|challenges?) /)) return null;
  const at = (region: number): { readonly n: number; readonly most: number } => { const all = atlasOpen(s, region).map(site => atlasOffer(s, site, bet)); return { n: all.length, most: Math.max(0, ...all.map(offer => offer.worth)) }; }, now = at(here), then = at(main.to), name = atlasRegionName(s, main.to); if (now.n === 0 || then.n === 0) return null;
  const more = then.n > now.n, tell = (n: number): string => (s.rules.goal === 'challenges' ? `${atlasTenths(n)} points` : atlasPlus(n));
  return askFirstly(said, `${more ? `Because ${name} has more: ${atlasMany(then.n, 'open site')} against ${now.n} here` : `Because ${name} is better now`}${then.most > now.most ? `, the best worth ${tell(then.most)} instead of ${tell(now.most)}` : ''}.`, askText(`What is open here ${s.rules.contest?.shared ? `stays open until ${scene.rival} wins it or the season turns` : 'stays open for you until the season turns'}: you can come back for it.`));
};

/** "How do I protect my lead?" */
export const askAboutProtecting: AskAngle = ({ c, said, has }) => {
  const { s, scene, foe, alone } = c; if (alone || s.over || scene.aim || s.rules.goal === 'regions' || !has(/ (protect|defend|keep|hold|secure|guard|stay) /) || !has(/ (lead|advantage|ahead|in front|first place|winning) /) || !has(/ (how|what|should|can) /)) return null;
  const own = scene.ahead.chance, shy = scene.foresee(s, ASK_SHY).chance, lead = atlasLead(s, scene.rival); if (own === null || shy === null) return null;
  if (lead <= 0) return askFirstly(said, `There is none to protect: ${foe} is ahead by ${atlasValue(s, Math.round(-lead))}.`);
  const small = Math.round((shy - own) * 100), idle = askIdle(c).chance;
  return askFirstly(said, small <= -2 ? `By playing on: small stakes would lower your win chance from ${atlasPercent(own)} to ${atlasPercent(shy)}.` : small >= 2 ? `With small stakes: they raise your win chance from ${atlasPercent(own)} to ${atlasPercent(shy)}.` : `By playing on as before: smaller stakes would not change your ${atlasPercent(own)}.`,
    ...(idle === null ? [] : [askText(`Doing nothing any more would leave you ${atlasPercent(idle)}.`)]), ...(s.rules.contest ? [askText(`Look after your regions, too: they pay every night. “How safe are my regions?” tells which one ${foe} can take next.`)] : []));
};

/** "Why can't I bet more?" */
export const askAboutBetMore: AskAngle = ({ c, r, said, has }) => {
  const { s } = c, cash = Math.floor(s.sides[0].cash); if (s.over || !has(/ (bet|betting|stake|staking|wager|put|risk) /) || !has(/ (more|higher|bigger|larger|over|above) /) || !has(/ (cannot|can not|ca not|not (let|allow\w*|possible)|limit|limited|only) /) || has(/ (region|regions) /)) return null;
  if (r.about !== 'max') return askAbout(c, r, 'site/max');
  const high = Math.max(...s.rules.tables.sites.map((_, k) => kernelStakeLimit(s, 0, k)));
  return askFirstly(said, cash < high ? `You can stake no more than you have: ${atlasCash(cash)}.` : `The rules set a limit: ${atlasCash(high)} on one attempt${s.rules.contest ? ' in this season' : ''}.`, ...(s.rules.contest && askFades(s) !== null ? [askText('It rises with every season.')] : []));
};

/** "Why are the odds better in Queensland today?" */
export const askAboutChangedOdds: AskAngle = ({ c, r, has }) => (c.s.over || !has(/ (why|how come|what (has |is )?(changed|different)) /) || !has(/ (today|now|suddenly|yesterday|this morning|all of a sudden) /) || !has(/ (odds|chances?|percent\w*|easier|harder) /) || !has(/ (better|worse|higher|lower|up|down|dropped|drop|changed?|different|risen|rose|fallen|fell|easier|harder) /) || has(/ (my|our|win) chances? | to win /) ? null : askAbout(c, r, 'site/changed'));

/** "How many points do I need to win?" */
export const askAboutNeeding: AskAngle = ({ c, r, said, has }) => {
  const { goal } = c.s.rules; if (c.s.over || c.scene.aim || !has(/ (how many|how much) .*(need|needs|must|required|takes|take) .*(win|beat|ahead|first|finish|end) | (need|needs|enough) to win /) || has(/ (influence|action|actions|region is|per|site|challenge) /)) return null;
  const need = r.about === 'need', all = need ? said : askAbout(c, r, 'standing/need'), other = (has(/ (regions?|states?) /) && goal !== 'regions') || (has(/ points? /) && goal !== 'challenges') || (has(/ (money|cash|dollars?) /) && (goal === 'regions' || goal === 'challenges')); // what somebody asks for need not be what counts
  return other ? askFirstly(all, `None: this match counts ${atlasGoalWords(c.s)}.`) : need ? null : all;
};

/** "Should I bet the maximum?" */
export const askAboutMaximum: AskAngle = ({ c, r, said, has }) => {
  const { s, bet, scene } = c, site = askSite(c, r), t = s.rules.tables; if (s.over || scene.wait !== '' || site === null || s.sides[0].closed[site] || r.amounts.length > 0 || !has(/ (max|maximum|highest|biggest|most|full|limit|as much as (i can|possible)) /) || !has(/ (should|shall|always|good idea|smart|wise|better|sensible|worth|dare) /) || !has(/ (bet|betting|stake|staking|wager|risk|put|go) /)) return null;
  if (r.about !== 'stake') return askAbout(c, r, 'site/stake');
  const offer = atlasOffer(s, site, bet), most = Math.min(kernelStakeLimit(s, 0, site), Math.floor(s.sides[0].cash)), { name } = t.sites[site];
  return askRetitled(said, offer.move.stake >= most ? `Here it is right: ${atlasCash(offer.move.stake)} on ${name}.` : `Not here: ${atlasCash(offer.move.stake)} on ${name} is enough, of ${atlasCash(most)} at most.`);
};

/** "Is it better to bet small twice?" */
export const askAboutHalves: AskAngle = ({ c: { s }, r, said, has }) => (s.over || r.sites.length > 1 || r.amounts.length > 1 || !has(/ (twice|two times|2 times|two|2) /) || !has(/ (small|smaller|half|halves|less|little|lower) /) || !has(/ (bets?|stakes?|staking|betting|wagers?|risk|put) /) || !has(/ (better|or|should|smarter|safer|instead|than|good|wiser) /) ? null
  : askFirstly(said, 'Rather one full stake: two small ones take two actions, and a win closes the site after the first.', askText('Two small stakes at two different sites are another matter: on average they bring the same as one large stake, and go up and down less.')));

/** "Should I try again?" when there is nothing to try again */
export const askAboutTryAgain: AskAngle = ({ c, r, said, has }) => {
  const { s, scene, best } = c, side = s.sides[0]; if (s.over || scene.wait !== '' || r.site !== null || !has(/ (should|shall|worth|better|good idea|would you|do i) /)) return null;
  const lost = [...askTries(scene.past, 0)].reverse().find(x => !x.won), shut = lost && side.closed[lost.site] ? lost : null; if (lost && !shut) return null;
  const button = best ? [askButton(c, best)] : [];
  return { ...said, title: shut ? `Not possible: ${atlasSiteAs(s.rules.tables.sites[shut.site].name)} is closed now, ${askClosedBy(c, shut.site)}.` : 'There is nothing to try again: you have not lost an attempt yet.', blocks: [...(button.length > 0 ? [askText('This is what I would do now:'), askDo(button)] : []), askText(said.title), ...said.blocks], offers: [...button, ...(said.offers ?? [])] };
};

/** "What are my chances?" */
export const askAboutMyChances: AskAngle = ({ c: { s, scene, alone }, r, said, has }) => {
  const { chance } = scene.ahead; return alone || s.over || chance === null || r.site !== null || r.region !== null || r.percent !== null || !has(/ (my|our) (\w+ )?chances? | chances? (do i have|have i got|of winning|to win) | how likely (am i|is it that i) /) || has(/ (here|site|sites|challenge|attempt|this|that|there|region|works?|odds) /) ? null
    : askFirstly(said, `${askUpper(atlasChance(chance))} to win the match, as things stand.`);
};

/** "When did I lose the lead?" */
export const askAboutLostLead: AskAngle = ({ c: { s, scene, foe, alone }, said, has }) => {
  const then = has(/ (was|were) (still )?(ahead|in front|leading|winning) /) && has(/ (what happened|how come|why am i|and now|but now|then) /); if (alone || scene.aim || (!then && !has(/ (when|which day|what day|since when|what turn) /)) || !has(/ (lose|lost|losing|behind|overtak\w*|overtook|pass|passed|fall|fell|fallen|took|take|get|got|gained?) /) && !then || !then && !has(/ (lead|ahead|behind|overtak\w*|overtook|passed) /) || has(/ (region|influence|will|would|can) /)) return null;
  const leads = scene.past.values.map(([mine, its]) => mine - its), now = Math.round(atlasLead(s, scene.rival)), about = (n: number): string => atlasValue(s, Math.round(Math.abs(n))); if (leads.length < 2) return null;
  let last = -1, level = -1; leads.forEach((lead, i) => { if (now >= 0 ? lead < 0 : lead > 0) last = i; if (lead >= 0) level = i; });
  if (now >= 0) return askFirstly(said, last < 0 ? `You have not lost it: you have never been behind${now > 0 ? `, and lead by ${about(now)} now` : ''}.` : now === 0 ? 'You are level now, so nobody has the lead.' : `You have it: since ${last + 2 > s.day ? 'today' : `day ${last + 2}`}, and by ${about(now)} now.`);
  return askFirstly(said, last < 0 ? `You have never had it: ${foe} has led ${level < 0 ? 'from the first day on' : `since day ${Math.min(s.day, level + 2)}`}, by ${about(now)} now.` : `On day ${last + 1}: that morning you were still ahead, by ${about(leads[last])}. Now ${foe} leads by ${about(now)}.`);
};

// ---- Advice, the match and the adviser itself ------------------------------------------------------------------------

/** "What happens on the last day?" */
export const askAboutTheEnd: AskAngle = ({ c, r, said, has }) => {
  const { s, alone, foe, scene } = c, last = s.rules.totalDays - 1; if (s.over || scene.aim || !has(/ (last|final) (day|turn|evening|night) /) || !has(/ (what|how) /) || !has(/ (happens?|goes|is|works?|does|like) /) || has(/ (should|do i|sell|loan|rival|he|she|it) /)) return null;
  return askFirstly(r.about === 'last' ? said : askAbout(c, r, 'plan/last'), `Day ${last} is played like any other. Then comes one last night, and whoever has more ${s.rules.goal === 'regions' ? 'regions' : atlasGoalWords(s)} ${alone ? 'counts' : `wins, you or ${foe}`}.`);
};

/** "How much money will I have in five days?" in a match that counts something else */
export const askAboutMoneyLater: AskAngle = ({ c: { s, scene }, said, has }) => (s.over || scene.aim || askCountsMoney(s) || !has(/ (money|cash|dollars?|rich) /) ? null
  : askFirstly(said, `I only look ahead for ${s.rules.goal === 'regions' ? 'regions' : 'points'}: they decide this match, money does not. You have ${atlasCash(Math.floor(s.sides[0].cash))} now.`));

/** "Is today a good day to risk something?" */
export const askAboutRiskToday: AskAngle = ({ c, r, has }) => (c.s.over || c.scene.wait !== '' || !has(/ (risk|risks|risky|gamble|gambling|risking|dare|daring) /) || !has(/ (today|now|good day|good time|moment|right day) /) || r.site !== null || r.amounts.length > 0 ? null : askAbout(c, r, 'recover/risk'));

/** "Do you cheat?" */
export const askAboutHonesty: AskAngle = ({ c, said, has }) => (!has(/ (cheat|cheating|cheats|honest|hidden|secret|secretly|peek|insider) /) || !has(/ (you|your) /) || has(/ (rival|he|she|it|they|opponent) /) || (!c.alone && has(new RegExp(` ${c.foe.toLowerCase()} `))) ? null
  : askFirstly(said, 'I do not: I see what the map shows you, and nobody sees the dice before they fall.'));

/** "Which skill should I take?" */
export const askAboutSkills: AskAngle = ({ c: { s }, has }) => (s.over || !has(/ (skills?|abilit(y|ies)|perks?|stats?|attributes?|upgrades?) /) || !has(/ (which|what|choose|pick|take|level|improve|upgrade|raise|train|learn) /) || !has(/ (should|choose|pick|take|upgrade|raise|train|learn|improve|unlock) /) || has(/ (second try|today|use|using|business|equipment|gear) /) ? null
  : { title: 'There is nothing to choose: every level raises all four abilities by 1.', blocks: [askText(`You are at level ${s.sides[0].level}, with ${atlasMany(Math.max(1, Math.ceil(s.sides[0].level * 100 - s.sides[0].xp)), 'point')} of experience to the next one. A won site brings 20 for each step of its difficulty.`)], next: ['What is my character good at?', 'Which site is best?', 'What should I do now?'] });

/** "Does it matter where I am at the end of the day?" */
export const askAboutEvenings: AskAngle = ({ c: { s, foe, alone }, said, has }) => (s.over || !has(/ (matter|matters|important|difference|better|count|counts) /) || !has(/ (where|which region|what region|region i am|place i am) /) || !has(/ (night|evening|overnight|end (of )?(the|my|a) (day|turn)|sleep|end up|at the end) /) || has(/ (match|last day|win) /) ? null
  : askOnly(said, 'Only for tomorrow: you wake up where you end the day, and begin with the sites there.', askText(`The night itself is the same everywhere: ${s.rules.contest ? 'a region pays its holder wherever that side is' : 'no region pays anything overnight'}, and nothing is lost by where you sleep.${alone ? '' : ` ${foe} may come to the same region, or go elsewhere: it decides that for itself.`}`)));

/** "Do prices go up at the weekend?" */
export const askAboutWeekdays: AskAngle = ({ c: { s }, said, has }) => (has(/ (weekends?|weekdays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|holidays?) /) ? askFirstly(said, `There are no weekdays here, only day 1 to ${s.rules.totalDays - 1} and the four seasons.`, askText('Prices follow the market, the season and what is going on; the market takes a new direction every three days.')) : null);

/** "How much would I have without the loan?" */
export const askAboutNoLoan: AskAngle = ({ c: { s, scene }, said, has }) => {
  if (!has(/ without (the|my|a|any|this|that|these|those) loans? | if i had not (borrowed|taken) | had i not borrowed /) || !has(/ (how much|what|would|where) /)) return null;
  const moved = atlasSum(scene.past.moves.filter(({ out }) => out.seat === 0 && (out.move.t === 'borrow' || out.move.t === 'repay')).map(({ out }) => out.cash)), interest = atlasSum(scene.past.nights.map(night => night.sides[0].interest)), cash = Math.floor(s.sides[0].cash); if (!scene.past.moves.some(({ out }) => out.seat === 0 && out.move.t === 'borrow')) return askFirstly(said, `The same ${atlasCash(cash)}: you have not borrowed anything.`);
  const plain = cash - moved + interest;
  return askFirstly(said, `${plain >= 0 ? atlasCash(plain) : 'Less than nothing'}, if everything else had gone the same way. You have ${atlasCash(cash)}.`, askFacts([askRow('Borrowed, less what you paid back', atlasCash(moved)), askRow('Interest so far', atlasCash(interest))]), askText('What you won with that money is not taken off here: nobody can say what you would have done without it.'));
};

/** "How do I make it easier?" */
export const askAboutEasier: AskAngle = ({ c, r, has }) => (has(/ (make|get|have|set|want|turn) .*(easier|harder|less hard|more difficult|less difficult|simpler) /) && !has(/ (site|sites|challenge|odds|attempt|region|text|read|explain|say|question|answer) /) ? askAbout(c, r, 'facts/difficulty') : null);

/** "How much can you spend?" */
export const askAboutPilotPurse: AskAngle = ({ c, r, has }) => (!c.old && !c.s.over && has(/ (can|may|could|will|are|do|would) (you|the copilot|the pilot) (\w+ )?(spend|use|allowed|pay|cost|take|risk|stake) /) && has(/ (how much|money|cash|limit|all|everything) /) ? askAbout(c, r, 'handover/limits') : null);

/** "Do you know the future?" */
export const askAboutFuture: AskAngle = ({ said, has }) => (has(/ (future|dice|rolls?|outcomes?|what (will|is going to) happen|results? before|in advance|beforehand) /) && has(/ (you|adviser|advisor) /) && has(/ (know|see|tell|predict|sure|look) /) && !has(/ (rival|he|she|site|weather|price|forecast) /) ? askFirstly(said, 'I do not: the dice fall when a move is made, and nobody sees them before.', askText('I work out what is likely: odds, averages and what both sides may do from here. That is a forecast, not a promise.')) : null);

/** "What can I ask you?" */
export const askAboutAsking: AskAngle = ({ c: { alone, foe }, said, has }) => (!has(/ (what|which|how) .*(ask|say|questions?|type|write|talk) .*(you|here|adviser|advisor|this) | (what|which) (questions|things) (can|may|could) /) || has(/ (he|she|rival|decide|decision) /) ? null
  : askOnly(said, 'Anything about this match and its rules, in your own words.', askText(`What to do next and why, what a move would bring or cost, ${alone ? '' : `what ${foe} is up to, `}how a rule works, what has happened so far, or what a number on the screen means. You can also tell me to do something: “travel to Victoria”, “play my turn”.`)));
