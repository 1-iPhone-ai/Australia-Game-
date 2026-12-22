// <imports> written by `npm run imports`: do not edit this block
import { type KernelTables } from '../../kernel/tables';
import { kernelRegionName } from '../../kernel/play';
import { askEveryday } from './ask-dictionary';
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
  'wat=what|wut=what|wht=what|waht=what|whta=what|whats=what is|wats=what is|whos=who is|wheres=where is|hows=how is|whens=when is|thats=that is|its=it is|theres=there is|lets=let us|im=i am|ive=i have|id=i would|ill=i will|youre=you are|'
  + 'shud=should|shuld=should|shoud=should|sould=should|shld=should|cud=could|wud=would|wld=would|dont=do not|doesnt=does not|didnt=did not|cant=can not|cannot=can not|wont=will not|isnt=is not|arent=are not|havent=have not|'
  + 'u=you|ur=your|r=are|y=why|n=and|w=with|pls=please|plz=please|gimme=give me|gonna=going to|wanna=want to|gotta=have to|lemme=let me|dunno=do not know|idk=i do not know|cuz=because|coz=because|bc=because|cos=because|rn=now|atm=now|asap=now|'
  + 'tmrw=tomorrow|tmr=tomorrow|tho=though|thru=through|bout=about|em=them|ppl=people|opp=opponent|opps=opponent|moneys=money|monies=money|ok=okay|k=okay|yep=yes|yeah=yes|yup=yes|nah=no|nope=no|info=about|strat=strategy|strats=strategies|chal=challenge|inv=inventory'
).split('|').map(pair => pair.split('=') as [string, string]));

/** The words a word may come from: "playing" from "play", "making" from "make", "bigger" from "big". */
function askRoots(word: string): string[] {
  const roots = [word];
  for (const end of ['s', 'es', 'd', 'ed', 'ing', 'r', 'er', 'st', 'est', 'ly', 'y']) {
    if (!word.endsWith(end) || word.length - end.length < 2) continue;
    const root = word.slice(0, -end.length); roots.push(root, `${root}e`);
    if (root.endsWith('i')) roots.push(`${root.slice(0, -1)}y`);
    if (root.length > 3 && root[root.length - 1] === root[root.length - 2]) roots.push(root.slice(0, -1));
  }
  return roots;
}
/** A word that is spelled right, so nothing is mended about it. */
const askSound = (word: string, known: ReadonlySet<string>): boolean => word.length < 4 || /\d/.test(word) || askRoots(word).some(root => known.has(root) || askEveryday.has(root));

/** The names regions go by besides their own: short forms, capitals, nicknames. */
const ASK_PLACES: Readonly<Record<string, readonly string[]>> = {
  QLD: ['queensland', 'qld', 'brisbane', 'cairns'], NSW: ['new south wales', 'nsw', 'sydney'], VIC: ['victoria', 'vic', 'melbourne'], TAS: ['tasmania', 'tas', 'tassie', 'hobart'],
  SA: ['south australia', 'south aus', 'adelaide', 'sa'], WA: ['western australia', 'west australia', 'western aus', 'perth', 'wa'], NT: ['northern territory', 'the north', 'nt', 'darwin', 'alice springs'], ACT: ['australian capital territory', 'capital territory', 'canberra', 'the capital', 'act']
};
/** Words in the names of sites that say nothing about which site is meant. */
const ASK_GOODS_FILLER = new Set('government research energy natural deep sea light heavy high kit data box cell suit gear polar climate extreme solar power wind license chart package set art fish core ice transport unspoiled minerals designer thermal survival southern ocean island tourist patrol navigation reserves bio tech marine rare red heat'.split(' '));
const ASK_SITE_FILLER = new Set('visit explore tour spot make a the in at with over of to national park great'.split(' '));

export interface AskNames {
  readonly regions: readonly (readonly [readonly string[], number])[];
  readonly goods: readonly (readonly [readonly string[], number])[];
  /** Per site: every word of its name, and those that tell it from others. */
  readonly sites: readonly { readonly site: number; readonly region: number; readonly words: readonly string[]; readonly telling: readonly string[] }[];
  readonly rival: readonly string[];
  readonly known: ReadonlySet<string>;
}

const askPlainWords = (text: string): string[] => text.toLowerCase().replace(/[^a-z0-9$%.,' -]/g, ' ').split(/[\s-]+/).map(word => word.replace(/[.,']+$|^[.,']+/g, '')).filter(word => word !== '');
/** The end of a word that only makes it plural. */
const askStem = (word: string): string => (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word);

/** All names of one match, prepared once. */
export function askNames(t: KernelTables, rival: string): AskNames {
  const byLength = <T extends readonly [readonly string[], number]>(list: T[]): T[] => list.sort((a, b) => b[0].length - a[0].length);
  const regions = byLength(t.regions.flatMap((id, i) => [...new Set([kernelRegionName(t, i).toLowerCase(), id.toLowerCase(), ...(ASK_PLACES[id] ?? [])])].map(name => [askPlainWords(name), i] as const)));
  // A good also goes by the one word that tells it from all others: "sugar", "pearls", "leather".
  const full = t.goods.map(name => askPlainWords(name)), alone = full.map((words, i) => words.filter(word => words.length > 1 && !ASK_GOODS_FILLER.has(word) && full.every((other, k) => k === i || !other.includes(word))));
  const goods = byLength(full.flatMap((words, i) => [words, ...alone[i]!.map(word => [word])].map(name => [name, i] as const))), places = new Set(regions.filter(([words]) => words.length === 1).map(([words]) => words[0]!));
  const sites = t.sites.map((site, i) => { const words = askPlainWords(site.name); return { site: i, region: site.region, words, telling: words.filter(word => !ASK_SITE_FILLER.has(word) && !places.has(word)).map(askStem) }; });
  const known = new Set<string>([...Object.values(ASK_LEXICON).flatMap(row => row.split(' ')), ...regions.flatMap(([words]) => words), ...goods.flatMap(([words]) => words), ...sites.flatMap(site => site.words)]);
  return { regions, goods, sites, rival: askPlainWords(rival), known };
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
  for (const list of [known, askEveryday]) for (const other of list) {
    if (other.length < 4 && word.length > 4) continue;
    const d = askDistance(word, other, least) + (word[0] === other[0] ? 0 : 0.75);
    if (d < least) { least = d; best = other; }
  }
  return best;
}

const ASK_NUMBERS: Readonly<Record<string, number>> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15, twenty: 20, hundred: 100, thousand: 1000, couple: 2, few: 3 };
const askNumber = (word: string | undefined): number | null => {
  if (word === undefined) return null;
  const typed = /^\$?(\d[\d,]*(?:\.\d+)?)(k)?$/.exec(word);
  return typed ? Number(typed[1]!.replace(/,/g, '')) * (typed[2] ? 1000 : 1) : ASK_NUMBERS[word] ?? null;
};

export interface AskText {
  /** The question with its spelling mended, a space at both ends. */
  readonly text: string;
  readonly words: readonly string[];
  readonly means: ReadonlySet<AskMeaning>;
  readonly regions: readonly number[];
  readonly goods: readonly number[];
  readonly sites: readonly number[];
  readonly amount: number | 'all' | 'half' | null;
  /** How far ahead: a number of days, 99 = to the end of the match. */
  readonly days: number | null;
  /** The other side is meant. */
  readonly rival: boolean;
}

/** Reads a question. */
export function askRead(question: string, names: AskNames): AskText {
  const loud = /\bACT\b/.test(question), typed = askPlainWords(question.replace(/n[’']t\b/gi, ' not').replace(/\b(what|who|where|how|when|that|it|there|here|he|she)[’']s\b/gi, '$1 is').replace(/[’']/g, '')).flatMap(word => (ASK_SHORTHAND[word] ?? word).split(' '));
  const sound = typed.map(word => askSound(word, names.known)), taken = typed.map(() => false), regions: number[] = [], goods: number[] = [], sites: number[] = [];
  const same = (at: number, word: string): boolean => askAlike(typed[at]!, word) || (!sound[at] && askClose(typed[at]!, word));
  // A name of several words may have a slip in one of them even where that makes another word: "New South Whales".
  const claim = (words: readonly string[], fits: (at: number) => boolean = () => true): number => {
    for (let at = 0; at + words.length <= typed.length; at++) {
      const off = words.filter((word, i) => taken[at + i] || !same(at + i, word)).length, near = off === 1 && words.length > 2 && words.every((word, i) => !taken[at + i] && (same(at + i, word) || askClose(typed[at + i]!, word)));
      if ((off === 0 || near) && fits(at)) { words.forEach((word, i) => { taken[at + i] = true; typed[at + i] = word; }); return at; }
    }
    return -1;
  };
  const named = (list: AskNames['regions']): void => {
    for (const [words, region] of list) {
      const at = claim(words, i => words[0] !== 'act' || loud || (i > 0 && ['in', 'to', 'the', 'take', 'hold', 'at', 'for', 'about', 'from'].includes(typed[i - 1]!)));
      if (at >= 0 && !regions.includes(region)) regions.push(region);
    }
  };
  named(names.regions.filter(([words]) => words.length > 1));
  // Sites before cities and goods: "Melbourne Museum" is no region, and "wine tour" is nothing to sell.
  const cities = names.regions.filter(([words]) => words.length === 1).map(([words]) => words[0]!), city = typed.map((word, at) => !taken[at] && cities.some(name => word === name || (!sound[at] && askClose(word, name)))); // "tasmannia" is Tasmania, not the Tasmanian devils
  const has = (word: string): boolean => typed.some((_, at) => !taken[at] && !city[at] && same(at, word));
  const found = names.sites.map(site => ({ site, hits: site.telling.filter(has), all: site.words.filter(has).length })).filter(({ site, hits, all }) => hits.length > 0
    && (hits.length >= 2 || hits.length === site.telling.length || names.sites.every(other => other === site || !other.telling.includes(hits[0]!)))
    && (all >= 2 || !names.goods.some(([words]) => words.some(word => askStem(word) === hits[0]))));
  const most = Math.max(0, ...found.map(x => x.hits.length * 10 + x.all));
  for (const { site, hits, all } of found) if (hits.length * 10 + all === most) { sites.push(site.site); for (const word of site.words) { const at = typed.findIndex((_, i) => !taken[i] && !ASK_SITE_FILLER.has(word) && same(i, word)); if (at >= 0) { taken[at] = true; typed[at] = word; } } }
  named(names.regions.filter(([words]) => words.length === 1));
  for (const [words, good] of names.goods) if (claim(words) >= 0 && !goods.includes(good)) goods.push(good);
  const words = typed.map((word, i) => (taken[i] ? word : askMend(word, names.known))), text = ` ${words.join(' ')} `;
  const means = new Set((Object.keys(ASK_LEXICON) as AskMeaning[]).filter(key => { const row = ASK_LEXICON[key].split(' '); return words.some(word => row.includes(word)); }));

  let amount: AskText['amount'] = null, days: number | null = null;
  words.forEach((word, i) => {
    const n = askNumber(word); if (n === null) return;
    const after = words[i + 1] ?? '', more = askNumber(after), whole = more !== null && more >= 100 && n < 100 ? n * more : n;
    if (/^(day|days|turn|turns|round|rounds)$/.test(after)) { if (n <= 60) days = Math.round(n); } else if (word.startsWith('$') || whole >= 50 || /^(dollar|dollars|bucks)$/.test(after)) amount = whole;
  });
  if (days === null) days = / (rest of|whole|entire|end of) (the |this |my )?(game|match) | till the end | until the end | long term | to the end /.test(text) ? 99 : / (this|next|a) week /.test(text) ? 7 : / tomorrow | next (day|turn) /.test(text) ? 1 : null;
  if (amount === null) amount = / (everything|all|all in|entire|whole|full|max|maximum) /.test(text) && !/ all (the )?(regions|sites|goods|options|day) | at all /.test(text) ? 'all' : / half /.test(text) ? 'half' : null;
  const rival = means.has('rival') || (names.rival.length > 0 && names.rival.every(word => words.some(other => askAlike(other, word) || (!askSound(other, names.known) && askClose(other, word))))) || / other (player|side|guy|one|team) | (is|does|will|did|can|has|would) (he|she|they) | (his|their) /.test(text);
  return { text, words, means, regions, goods, sites, amount, days, rival };
}
