// <imports> written by `npm run imports`: do not edit this block
import { type AtlasAdviser, type AtlasBlock, type AtlasMove } from '../../atlas/types';
import { type KernelMove } from '../../kernel/play';
import { atlasStakes } from '../play/atlas-quotes';
import { type AtlasScene } from '../play/atlas-view';
import { type AskKind, type AskRequest } from './ask-request';
import { askOffers, type AskReply, type AskSaid, type AskTable, askText } from './ask-parts';
import { askSayBecause, askSayCompare, askSayDo, askSayLoan, askSayMove, askSayOthers, askSayPick, askSayPlan, askSayRecover, askSayWhatIf } from './ask-moves';
import { askSayHandover } from './ask-handover';
import { askSayLast, askSayMoney, askSayRival, askSayStanding, askSayWhy } from './ask-match';
import { askSayGoods, askSayRegion, askSaySite } from './ask-map';
import { askExplain, askSayChat, askSayFacts, askSayUnknown, askStandsFor } from './ask-rules';
import { askInShort } from './ask-screen';
import { askAimed } from './ask-aim';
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
/** A match with goals of its own answers some questions in its own way. */
const askTold = (c: AskTable, r: AskRequest): AskSaid => askAimed(c, r) ?? ASK_SPEAKERS[r.kind](c, r);
/** What can still be answered when the match is over. */
const ASK_AFTER: ReadonlySet<AskKind> = new Set<AskKind>(['standing', 'why', 'money', 'rival', 'last', 'facts', 'explain', 'because', 'chat', 'unknown']);
/** And what can although its kind cannot: it speaks of places, goods and rules, not of a move. */
const ASK_ALSO_AFTER: ReadonlySet<string> = new Set(['site/story', 'site/points', 'site/both', 'goods/find', 'goods/sold']);
/** What cannot, although its kind can: it speaks of moves that nobody makes any more. */
const ASK_ONLY_BEFORE: ReadonlySet<string> = new Set(['rival/next', 'rival/follow', 'rival/site', 'rival/threat', 'because/', 'because/sure', 'because/not', 'facts/worst', 'facts/broke', 'facts/actions', 'facts/weather', 'facts/tomorrow', 'facts/season', 'standing/need', 'standing/good', 'standing/when', 'why/problem', 'why/chance', 'last/night', 'rival/why', 'explain/order']);
/** Questions about a move of the player's own: they wait until it is the player's turn. */
const ASK_NEEDS_TURN = /^(What should I (do now|buy|spend)|What else could I do|Where should I go|What is the safest option|Is anything still|What happens if (I lose|I do nothing)|Could I still win after|Should I |How do I get more money fast|How sure are you|How much should I stake|Is my plan any good|Why\?)/;
const ASK_MEANWHILE: readonly (readonly [topic: string, question: string])[] = [['standing/', 'Am I winning?'], ['compare/plans', 'Which plan is best?'], ['last/', 'What just happened?']];
/** What is worth asking then: questions of an answer that still make sense, and those that always do, with their topics. */
const ASK_STILL = /^(Why did I|Where did my money|Was I unlucky|What were my mistakes|What just happened|How does .+ earn|How much money does|Does .+ cheat|Which character|Is my character|How do I start|How do I save|How do masteries|Who wins if|When was I furthest ahead|Was it right to sell|What is .+ in real life|Who am I playing against|What is my best result|Where can I see what happened|Can I play alone|How do I load|What does the (chart|Plan tab) show)/;
const ASK_AT_THE_END: readonly (readonly [topic: string, question: string])[] = [['why/luck', 'Was I unlucky?'], ['why/mistake', 'What were my mistakes?'], ['money/', 'Where did my money go?'], ['facts/new', 'How do I start a new match?']];

/** Parts of a conversation, orders and offers: as a second meaning they are a question to press, not a sentence. */
const ASK_ONLY_WHOLE = /^(do|pick|handover|chat|because|others)\/|^(because|others|pick)$|^compare\/(moves|own)$/;
/** What else a question can mean, answered in one sentence. */
function askAlso(c: AskTable, topic: string, question: string, r: AskRequest): AtlasBlock[] {
  if (ASK_ONLY_WHOLE.test(topic)) return [];
  const [kind, about = ''] = topic.split('/') as [AskKind, string?];
  return [askText(`If you meant “${question}” ${askTold(c, { ...r, kind, about, options: [], maybe: [] }).title}`)];
}

/** The moves on the screen when no typed question is open: those in the open answer, or the adviser's own. */
export function askOffered(adviser: AtlasAdviser, best: AtlasMove | null): readonly AtlasMove[] {
  const inside = (adviser.answer?.blocks ?? []).flatMap(block => (block.kind === 'moves' ? [...block.rows] : block.kind === 'facts' ? askOffers(block.rows) : []));
  return inside.length > 0 ? inside : best ? [best] : [];
}

/** Answers a request about this match. `offered` = the moves of the answer before. */
export function askAnswer(scene: AtlasScene, request: AskRequest, best: KernelMove | null, offered: readonly AtlasMove[] = [], old = false): AskReply {
  const { s, rival } = scene, c: AskTable = { scene, s, bet: atlasStakes(s, scene.stake).bet, best, alone: rival === '', own: scene.ahead.chance === null, foe: rival || 'the other side', offered, old };
  const asked = `${request.kind}/${request.about}`, late = s.over !== null && (!(ASK_AFTER.has(request.kind) || ASK_ALSO_AFTER.has(asked)) || ASK_ONLY_BEFORE.has(asked));
  const said = late ? askTold(c, { ...request, kind: 'standing', about: '' }) : asked === 'chat/again' && request.of ? askInShort(c, askAnswer(scene, request.of, best, offered, old)) : askTold(c, request);
  // A question that can mean two things: the other one is answered in one sentence, and its whole answer is a press away.
  const others = request.kind === 'unknown' || late ? [] : (request.maybe ?? []).flatMap(topic => { const question = askStandsFor(c, topic, request); return question === null ? [] : [{ topic, question }]; }), other = others.map(({ question }) => question);
  const topic = late ? 'standing/' : asked, why = s.over && !c.alone && topic !== 'why/' ? [`Why did I ${s.over.winner === 0 ? 'win' : 'lose'}?`] : [], next = s.over === null ? said.next ?? [] : [...(said.next ?? []).filter(question => ASK_STILL.test(question)), ...why, ...ASK_AT_THE_END.filter(([about]) => about !== topic).map(([, question]) => question)];
  const left = s.rules.totalDays - s.day, five = 'What is the plan for the next five days?', fits = next.map(question => (question === five && left < 5 ? (left > 1 ? 'What is the plan until the end?' : 'How much will I have at the end?') : question)), now = scene.wait === '' || s.over ? fits : [...fits.filter(question => !ASK_NEEDS_TURN.test(question)), ...ASK_MEANWHILE.filter(([about]) => about !== topic).map(([, question]) => question)];
  return { title: said.title, blocks: [...said.blocks, ...others.flatMap(({ topic, question }) => askAlso(c, topic, question, request))], offers: said.offers ?? [], next: [...new Set([...other, ...now])].filter(question => question !== askStandsFor(c, topic, request)).slice(0, 3) }; // the question just answered is not offered again
}
