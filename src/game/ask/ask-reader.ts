// <imports> written by `npm run imports`: do not edit this block
import { ASK_LEXICON, type AskText } from './ask-words';
import { ASK_CARDS } from './ask-cards';
import { ASK_CORRECTIONS } from './ask-corrections';
// </imports>
// ============================================================================
// ASK: WHICH OF THE THINGS A PLAYER MAY WANT TO KNOW IS IT?
// ============================================================================
// People put the same question in a thousand ways. So the game keeps some 55 ways to ask for each of the 173 things it
// can answer (ask-cards.ts) and weighs a new question against all of them: which words, which pairs of words and which
// meanings are typical of one topic and rare in the others. That is counting, done once, at the first question. Where the
// counting is known to err, small corrections are added (ask-corrections.ts). Nothing is learned from the player, nothing
// leaves the page, and the same question always finds the same topic.
// ============================================================================

/** Words that mean the same in this game. */
const ASK_GROUPS = `
@who: @who tourist tourists businessman businessmen explorer explorers scientist scientists
rival: rival ai ais computer computers bot opponent opponents enemy cpu competitor adversary machine he him his she her rivals hes himself opposition competition robot
money: money cash dollars dollar bucks funds dough coins coin purse wallet pocket pockets balance bankroll quid fortune
stake: stake stakes staked staking bet bets betting wager wagers gamble gambling gambled
region: region regions state states territory territories area areas land turf
site: site sites challenge challenges attraction attractions activity activities sight sights
go: go travel travels travelled travelling traveling trip trips journey journeys fly flying flight flights drive driving head heading headed visit visiting went going gone walk train
sell: sell selling sold sells sale sales offload offloading dump dumping unload unloading flog flogging dispose disposing liquidate liquidating yeet
buy: buy buying bought buys purchase purchasing purchased acquire shop shopping
loan: loan loans borrow borrowing borrowed debt debts credit credits bank lend lender lenders leverage
repay: repay repaying repaid repayment payback settle settled settling
owe: owe owing owed outstanding unpaid
chance: chance chances odds probability likelihood percent percentage percentages
win: win winning wins won victory victories beat beating beats winner defeat prevail triumph victorious crush crushing outplay overtake dominate
lose: lose losing loses lost loss losses fail failing failed fails failure failures flop flops flopped whiff lossing
behind: behind trailing trail
ahead: ahead front leading
lead: lead leads
action: action actions moves goes turns
craft: craft crafting crafted crafts recipe recipes manufacture manufacturing workshop ingredients
copilot: copilot autopilot autoplay
now: now currently moment presently current present
prize: prize prizes reward rewards payout payouts pays jackpot winnings rewarding earnings
price: price prices pricing
pay: pay paying paid payment
best: best top ideal optimal smartest strongest greatest finest wisest dominant
better: better smarter wiser preferable
safe: safe safest safely safer secure careful carefully cautious cautiously harmless sensible
cheap: cheap cheapest cheaper inexpensive affordable affordably
expensive: expensive pricey costly dear costliest steep
cost: cost costs charge charged charges fee fees fare fares ticket tickets
get: get getting gets got gotten receive receives obtain bring brings
make: make making makes made create creating build produce produced
do: do doing does did done
keep: keep keeping keeps kept
hold: hold holding holds held control controls controlling controlled own owns owning owner owned possess possesses belong belongs belonging holder holdings
take: take taking takes took taken grab grabbing grabs claim claiming claimed seize capture nab conquer
steal: steal steals stealing snatch snatches outbid outbids stolen
worth: worth worthwhile value values valued valuable
goods: goods stuff items item wares merchandise product products commodity commodities stock stash resources junk possessions belongings
bag: bag backpack luggage inventory suitcase pack
carry: carry carrying carried hauling lugging
night: night nights tonight overnight nightfall asleep sleep slept sleeps
morning: morning woke wake dawn
weather: weather rain raining rainy storm stormy sunny sun cloud cloudy umbrella heat degrees wind sky forecast
season: season seasons winter summer autumn spring
explain: explain explained explains explaining explanation describe clarify elucidate define definition
reason: reason reasons reasoning logic cause caused causes justify justifies convince argument
hard: hard harder hardest difficult tough tougher difficulty hardly
easy: easy easiest easier simple simplest easyest
big: big bigger biggest large larger largest huge high higher highest
low: low lower lowest small smaller smallest little minimum
quick: quick quickest quickly fast faster fastest speed speedy soonest rapid
end: end ends ended ending finish finishes finished finishing final bedtime
start: start started starting starts begin beginning begins opening
score: score scores scored scoring points point
advice: advice advise advises advised suggest suggests suggested suggestion suggestions recommend recommends recommended recommendation recommendations tip tips proposal propose proposed counsel hint hints
adviser: adviser advisor coach
trust: trust trusted trustworthy reliable believe confident confidence accurate dodgy
plan: plan plans planning strategy strategies strat strats approach tactic tactics roadmap route gameplan outline
style: style styles way ways method
compare: compare compared comparison versus vs
risk: risk risks risky risked risking dangerous danger dangers reckless bold bolder daring aggressive agressive wild
luck: luck lucky unlucky misfortune jinxed unluckily
dice: dice die roll rolls rolled rolling rng random randomness
fair: fair unfair rigged rig rigging cheat cheats cheating scripted scripting legit secretly illegal
broke: broke bankrupt bankruptcy bust busted skint penniless empty
interest: interest compound
save: save saved saves saving autosave preserve
undo: undo undone revert reverse misclick misclicked cancel
settings: settings setting sound sounds music mute animation animations dark options mode
restart: restart restarting
fade: fade fades faded fading half halve halves halved halving shrink shrinks shrank shrunk evaporate evaporated vanish vanished vanishes decay decays decaying disappear disappears disappeared dissolve reset resets wipe wipes wiped chop chopped slash slashed nuke nuked erode eroded
help: help helped tutorial instruction instructions guide manual walkthrough teach lesson
rules: rules rule basics mechanics mechanic rulebook
colour: colour colours color colors shaded shading gold sand stripes striped magenta pink grey gray orange red blue green yellow purple teal
symbol: symbol symbols icon icons marker markers dot dots sign signs legend label labels arrow arrows circle diamond star
chart: chart graph diagram curve line lines squiggly axis wave
drop: drop dropped dropping drops fall falling fell fallen falls dip dips sink sinking crash crashed plunge decrease decreased slump tanked
rise: rise rising rises climb climbs jump jumped increase increased increasing
happen: happen happened happens happening occurred recap summary summarise summarising
play: play playing plays played
manage: manage managed handle handling steering steer automatic automatically auto wheel
character: character characters guy role class
ability: ability abilities skill skills power powers superpower talent talents special
streak: streak streaks row consecutive combo
mastery: mastery masteries master mastered mastering perk perks
level: level levels levelling leveling xp experience exp
business: business businesses company companies firm hotel investment investments venture
refund: refund refunds refunded resale resell resold
invest: invest investing invested
influence: influence influences sway pull presence popularity popular foothold grip
tie: tie tied draw equal equally tiebreak tiebreaker identical
job: job jobs shift shifts wage wages labour salary
work: work works working worked
skip: skip skipping skips skipped pass passing idle idling rest resting wait waiting waited await
extra: extra additional bonus bonuses fourth
left: left leftover leftovers unused remaining remains
closed: closed close closes locked lock locks greyed unavailable blocked block cooldown clickable
open: open opens opened reopen available unlock fresh
again: again retry repeat repeating twice another
place: place places spot spots location destination destinations somewhere anywhere town
need: need needs needed require required requires requirement must mandatory compulsory obligatory obliged forced necessary
think: think thinking thinks reckon reckons guess opinion view suppose
tell: tell tells telling show shows showing list remind say says
quit: quit exit abandon leave leaving leaves bail bounce depart
mistake: mistake mistakes blunder blunders blundered error errors wrong regret
afford: afford afforded
profit: profit profits profitable lucrative income gain gains earn earns earning earned benefit benefits
spend: spend spending spent expense expenses outgoings budget
catch: catch catching comeback recover rescue recoverable turnaround chase chasing salvage
matter: matter matters affect affects affecting effect effects influenced
follow: follow following follows shadow shadowing copy copying tail
threat: threat scared afraid fear worry worried nervous worries formidable
near: near nearby closest nearest nextdoor
trade: trade trading trader
next: next upcoming
finger: finger tap press pressed pressing click clicked clicking button buttons
who: who whos whose
hello: hello hi hey yo
thanks: thanks thank thx cheers
minimum: least
reach: reach reaching reached hit hits hitting achieve achieving arrive attain attainable realistic feasible doable target
hopeless: hopeless doomed cooked toast screwed gg ff forfeit concede surrender resign pointless useless
record: record records leaderboard highscore highscores grade rank ranking rankings margin medal trophy
weak: weak weakest weakness weaknesses vulnerable crack cracks loosest shaky exposed
nobody: nobody none neutral unowned unclaimed
sure: sure certain guaranteed guarantee certainty surefire definite definitely
schedule: schedule agenda itinerary timetable todo checklist order sequence
stay: stay stays staying stayed stick sticking linger hang hanging camp camping remain
maximum: maximum max limit limits limited cap caps capped ceiling maxed
average: average typical normal usual usually normally
today: today todays
tomorrow: tomorrow tomorrows tommorow
yesterday: yesterday yesterdays`;
/** Words that say nothing about the question. */
const ASK_FLUFF = new Set('the a an please pls so ok okay just really of um uh hmm hm chat mate dear kindly lol tbh idk honestly basically actually simply quite rather very maybe perhaps bro grateful wonder wondering curious sorry well then oh and'.split(' '));

/** A word without its ending: "flights" and "flight", "making" and "make". */
function askTrunk(word: string): string {
  let trunk = word;
  for (const end of ['ing', 'ed', 'es', 's', 'ly', 'est', 'er']) if (trunk.endsWith(end) && trunk.length - end.length >= 3) { trunk = trunk.slice(0, -end.length); break; }
  if (/[ei]$/.test(trunk) && trunk.length > 3) trunk = trunk.slice(0, -1);
  if (trunk.endsWith('y') && trunk.length > 3) trunk = trunk.slice(0, -1);
  return trunk.length > 3 && trunk[trunk.length - 1] === trunk[trunk.length - 2] ? trunk.slice(0, -1) : trunk;
}
const askHash = (text: string): number => { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); return h >>> 0; };
const askJoin = (a: number, b: number): number => { const h = Math.imul(a ^ (a >>> 15), 0x85ebca6b) ^ Math.imul(b ^ (b >>> 13), 0xc2b2ae35); return Math.imul(h ^ (h >>> 16), 0x27d4eb2f) >>> 0; };

/** What a word stands for: itself, its group and the meanings it may have. Worked out once per word. */
interface AskWord { readonly own: number; readonly group: number; readonly grouped: boolean; readonly means: readonly number[] }
let askGroupOf: ReadonlyMap<string, string> | null = null, askMeansOf: ReadonlyMap<string, readonly number[]> | null = null;
const askSeen = new Map<string, AskWord>();
function askWord(word: string): AskWord {
  const seen = askSeen.get(word); if (seen) return seen;
  askGroupOf ??= new Map(ASK_GROUPS.trim().split('\n').flatMap(line => { const [name, words] = line.split(': '); return words.split(' ').map(w => [w, `*${name}`] as const); }));
  if (!askMeansOf) { const means = new Map<string, number[]>(); for (const [meaning, words] of Object.entries(ASK_LEXICON)) for (const w of words.split(' ')) means.set(w, [...(means.get(w) ?? []), askHash(meaning)]); askMeansOf = means; }
  const group = askGroupOf.get(word), trunk = word.startsWith('@') ? word : askTrunk(word), made = { own: askHash(trunk), group: askHash(group ?? trunk), grouped: group !== undefined, means: askMeansOf.get(word) ?? [] };
  if (askSeen.size < 6000) askSeen.set(word, made);
  return made;
}

/** The marks of a question, and how much each counts: a word's group, the word itself, two words side by side, two with one between them, a meaning. */
const ASK_WEIGHTS = [1, 0.7, 0.7, 0.4, 0.6], ASK_KIND = 2 ** 32, ASK_WHOLE = 5 * ASK_KIND, ASK_DRAWERS = 32, ASK_EDGE = [askHash('^'), askHash('$')];
/** A remark beside a question counts less than the question: "I have two opals. What now?" */
const ASK_REMARK = 0.7;

/** Sentences as they are kept in ask-cards.ts: names and numbers as "@region" and "@money", " / " between sentences and "?" behind those that ask. */
export function askFrame(frames: AskText['frames']): string {
  const all = frames.map(({ words, asks }) => ({ words: words.filter(word => !ASK_FLUFF.has(word)), asks })).filter(({ words }) => words.length > 0), kept = all.length > 0 ? all : frames.filter(({ words }) => words.length > 0);
  return kept.map(({ words, asks }) => words.join(' ') + (asks && kept.length > 1 ? ' ?' : '')).join(' / ');
}

/** Calls `mark` for everything the counting looks at. */
function askMarks(frame: string, mark: (key: number, remark: boolean) => void): void {
  const sentences = frame.split(' / '), asked = sentences.some(text => text.endsWith(' ?'));
  for (const text of sentences) {
    const remark = asked && !text.endsWith(' ?'), words = (text.endsWith(' ?') ? text.slice(0, -2) : text).split(' ').map(askWord);
    words.forEach((word, i) => {
      mark(word.group, remark); if (word.grouped) mark(ASK_KIND + word.own, remark);
      mark(2 * ASK_KIND + askJoin(i === 0 ? ASK_EDGE[0] : words[i - 1].group, word.group), remark);
      if (i > 1) mark(3 * ASK_KIND + askJoin(words[i - 2].group, word.group), remark);
      for (const meaning of word.means) mark(4 * ASK_KIND + meaning, false);
    });
    if (words.length > 0) mark(2 * ASK_KIND + askJoin(words[words.length - 1].group, ASK_EDGE[1]), remark);
  }
}

/** The marks of a sentence, each once with the most it counts for. */
export function askMarked(frame: string): Map<number, number> {
  const marks = new Map<number, number>(); askMarks(frame, (key, remark) => { const weight = ASK_WEIGHTS[Math.floor(key / ASK_KIND)] * (remark ? ASK_REMARK : 1); if (weight > (marks.get(key) ?? 0)) marks.set(key, weight); });
  return marks;
}

/** What was counted: for every mark the topics it was seen in and how often. */
export interface AskMemory { readonly topics: number; readonly keys: Float64Array; readonly from: Uint32Array; readonly topic: Uint8Array; readonly count: Float32Array; /** All marks of a topic together. */ readonly size: Float64Array; /** What is added to the counting: for every mark some topics, and how much; and for every topic how often people ask for it. */ readonly more?: { readonly from: Uint32Array; readonly topic: Uint8Array; readonly much: Float32Array; readonly likes: Float32Array } }

/** Counts the examples, [topic, frame], a few at a time, so that nothing on the screen has to wait for it. */
function* askCounting(examples: readonly (readonly [topic: number, frame: string])[], topics: number): Generator<void, AskMemory> {
  // A mark, its topic and whether it stood in a remark, as one number: sorted, equal ones lie side by side. Sorted drawer by drawer, the smallest numbers first: all of them at once would take a tenth of a second.
  const drawers = Array.from({ length: 6 * ASK_DRAWERS }, (): number[] => []), put = (key: number, rest: number): void => { drawers[Math.floor(key / (ASK_KIND / ASK_DRAWERS))].push(key * 512 + rest); };
  for (let i = 0; i < examples.length; i++) {
    const [topic, frame] = examples[i];
    askMarks(frame, (key, remark) => { put(key, topic * 2 + (remark ? 1 : 0)); });
    put(ASK_WHOLE + askHash(frame), topic * 2);
    if (i % 25 === 24) yield;
  }
  const keys: number[] = [], from: number[] = [], topic: number[] = [], count: number[] = [], size = new Float64Array(topics);
  for (const drawer of drawers) {
    yield;
    for (const code of Float64Array.from(drawer).sort()) {
      const pair = Math.floor(code / 2), key = Math.floor(pair / 256), at = pair - key * 256, weight = key >= ASK_WHOLE ? 0 : ASK_WEIGHTS[Math.floor(key / ASK_KIND)] * (code % 2 === 1 ? ASK_REMARK : 1);
      if (keys[keys.length - 1] !== key) { keys.push(key); from.push(topic.length); }
      if (topic.length > from[from.length - 1] && topic[topic.length - 1] === at) count[count.length - 1] += weight; else { topic.push(at); count.push(weight); }
      size[at] += weight;
    }
  }
  yield; from.push(topic.length);
  return { topics, keys: Float64Array.from(keys), from: Uint32Array.from(from), topic: Uint8Array.from(topic), count: Float32Array.from(count), size };
}
/** The same in one go. */
export function askLearn(examples: readonly (readonly [topic: number, frame: string])[], topics: number): AskMemory {
  const counting = askCounting(examples, topics); let step = counting.next(); while (!step.done) step = counting.next(); return step.value;
}

/** Where a mark stands in the memory, or -1. */
export function askFind({ keys }: AskMemory, key: number): number {
  let low = 0, high = keys.length - 1;
  while (low <= high) { const middle = (low + high) >> 1, at = keys[middle]; if (at === key) return middle; if (at < key) low = middle + 1; else high = middle - 1; }
  return -1;
}

/** How well a question fits every topic. Only differences mean something. */
export function askWeigh(memory: AskMemory, frame: string): Float64Array {
  const { topics, from, topic, count, size, more } = memory, seen = 0.05, rare = 0.01, total = size.reduce((a, b) => a + b, 0), marks = askMarked(frame), fit = new Float64Array(topics);
  const length = Math.sqrt([...marks.values()].reduce((sum, x) => sum + x * x, 0)) || 1, all = rare * memory.keys.length; // `rare` small: a topic with few examples stands level with one that has many
  let weights = 0;
  for (const [key, weight] of marks) {
    const at = askFind(memory, key); if (at < 0) continue;
    if (more) for (let i = more.from[at]; i < more.from[at + 1]; i++) fit[more.topic[i]] += weight / length * more.much[i];
    let sum = 0; for (let i = from[at]; i < from[at + 1]; i++) sum += count[i];
    // A mark of many topics tells less than one of a few.
    const w = weight / length * Math.min(1, Math.log(topics / (from[at + 1] - from[at])) / 3 + 0.2), none = Math.log(seen / (sum + seen)); weights += w;
    for (let i = from[at]; i < from[at + 1]; i++) fit[topic[i]] += w * (Math.log((count[i] + seen) / (sum - count[i] + seen)) - none);
  }
  for (let i = 0; i < topics; i++) fit[i] += weights * Math.log((total - size[i] + all) / (size[i] + all)) + (more ? more.likes[i] : 0);
  return fit;
}

/** How much of a question has been heard before: the share of its words that some example holds. */
export function askHeard(memory: AskMemory, frame: string): { readonly heard: number; readonly words: number; readonly of: number } {
  const words = [...new Set(frame.replace(/ \?(?= \/|$)/g, '').split(/ \/ | /))].filter(word => word !== ''), known = words.filter(word => askFind(memory, askWord(word).group) >= 0).length;
  return { heard: words.length === 0 ? 0 : known / words.length, words: known, of: words.length };
}

/** The one topic whose examples hold exactly this question, or -1. */
function askExact(memory: AskMemory, frame: string): number {
  const at = askFind(memory, ASK_WHOLE + askHash(frame));
  return at >= 0 && memory.from[at + 1] - memory.from[at] === 1 ? memory.topic[memory.from[at]] : -1;
}

/** The 64 letters the corrections are written in. */
export const ASK_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** The counting with its corrections. They are written mark by mark: how many marks further on (0: 63, and on), how many corrections (63: and more follow), and for each one two letters, 18 times the topic and one of nine steps down or up. They belong to one set of examples only: with any other the counting stays as it is. */
export function askCorrected(memory: AskMemory, { marks, step, likes, text }: { readonly marks: number; readonly step: number; readonly likes: readonly number[]; readonly text: string }): AskMemory {
  if (memory.keys.length !== marks) return memory;
  const number = new Uint8Array(128), from = new Uint32Array(marks + 1), topic: number[] = [], much: number[] = []; for (let i = 0; i < 64; i++) number[ASK_LETTERS.charCodeAt(i)] = i;
  let at = 0, mark = -1; const read = (): number => number[text.charCodeAt(at++)];
  while (at < text.length) {
    const far = read(); mark += far === 0 ? 63 : far; if (far === 0) continue;
    for (let some = 63; some === 63;) { some = read(); for (let i = 0; i < some; i++) { const code = read() * 64 + read(), steps = code % 18; topic.push(Math.floor(code / 18)); much.push((steps > 8 ? steps - 8 : steps - 9) * step / ASK_SHARP); } }
    from[mark + 1] = topic.length;
  }
  for (let i = 1; i <= marks; i++) if (from[i] < from[i - 1]) from[i] = from[i - 1];
  return { ...memory, more: { from, topic: Uint8Array.from(topic), much: Float32Array.from(much), likes: Float32Array.from(likes, x => x / 100 / ASK_SHARP) } };
}

let askMemory: AskMemory | null = null, askWork: Generator<void, AskMemory> | null = null;
/** All of it: the examples are taken apart, counted and corrected. */
function* askLearning(): Generator<void, AskMemory> {
  const examples = ASK_CARDS.flatMap(([, , texts], topic) => texts.split('|').map(frame => [topic, frame] as const)); yield;
  const counted = yield* askCounting(examples, ASK_CARDS.length); yield;
  return askCorrected(counted, ASK_CORRECTIONS);
}
function askCountOn(): boolean {
  if (askMemory) return true;
  askWork ??= askLearning(); const step = askWork.next(); if (step.done) { askMemory = step.value; askWork = null; }
  return askMemory !== null;
}
/** The examples of the game, counted: some hundred milliseconds, unless it was done before in small steps, as soon as a match is on the screen. */
export function askKnown(): AskMemory { while (!askCountOn()); return askMemory!; }
/** The same counting as steps for an idle browser (warm-up.ts). */
export function* askCounted(): Generator<void, void, void> { while (!askCountOn()) yield; }
let askPreparing = false;
/** Counts in small steps between other work. Called when somebody is about to type a question. */
export function askPrepare(): void {
  if (askPreparing || askMemory) return;
  askPreparing = true; const go = (): void => { const until = performance.now() + 12; while (!askCountOn()) if (performance.now() > until) { setTimeout(go, 0); return; } askPreparing = false; }; setTimeout(go, 0);
}

/** The rival's name can mean the rival or the character: both readings count, each as much as it is sure, and the rival a little more. */
const askEither = (its: readonly AskRanked[], own: readonly AskRanked[]): readonly AskRanked[] => { const other = new Map(own.map(x => [x.topic, x.share])); return its.map(({ topic, share }) => ({ topic, share: 0.6 * share + 0.4 * other.get(topic)! })).sort((a, b) => b.share - a.share); };
export interface AskRanked { readonly topic: number; /** How likely it is meant, 0 to 1. */ readonly share: number }
/** The topics a question may mean, the likeliest first. */
export function askRank(q: Pick<AskText, 'frames' | 'its'>, memory: AskMemory = askKnown()): readonly AskRanked[] {
  if (q.its) return askEither(askRank({ frames: q.its, its: null }, memory), askRank({ frames: q.frames, its: null }, memory));
  const frame = askFrame(q.frames), fit = askWeigh(memory, frame), exact = askExact(memory, frame), best = Math.max(...fit), heat = [...fit].map(x => Math.exp((x - best) * ASK_SHARP)), sum = heat.reduce((a, b) => a + b, 0);
  return heat.map((x, topic) => ({ topic, share: exact >= 0 ? (topic === exact ? 1 : 0) : x / sum })).sort((a, b) => b.share - a.share || fit[b.topic] - fit[a.topic]);
}
/** Turns differences of fit into shares; measured on writers whose sentences were left out. */
export const ASK_SHARP = 1.5;
