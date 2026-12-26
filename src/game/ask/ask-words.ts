// <imports> written by `npm run imports`: do not edit this block
import { type KernelTables } from '../../kernel/tables';
import { type KernelState } from '../../kernel/state';
import { kernelRegionName } from '../../kernel/play';
import { atlasWorkshopShows } from '../play/atlas-view';
import { askEveryday, askUsual } from './ask-dictionary';
import { type AskSeen, askSeenIn } from './ask-seen';
import { askEventName } from './ask-parts';
// </imports>
// ============================================================================
// ASK: WHAT SOMEBODY TYPED, AS WORDS THE GAME KNOWS
// ============================================================================
// Mends the spelling, finds regions, goods, sites and the rival by any name they go by, and reads amounts and days. No
// answer is chosen here. Nothing leaves the page, and the same words always read the same.
// ============================================================================

/** What a word is about. A word may stand in several rows. */
export const ASK_LEXICON = {
  win: 'win wins winning winner won victory victorious ahead lead leading',
  lose: 'lose loses losing loser lost losses loss behind trailing defeat defeated beaten beating worse',
  score: 'score scores scoreboard standing standings result results position doing',
  chance: 'chance chances odds probability likely unlikely percent percentage',
  risk: 'risk risky risks dangerous gamble safe safest safer safely secure certain sure fail fails failing failed',
  rival: 'ai rival opponent opponents enemy computer bot competitor adversary cpu',
  next: 'next going will planning plans plan heading about upcoming coming intend intends intention intentions',
  past: 'last did happened done doing just recent recently earlier previous previously yesterday moved',
  threat: 'attack attacks attacking threat threats threaten threatens threatening danger dangerous worry worried afraid scared steal hurt sabotage stop fear',
  money: 'money cash dollars dollar funds bucks economy income finances budget wealth rich broke profit earn earned earning earnings afford',
  spend: 'spend spending invest investing investment put putting deposit stake staking bet betting wager wagering',
  sell: 'sell selling sale sold cash',
  buy: 'buy buying purchase purchasing bought shop shopping get',
  price: 'price prices priced worth value valued valuable cost costs costing expensive cheap cheapest pricey much',
  go: 'go goes going travel travelling traveling trip visit visiting fly drive leave leaving stay staying move moving head journey fare fares ticket',
  take: 'take takes taking claim claiming capture conquer control controlling own owning grab hold holding holds secure seize win get',
  keep: 'protect protecting defend defending keep keeping safe secure lose guard',
  region: 'region regions state states territory territories area areas place places land lands map',
  loan: 'loan loans debt debts owe owed owing borrow borrowing borrowed repay repaying credit lender bank interest',
  repay: 'repay repaying pay paying clear settle',
  work: 'work working wages wage job',
  site: 'challenge challenges site sites attempt attempts try trying event events attraction attractions activity activities',
  goods: 'goods good stuff items item bag inventory resource resources things cargo market markets sells',
  craft: 'craft crafting crafts recipe recipes workshop make making build ingredients',
  day: 'day days turn turns round rounds time long date',
  action: 'action actions moves ap points',
  mine: 'my mine own i me have',
  explain: 'explain explained explanation work works mean means meaning rule rules tutorial guide does understand understanding',
  advice: 'advice advise tip tips hint hints help helping recommend recommended recommendation recommendations suggest suggestion suggestions should best smartest smart better optimal ideal wisest wise clever stuck idea ideas options option',
  recover: 'recover recovery recovering comeback catch turnaround rescue save saving fix rebound climb',
  strategy: 'strategy strategies plan plans planning approach gameplan tactic tactics path route long-term',
  compare: 'better best compare versus vs or prefer worse between difference',
  handover: 'autopilot copilot co-pilot automate automatic automatically delegate manage managing handle handling takeover',
  future: 'will future forecast predict prediction outlook expect end finish finishing finally eventually',
  why: 'why reason reasons cause causes because',
  luck: 'luck lucky unlucky unfair random dice cheating cheat rigged',
  weather: 'weather sunny cloudy rainy stormy rain storm',
  season: 'season seasons summer autumn winter spring reopen reopens open opens closed again',
  level: 'level levels xp experience streak streaks mastery perk perks ability abilities talent talents skill skills stats',
  goal: 'goal goals objective objectives aim condition',
  quit: 'stop cancel quit disable off end pause back myself'
} as const;
export type AskMeaning = keyof typeof ASK_LEXICON;

/** How people type in a hurry. */
const ASK_SHORTHAND: Readonly<Record<string, string>> = Object.fromEntries((
  'teh=the|hte=the|exept=except|excpet=except|th=the|adn=and|taht=that|yuo=you|fo=of|ot=to|si=is|ti=it|wehn=when|wich=which|wat=what|wut=what|wht=what|waht=what|whta=what|whats=what is|wats=what is|whos=who is|wheres=where is|hows=how is|whens=when is|thats=that is|its=it is|theres=there is|lets=let us|im=i am|ive=i have|id=i would|ill=i will|youre=you are|cnat=can not|cnt=can not|mustve=must have|mightve=might have|couldve=could have|shouldve=should have|wouldve=would have|whatve=what have|howve=how have|dosnt=does not|dosent=does not|dont=do not|havnt=have not|havent=have not|'
  + 'shud=should|shuld=should|shoud=should|sould=should|shld=should|cud=could|wud=would|wld=would|dont=do not|doesnt=does not|didnt=did not|cant=can not|cannot=can not|wont=will not|isnt=is not|arent=are not|havent=have not|'
  + 'u=you|ur=your|r=are|y=why|n=and|w=with|pls=please|plz=please|gimme=give me|gonna=going to|wanna=want to|gotta=have to|lemme=let me|dunno=do not know|idk=i do not know|cuz=because|coz=because|bc=because|cos=because|rn=now|atm=now|asap=now|'
  + 'youd=you would|youll=you will|youve=you have|weve=we have|theyre=they are|theyve=they have|theyll=they will|hes=he is|shes=she is|wasnt=was not|werent=were not|hasnt=has not|hadnt=had not|wouldnt=would not|couldnt=could not|shouldnt=should not|aint=is not|itll=it will|thatll=that will|whatll=what will|wholl=who will|whatcha=what are you|outta=out of|lotta=lot of|kinda=kind of|sorta=sort of|sel=sell|wen=when|wot=what|wots=what is|woz=was|hav=have|hv=have|abt=about|b4=before|yday=yesterday|def=definitely|defo=definitely|prob=probably|probs=probably|diff=different|calc=calculate|rec=recommend|cpu=computer|gday=hello|thx=thanks|ty=thanks|cheers=thanks|'
  // Words that are spelled right and mostly mean something else here.
  + 'loose=lose|looses=loses|loosing=losing|looser=loser|steak=stake|steaks=stakes|cite=site|cites=sites|prise=prize|prises=prizes|dosh=money|quid=dollars|skint=broke|righto=right|'
  + 'tmrw=tomorrow|tmr=tomorrow|tho=though|thru=through|bout=about|em=them|ppl=people|opp=opponent|opps=opponent|moneys=money|monies=money|ok=okay|k=okay|yep=yes|yeah=yes|yup=yes|nah=no|nope=no|info=about|strat=strategy|strats=strategies|chal=challenge|inv=inventory|croc=crocodile|crocs=crocodile|roo=kangaroos|roos=kangaroos|'
  // Slips that are nearer to another word than to the one that is meant.
  + 'realy=really|finaly=finally|usualy=usually|actualy=actually|totaly=totally|normaly=normally|basicaly=basically|carefuly=carefully|especialy=especially|everythings=everything is|nothings=nothing is|somethings=something is|everyones=everyone is|nobodys=nobody is|whys=why is|borring=boring|sumary=summary|summery=summary|sudenly=suddenly|perls=pearls|perl=pearl|nite=night|nites=nights|tonite=tonight|2nite=tonight|2day=today|2moro=tomorrow|agen=again|agn=again|todya=today|tody=today|alot=a lot|aswell=as well|rember=remember|remeber=remember|dissapeared=disappeared|dissapear=disappear|prolly=probably|melb=melbourne|syd=sydney|bris=brisbane|brissie=brisbane|freo=perth|mony=money|moeny=money|monney=money|muney=money|mney=money|chanse=chance|chanses=chances|chanc=chance'
).split('|').map(pair => pair.split('=') as [string, string]));

/** The words a word may come from: "playing" from "play", "making" from "make", "bigger" from "big". */
export function askRoots(word: string): string[] {
  const roots = [word];
  for (const end of ['s', 'es', 'd', 'ed', 'ing', 'r', 'er', 'st', 'est', 'ly', 'y']) {
    if (!word.endsWith(end) || word.length - end.length < 2) continue;
    const root = word.slice(0, -end.length); roots.push(`${root}e`);
    // A short word doubles its last letter: "better" comes from "bet", "beter" is a slip.
    if (!/^(ed|ing|er|est|y)$/.test(end) || !/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(root)) roots.push(root);
    if (root.endsWith('i')) roots.push(`${root.slice(0, -1)}y`);
    if (root.length > 3 && root[root.length - 1] === root[root.length - 2]) roots.push(root.slice(0, -1));
    if (end === 's' && root.length > 5) roots.push(...askRoots(root).slice(1)); // "settings"
  }
  return roots;
}
/** A word that is spelled right, so nothing is mended about it. */
const askSound = (word: string, known: ReadonlySet<string>): boolean => word.length < 4 || /\d/.test(word) || askRoots(word).some(root => known.has(root) || askEveryday.has(root));

/** The names regions go by besides their own: short forms, capitals, nicknames. */
export const ASK_PLACES: Readonly<Record<string, readonly string[]>> = {
  QLD: ['queensland', 'qld', 'brisbane', 'cairns', 'townsville', 'whitsundays'], NSW: ['new south wales', 'nsw', 'sydney', 'harbour bridge', 'harbor bridge', 'newcastle', 'byron bay'], VIC: ['victoria', 'vic', 'melbourne', 'geelong', 'ballarat'], TAS: ['tasmania', 'tas', 'tassie', 'hobart', 'launceston'],
  SA: ['south australia', 'south aus', 'adelaide', 'coober pedy', 'sa'], WA: ['western australia', 'west australia', 'western aus', 'perth', 'fremantle', 'broome', 'kalgoorlie', 'ningaloo', 'the west', 'out west', 'wa'], NT: ['northern territory', 'the north', 'nt', 'darwin', 'alice springs', 'top end', 'the red centre', 'the red center'], ACT: ['australian capital territory', 'capital territory', 'canberra', 'the capital', 'act']
};
/** Words in the names of sites that say nothing about which site is meant. */
const ASK_GOODS_FILLER = new Set('government research energy natural deep sea light heavy high kit data box cell suit gear polar climate extreme solar power wind license chart package set art fish core ice transport unspoiled minerals designer thermal survival southern ocean island tourist patrol navigation reserves bio tech marine rare red heat bag'.split(' '));
const ASK_SITE_FILLER = new Set('visit explore tour spot make a the in at with over of to national park great'.split(' '));
const ASK_SITE_SMALL = new Set('the a in at with over of to'.split(' '));
/** Words in the names of sites that mostly mean something else: "the market", "prices fall". They need a second word of the name beside them. */
const ASK_TRADES = new Set('sell sells selling sold buy buys buying bought price prices worth carry carrying bag goods market craft crafting make making made unit units leather trade'.split(' '));
const ASK_SITE_WEAK = new Set('market fall hot air central rock nature war white reserve house road spotting'.split(' '));
/** Short names for what is seen there. */
const ASK_SITE_SHORT: Readonly<Record<string, string>> = { devil: 'devils' };

export interface AskNames {
  readonly regions: readonly (readonly [readonly string[], number])[];
  readonly goods: readonly (readonly [readonly string[], number])[];
  /** The business of each region (contested matches), by the region it stands in. */
  readonly businesses: readonly (readonly [readonly string[], number])[];
  /** What can happen in a region: "wine festival", "the drought". */
  readonly events?: readonly (readonly string[])[];
  /** Per site: every word of its name, and those that tell it from others. */
  readonly sites: readonly { readonly site: number; readonly region: number; readonly words: readonly string[]; readonly telling: readonly string[] }[];
  readonly rival: readonly string[];
  readonly known: ReadonlySet<string>;
  /** The region where the player stands: "the museum" is the one there. */
  readonly here: number;
  /** The player's own character: any other name may be the rival's. */
  readonly own: string;
  /** Which goods are made, not found. */
  readonly crafted?: readonly boolean[];
  /** What the screen shows, worked out when a question needs it. */
  readonly seen?: () => AskSeen;
}
export const ASK_WHO: Readonly<Record<string, string>> = { tourist: 'Tourist', tourists: 'Tourist', businessman: 'Businessman', businessmen: 'Businessman', explorer: 'Explorer', explorers: 'Explorer', scientist: 'Scientist', scientists: 'Scientist' };

const askPlainWords = (text: string): string[] => text.toLowerCase().replace(/[^a-z0-9$%.,' -]/g, ' ').split(/[\s-]+/).map(word => word.replace(/[.,']+$|^[.,']+/g, '')).filter(word => word !== '');
/** The end of a word that only makes it plural. */
const askStem = (word: string): string => (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word);

/** All names of one match, prepared once. */
export function askNames(t: KernelTables, rival: string, here = -1, own = ''): AskNames {
  const byLength = <T extends readonly [readonly string[], number]>(list: T[]): T[] => list.sort((a, b) => b[0].length - a[0].length);
  const regions = byLength(t.regions.flatMap((id, i) => [...new Set([kernelRegionName(t, i).toLowerCase(), id.toLowerCase(), ...(ASK_PLACES[id] ?? [])])].map(name => [askPlainWords(name), i] as const)));
  // A good also goes by the one word that tells it from all others: "sugar", "pearls", "leather".
  const full = t.goods.map(name => askPlainWords(name)), alone = full.map((words, i) => words.filter(word => words.length > 1 && !ASK_GOODS_FILLER.has(word) && full.every((other, k) => k === i || !other.includes(word))));
  // A long name also goes by its first and last word: "thermal gear" is the Thermal Survival Gear.
  const ends = full.map(words => (words.length > 2 ? `${words[0]} ${words[words.length - 1]}` : '')), short = ends.map((name, i) => (name !== '' && ends.indexOf(name) === i && ends.lastIndexOf(name) === i && !full.some(words => words.join(' ') === name) ? [name.split(' ')] : []));
  const goods = byLength(full.flatMap((words, i) => [words, ...short[i]!, ...alone[i]!.map(word => [word])].map(name => [name, i] as const))), places = new Set(regions.filter(([words]) => words.length === 1).map(([words]) => words[0]!));
  const sites = t.sites.map((site, i) => { const words = askPlainWords(site.name); return { site: i, region: site.region, words, telling: words.filter(word => !ASK_SITE_FILLER.has(word) && !places.has(word)).map(askStem) }; });
  const businesses = t.business.flatMap(({ name }, region) => (name === '' ? [] : [[askPlainWords(name), region] as const]));
  const events = t.events.map(event => askPlainWords(askEventName(event)));
  const known = new Set<string>([...events.flat(), ...Object.values(ASK_LEXICON).flatMap(row => row.split(' ')), ...regions.flatMap(([words]) => words), ...goods.flatMap(([words]) => words), ...sites.flatMap(site => site.words), ...businesses.flatMap(([words]) => words), ...Object.keys(ASK_WHO)]);
  return { regions, goods, businesses, events, sites, rival: askPlainWords(rival), known, here, own, crafted: t.crafted };
}

/** Last words that say which made good is meant, as soon as only one good on the workshop's list ends so. */
const ASK_SHOWN_GOODS = new Set('gear kit sampler scanner torch rig suit boat cell package'.split(' '));
/** "The gear", "the sampler": the goods the workshop shows on the tab now, by their last word. */
function askShownGoods(s: KernelState, shop: boolean): readonly (readonly [readonly string[], number])[] {
  const { goods } = s.rules.tables, shown = atlasWorkshopShows(s).map(good => ({ good, word: askPlainWords(goods[good]).at(-1)! }));
  return shown.filter(({ good, word }) => ASK_SHOWN_GOODS.has(word) && !(shop && word === 'gear') && shown.every(other => other.good === good || other.word !== word)).map(({ good, word }) => [[word], good] as const);
}

/** The names of the match on the screen. */
export function askNamesIn(s: KernelState, rival: string, scene: (() => Parameters<typeof askSeenIn>[0]) | null = null): AskNames {
  let seen: AskSeen | null = null; const names = askNames(s.rules.tables, rival, s.sides[0].region, s.sides[0].who.name);
  return scene ? { ...names, goods: [...names.goods, ...askShownGoods(s, (scene().extras?.gear ?? null) !== null)], seen: () => (seen ??= askSeenIn(scene())) } : names;
}

const ASK_KEYBOARD = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
/** What it costs to read one letter for another: keys side by side and vowels are easily mixed up, others are not. */
function askSwap(a: string, b: string): number {
  if (a === b) return 0;
  const at = (letter: string): readonly [number, number] => { const row = ASK_KEYBOARD.findIndex(keys => keys.includes(letter)); return [row, row < 0 ? 0 : ASK_KEYBOARD[row]!.indexOf(letter)]; };
  const [rowA, keyA] = at(a), [rowB, keyB] = at(b);
  return ('aeiouy'.includes(a) && 'aeiouy'.includes(b)) || (rowA >= 0 && rowB >= 0 && Math.abs(rowA - rowB) <= 1 && Math.abs(keyA - keyB) <= 1) ? 1 : 1.5;
}
/** Slips between two words: a letter more, less or other, or two that changed places. More than `most` counts as far away. */
export function askDistance(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i]; let least = i;
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(last[j]! + 1, row[j - 1]! + 1, last[j - 1]! + askSwap(a[i - 1]!, b[j - 1]!));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2]! + 1);
      row.push(d); least = Math.min(least, d);
    }
    if (least > most) return most + 1;
    before = last; last = row;
  }
  return last[b.length]!;
}
/** How many slips a word of this length may have and still be the same word. */
const askSlips = (word: string): number => (word.length <= 3 ? 0 : word.length <= 5 ? 1 : 2);
const askAlike = (typed: string, word: string): boolean => typed === word || askStem(typed) === askStem(word);
/** The same word with a slip of the finger. The first letter is nearly always right, or it has changed places with the second. */
const askClose = (typed: string, word: string): boolean => {
  const slips = askSlips(typed.length > word.length ? typed : word);
  return (typed[0] === word[0] || (typed[0] === word[1] && typed[1] === word[0])) && askDistance(typed, word, slips) <= slips;
};

/** The nearest word of the game, for a word that is no word. */
function askMend(word: string, known: ReadonlySet<string>): string {
  if (askSound(word, known)) return word;
  let best = word, least = askSlips(word) + 0.25;
  for (const list of [known, askUsual]) for (const other of list) {
    if (other.length < 4 && word.length > 4) continue;
    const d = askDistance(word, other, least) + (word[0] === other[0] ? 0 : 0.75);
    if (d < least) { least = d; best = other; }
  }
  return best;
}

const ASK_NUMBERS: Readonly<Record<string, number>> = Object.fromEntries([
  ...'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').map((word, n) => [word, n] as const),
  ...'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').map((word, n) => [word, 20 + 10 * n] as const), ['couple', 2], ['few', 3]
]);
const ASK_SCALES: Readonly<Record<string, number>> = { hundred: 100, thousand: 1000, grand: 1000, k: 1000 };

/** What a number in a question counts. */
export type AskNumberKind = 'money' | 'percent' | 'days' | 'day' | 'count';
interface AskNumber { readonly value: number; readonly kind: AskNumberKind; /** Words it takes up, a following "dollars" or "days" included. */ readonly length: number }

/** The number that begins at this word: "$1,450", "2k", "37%", "three hundred bucks", "5 days", "day ten". */
function askNumberAt(words: readonly string[], at: number): AskNumber | null {
  const typed = /^(\$)?(\d[\d,]*(?:\.\d+)?)(k)?(\$|%)?$/.exec(words[at]!), day = (word: string | undefined): boolean => /^(day|days|turn|turns|round|rounds|night|nights|evening|evenings|morning|mornings)$/.test(word ?? '');
  let value = 0, length = 0;
  if (typed) { value = Number(typed[2]!.replace(/,/g, '')) * (typed[3] ? 1000 : 1); length = 1; if (!typed[3] && ASK_SCALES[words[at + 1] ?? ''] !== undefined) { value *= ASK_SCALES[words[at + 1]!]!; length = 2; } }
  else {
    let part = ASK_NUMBERS[words[at]!] ?? (words[at] === 'a' && ASK_SCALES[words[at + 1] ?? ''] !== undefined ? 1 : -1), sum = 0;
    if (part < 0) return null;
    for (length = 1; at + length < words.length; length++) {
      const word = words[at + length]!, scale = ASK_SCALES[word], more = ASK_NUMBERS[word];
      if (scale === 100 && part > 0 && part < 100) part *= 100;
      else if (scale === 1000 && part > 0) { sum += part * 1000; part = 0; }
      else if (more !== undefined && more > 0 && (more < 10 ? part % 10 === 0 && part >= 20 : part >= 100 && part % 100 === 0)) part += more;
      else if (word === 'and' && part >= 100 && (ASK_NUMBERS[words[at + length + 1] ?? ''] ?? 0) > 0) continue;
      else break;
    }
    value = sum + part;
  }
  if (words[at + length] === 'of' && (words[at] === 'couple' || words[at] === 'few')) length++;
  const next = words[at + length], money = typed?.[1] !== undefined || typed?.[4] === '$';
  if (typed?.[4] === '%' || next === 'percent' || next === '%') return { value, kind: 'percent', length: length + (typed?.[4] === '%' ? 0 : 1) };
  if (next === 'per' && words[at + length + 1] === 'cent') return { value, kind: 'percent', length: length + 2 };
  if (/^(dollar|dollars|bucks|cash)$/.test(next ?? '')) return { value, kind: 'money', length: length + 1 };
  if (!money && day(next) && value <= 60) return { value: Math.round(value), kind: 'days', length: length + 1 };
  if (!money && /^weeks?$/.test(next ?? '') && value <= 4) return { value: Math.round(value * 7), kind: 'days', length: length + 1 };
  if (!money && at > 0 && /^(day|turn|round)$/.test(words[at - 1]!) && value <= 60) return { value: Math.round(value), kind: 'day', length };
  // "Which one", "a few": a word, not a number.
  return length === 1 && /^(one|couple|few)$/.test(words[at]!) ? null : { value, kind: money || value >= 50 ? 'money' : 'count', length };
}

export interface AskText {
  /** The question with its spelling mended, a space at both ends. */
  readonly text: string;
  readonly words: readonly string[];
  readonly means: ReadonlySet<AskMeaning>;
  readonly regions: readonly number[];
  readonly goods: readonly number[];
  readonly sites: readonly number[];
  readonly amount: number | 'all' | 'half' | null;
  /** Every sum of money in it, in order. */
  readonly amounts: readonly number[];
  /** How far ahead: a number of days, 99 = to the end of the match. */
  readonly days: number | null;
  /** "On day 10". */
  readonly day: number | null;
  readonly percent: number | null;
  /** Any other number: "the next two". */
  readonly count: number | null;
  /** Two numbers against each other, as the influence in a region is written: "6:7". */
  readonly ratio: readonly [number, number] | null;
  /** The other side is meant. */
  readonly rival: boolean;
  /** The characters somebody names, as the game writes them. */
  readonly who: readonly string[];
  /** Sentence by sentence, the way the examples are written down: names and numbers as "@region", "@money", "@days". */
  readonly frames: readonly { readonly words: readonly string[]; readonly asks: boolean }[];
  /** The same with the rival's name read as "the rival", or null when nobody names it. */
  readonly its: AskText['frames'] | null;
}

/** Words before "festival" or "surge" that make it the one on the screen. */
/** Words in front of a business that is named by its last word alone: "the lodge", "my cafe". */
const ASK_OWNS = new Set('the a that this my his her its their your buy own harbour harbor mining eco surf research laneway outback'.split(' '));
/** What gold is the colour of: "the gold tick" is nothing to sell. */
const ASK_SIGNS = new Set('tick ticks diamond diamonds marker markers dot dots line lines region regions state states colour colours color colors frame underline mark marks thing things shape shapes stripe stripes one ones part parts area areas star button buttons bar bars'.split(' '));
const ASK_POINTS_AT = new Set('the a this that an of by from about during in current is'.split(' '));
/** Reads a question. */
export function askRead(question: string, names: AskNames): AskText {
  const loud = /\bACT\b/.test(question), parts = question.split(/(?<=[.!?;])\s+|\n+/).filter(part => /[a-z0-9]/i.test(part)), from: number[] = [];
  const typed = parts.flatMap((part, i) => {
    const plain = askPlainWords(part.replace(/\b(\d{1,2})\s?:\s?(\d{1,2})\b/g, 'ratio$1x$2').replace(/\b(co|auto)[- ]pilot/gi, '$1pilot').replace(/\b(wo|ca|sha)n[’']t\b/gi, (_, word: string) => (word.toLowerCase() === 'wo' ? 'will not' : word.toLowerCase() === 'ca' ? 'can not' : 'shall not')).replace(/n[’']t\b/gi, ' not').replace(/\b(what|who|where|how|when|that|it|there|here|he|she)[’']s\b/gi, '$1 is').replace(/[’']/g, '')).flatMap(word => (ASK_SHORTHAND[word] ?? word).split(' '));
    plain.forEach(() => from.push(i)); return plain;
  });
  const sound = typed.map(word => askSound(word, names.known)), taken = typed.map(() => false), stands: string[] = typed.map(() => ''), regions: number[] = [], goods: number[] = [], sites: number[] = [], places = new Map<string, number>(); // where each name stands
  const same = (at: number, word: string): boolean => askAlike(typed[at]!, word) || (!sound[at] && askClose(typed[at]!, word));
  // A name of several words may have a slip in one of them even where that makes another word: "New South Whales".
  const claim = (words: readonly string[], as: string, fits: (at: number) => boolean = () => true): number => {
    for (let at = 0; at + words.length <= typed.length; at++) {
      const off = words.filter((word, i) => taken[at + i] || !same(at + i, word)).length, near = off === 1 && words.length > 2 && words.every((word, i) => !taken[at + i] && (same(at + i, word) || askClose(typed[at + i]!, word)));
      if ((off === 0 || near) && fits(at)) { words.forEach((word, i) => { taken[at + i] = true; typed[at + i] = word; stands[at + i] = i === 0 ? as : '-'; }); return at; }
    }
    return -1;
  };
  const named = (list: AskNames['regions']): void => {
    for (const [words, region] of list) {
      const at = claim(words, '@region', i => words[0] !== 'act' || loud || (i > 0 && ['in', 'to', 'the', 'take', 'hold', 'at', 'for', 'about', 'from'].includes(typed[i - 1]!)));
      if (at >= 0 && !regions.includes(region)) { regions.push(region); places.set(`region ${region}`, at); }
    }
  };
  named(names.regions.filter(([words]) => words.length > 1));
  // "The Wine Festival" is an event, and nothing to sell; "the festival" is one, too.
  for (const words of names.events ?? []) if (claim(words, '@event') < 0) { const last = words[words.length - 1]!; if (last !== 'crisis') claim([last], '@event', at => at === 0 || ASK_POINTS_AT.has(typed[at - 1]!)); }
  // "The Surf School" is a business, and nowhere to surf.
  for (const [words, region] of names.businesses) { let at = claim(words, '@business'); if (at < 0 && words.length > 1) at = claim([words[words.length - 1]!], '@business', i => i > 0 && ASK_OWNS.has(typed[i - 1]!)); if (at >= 0 && !regions.includes(region)) { regions.push(region); places.set(`region ${region}`, at); } }
  // A good by its whole name of two words first: "Diving Gear" is no dive with the sharks.
  const sold = (words: readonly string[], good: number): void => { const at = claim(words, '@good', i => words.length > 1 || words[0] !== 'gold' || !ASK_SIGNS.has(typed[i + 1] ?? '')); if (at >= 0 && !goods.includes(good)) { goods.push(good); places.set(`good ${good}`, at); } };
  for (const [words, good] of names.goods) if (words.length > 1) sold(words, good);
  // Sites before cities and goods: "Melbourne Museum" is no region, and "wine tour" is nothing to sell.
  const cities = names.regions.filter(([words]) => words.length === 1).map(([words]) => words[0]!), city = typed.map((word, at) => !taken[at] && cities.some(name => word === name || (!sound[at] && askClose(word, name)))); // "tasmannia" is Tasmania, not the Tasmanian devils
  const typedAs = typed.map(word => ASK_SITE_SHORT[word] ?? word), roots = typedAs.map(askRoots);
  const isIt = (at: number, word: string): boolean => same(at, word) || askAlike(typedAs[at]!, word) || roots[at]!.includes(askStem(word)) || askRoots(word).includes(typedAs[at]!); // "surfing", "ballooning", "crocs"
  const has = (word: string): boolean => typed.some((_, at) => !taken[at] && !city[at] && isIt(at, word));
  // "The crocodiles" are a site; Crocodile Leather is meant where somebody sells, buys or makes it.
  const trades = typed.some(word => ASK_TRADES.has(word)), isGood = (hit: string): boolean => names.goods.some(([words, good]) => words.some(word => askStem(word) === hit) && (trades || !names.goods.some(([more, other]) => other === good && more.length > 1)));
  const named1 = new Set([...regions, ...names.regions.filter(([words]) => words.length === 1 && typed.some((word, at) => !taken[at] && word === words[0])).map(([, region]) => region)]); // "Brisbane, good for surfing?" means the beach there
  // One site after the other, the one with most of its words first: "the Blue Mountains or the Opera House". A word that several sites share means the one where the player stands.
  for (let n = 0; n < 3; n++) {
    const found = names.sites.filter(site => !sites.includes(site.site)).map(site => ({ site, hits: site.telling.filter(has), all: site.words.filter(word => !ASK_SITE_SMALL.has(word) && has(word)).length, place: site.words.some(word => cities.includes(word) && typed.some((other, at) => !taken[at] && other === word)) ? 1 : 0 }))
      .filter(({ hits, all, place }) => hits.length + place >= 2 || (hits.length === 1 && !ASK_SITE_WEAK.has(hits[0]!) && (all >= 2 || !isGood(hits[0]!))));
    const most = Math.max(0, ...found.map(x => x.hits.length * 10 + x.place * 10 + x.all)), top = found.filter(x => x.hits.length * 10 + x.place * 10 + x.all === most), best = top.find(x => named1.has(x.site.region)) ?? top.find(x => x.site.region === names.here) ?? top[0];
    if (!best) break;
    sites.push(best.site.site);
    let first = true;
    for (const word of best.site.words) { const at = typed.findIndex((_, i) => !taken[i] && !ASK_SITE_FILLER.has(word) && isIt(i, word)); if (at >= 0) { taken[at] = true; typed[at] = word; stands[at] = first ? '@site' : '-'; places.set(`site ${best.site.site}`, Math.min(at, places.get(`site ${best.site.site}`) ?? at)); first = false; } }
  }
  named(names.regions.filter(([words]) => words.length === 1));
  for (const [words, good] of names.goods) sold(words, good);
  // "Canberra and Tassie belong to nobody. Why are we fighting over Victoria?" asks about Victoria: the names of the asking sentence come first, then the order in which they are said.
  const asks = parts.map(part => /\?\s*$/.test(part)), some = asks.includes(true) && asks.includes(false), order = (kind: string) => (a: number, b: number): number => { const [x, y] = [places.get(`${kind} ${a}`) ?? 0, places.get(`${kind} ${b}`) ?? 0]; return (some ? Number(asks[from[y]!]) - Number(asks[from[x]!]) : 0) || x - y; };
  regions.sort(order('region')); goods.sort(order('good')); sites.sort(order('site'));
  const words = typed.map((word, i) => (taken[i] ? word : askMend(word, names.known))), text = ` ${words.join(' ')} `.replace(/ratio(\d+)x(\d+)/g, '$1:$2');
  const means = new Set((Object.keys(ASK_LEXICON) as AskMeaning[]).filter(key => { const row = ASK_LEXICON[key].split(' '); return words.some(word => row.includes(word)); }));

  let amount: AskText['amount'] = null, days: number | null = null, day: number | null = null, percent: number | null = null, count: number | null = null;
  const amounts: number[] = [], pair = words.flatMap((word, i) => { const two = taken[i] ? null : /^ratio(\d+)x(\d+)$/.exec(word); if (!two) return []; stands[i] = '@ratio'; return [[Number(two[1]), Number(two[2])] as const]; });
  const loose = / (percent|percentages?) /.test(text) && !/\d ?%|\d (percent|per cent) /.test(text); // "I do not understand the percent, is it good or bad, 38"
  for (let i = 0; i < words.length; i++) {
    const read = taken[i] ? null : askNumberAt(words, i); if (read === null) continue;
    const bare = read.length === 1 && /^\d+$/.test(words[i]!) && (read.kind === 'count' || read.kind === 'money'), n: AskNumber = bare && ((percent !== null && read.value === percent) || (loose && percent === null && read.value >= 5 && read.value <= 99)) ? { ...read, kind: 'percent' } : read; // "it says 70% ... how is that 70"
    if (n.kind === 'money') amounts.push(n.value); else if (n.kind === 'percent') percent ??= n.value; else if (n.kind === 'days') days ??= n.value; else if (n.kind === 'day') day ??= n.value; else count ??= n.value;
    for (let k = 0; k < n.length; k++) stands[i + k] = k === 0 ? `@${n.kind}` : '-';
    i += n.length - 1;
  }
  if (amounts.length > 0) amount = amounts[0]!;
  if (days === null) days = / (rest of|whole|entire|end of) (the |this |my )?(game|match) | till the end | until the end | long term | to the end /.test(text) ? 99 : / (this|next|a) week /.test(text) ? 7 : / tomorrow | next (day|turn) /.test(text) ? 1 : null;
  if (amount === null) amount = / (everything|all|all in|entire|whole|full|max|maximum) /.test(text) && !/ all (the )?(regions|sites|goods|options|day) | at all /.test(text) ? 'all' : / half /.test(text) ? 'half' : null;
  const rival = means.has('rival') || (names.rival.length > 0 && names.rival.every(word => words.some(other => askAlike(other, word) || (!askSound(other, names.known) && askClose(other, word))))) || / other (player|side|guy|one|team) | (is|does|will|did|can|has|would) (he|she|they) | (his|their) /.test(text);
  // The rival goes by its character: "Where is the Explorer?" So does everybody who plays one: "Is the Explorer a good choice?" Both readings are kept.
  const who = words.flatMap(word => ASK_WHO[word] ?? []), its = names.rival.length === 1 ? ASK_WHO[names.rival[0]!] : undefined, meant = its !== undefined && its !== names.own && who.includes(its);
  const read = (as: (word: string) => string): AskText['frames'] => parts.map((part, i) => ({ words: words.flatMap((word, at) => (from[at] !== i || stands[at] === '-' ? [] : [stands[at] || as(word)])), asks: /\?\s*$/.test(part) }));
  return { text, words, means, regions, goods, sites, amount, amounts, days, day, percent, count, ratio: pair[0] ?? null, rival, who, frames: read(word => word), its: meant ? read(word => (ASK_WHO[word] === its ? 'rival' : word)) : null };
}
