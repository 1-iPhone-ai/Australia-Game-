// <imports> written by `npm run imports`: do not edit this block
import { type AtlasAdviser, type AtlasBlock, type AtlasMove } from '../../atlas/types';
import { type KernelMove } from '../../kernel/play';
import { atlasStakes } from '../play/atlas-quotes';
import { type AtlasScene } from '../play/atlas-view';
import { type AskKind, type AskRequest } from './ask-request';
import { askDetail, askHead, askOffers, askPriced, type AskReply, type AskSaid, type AskTable, askText } from './ask-parts';
import { askSayBecause, askSayCompare, askSayDo, askSayLoan, askSayMove, askSayOthers, askSayPick, askSayPlan, askSayRecover, askSayWhatIf } from './ask-moves';
import { askSayHandover } from './ask-handover';
import { askSayLast, askSayMoney, askSayRival, askSayStanding, askSayWhy } from './ask-match';
import { askSayGoods, askSayRegion, askSaySite } from './ask-map';
import { askExplain, askSayChat, askSayFacts, askSayUnknown, askStandsFor } from './ask-rules';
import { askInShort } from './ask-screen';
import { askQuoted } from './ask-numbers';
import { askGlance, askNamedToo } from './ask-glance';
import { askSayBoldest, askSaysBold } from './ask-asides';
import { askAngled } from './ask-angles';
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
const askTold = (c: AskTable, r: AskRequest): AskSaid => askAimed(c, r) ?? (askWantsBold(c, r) ? askSayBoldest(c) : askAngled(c, r, ASK_SPEAKERS[r.kind](c, r)));
/** "Give me something crazy that could still win this." */
const askWantsBold = (c: AskTable, r: AskRequest): boolean => askSaysBold(r.words) && ['recover', 'move', 'plan', 'others', 'compare'].includes(r.kind) && c.scene.wait === '' && c.s.over === null && !c.scene.aim?.tour;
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
export const askAbout = (c: AskTable, r: AskRequest, topic: string): AskSaid => { const [kind, about = ''] = topic.split('/') as [AskKind, string?]; return askTold(c, { ...r, kind, about, options: [], maybe: [], whole: [] }); };
/** What `blocks` say beyond `told`: lines and buttons that stand there already are left out, and a heading without lines goes with them. */
function askFresh(blocks: readonly AtlasBlock[], told: readonly AtlasBlock[]): AtlasBlock[] {
  const texts = new Set(told.flatMap(block => (block.kind === 'text' ? [block.text] : []))), rows = new Set(told.flatMap(block => (block.kind === 'facts' ? block.rows.map(row => `${row.label} ${row.text ?? ''}`) : []))), keys = new Set(told.flatMap(block => (block.kind === 'moves' ? block.rows.map(row => row.key) : [])));
  const left = blocks.flatMap((block): AtlasBlock[] => {
    if (block.kind === 'text') return texts.has(block.text) ? [] : [block];
    if (block.kind === 'facts') { const fresh = block.rows.filter(row => !rows.has(`${row.label} ${row.text ?? ''}`)); return fresh.length === 0 ? [] : [{ ...block, rows: fresh }]; }
    if (block.kind === 'moves') { const fresh = block.rows.filter(row => !keys.has(row.key)); return fresh.length === 0 ? [] : [{ ...block, rows: fresh }]; }
    return [block];
  });
  return left.filter((block, i) => block.kind !== 'title' || (left[i + 1] !== undefined && left[i + 1]!.kind !== 'title'));
}

/** A question that was not understood: the best guess is answered whole, the others stay a press away. */
function askGuessed(c: AskTable, r: AskRequest): { readonly guess: string; readonly said: AskSaid } | null {
  const guess = (r.maybe ?? []).find(topic => !ASK_ONLY_WHOLE.test(topic) && askStandsFor(c, topic, r) !== null); if (guess === undefined) return null;
  const question = askStandsFor(c, guess, r)!, told = askAbout(c, r, guess);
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
  // A question that can mean two things gets both answers, each under the question it answers. What it means less likely gets one sentence, and its whole answer is a press away.
  const others = late ? [] : (request.maybe ?? []).flatMap(topic => { const question = askStandsFor(c, topic, request); return question === null || topic === guess || ASK_TOLD[asked]?.test(topic) ? [] : [{ topic, question }]; }), isWhole = (topic: string): boolean => request.whole?.includes(topic) === true && !ASK_ONLY_WHOLE.test(topic);
  const blocks: AtlasBlock[] = [...said.blocks], offers = [...(said.offers ?? [])], also = (): AtlasBlock[] => [askText(said.title), ...blocks], told = new Set<string>();
  for (const { topic, question } of others) if (isWhole(topic)) { const more = askAbout(c, request, topic); if (more.title === said.title) continue; told.add(question); blocks.push(askHead(question), askText(more.title), ...askFresh(more.blocks, also())); offers.push(...(more.offers ?? []).filter(move => move.blocked === undefined && !offers.some(one => one.key === move.key))); }
  const lines = others.flatMap(({ topic, question }) => { if (isWhole(topic) || ASK_ONLY_WHOLE.test(topic)) return []; const { title } = askAbout(c, request, topic); return title === said.title ? [] : [askText(`If you meant “${question}” ${title}`)]; }), other = others.filter(({ topic }) => !isWhole(topic)).map(({ question }) => question);
  if (!late) blocks.push(...askQuoted(c, request, also()), ...askNamedToo(c, request, also(), request.faint === true || guessed !== null || others.length > 0), ...(request.faint || guessed ? askGlance(c, request, also()) : []));
  const topic = late ? 'standing/' : asked, why = s.over && !c.alone && topic !== 'why/' ? [`Why did I ${s.over.winner === 0 ? 'win' : 'lose'}?`] : [], next = s.over === null ? said.next ?? [] : [...(said.next ?? []).filter(question => ASK_STILL.test(question)), ...why, ...ASK_AT_THE_END.filter(([about]) => about !== topic).map(([, question]) => question)];
  const left = s.rules.totalDays - s.day, five = 'What is the plan for the next five days?', fits = next.map(question => (question === five && left < 5 ? (left > 1 ? 'What is the plan until the end?' : 'How much will I have at the end?') : question)), now = scene.wait === '' || s.over ? fits : [...fits.filter(question => !ASK_NEEDS_TURN.test(question)), ...ASK_MEANWHILE.filter(([about]) => about !== topic).map(([, question]) => question)];
  return { title: said.title, blocks: askPriced(s, said.title, [...blocks, ...lines, ...(guessed ? askSayUnknown(c, request).blocks.slice(1) : [])]), offers: offers.map(move => ({ ...move, detail: askDetail(s, move) })), next: [...new Set([...other, ...now, ...(told.size > 0 && s.over === null && scene.wait === '' ? ['What should I do now?', 'Am I winning?', 'Which plan is best?'] : [])])].filter(question => question !== askStandsFor(c, topic, request) && !told.has(question)).slice(0, 3) }; // the question just answered is not offered again
}
