// <imports> written by `npm run imports`: do not edit this block
import { ASK_WHO, type AskNames, askRead, type AskText } from './ask-words';
import { ASK_CARDS } from './ask-cards';
import { askFrame, askHeard, askKnown, askRank } from './ask-reader';
import { askLean, askOnMap, askSeenGood, askSeenNumbers, askSeenPlace } from './ask-seen';
// </imports>
// ============================================================================
// ASK: WHICH REQUEST IS IT, AND WITH WHICH DETAILS?
// ============================================================================
// Every question becomes one of the topics of ask-cards.ts with its details: which region, how much, how many days,
// which of two moves. "Why?", "do that", "the second one" and "what about Perth?" point back to the answer before. When
// a question could mean several things, the likeliest is answered and the others get one sentence each; when nothing
// fits well enough, the game says so and offers the three closest instead of guessing.
// ============================================================================

export type AskKind =
  | 'move' | 'standing' | 'why' | 'money' | 'rival' | 'region' | 'site' | 'goods' | 'loan' | 'whatif' | 'compare' | 'plan' | 'recover' | 'handover'
  | 'facts' | 'explain' | 'last' | 'others' | 'pick' | 'because' | 'do' | 'chat' | 'unknown';

export interface AskRequest {
  readonly kind: AskKind;
  /** Which side of it: 'next' or 'cash' of the rival, 'take' or 'safe' of a region, the move of a "what if". */
  readonly about: string;
  readonly region: number | null;
  readonly good: number | null;
  readonly site: number | null;
  readonly amount: AskText['amount'];
  readonly days: number | null;
  /** The sides of a comparison, or the steps of a plan. */
  readonly options: readonly AskRequest[];
  /** The request this one points back to. */
  readonly of: AskRequest | null;
  /** The question in mended words. */
  readonly words: string;
  /** Everything of a kind that was named, and the other numbers: "day 9", "60%", "two times". */
  readonly regions: readonly number[];
  readonly goods: readonly number[];
  readonly sites: readonly number[];
  readonly amounts: readonly number[];
  readonly day: number | null;
  readonly percent: number | null;
  readonly count: number | null;
  readonly ratio?: AskText['ratio'];
  /** The character somebody speaks of: the one named, or the rival's. Null = the player's own. */
  readonly who: string | null;
  /** How far to look for a site: here, here and next door, or on the whole map. */
  readonly scope?: 'here' | 'near' | 'map';
  /** What else it may mean, the likeliest first: topics of ask-cards.ts. */
  readonly maybe?: readonly string[];
  /** Those of them that are likely enough to be answered in full, too. */
  readonly whole?: readonly string[];
  /** The reader is far from sure: no topic has most of the votes. */
  readonly faint?: boolean;
}
type AskMake = (kind: AskKind, about?: string, more?: Partial<AskRequest>) => AskRequest;

/** Systems beside the core rules, by the words that name them. They are explained, not looked up in the examples. */
const ASK_SYSTEMS: readonly (readonly [string, RegExp])[] = [
  ['guardian', / guardian /], ['contracts', / contracts? /], ['fog', / fog /], ['sabotage', / (sabotag\w+|customs hold|border lockdown|market panic|challenge jitters|gear jam) /], ['equipment', / (equipment|gear) /], ['double', / double (or|and) (nothing|quits) /], ['diplomacy', / (diplomacy|treat(y|ies)|alliances?|non aggression) /], ['projects', / (mega ?projects?|rail hub|expeditions?) /], ['team', / (teammates?|allies|ally) /]
];
/** Words that name such a system only when the question fits nothing else well. */
const ASK_SYSTEMS_MAYBE: readonly (readonly [string, RegExp])[] = [['team', / (teams?|partner) /], ['diplomacy', / (deals?|agreements?|negotiat\w+) /], ['projects', / projects? /], ['equipment', / (shop|shops) /], ['investments', / (investments?|business(es)?|passive income) /]];

/** Nothing but a name or a number: "uranium?", "Port Arthur", "81%?". Then the most useful thing about it is asked for. */
const ASK_SMALL: ReadonlySet<string> = new Set(['the', 'a', 'an', 'my', 'this', 'that', 'some', 'hm', 'hmm', 'so', 'and', 'okay', 'please']);
function askBareName(q: AskText, names: AskNames, make: AskMake): AskRequest | null {
  const words = q.frames.flatMap(frame => frame.words).filter(word => !ASK_SMALL.has(word)), [one] = words;
  if (words.length !== 1 || one === undefined) return null;
  if (one === '@good' && q.goods.length === 1) return make('goods', 'keep');
  if (one === '@site' && q.sites.length === 1) return make('site', 'risk');
  if (one === '@region' && q.regions.length === 1) return make('region', q.regions[0] === names.here ? 'about' : 'go');
  if (one === '@business') return make('region', 'business');
  if (one === 'loan' || one === 'loans') return make('loan', 'borrow');
  return one === '@percent' || one === '@ratio' || one === '@money' ? make('explain', 'number') : null;
}

/** Topics that speak of businesses themselves: they need no explanation of the word. */
const ASK_OF_BUSINESS: ReadonlySet<string> = new Set(['region/business', 'region/payoff', 'region/sellit', 'loan/invest']);

/** Somebody asks for something, and does not only say what they intend ("my plan is to hold Queensland"). */
export const askIsQuestion = (text: string): boolean => /\?\s*$/.test(text) || (/^\s*(and |but |so |ok |okay |then |hey |please )*(what|whats|wat|who|whos|whose|which|where|when|why|how|is|are|am|do|does|did|can|could|should|shud|will|would|was|were|has|have|any|best|help|tell|show|explain|give|compare|i dont know|i do not know|idk)\b/i.test(text) && !/^\s*(my|the|our) (plan|strategy|goal|aim) is\b/i.test(text));

/** Thanks that go on without a question. */
const ASK_PRAISE = /\b(worked|works|helped|helps|helpful|great|nice|perfect|brilliant|awesome|spot on|right|appreciate\w*|useful|legend|lovely)\b/i, ASK_ASKS = /\?|\b(what|how|why|when|where|which|who|should|shall|can|could|do|does|is|are|will|would|now|next)\b/i;
/** A greeting, thanks or an excuse in front of a question: "Thank you dear, and what do I do after that?" */
const ASK_MANNERS = /^\s*(?:(?:many )?thanks?(?: you)?(?: (?:very|so) much| a lot| again)?|thx|cheers|good (?:morning|afternoon|evening|day)|g'?day|hello|hi|hey|sorry|excuse me)(?: (?:dear|mate|there|again|friend|buddy|sir|for (?:the|your) (?:help|tip|advice|answer)|for (?:that|this)))*[\s,.!;:-]+(?:(?:and|but|so) )?(?=\S+\s+\S)/i;
/** Orders of one or two words with a question mark ask whether to do it: "Sell wool?" */
const ASK_ORDER_ASKED: Readonly<Record<string, string>> = { 'do/sell': 'goods/sell', 'do/borrow': 'loan/borrow', 'do/repay': 'loan/repay', 'do/travel': 'region/go', 'do/try': 'site/risk', 'do/buy': 'goods/buy', 'do/craft': 'goods/craft', 'do/work': 'whatif/work', 'do/end': 'move/left' };
const ASK_REQUESTED = / (please|for me|can you|could you|will you|would you) /;

/** Turns a question into a request. `last` = the request before it, for "why?" and "the second one". */
export function askUnderstand(typed: string, names: AskNames, last: AskRequest | null = null): AskRequest {
  const bare = typed.replace(ASK_MANNERS, '').replace(ASK_MANNERS, ''), question = bare !== typed && ASK_PRAISE.test(bare) && !ASK_ASKS.test(bare) ? typed : bare; // "thx, that actually worked" is all there is to it
  const q = askRead(question, names), { text, regions, goods, sites, amount, days, amounts, day, percent, count } = q, rival = names.rival.length === 1 ? ASK_WHO[names.rival[0]] ?? null : null, who = q.who.find(name => name !== names.own) ?? (q.rival && q.who.length === 0 ? rival : null), root = last && (['because', 'pick', 'others'].includes(last.kind) || askSaidAgain(last)) && last.of ? last.of : last; // "why?" after "why?" still means the answer that started it
  const before = root && root.kind !== 'unknown' && root.kind !== 'chat' ? { ...root, of: null, maybe: [] } : null;
  const make: AskMake = (kind, about = '', more = {}) => ({ kind, about, region: regions[0] ?? null, good: goods[0] ?? null, site: sites[0] ?? null, amount, days, options: [], of: null, words: text.trim(), regions, goods, sites, amounts, day, percent, count, ...(q.ratio ? { ratio: q.ratio } : {}), who, ...more });
  if (q.words.length === 0) return make('unknown');
  // The plan that the answer before asked for.
  if (before?.kind === 'compare' && before.about === 'own' && before.options.length === 0) { const steps = askStepsIn(question, names, make); if (steps.length > (askIsQuestion(question) ? 1 : 0)) return make('compare', 'own', { options: steps }); }
  const read = (before && askPointsBack(q, before, make)) ?? (ASK_WHY.test(q.text) ? make('because', '', { of: make('move') }) : null) ?? askBareName(q, names, make) ?? askMeant(q, before, make, names);
  const asked = read.kind === 'do' && /\?\s*$/.test(question) && !ASK_REQUESTED.test(q.text) ? ASK_ORDER_ASKED[`do/${read.about}`] : undefined, [kind, about = ''] = (asked === 'region/go' && read.region === null ? 'move/travel' : asked === 'site/risk' && read.site === null ? 'site/best' : asked ?? '').split('/');
  const meant: AskRequest = asked === undefined ? read : { ...read, kind: kind as AskKind, about };
  if (meant.kind === 'chat' && meant.about === 'again') return { ...meant, of: !last || last.kind === 'unknown' || last.kind === 'chat' && !askSaidAgain(last) ? make('move') : { ...(last.of && (last.kind === 'pick' || askSaidAgain(last)) ? last.of : last), maybe: [] } };
  const without = askSkipped(question, names, make), skip = without ? [{ ...without, about: 'skip' }] : [];
  // Several different steps are a plan, ordered or asked: "sell everything, then go to Perth", "should I sell and go to Perth?".
  const steps = askStepsIn(question, names, make, true);
  if (askIsTrade(steps) && !without) return { ...meant, kind: 'goods', about: 'trade', maybe: [], whole: undefined, faint: undefined };
  if (meant.kind === 'compare' && meant.about === 'own') return { ...meant, options: [...skip, ...askStepsIn(question, names, make)] };
  // "Skip the hike, go straight to Perth?" sets the one against the other.
  const after = without ? askStepsIn(question, names, make).filter(step => step.about !== 'nothing') : [];
  if (without && after.length === 1) return / (tomorrow|later|next (day|morning|turn)) /.test(text) ? make('compare', 'own', { options: [...skip, ...after] }) : make('compare', 'moves', { options: [after[0]!, without] });
  return new Set(steps.map(step => step.about)).size > 1 && !/ (or|versus|vs|than|instead|rather|which) /.test(text) && (meant.kind === 'do' || (meant.about !== 'trade' && steps.length === askParts(question).length)) ? { ...meant, kind: 'compare', about: 'own', options: steps } : meant;
}
/** "Buy wool, fly to Sydney and sell it": one good, bought here to be sold there. */
const askIsTrade = (steps: readonly AskRequest[]): boolean => steps.length === 3 && ['buy', 'travel', 'sell'].every((about, i) => steps[i]!.about === about) && (steps[2]!.good === null || steps[2]!.good === steps[0]!.good);
const askSaidAgain = (r: AskRequest): boolean => r.kind === 'chat' && r.about === 'again';
/** Nothing but "why?", in all its forms. */
const ASK_WHY = /^ (but |and |so |ok |okay |yeah |no )*(why|how come|because|explain|reason)( not| that| this| is that| so| it| exactly| tho| though| then| please| pls| do you (say|think) (so|that|this)| would i do that| should i)* $/;

/** "Do that", "the second one", "why?", "which is safest?", "and Perth?": only the answer before says what is meant. */
function askPointsBack(q: AskText, before: AskRequest, make: AskMake): AskRequest | null {
  const says = (pattern: RegExp): boolean => pattern.test(q.text), named = q.regions.length + q.goods.length + q.sites.length, words = q.words.length;
  if (named === 0 && q.amount === null && words <= 9) {
    if (says(/ (do|make|play|take|choose|pick|try|go for|go with|lets go|let us go) .*(that|it|this|so|first|second|third|last|other|one) |^ (the |number )?(first|second|third|last|other)( one| option| plan| move)? $|^ (yes|ok|okay|sure|go|alright|fine)( please| do it| go| then| do)* $/) && !says(/ (not|why|how|what|if|should|cannot|for me) |^ (do (i|you|we|they|he|she|my|your|his|both)|does|did|is|are|was|were|has|have|had|when|where|who|which|will|would) /)) return askPicked(q, before, make);
    if (says(ASK_WHY)) return make('because', '', { of: before });
    if (says(/ which( one| of them| of those| of these)?( is| would be)?( the)? (better|best|safer|safest) (one |of them |of those )?$/)) return make('others', 'best', { of: before });
  }
  if (named > 0 && words - named <= 6 && says(/^ (and|or|but|what about|how about|and what about|same for|then) /) && !says(/ (sell|buy|better|loan|why|than|should|can|will|is|are|if) /)) {
    // The same question about something else of its kind, or the usual one about the other kind.
    const [region, good, site] = [q.regions[0] ?? null, q.goods[0] ?? null, q.sites[0] ?? null], again: Partial<AskRequest> = { region, good, site, of: null };
    if (site !== null) return before.kind === 'site' || before.kind === 'whatif' && before.about === 'try' || before.kind === 'rival' && before.about === 'site' ? { ...before, ...again, words: q.text.trim() } : make('site', 'odds');
    if (good !== null) return before.kind === 'goods' && before.good !== null ? { ...before, ...again, words: q.text.trim() } : make('goods', 'sell');
    return before.kind === 'region' || before.kind === 'goods' && before.about === 'there' || before.kind === 'whatif' && ['travel', 'stake'].includes(before.about) || before.kind === 'plan' && before.about === 'without' ? { ...before, ...again, words: q.text.trim() } : make('region', 'go');
  }
  return null;
}
const askPicked = (q: AskText, of: AskRequest, make: AskMake): AskRequest => make('pick', / (second|two|other) /.test(q.text) ? '1' : / (third|three) /.test(q.text) ? '2' : / last /.test(q.text) ? 'last' : '0', { of });

/** Finds the topic and fills in what it needs. */
function askMeant(q: AskText, before: AskRequest | null, make: AskMake, names: AskNames): AskRequest {
  const ranked = askLean(askRank(q), q, names), [best] = ranked, topicOf = (i: number): string => ASK_CARDS[i]![0], named = q.regions.length + q.goods.length + q.sites.length;
  const system = named > 0 ? undefined : ASK_SYSTEMS.find(([, words]) => words.test(q.text)) ?? (best!.share < 0.85 && !ASK_OF_BUSINESS.has(topicOf(best!.topic)) ? ASK_SYSTEMS_MAYBE.find(([, words]) => words.test(q.text)) : undefined);
  if (system) return make('explain', system[0]);
  // Words that no example holds are a sign that the question is about something else.
  const { words, of } = askHeard(askKnown(), askFrame(q.frames)), its = q.its !== null && topicOf(best!.topic).startsWith('rival/'), others = ranked.filter(({ topic }) => !/^(chat|pick)/.test(topicOf(topic)) && !(its && /^explain\/(character|ability)/.test(topicOf(topic)))), maybe = (from: number, least: number, most: number): string[] => others.filter(({ topic, share }) => topic !== ranked[from - 1]?.topic && share >= least).slice(0, most).map(({ topic }) => topicOf(topic));
  // "Where next, Melbourne or Sydney?", "borrow or work or what?": two things are set against each other.
  const against = ASK_NEVER_CHOICE.test(topicOf(best!.topic)) || (best!.share >= 0.6 && ASK_NO_CHOICE.test(topicOf(best!.topic))) ? null : askAgainst(q, make, names);
  if (against) return make('compare', 'moves', { options: against });
  if (best!.share < (0.25 + 1.5 * (of - words) / Math.max(3, of)) * (askSeenNumbers(q, names).length > 0 ? 0.6 : 1)) return make('unknown', '', { maybe: words === 0 ? [] : maybe(0, 0.02, 3), whole: words === 0 ? [] : maybe(0, ASK_CLOSE.guess * best!.share, 2) });
  const [kind, about = ''] = askOnMap(topicOf(best!.topic), q, names).split('/') as [AskKind, string?], place = askSeenPlace(q, names), more: { -readonly [K in keyof AskRequest]?: AskRequest[K] } = best!.share < 0.85 ? { maybe: maybe(1, 0.05, 2), whole: [...maybe(1, Math.max(0.08, ASK_CLOSE.second * best!.share), 1), ...maybe(1, Math.max(0.08, ASK_CLOSE.third * best!.share), 2).slice(1)], faint: best!.share < 0.6 } : {};
  if (kind === 'goods') { const good = askSeenGood(q, names); if (good !== null) more.good = good; }
  if (['region', 'site', 'whatif', 'because'].includes(kind)) { if (place.site !== null) more.site = place.site; if (place.region !== null) more.region = place.region; } // "the 62% one"
  // "How much is it to take it over?" speaks of the region of the answer before.
  if (before && named === 0 && / (it|there|that|this|them) /.test(q.text) && ['region', 'site', 'goods', 'whatif', 'do'].includes(kind)) Object.assign(more, { region: before.region, good: before.good, site: before.site });
  if (kind === 'pick') return askPicked(q, before ?? make('move'), make);
  if (kind === 'because' || kind === 'others') more.of = before ?? make('move');
  if (kind === 'site') more.scope = / (anywhere|map|whole|overall|australia|country|all|everywhere|entire) /.test(q.text) ? 'map' : / (near|nearby|nearest|close|closest|around|next door|neighbo\w+|within reach|reach) /.test(q.text) ? 'near' : / (here|this (region|state|place)|where i am) /.test(q.text) ? 'here' : undefined;
  if (kind === 'compare' && about === 'moves') more.options = askSides(q, make, names);
  return make(kind, about, more);
}

/** From which part of the first topic's share on the second and the third one are answered in full, too, and the second of two mere guesses: the right one is then among the answers in about nine questions of ten. */
const ASK_CLOSE = { second: 0.15, third: 0.3, guess: 0.4 };
/** Topics in which "or" and "than" never mean two moves, and those in which they mostly do not. */
const ASK_NEVER_CHOICE = /^(compare|because|handover|do|pick|others)(\/|$)/;
const ASK_NO_CHOICE = /^(goods|chat)\/|^region\/(pay|worth|fare)$|^(loan\/more|facts\/(goal|tie|must)|explain\/\w+|site\/(both|good|stake|again|max))$/;
/** Two moves or places that somebody weighs against each other, or null. Waiting and staying are asked about in their own way. */
function askAgainst(q: AskText, make: AskMake, names: AskNames): AskRequest[] | null {
  if (!/ (or|versus|vs|than|instead of|rather than) /.test(q.text)) return null;
  const sides = askSides(q, make, names), kinds = new Set(sides.map(x => `${x.about} ${x.region ?? ''} ${x.site ?? ''}`));
  return kinds.size >= 2 && sides.every(x => x.region !== null || x.site !== null || ['work', 'borrow', 'extra', 'repay', 'invest'].includes(x.about) || (x.about === 'craft' && x.good !== null) || (x.about === 'try' && x.percent !== null)) ? sides : null;
}

/** "Everything is closed in Brisbane, Sydney or Melbourne next?": the first place is the one that is left. */
const ASK_LEFT = / (closed|shut|done|finished|leaving|leave|left|empty|nothing|won|cleared) (\w+ ){0,3}(in|at|here in|with)? ?/;
/** The two or three things that are compared: "work or travel", "the reef or the opera house". */
function askSides(q: AskText, make: AskMake, names: AskNames): AskRequest[] {
  const sides = q.text.split(/ (?:or|versus|vs|than|instead of|rather than) /).filter(side => side.trim() !== '').slice(0, 3);
  const found = sides.length < 2 ? [] : sides.flatMap(side => {
    const part = askRead(side, names), place = askSeenPlace(part, names), buys = / (buy|buying|get|getting|own|build|upgrade) (\w+ ){0,3}(business|businesses|company|companies) /.test(part.text), only = part.goods.length === 1 && part.regions.length === 0 && part.sites.length === 0 && names.crafted?.[part.goods[0]!] ? part.goods[0]! : null; // "the business here", "thermal gear for +553"
    const option = buys ? make('whatif', 'invest', { region: part.regions[0] ?? null, good: null, site: null, amount: null }) : askMoveIn(part, (kind, about, more) => ({ ...make(kind, about, more), region: part.regions[0] ?? place.region, good: part.goods[0] ?? null, site: part.sites[0] ?? place.site, amount: part.amount, percent: part.percent, ...more })) ?? (only === null ? null : make('whatif', 'craft', { region: null, site: null, amount: null, good: only })), makes = part.sites.length === 0 && / (craft|crafting) | (make|making) (something|things|stuff|goods) /.test(part.text); // "craft, work or travel"
    // "Perth, Darwin or Adelaide": the comma names one more. "To Perth from Sydney" does not.
    const list = part.sites.length === 0 && option?.about === 'travel' && part.regions.length > 1 && !/ (from|via|through|before|after|then|and|than) /.test(part.text) ? part.regions.slice(ASK_LEFT.test(part.text) ? 1 : 0).map(region => ({ ...option, region })) : part.regions.length === 0 && option?.about === 'try' && part.sites.length > 1 && !/ (from|via|through|before|after|then|and|than) /.test(part.text) ? part.sites.map(site => ({ ...option, site })) : option ? [option] : [];
    return [...(makes ? [make('whatif', 'craft', { region: null, site: null, amount: null, good: part.goods.find(g => names.crafted?.[g]) ?? null })] : []), ...list];
  });
  // "NSW or SA, I can only back one": what holds for the one holds for the other.
  const land = found.length >= 2 && ASK_HOLDS.test(q.text) && found.every(x => x.region !== null && x.site === null && (x.about === 'travel' || x.about === 'stake'));
  if (found.length >= 2) return (land ? found.map(x => ({ ...x, about: 'stake' })) : found).slice(0, 3);
  const none = { region: null, good: null, site: null, amount: null }, named = [...q.sites.map(site => make('whatif', 'try', { ...none, site, amount: q.amount })), ...q.regions.map(region => make('whatif', 'travel', { ...none, region }))];
  return named.length >= 2 ? named.slice(0, 3) : found;
}

/** How an order begins. "No good sites left, so send me to work" is one order with its reason, not two. */
const ASK_ORDER = /^ (please |ok |okay |so |now |first |just |lets |let us |can you |could you |i (want|would like|have) to |i will |ill |id like to |to |(what |how about )?if (i|we) |(should|shall|can|could|may) (i|we) )*(sell|dump|offload|flog|buy|go|fly|travel|drive|head|move|take|get|book|bring|send|try|do|play|surf|visit|tour|hike|swim|dive|spot|feed|explore|work|borrow|repay|pay|stake|put|invest|hold|claim|end|finish|use) /;
const askParts = (question: string): string[] => question.split(/[,;.:!?\n]+|\b(?:and then|after that|afterwards|then|next|finally|and)\b/i).filter(part => part.trim() !== '');
/** The steps of a plan, in their order: "sell everything, go to Victoria, then try the museum". What somebody wants to avoid is no step, and "go on" is no trip. */
function askStepsIn(question: string, names: AskNames, make: AskMake, ordered = false): AskRequest[] {
  const steps: AskRequest[] = [];
  for (const text of askParts(question).slice(0, 12)) {
    const part = askRead(text, names), own: Partial<AskRequest> = { region: part.regions[0] ?? null, good: part.goods[0] ?? null, site: part.sites[0] ?? null, amount: part.amount, count: part.count, words: part.text.trim(), maybe: [] }, last = steps[steps.length - 1];
    if (/ (avoid|avoiding|not|never|without|dont|instead|cannot) /.test(part.text) || (/ (skip|skipping) /.test(part.text) && part.regions.length + part.sites.length > 0)) continue;
    const step = / (buy|buying|purchase|get|getting) /.test(part.text) && part.goods.length > 0 ? { ...make('whatif', 'buy'), ...own } : / (craft|crafting|make|making|finish|finishing|build|building|assemble) /.test(part.text) && (part.goods.some(g => names.crafted?.[g]) || / (craft|crafting) /.test(part.text)) && part.sites.length === 0 ? { ...make('whatif', 'craft'), ...own, good: part.goods.find(g => names.crafted?.[g]) ?? null } : askMoveIn(part, (kind, about, more) => ({ ...make(kind, about, more), ...own, ...more })) ?? ((last?.about === 'sell' || last?.about === 'buy') && part.goods.length > 0 ? { ...last, ...own } : null); // "sell the coral and the gold"
    if (!step || (step.about === 'travel' && step.region === null && !/ (travel|travelling|traveling|leave|leaving|fly|flying|drive|trip|move on|moving on) /.test(part.text)) || (ordered && !ASK_ORDER.test(part.text))) continue;
    if (steps.length < 6) steps.push(step);
  }
  return steps;
}

/** What somebody wants to leave out, with its name: "skip the hike", "leave Port Arthur out". */
const ASK_SKIPS = / (skip|skipping|leave out|leaving out|leave .+ out|forget|ignore|ignoring) /;
function askSkipped(question: string, names: AskNames, make: AskMake): AskRequest | null {
  for (const text of askParts(question).slice(0, 12)) {
    const part = askRead(text, names); if (!ASK_SKIPS.test(part.text)) continue;
    const site = part.sites[0] ?? null, region = part.regions[0] ?? null, own = { region, site, good: null, amount: null, words: part.text.trim(), maybe: [] };
    if (site !== null) return make('whatif', 'try', own);
    if (region !== null) return make('whatif', 'travel', own);
  }
  return null;
}

/** Words for getting or keeping a region. */
const ASK_HOLDS = / (invest|put|stake|deposit|spend|take|taking|hold|holding|claim|claiming|own|owning|back|backing|defend|defending|protect|protecting|guard|guarding|secure|securing|grab|grabbing|capture|conquer) /;
/** The move somebody names on one side of a comparison, or null when there is none. */
function askMoveIn(q: AskText, make: AskMake): AskRequest | null {
  const says = (pattern: RegExp): boolean => pattern.test(q.text);
  if (says(/ (nothing|end (the |my )?(day|turn)|wait|waiting|pass|skip|sleep) /) || (says(/ rest /) && !says(/ the rest /))) return make('whatif', 'nothing');
  const debt = says(/ (get|getting) rid of (the |my |that |this |all )*(loan|loans|debt|debts) /);
  if (!debt && says(/ (sell|selling|sold|offload|offloading|dump|dumping|flog|flogging|unload|unloading|get rid of|getting rid of) /)) return make('whatif', 'sell');
  if (!debt && says(/ (borrow|borrowing|loan) /) && !says(/ (repay|pay|paying|repaying|clear|clearing|settle|settling|kill|killing) /)) return make('whatif', 'borrow');
  if (debt || says(/ (repay|repaying|(pay|paying)( it| them| the (loan|debt)| my (loan|debt))? (off|back)|clear|clearing|settle|settling) /) || (says(/ (loan|loans|debt|debts) /) && says(/ (pay|paying|kill|killing) /))) return make('whatif', 'repay');
  if (says(/ (another|extra|more|additional) (action|move|turn) /)) return make('whatif', 'extra');
  if (says(ASK_HOLDS) && q.sites.length === 0 && (q.regions.length > 0 || says(/ (region|state|territory) /))) return make('whatif', 'stake');
  if (q.sites.length > 0 || says(/ (challenge|challenges|site|sites|risk|gamble|bet|attraction|attractions) /) || (q.percent !== null && q.regions.length === 0)) return make('whatif', 'try');
  if (q.regions.length > 0 || says(/ (travel|travelling|traveling|go|going|move|moving|leave|leaving|fly|flying|drive|trip) /)) return make('whatif', 'travel');
  if (says(/ (work|working|wages|job|labour) /)) return make('whatif', 'work');
  if (says(/ (stay|staying|here|remain) /)) return make('whatif', 'stay');
  return null;
}
