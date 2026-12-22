// <imports> written by `npm run imports`: do not edit this block
import { type AtlasAdviser, type AtlasMove } from '../../atlas/types';
import { type KernelMove } from '../../kernel/play';
import { atlasStakes } from '../play/atlas-quotes';
import { type AtlasScene } from '../play/atlas-view';
import { type AskKind, type AskRequest } from './ask-request';
import { askOffers, type AskReply, type AskSaid, type AskTable, askText } from './ask-parts';
import { askSayBecause, askSayCompare, askSayDo, askSayHandover, askSayLoan, askSayMove, askSayOthers, askSayPick, askSayPlan, askSayRecover, askSayWhatIf } from './ask-moves';
import { askSayLast, askSayMoney, askSayRival, askSayStanding, askSayWhy } from './ask-match';
import { askSayGoods, askSayRegion, askSaySite } from './ask-map';
import { askExplain, askSayChat, askSayFacts, askSayUnknown, askStandsFor } from './ask-rules';
// </imports>
// ============================================================================
// ASK: WHO ANSWERS WHAT
// ============================================================================
// Every number in an answer comes from the shared rulebook, the journal of the match or the one forecast. Nothing here
// changes the match, uses its dice or knows what is still hidden.
// ============================================================================

const ASK_SPEAKERS: Readonly<Record<AskKind, (c: AskTable, r: AskRequest) => AskSaid>> = {
  move: askSayMove, do: askSayDo, others: askSayOthers, pick: askSayPick, because: askSayBecause, whatif: askSayWhatIf, compare: askSayCompare, plan: askSayPlan, recover: askSayRecover, loan: askSayLoan, handover: askSayHandover,
  standing: askSayStanding, why: askSayWhy, money: askSayMoney, last: askSayLast, rival: askSayRival, region: askSayRegion, site: askSaySite, goods: askSayGoods,
  facts: askSayFacts, explain: (c, r) => askExplain(c, r.about, r), chat: askSayChat, unknown: askSayUnknown
};
/** What can still be answered when the match is over. */
const ASK_AFTER: ReadonlySet<AskKind> = new Set<AskKind>(['standing', 'why', 'money', 'rival', 'last', 'facts', 'explain', 'because', 'chat', 'unknown']);
/** And what cannot, although its kind can: it speaks of moves that nobody makes any more. */
const ASK_ONLY_BEFORE: ReadonlySet<string> = new Set(['rival/next', 'rival/follow', 'rival/site', 'rival/threat', 'because/', 'because/sure', 'because/not', 'facts/worst', 'facts/broke', 'facts/actions', 'facts/weather', 'facts/tomorrow', 'facts/season', 'standing/need', 'standing/good', 'why/problem']);
/** Questions about a move of the player's own: they wait until it is the player's turn. */
const ASK_NEEDS_TURN = /^(What should I (do now|buy|spend)|What else could I do|Where should I go|What is the safest option|Is anything still|What happens if (I lose|I do nothing)|Could I still win after|Should I |How do I get more money fast|How sure are you|How much should I stake|Why\?)/;
const ASK_MEANWHILE: readonly (readonly [topic: string, question: string])[] = [['standing/', 'Am I winning?'], ['compare/plans', 'Which plan is best?'], ['last/', 'What just happened?']];
/** What is worth asking then: questions of an answer that still make sense, and those that always do, with their topics. */
const ASK_STILL = /^(Why did I|Where did my money|Was I unlucky|What were my mistakes|What just happened|How does .+ earn|How much money does|Does .+ cheat|Which character|Is my character|How do I start|How do I save|How do masteries|Who wins if)/;
const ASK_AT_THE_END: readonly (readonly [topic: string, question: string])[] = [['why/luck', 'Was I unlucky?'], ['why/mistake', 'What were my mistakes?'], ['money/', 'Where did my money go?'], ['facts/new', 'How do I start a new match?']];

/** The moves on the screen when no typed question is open: those in the open answer, or the adviser's own. */
export function askOffered(adviser: AtlasAdviser, best: AtlasMove | null): readonly AtlasMove[] {
  const inside = (adviser.answer?.blocks ?? []).flatMap(block => (block.kind === 'moves' ? [...block.rows] : block.kind === 'facts' ? askOffers(block.rows) : []));
  return inside.length > 0 ? inside : best ? [best] : [];
}

/** Answers a request about this match. `offered` = the moves of the answer before. */
export function askAnswer(scene: AtlasScene, request: AskRequest, best: KernelMove | null, offered: readonly AtlasMove[] = [], old = false): AskReply {
  const { s, rival } = scene, c: AskTable = { scene, s, bet: atlasStakes(s, scene.stake).bet, best, alone: rival === '', foe: rival || 'the other side', offered, old };
  const late = s.over !== null && (!ASK_AFTER.has(request.kind) || ASK_ONLY_BEFORE.has(`${request.kind}/${request.about}`)), said = late ? askSayStanding(c, { ...request, about: '' }) : ASK_SPEAKERS[request.kind](c, request);
  // A question that can mean two things: the other one is a press away.
  const other = request.kind === 'unknown' || late ? [] : (request.maybe ?? []).map(topic => askStandsFor(c, topic, request)).filter((text): text is string => text !== null), doubt = request.doubtful === true && other.length > 0;
  const topic = `${late ? 'standing' : request.kind}/${late ? '' : request.about}`, why = s.over && !c.alone && topic !== 'why/' ? [`Why did I ${s.over.winner === 0 ? 'win' : 'lose'}?`] : [], next = s.over === null ? said.next ?? [] : [...(said.next ?? []).filter(question => ASK_STILL.test(question)), ...why, ...ASK_AT_THE_END.filter(([about]) => about !== topic).map(([, question]) => question)];
  const left = s.rules.totalDays - s.day, five = 'What is the plan for the next five days?', fits = next.map(question => (question === five && left < 5 ? (left > 1 ? 'What is the plan until the end?' : 'How much will I have at the end?') : question)), now = scene.wait === '' || s.over ? fits : [...fits.filter(question => !ASK_NEEDS_TURN.test(question)), ...ASK_MEANWHILE.filter(([about]) => about !== topic).map(([, question]) => question)];
  return { title: said.title, blocks: doubt ? [...said.blocks, askText('Not what you meant? Try one of the questions below.')] : said.blocks, offers: said.offers ?? [], next: [...new Set([...other, ...now])].slice(0, 3) };
}
