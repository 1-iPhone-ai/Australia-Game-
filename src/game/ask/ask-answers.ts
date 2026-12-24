// <imports> written by `npm run imports`: do not edit this block
import { type AtlasAdviser, type AtlasBlock, type AtlasMove } from '../../atlas/types';
import { type KernelMove } from '../../kernel/play';
import { atlasStakes } from '../play/atlas-quotes';
import { type AtlasScene } from '../play/atlas-view';
import { type AskKind, type AskRequest } from './ask-request';
import { askHead, askOffers, type AskReply, type AskSaid, type AskTable, askText } from './ask-parts';
import { askSayBecause, askSayCompare, askSayDo, askSayLoan, askSayMove, askSayOthers, askSayPick, askSayPlan, askSayRecover, askSayWhatIf } from './ask-moves';
import { askSayHandover } from './ask-handover';
import { askSayLast, askSayMoney, askSayRival, askSayStanding, askSayWhy } from './ask-match';
import { askSayGoods, askSayRegion, askSaySite } from './ask-map';
import { askExplain, askSayChat, askSayFacts, askSayUnknown, askStandsFor } from './ask-rules';
import { askInShort } from './ask-screen';
import { askGlance } from './ask-glance';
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
const ASK_ALSO_AFTER: ReadonlySet<string> = new Set(['site/story', 'site/points', 'goods/find', 'goods/sold', 'region/since', 'handover/why']);
/** What cannot, although its kind can: it speaks of moves that nobody makes any more. */
const ASK_ONLY_BEFORE: ReadonlySet<string> = new Set(['rival/next', 'rival/follow', 'rival/site', 'rival/threat', 'because/', 'because/sure', 'because/not', 'facts/worst', 'facts/broke', 'facts/actions', 'facts/weather', 'facts/tomorrow', 'facts/season', 'standing/need', 'standing/good', 'standing/when', 'standing/catch', 'standing/target', 'rival/coming', 'explain/number', 'explain/ceiling', 'facts/money', 'facts/must', 'why/problem', 'why/chance', 'last/night', 'rival/why', 'explain/order', 'facts/event', 'facts/before', 'explain/asks']);
/** Questions about a move of the player's own: they wait until it is the player's turn. */
const ASK_NEEDS_TURN = /^(What should I (do now|buy|spend)|What else could I do|Where should I go|What is the safest option|Is anything still|What happens if (I lose|I do nothing)|Could I still win after|Should I |How do I get more money fast|How sure are you|How much should I stake|Is my plan any good|Which button|What are today|Why\?)/;
const ASK_MEANWHILE: readonly (readonly [topic: string, question: string])[] = [['standing/', 'Am I winning?'], ['compare/plans', 'Which plan is best?'], ['last/', 'What just happened?']];
/** What is worth asking then: questions of an answer that still make sense, and those that always do, with their topics. */
const ASK_STILL = /^(Why did I|Where did my money|Was I unlucky|What were my mistakes|What just happened|How does .+ earn|How much money does|Does .+ cheat|Which character|Is my character|How do I start|How do I save|How do masteries|Who wins if|When was I furthest ahead|Was it right to sell|What is .+ in real life|Who am I playing against|What is my best result|Where can I see what happened|Can I play alone|How do I load|What does the (chart|Plan tab) show)/;
const ASK_AT_THE_END: readonly (readonly [topic: string, question: string])[] = [['why/luck', 'Was I unlucky?'], ['why/mistake', 'What were my mistakes?'], ['money/', 'Where did my money go?'], ['facts/new', 'How do I start a new match?']];

/** Orders, offers and small talk: as a second meaning they are a question to press, not a sentence. */
const ASK_ONLY_WHOLE = /^(do|pick|others)\/|^chat\/(hello|else|again|language)$|^(others|pick)$|^compare\/(moves|own)$/;
/** What else a question can mean, answered in one sentence; with its facts, too, where it is nearly as likely. */
function askAlso(c: AskTable, topic: string, question: string, r: AskRequest, close: boolean): AtlasBlock[] {
  if (ASK_ONLY_WHOLE.test(topic)) return [];
  const [kind, about = ''] = topic.split('/') as [AskKind, string?], { title, blocks } = askTold(c, { ...r, kind, about, options: [], maybe: [] });
  return close ? [askHead(`If you meant “${question}”`), askText(title), ...blocks.slice(0, 1)] : [askText(`If you meant “${question}” ${title}`)];
}

/** A question that was not understood: the best guess is answered whole, the others stay a press away. */
function askGuessed(c: AskTable, r: AskRequest): { readonly guess: string; readonly said: AskSaid } | null {
  const guess = (r.maybe ?? []).find(topic => !ASK_ONLY_WHOLE.test(topic) && askStandsFor(c, topic, r) !== null); if (guess === undefined) return null;
  const question = askStandsFor(c, guess, r)!, [kind, about = ''] = guess.split('/') as [AskKind, string?], told = askTold(c, { ...r, kind, about, maybe: [] });
  return { guess, said: { title: 'I am not sure what you mean. My best guess:', blocks: [askHead(question), askText(told.title), ...told.blocks], offers: told.offers, next: [...(askSayUnknown(c, r).next ?? []), ...(told.next ?? []), 'What should I do now?', 'Am I winning?'].filter(x => x !== question) } };
}

/** What an answer tells anyway: a second meaning that stands in it needs no line of its own. */
const ASK_TOLD: Readonly<Record<string, RegExp>> = { 'do/sell': /^goods\/(sell|where)$/, 'explain/both': /^(explain\/(character|ability)|rival\/who)/, 'region/stay': /^region\/(go|which)$/, 'standing/catch': /^standing\/?(target)?$/, 'goods/keep': /^goods\/(sell|where|with|worth)$/, 'site/risk': /^site\/(odds|lose|best)$/, 'region/pay': /^region\/(who|worth)$/, 'plan/today': /^(move|plan)\/?$/, 'move/button': /^move\/?$/, 'region/fade': /^region\/safe$/ };

/** The moves on the screen when no typed question is open: those in the open answer, or the adviser's own. */
export function askOffered(adviser: AtlasAdviser, best: AtlasMove | null): readonly AtlasMove[] {
  const inside = (adviser.answer?.blocks ?? []).flatMap(block => (block.kind === 'moves' ? [...block.rows] : block.kind === 'facts' ? askOffers(block.rows) : []));
  return inside.length > 0 ? inside : best ? [best] : [];
}

/** Answers a request about this match. `offered` = the moves of the answer before. */
export function askAnswer(scene: AtlasScene, request: AskRequest, best: KernelMove | null, offered: readonly AtlasMove[] = [], old = false): AskReply {
  const { s, rival } = scene, c: AskTable = { scene, s, bet: atlasStakes(s, scene.stake).bet, best, alone: rival === '', own: scene.ahead.chance === null, foe: rival || 'the other side', offered, old };
  const asked = `${request.kind}/${request.about}`, late = s.over !== null && (!(ASK_AFTER.has(request.kind) || ASK_ALSO_AFTER.has(asked)) || ASK_ONLY_BEFORE.has(asked));
  const guessed = asked === 'unknown/' && !late ? askGuessed(c, request) : null, guess = guessed?.guess;
  const said = late ? askTold(c, { ...request, kind: 'standing', about: '' }) : asked === 'chat/again' && request.of ? askInShort(c, askAnswer(scene, request.of, best, offered, old)) : guessed?.said ?? askTold(c, request);
  // A question that can mean two things: the other one is answered, too, in one sentence or with its facts, and its whole answer is a press away.
  const others = late ? [] : (request.maybe ?? []).flatMap(topic => { const question = askStandsFor(c, topic, request); return question === null || topic === guess || ASK_TOLD[asked]?.test(topic) ? [] : [{ topic, question }]; }), other = others.map(({ question }) => question);
  const also = others.flatMap(({ topic, question }, i) => askAlso(c, topic, question, request, i === 0 && request.close === true && topic === request.maybe?.[0]));
  const topic = late ? 'standing/' : asked, why = s.over && !c.alone && topic !== 'why/' ? [`Why did I ${s.over.winner === 0 ? 'win' : 'lose'}?`] : [], next = s.over === null ? said.next ?? [] : [...(said.next ?? []).filter(question => ASK_STILL.test(question)), ...why, ...ASK_AT_THE_END.filter(([about]) => about !== topic).map(([, question]) => question)];
  const left = s.rules.totalDays - s.day, five = 'What is the plan for the next five days?', fits = next.map(question => (question === five && left < 5 ? (left > 1 ? 'What is the plan until the end?' : 'How much will I have at the end?') : question)), now = scene.wait === '' || s.over ? fits : [...fits.filter(question => !ASK_NEEDS_TURN.test(question)), ...ASK_MEANWHILE.filter(([about]) => about !== topic).map(([, question]) => question)];
  return { title: said.title, blocks: [...said.blocks, ...also, ...(request.faint || guessed ? askGlance(c, request, [...said.blocks, ...also, askText(said.title)]) : []), ...(guessed ? askSayUnknown(c, request).blocks.slice(1) : [])], offers: said.offers ?? [], next: [...new Set([...other, ...now])].filter(question => question !== askStandsFor(c, topic, request)).slice(0, 3) }; // the question just answered is not offered again
}
