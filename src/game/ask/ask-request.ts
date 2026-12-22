// <imports> written by `npm run imports`: do not edit this block
import { type AskMeaning, type AskNames, askRead, type AskText } from './ask-words';
// </imports>
// ============================================================================
// ASK: WHICH REQUEST IS IT?
// ============================================================================
// Every question becomes one of a few kinds of request with its details: which region, how much, how many days, which
// plan. The rules are read from top to bottom and the first that fits decides. "Why?", "do that" and "the second one"
// point back to the request before.
// ============================================================================

export type AskKind =
  | 'move' | 'standing' | 'why' | 'money' | 'rival' | 'region' | 'site' | 'goods' | 'loan' | 'whatif' | 'compare' | 'plan' | 'recover' | 'handover'
  | 'facts' | 'explain' | 'last' | 'others' | 'pick' | 'because' | 'unknown';

export interface AskRequest {
  readonly kind: AskKind;
  /** Which side of it: 'next' or 'cash' of the rival, 'take' or 'safe' of a region, the move of a "what if". */
  readonly about: string;
  readonly region: number | null;
  readonly good: number | null;
  readonly site: number | null;
  readonly amount: AskText['amount'];
  readonly days: number | null;
  /** The two sides of a comparison. */
  readonly options: readonly AskRequest[];
  /** The request this one points back to. */
  readonly of: AskRequest | null;
  /** The question in mended words. */
  readonly words: string;
}

/** Topics that can be explained, and the words that name them. The first that fits is taken. */
const ASK_TOPICS: readonly (readonly [string, RegExp])[] = [
  ['guardian', / guardian /], ['contracts', / contracts? /], ['fog', / fog /], ['team', / (team|teams|teammates?|partner|ally|allies) /], ['diplomacy', / (diplomacy|deals?|treaty|agreements?|alliance|negotiat\w*) /], ['projects', / (mega ?projects?|projects?|rail hub|expeditions?) /], ['equipment', / (equipment|shop|gear) /], ['sabotage', / sabotage /],
  ['investments', / (investments?|business|businesses|passive income) /], ['copilot', / (copilot|autopilot|co pilot) /], ['craft', / (craft|crafting|recipes?|workshop|ingredients) /], ['streak', / (streaks?|in a row) /], ['mastery', / (mastery|mastered|perks?) /],
  ['level', / (levels?|xp|experience|stats?|skills?) /], ['season', / (seasons?|summer|autumn|winter|spring|reopen|closed) /], ['weather', / (weather|rain|rainy|storm|stormy|sunny|cloudy) /], ['loan', / (loans?|debts?|interest|borrow|borrowing) /],
  ['luck', / (luck|lucky|unlucky|dice|random|cheat|cheating|rigged|unfair) /], ['ability', / (abilit\w+|talents?|special|character) /], ['actions', / (actions?|ap) /], ['regions', / (regions?|deposits?|stake in|hold|holding|control|controlling) /], ['stake', / (stakes?|bet|bets|wagers?) /],
  ['travel', / (travel|travelling|fares?|trips?) /], ['prices', / (prices?|markets?|sell|selling|goods|resources?|items?) /], ['chance', / (win chance|chances?|odds|forecast|percentages?) /], ['sites', / (sites?|challenges?) /], ['win', / (win|winning|goal|won|victory|mercy) /]
];
const askTopic = (text: string): string => ASK_TOPICS.find(([, words]) => words.test(text))?.[0] ?? '';

/** Somebody asks for something, and does not only say what they intend ("my plan is to hold Queensland"). */
export const askIsQuestion = (text: string): boolean => /\?\s*$/.test(text) || (/^\s*(and |but |so |ok |okay |then |hey |please )*(what|whats|wat|who|whos|whose|which|where|when|why|how|is|are|am|do|does|did|can|could|should|shud|will|would|was|were|has|have|any|best|help|tell|show|explain|give|compare|i dont know|i do not know|idk)\b/i.test(text) && !/^\s*(my|the|our) (plan|strategy|goal|aim) is\b/i.test(text));

/** Turns a question into a request. `last` = the request before it, for "why?" and "the second one". */
export function askUnderstand(question: string, names: AskNames, last: AskRequest | null = null): AskRequest {
  const q = askRead(question, names), root = last && ['because', 'pick', 'others'].includes(last.kind) && last.of ? last.of : last; // "why?" after "why?" still means the answer that started it
  return askDecide(q, root && root.kind !== 'unknown' ? { ...root, of: null } : null, names);
}

function askDecide(q: AskText, last: AskRequest | null, names: AskNames): AskRequest {
  const { text, regions, goods, sites, amount, days, rival } = q, is = (...list: AskMeaning[]): boolean => list.some(x => q.means.has(x)), says = (pattern: RegExp): boolean => pattern.test(text);
  const make = (kind: AskKind, about = '', more: Partial<AskRequest> = {}): AskRequest => ({ kind, about, region: regions[0] ?? null, good: goods[0] ?? null, site: sites[0] ?? null, amount, days, options: [], of: null, words: text.trim(), ...more });
  const named = regions.length + goods.length + sites.length, short = q.words.length <= 9, back = (kind: AskKind, about: string): AskRequest => make(kind, about, { of: last });
  if (q.words.length === 0) return make('unknown');

  // ---- Pointing back ----
  if (last && named === 0 && amount === null) {
    if (says(/ (do|make|play|take|choose|pick|try|go for|go with|lets go|let us go) .*(that|it|this|so|first|second|third|last|other|one) |^ (the |number )?(first|second|third|last|other)( one| option| plan| move)? $|^ (yes|ok|okay|sure|go|alright|fine)( please| do it| go| then| do)* $/) && short && !says(/ (not|why|how|what|if|should) /))
      return back('pick', says(/ (second|two|other) /) ? '1' : says(/ (third|three) /) ? '2' : says(/ last /) ? 'last' : '0');
    if (says(/^ (but |and |so |ok |okay )*(why|how come|because|explain|reason)( not| that| this| is that| so| it| exactly| do you (say|think) (so|that|this)| would i do that| should i)* $/)) return back('because', '');
    if (says(/ which( one| of them| of those| of these)?( is| would be)?( the)? (better|best|safer|safest) /) && !is('strategy', 'site', 'region')) return back('others', 'best');
  }
  if (says(/ (none of|something else|anything else|other options?|another option|another idea|what else|alternatives?|different (move|option|idea)|instead)( |$)/) && named === 0) return back('others', '');
  if (last && named > 0 && says(/^ (and|or|but|what about|how about|and what about|same for|then) /) && !is('sell', 'buy', 'compare', 'loan', 'why') && q.words.length - named * 1 <= 6)
    return { ...last, region: regions[0] ?? last.region, good: goods[0] ?? last.good, site: sites[0] ?? last.site, words: text.trim(), of: null, ...(regions.length > 0 && !['region', 'goods', 'whatif', 'site'].includes(last.kind) ? { kind: 'region', about: 'go' } : {}), ...(goods.length > 0 && !['goods', 'whatif'].includes(last.kind) ? { kind: 'goods', about: 'sell' } : {}), ...(sites.length > 0 ? { kind: 'site', about: 'odds' } : {}) } as AskRequest;

  if (says(/ what would you (do|play|try|choose|pick)( now| next| here| first)?( if you were me| if you were in my .*| in my (position|place|shoes|situation|seat|spot))? $/)) return make('move');

  // ---- Somebody else at the wheel ----
  const wheel = says(/ (autopilot|copilot|co pilot|take over|takeover) | for me | while i | on my behalf | (play|run|manage|handle|automate|control|do) (it|this|everything|my \w+|the \w+|by) (itself|yourself|for|while|automatically)? | (manage|automate|delegate|look after|take care of) /);
  if (says(/ (stop|quit|disable|cancel|turn off|switch off|end|give me back|take back|let me|want to|i will) .*(playing|copilot|autopilot|control|managing|automatic\w*|myself|play|drive|again) /) && !says(/ (turn|switch) on /) && (wheel || says(/ (control|playing|myself) /))) return make('handover', 'off');
  if (says(/ (what|how) (is|has|did|was) (the |my )?(copilot|autopilot|co pilot) .*(do|doing|done|did|up to|playing) /)) return make('handover', 'status');
  if (wheel && !says(/ (what|how) (does|do|is|can) (the )?(copilot|autopilot|co pilot|guardian)\b/) && !says(/ (sell|craft) .* for me /)) return make('handover', 'on');

  // ---- What if ----
  const imagine = says(/ what (if|happens|would happen|will happen|happen) | suppose | imagine | if i (were|was|go|put|sell|buy|do|lose|fail|win|spend|invest|stay|wait|travel|work|borrow|take|stake|bet) /) && !says(/ what (happened|happens (at|on|in|when) the (end|season|night)) | when (the )?season /);
  if (imagine) { const move = askMoveIn(q, make); if (move) return move; }

  // ---- Reasons ----
  const mine = says(/ (i|my|me|am|we) /);
  if (says(/ (worried|worry|worries|concern\w*|weakness\w*|danger|dangers|biggest (problem|risk|threat|issue)|main (problem|risk|threat|issue)|what could go wrong|watch out) /) && named === 0 && !rival) return make('why', 'problem');
  if (says(/ (hurting|draining|costing|killing|ruining) (me|my \w+) /)) return make('money');
  if (says(/ (where|how) (did|does|has|is) (all )?(my|the) (money|cash) | what (did|do|have) i (earn|spend|make|spent|earned)\w* | (income|earnings|expenses|spending|profit)( |$)/) || (is('why') && is('money') && is('lose', 'spend', 'money') && !rival && !is('win'))) return make('money');
  if (is('why') || says(/ how come | what went wrong | what (am i|did i|are we) (doing |do )?wrong | biggest (mistake|problem|reason) | what is (the |my )?(problem|wrong) /)) {
    if (is('loan')) return make('loan', 'owe');
    if (says(/ (should i|would i|you|recommend\w*|suggest\w*|advice) /) && !is('lose', 'win')) return make('because', '', { of: last ?? make('move') });
    return is('luck') && !is('lose', 'win') ? make('explain', 'luck') : make('why');
  }
  if (is('luck') && mine) return make('why', 'luck');

  // ---- Loans ----
  if (is('loan') && !says(/ (bank of|river bank) /)) return make('loan', says(/ how much| what do i| do i owe| i owe | my (debt|loan|loans|debts) (is|are) | due /) && !says(/ (should|pay off|pay back|can i borrow|could i borrow) /) ? 'owe' : says(/ (repay|pay|paying|clear|settle|rid) /) ? 'repay' : says(/ (how do|how does|explain|what is an?|what are) .*(loans?|debt|interest)( work| mean)? $/) ? 'explain' : 'borrow');

  // ---- The other side ----
  const compared = says(/ (or|versus|vs|better than|instead of) /);
  if (rival && regions.length > 0 && says(/ (take|attack|grab|steal|claim|capture|conquer|want|wants|threaten|threatening|after|get) /) && !mine) return make('region', 'safe');
  if (rival && !says(/ (beat|beating|win against|defeat|outplay|catch up|catch) /) && !(is('win', 'score') && !is('past', 'next', 'money', 'threat')) && !(regions.length > 0 && is('take') && mine)) {
    if (is('money') || says(/ how (much|rich|many) | what does .* have /)) return make('rival', 'cash');
    if (is('threat') && !says(/ (stop|safe) from | winning /)) return make('rival', 'threat');
    if (says(/ where (is|was|are) /) && !says(/ (going|heading|next|will|headed) /)) return make('rival', 'where');
    if (says(/ (last|did|done|happened|doing|been|just|yesterday|recent\w*|moved|made|has) /) && !says(/ (next|going to|will|planning) /)) return make('rival', 'did');
    if (is('next', 'strategy', 'future', 'go') || says(/ (do|want|wants|trying|think|thinking|up to|after|move) /)) return make('rival', 'next');
    if (says(/ how (good|strong|smart|hard|dangerous) | is (it|he|she|the \w+|\w+) (good|strong|better|(playing|doing) (well|good|badly|okay|great|better)) /)) return make('rival', 'threat');
  }

  // ---- Getting back into it ----
  if (says(/ (get|come|fight|climb|claw) (my way )?back (in|into|on top|from|up) | turn (this|it|things|the (game|match)) around | (make|stage) a comeback /) && !regions.length) return make('recover');
  if (is('recover') && !says(/ (save|load) (the |my |this )?(game|match|file|progress) | money saved /) && !(regions.length > 0 && is('go', 'keep'))) return make('recover');
  if (says(/ (beat|defeat|outplay|win against|catch) (him|her|it|them|the \w+|this|\w+ ai|\w+) | how (do|can|could|should) i (still )?win | help me win | (what|how) .*(need|have|do) to (do to )?win /) && !regions.length && !says(/ (by|on|with|through|via) (regions?|points?|net worth|money) /)) return make(says(/ still | losing | behind /) ? 'recover' : 'plan', 'win');

  // ---- One thing against another ----
  if (compared && is('compare', 'advice', 'go', 'sell', 'work', 'site', 'spend') && !imagine) {
    const sides = text.replace(/ (is it|would it be|should i|better to|better|do i|which is|what is|whats|safer to|smarter to|best to|to) /g, ' ').split(/ (?:or|versus|vs|than|instead of) /).filter(side => side.trim() !== '').slice(0, 2);
    const options = sides.length === 2 ? sides.map(side => { const part = askRead(side, names); return askMoveIn(part, (kind, about, more) => ({ ...make(kind, about, more), region: part.regions[0] ?? null, good: part.goods[0] ?? null, site: part.sites[0] ?? null, amount: part.amount, ...more })); }) : [];
    if (options.length === 2 && options[0] && options[1]) return make('compare', 'moves', { options: options as AskRequest[] });
    if (options.length === 2 && regions.length === 2) return make('compare', 'moves', { options: regions.map(region => make('whatif', 'travel', { region, good: null, site: null, amount: null })) });
    if (sites.length === 2) return make('compare', 'moves', { options: sites.map(site => make('whatif', 'try', { site })) });
  }
  if (says(/ (what|whats|show|tell|remind) .*(my|our|the|your) plan( now| again| so far| please)? $/)) return make('plan');
  if (says(/ (which|what|best|better|compare|between|safest) .*(strateg\w+|plans?|approach\w*|tactics?|ways? to play|playstyle) /) && !(days !== null) && !says(/ (rest|next) /)) return make('compare', 'plans');

  // ---- Crafting and rules ----
  const how = says(/ (how (do|does|can|to|would|is|are)|what (is|are|does|do) (a |an |the )?|explain|what (is|are)|tell me (about|how)|rules|meaning|mean|means|understand|tutorial|teach) /);
  if (is('craft') && !is('money')) return says(/ (what|which|should|best|worth|good|any) /) && !says(/ how /) ? make('goods', 'craft') : make('explain', 'craft');
  const topic = askTopic(text);
  if (says(/ win .*(on|by|with|through|via) (the )?(regions?|points?|net worth) /)) return make(regions.length > 0 ? 'region' : 'explain', regions.length > 0 ? 'take' : says(/ regions? /) ? 'regions' : 'win');
  if (topic !== '' && (['guardian', 'contracts', 'fog', 'team', 'diplomacy', 'projects', 'equipment', 'sabotage', 'investments'].includes(topic) && named === 0)) return make('explain', topic);
  if (how && (says(/ (work|works|mean|means|meaning|explain|rules|tutorial|understand|explained|teach) /) || says(/ what (is|are) (a |an |the )?(\w+ )?(?<!my )(guardian|streaks?|mastery|levels?|xp|seasons?|win chance|copilot|perks?|abilit\w+|mercy \w+|sites?|stakes?|odds) $/)) && topic !== '' && named === 0 && !(is('advice') && says(/ should /)))
    return topic === 'win' ? make('facts', 'goal') : make('explain', topic);

  // ---- One more action ----
  if (says(/ (another|extra|more|additional|one more|buy|enough|second) (actions?|moves?|ap|points|action points) /)) return make('whatif', 'extra');

  // ---- Goods ----
  if (goods.length > 0 || (is('sell') && !(regions.length > 0 && is('go'))) || (is('goods', 'price') && says(/ (prices?|market|bag|stuff|items?|inventory|goods|resources?) /))) {
    if (says(/ (in|have in) (my|the) (bag|inventory|cargo) | what (am i carrying|goods|items|resources|stuff) (do i|have i) /) && !is('sell', 'buy')) return make('facts', 'bag');
    if (says(/ where | which region | best (place|price|region|market) | for the most | highest price /)) return make('goods', 'where');
    if (says(/ (will|going|gonna|expect) .*(prices?|up|down|rise|fall|drop|increase|decrease|worth) | prices? .*(up|down|rise|rising|fall|falling|change|drop|tomorrow) | (go|going) (up|down) | wait .*sell | sell .*(later|now or|wait) /)) return make('goods', 'trend');
    if (says(/ (buy|buying|purchase) /) && !is('sell')) return make('goods', 'buy');
    if (is('sell') || says(/ (hold on to|keep) /)) return make('goods', 'sell');
    if (goods.length > 0 || says(/ prices? /)) return make('goods', 'worth');
  }
  if (says(/ (buy|purchase) /) && regions.length === 0) return make('goods', 'buy');

  // ---- Regions ----
  const spends = says(/ (put|invest|stake|deposit|spend|bet|place|pour|dump) /);
  if (regions.length > 0 || says(/ (regions?|states?|territor(y|ies)) /) || says(/ where (should|do|can|could|would|to) .*(go|travel|move|head|visit|next) | (should|shall) i (stay|leave|move|travel|go) /)) {
    if (spends && regions.length > 0 && (amount !== null || !is('advice'))) return make('whatif', 'stake');
    if (says(/ (my|your) regions? .*(safe|risk|danger) | (protect|defend|keep|guard|lose|losing) (my |the )?/) && !says(/ (go|going|travel) /)) return make('region', 'safe');
    if (says(/ is .* (safe|at risk|secure|in danger) /)) return make('region', 'safe');
    if (says(/ (who|which|what|how many) .*(owns?|holds?|have|has|control\w*|own|hold|mine|got) | my regions /) && !says(/ (next|should|to (take|hold)|does it (cost|take)|need) /)) return make('region', regions.length > 0 ? 'who' : 'mine');
    if (says(/ (take|claim|capture|conquer|control|own|hold|grab|get|win|secure) /) && !says(/ (get|how) (to|there|do i get to) /)) return make('region', regions.length > 0 ? 'take' : 'which');
    if (regions.length === 0) return says(/ (go|travel|move|head|visit|stay|leave) /) ? make('move', 'travel') : make('region', 'which');
    if (is('go', 'advice') || says(/ (worth|cost|fare|far|get to|trip|good|how much) /)) return make('region', 'go');
    return make('region', 'about');
  }

  // ---- Sites ----
  if (says(/ how much (should|do|can|could) i (bet|stake|wager|risk|put) | (what|how big|which) .*(stake|bet|wager)( size)? .*(should|best|use) | bet (big|small|more|less) | (raise|lower|increase) (my |the )?(stake|bet|wager)s? /)) return make('site', 'stake');
  if (sites.length > 0) return make('site', says(/ (lose|fail|fails|failed) /) ? 'lose' : 'odds');
  if (says(/ (easiest|hardest|safest|best|riskiest|highest|most) .*(challenges?|sites?|attractions?|activit\w+|payout|reward) | which (challenges?|sites?|attractions?) /)) return make('site', says(/ (easiest|safest) /) ? 'easy' : 'best');
  if (says(/ my odds /) && !says(/ (win|winning|match|game) /)) return make('site', 'odds');
  if (says(/ (safest|safe|lowest risk|least risky|low risk|careful|without risk|no risk|safer) /) && !is('win', 'lose', 'score')) return make('move', 'safe');
  if (is('risk', 'chance') && !is('win', 'score') && !says(/ (match|game|lose|losing|my chances|chances do i) /) && says(/ (risky|odds|challenge|site|it|that|this|fail|sure) /)) return make('site', says(/ (lose|fail|fails) /) ? 'lose' : 'odds');
  if (says(/ (site|sites|challenge|challenges) /) && says(/ (lose|fail|fails) /)) return make('site', 'lose');
  if (says(/ (how many|which|what) (sites|challenges) .*(left|open|closed|remain\w*) | when .*(reopen|open again|available again|next season) /)) return make('facts', 'season');

  // ---- How it stands, and what comes ---
  if (says(/ how (many|much|long).*(days?|turns?|rounds?|time|game|match).*(left|remain\w*|to go|until|last|over|end) | (days?|turns?|rounds?) (are )?(left|remaining|to go) | when (does|will|is) (the |this )?(game|match|it) (end|over|finish\w*) /)) return make('facts', 'days');
  if (says(/ (what|which) (day|turn|round|date) (is|are|it) | what is the (day|turn|date) | (day|turn) number /)) return make('facts', 'day');
  if (says(/ how many (actions?|moves?|ap|points) | (actions?|moves?|ap) (do i have |are )?(left|remaining) | do i (still )?have (any )?(actions?|moves?) /)) return make('facts', 'actions');
  if (says(/ (how|what) .*(win|won|decided|goal|objective|victory|aim|point) .*(this|game|match|condition|on|by|with)?/) && says(/ (how (do|does|is|can|to)|what (is|are|decides)) /) && says(/ (win condition|goal|objective|aim|decided|by (regions?|points?|money)|on (regions?|points?|money)|point of|win) /) && !is('chance') && !says(/ (will|likely|am i|who is) /)) return make('facts', 'goal');
  if (says(/ (weather|season) /)) return make('facts', says(/ weather /) ? 'weather' : 'season');
  if (says(/ (my|what) (level|xp|streak|stats|abilit\w+|character)/)) return make('facts', 'level');
  if (says(/ (on track|on course|doing (well|good|ok|okay|fine|badly|great)) /)) return make('standing');
  if (says(/ (focus on|concentrate on|prioriti\w+) /)) return make('plan', 'win');
  if (days !== null && (is('money', 'future', 'strategy', 'score', 'win', 'advice') || says(/ (have|be|happen|do|look) /))) return make('plan', says(/ (how much|how many|will i have|where will|be worth|forecast|predict\w*|end up) /) ? 'amount' : '');
  if (is('win', 'lose', 'score') || (is('chance') && !is('site')) || says(/ (still in it|any hope|is it over|give up|how (am i|are we|is it|is the match|are things) (doing|going|looking)|who is (first|better)|gap|difference between us) /)) return make('standing');
  if (says(/ how much (money|cash)?( do i have| have i got| do i own| is in my|.* i have now)|what (do|have) i (have|got|own) |(my|what) (cash|money|balance|net worth)( is| now)? $|how (rich|broke) am i/)) return make('facts', 'cash');
  if (is('strategy') || says(/ (next (few|couple of|several|\w+) (days?|turns?|rounds?|moves)|rest of|long term|ahead|end (of|up)|future|outlook|forecast|predict\w*|expect) /)) return make('plan', says(/ (how much|will i have|end up|forecast|predict\w*|outlook) /) ? 'amount' : '');

  // ---- What just happened, what to do now ---
  if (says(/ (explain|what|why|tell) .*(last|previous|just|happened) .*(move|turn|day|action|happened|night)?/) && is('past') && !says(/ should /)) return make('last');
  if (says(/ (earn|make|get) .*(money|cash|more|rich) | (money|cash) (fast|quick|quickly) | get rich /)) return make('move', 'earn');
  if (is('spend') && is('money', 'spend')) return amount !== null && !says(/ (what|how|where|should) /) ? make('whatif', 'stake') : make('move', 'spend');
  if (is('work') && !is('explain') || says(/ (should i|worth) (work|working) /)) return make('whatif', 'work');
  if (is('advice') || says(/ (do|play|move|try|start|begin|turn|now) /) && says(/ (what|how|which|where|best|next|do not know|no idea|should) /) || says(/ (bored|lost|confused|no idea|do not know|not sure|unsure) /)) return make('move', '');
  if (says(/ (end|finish|skip|pass) (the |my |this )?(day|turn) /)) return make('whatif', 'nothing');
  return make('unknown');
}

/** The move somebody imagines, or null when none is named. */
function askMoveIn(q: AskText, make: (kind: AskKind, about?: string, more?: Partial<AskRequest>) => AskRequest): AskRequest | null {
  const says = (pattern: RegExp): boolean => pattern.test(q.text);
  if (says(/ (lose|fail|fails|failed|goes wrong|does not work) /) && !says(/ (region|match|game) /)) return make('site', 'lose');
  if (says(/ (nothing|end (the |my )?(day|turn)|wait|pass|skip) /)) return make('whatif', 'nothing');
  if (says(/ (sell|selling|sold) /)) return make('whatif', 'sell');
  if (says(/ (borrow|loan) /) && !says(/ (repay|pay) /)) return make('whatif', 'borrow');
  if (says(/ (repay|pay off|pay back|clear) /)) return make('whatif', 'repay');
  if (says(/ (another action|extra action|more action|one more action|buy an action) /)) return make('whatif', 'extra');
  if (says(/ (invest|put|stake|deposit|spend|bet|pour|all in|everything|take|hold|claim) /) && (q.regions.length > 0 || says(/ (region|here|there|state|it|everything|all) /)) && !says(/ (challenge|site) /)) return make('whatif', 'stake');
  if (q.sites.length > 0 || says(/ (challenge|site|risk|gamble|bet) /)) return make('whatif', 'try');
  if (q.regions.length > 0 || says(/ (travel|go to|move to|leave|fly|drive) /)) return make('whatif', 'travel');
  if (says(/ (work|working|wages|job) /)) return make('whatif', 'work');
  if (says(/ (stay|staying) /)) return make('whatif', 'stay');
  if (says(/ (buy|craft|make) /)) return make('goods', says(/ craft /) ? 'craft' : 'buy');
  if (says(/ (win|won|succeed|works) /)) return make('site', 'odds');
  return null;
}
