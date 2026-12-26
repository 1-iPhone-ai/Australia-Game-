// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { MECHANICS_DIRECTORY_ENTRIES } from '../screens/guided-learning';
import { MERCY_STREAK_DAYS } from '../rival/match-flow';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { V115_RULES_VERSION } from '../data/foundations-v115';
import { V120_CONTESTED_RULES_VERSION, V120_RULES_VERSION, v120LevelText } from '../data/foundations-v120';
import { type AtlasBlock, type AtlasMove, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { RULE_FARE_FAR, RULE_FARE_NEAR, RULE_FARE_TASMANIA, RULE_MASTERY_PAY, RULE_STREAK_PAY } from '../../kernel/arithmetic';
import { type KernelTables } from '../../kernel/tables';
import { KERNEL_TALENTS, kernelCharacter, type KernelCharacter, kernelNewMatch, type KernelState, type KernelTalents } from '../../kernel/state';
import {
  KERNEL_SPACE, kernelActionsLeft, kernelChance, kernelDebt, kernelExtraPrice, kernelGoalValue, kernelHolder, kernelLoanDue, kernelSale, kernelStakeLimit,
  kernelStat,
} from '../../kernel/play';
import { kernelNewTalents } from '../../kernel/terms';
import { mindIf, mindOnAverage } from '../../mind/news';
import { mindFollower, mindForecast } from '../../mind/forecast';
import { atlasCash, atlasList, atlasMany, atlasPlus, atlasSales, atlasStakes } from '../play/atlas-quotes';
import {
  atlasAbout, atlasBagWorth, atlasBest, atlasChance, atlasGoalWords, atlasGoods, atlasLong, atlasOdds, atlasOpen, atlasRecipes, atlasRegionName,
  atlasStepsOf, atlasSum, atlasTenths,
} from '../play/atlas-view';
import { atlasByInfluence, atlasInSight } from '../play/atlas-contest';
import { atlasFinalAdvised, atlasWantsLand } from '../play/atlas-aim';
import { ASK_CARDS } from './ask-cards';
import { type AskRequest } from './ask-request';
import {
  ASK_NO_REQUEST, askCounts, askCountsMoney, askDo, askFacts, askHead, askInstead, askLandCounts, askLower, askNextSeason, askPoints, askRow,
  type AskSaid, askSite, askStanding, type AskTable, askText,
} from './ask-parts';
import { askWaiting } from './ask-moves';
import { askSayHandover } from './ask-handover';
import { ASK_LEVELS } from './ask-match';
import { askSayContracts, askSayDeals, askSayDouble, askSayGear, askSaySlow } from './ask-extras';
import { askContestRegion, askEasy, askOnce, askSayBusiness, askSayDecision, askSayDecisions, askTurns } from './ask-contest';
import { askSayWay } from './ask-days';
import {
  askSayAsks, askSayHere, askSayHistory, askSayLanguage, askSayLoad, askSayOrder, askSayPlanTab, askSayPlayers, askSayRecords, askSayScores, askSayScreen,
  askSayStuck, askSayTurns, askSayWorth, askSeek,
} from './ask-screen';
import { askSayBothSides, askSayMoneyUse, askSayMust, askSayScore } from './ask-outlook';
import { askSayCeiling, askSayNumber } from './ask-numbers';
import { askSayDown } from './ask-record';
import { askSayBefore, askSayEvent, askSayNightRule } from './ask-season';
import { askWorthCounts } from './ask-aim';
import { endingOn } from '../play/atlas-ending';
// </imports>
// ============================================================================
// ASK: PLAIN FACTS, HOW THE GAME WORKS, THE PROGRAM ITSELF
// ============================================================================

export const askShare = (n: number): string => `${Math.round(n * 100)}%`;
/** Buttons into the menu. The screen leaves out those its menu does not offer. */
export const ASK_MENU: Readonly<Record<string, AtlasMove>> = { save: { key: 'menu:save', title: 'Save or load' }, settings: { key: 'menu:settings', title: 'Open Settings' }, help: { key: 'menu:help', title: 'Open Help' }, leave: { key: 'menu:leave', title: 'Leave the match' }, main: { key: 'menu:main-menu', title: 'Start page' } };
/** What the page before a match is called: the older one has a main menu. */
export const askStart = (old: boolean): string => (old ? 'main menu' : 'start page');

/** What decides the match. */
export function askGoal({ s, foe, alone }: AskTable): string {
  const last = s.rules.totalDays - 1, map = atlasByInfluence(s), what = { money: 'Cash minus loans', netWorth: map ? 'Cash, goods and businesses minus loans' : 'Cash, goods, investments and equipment minus loans', regions: map ? 'The number of regions you hold by influence' : 'The number of regions held by the larger stake', challenges: 'The points of the sites you win' }[s.rules.goal];
  return `${what} count${s.rules.goal === 'money' || s.rules.goal === 'regions' ? 's' : ''} on the evening of day ${last}.${alone ? '' : ` Whoever has more wins${s.rules.goal === 'regions' ? `: one region more than ${foe} is enough, not all ${s.rules.tables.regions.length}` : ''}.${s.rules.mercy ? ` The match ends earlier when one side has five times as much as the other for ${MERCY_STREAK_DAYS} nights in a row, or runs out of money.` : ` ${foe} or you can also lose by running out of money.`}`}`;
}

/** What the weather, a season or an event does to the odds, by kind of site: "active sites +5 points". Kinds with the same change stand together. */
export function askOddsOf(t: KernelTables, chances: readonly number[], among: readonly number[] = t.sites.map((_, k) => k)): string {
  const kinds: Array<readonly [string, string]> = [['physical', 'active'], ['wildlife', 'wildlife'], ['social', 'social'], ['educational', 'learning']], by = new Map<number, string[]>();
  for (const [type, name] of kinds) { const n = Math.round((chances[among.find(k => t.sites[k].type === type) ?? -1] ?? 0) * 100); if (n !== 0) by.set(n, [...(by.get(n) ?? []), name]); }
  return by.size === 0 ? 'no change' : [...by].sort((a, b) => b[0] - a[0]).map(([n, names]) => `${atlasList(names)} sites ${askPoints(n / 100)}`).join(', ');
}
export const askFareOf = (factor: number): string => (Math.abs(factor - 1) < 0.005 ? 'the usual price' : `${Math.round(Math.abs(factor - 1) * 100)}% ${factor > 1 ? 'more' : 'less'}`);

export function askSayFacts(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, side = s.sides[0], t = s.rules.tables, last = s.rules.totalDays - 1, turn = askNextSeason(s), next = ['Am I winning?', 'What should I do now?', 'What is the plan for the next five days?'], open = t.sites.filter((_, k) => !side.closed[k]).length;
  switch (r.about) {
    case 'days': return { title: s.over ? 'The match is over.' : s.day >= last ? 'This is the last day.' : `${atlasMany(last - s.day + 1, 'day')} left, today included.`, blocks: [askText(`It is day ${Math.min(s.day, last)} of ${last}${s.day < last ? `, and day ${last} is played, too` : ''}.${turn === null ? '' : ` The season turns on day ${turn}.`}${s.over ? '' : ' You can stop at any time: the match is saved and waits for you.'}`)], next };
    case 'day': return { title: `Day ${Math.min(s.day, last)} of ${last}, ${t.seasons[s.season]}.`, blocks: [askText(`${t.weathers[s.weather] ?? ''} today.${turn === null ? '' : ` The season turns on day ${turn}, and ${askTurns(s, turn)}.`}`.trim())], next };
    case 'actions': return { title: !s.rules.limited ? 'This match has no limit on actions.' : `${Math.floor(kernelActionsLeft(s, 0))} of ${s.rules.actions[0] + side.granted} actions left today.`, blocks: [askText(`${s.rules.extraAllowed && s.rules.limited ? `One more costs ${atlasCash(kernelExtraPrice(s, 0))} now. ` : ''}Selling, borrowing and paying back take none.`)], next: ['Is anything still worth doing today?', 'What uses up an action?', next[0]] };
    case 'goal': return { title: s.rules.goal === 'regions' && !alone && !scene.aim && / (all|every|each|eight|8|whole) /.test(` ${r.words} `) ? `No need for all ${t.regions.length}: hold one region more than ${foe} on the evening of day ${last}.` : `This match counts ${atlasGoalWords(s)}.`, blocks: [askText(`${askGoal(c)}${s.over ? '' : ' Where you stand on the map then does not matter.'}`), askText(askStanding(c))], next: ['How do I win?', 'Who wins if we are equal?', next[0]] };
    case 'tie': return askSayTie(c);
    case 'broke': return askSayBroke(c, r);
    case 'worst': return askSayWorst(c);
    case 'cash': return { title: `You have ${atlasCash(Math.floor(side.cash))} in cash.`, blocks: [askFacts([atlasSales(s).length > 0 ? askRow('Goods', `sell for ${atlasCash(atlasBagWorth(s))} here`) : null, kernelDebt(side) > 0 ? askRow('Loans', `you owe ${atlasCash(kernelDebt(side))}`) : null, askRow('Net worth', atlasCash(Math.floor(kernelGoalValue(s, 0, 'netWorth')))), alone ? null : askRow(foe, `${atlasCash(Math.floor(s.sides[1].cash))} in cash`)])], next: ['Where did my money go?', 'How do I get more money fast?', next[0]] };
    case 'bag': { const goods = side.goods.flatMap((units, good) => (units >= 1 ? [[good, Math.floor(units)] as const] : [])), rows = goods.map(([good, units]) => askRow(atlasGoods(s, [[good, units]]), `sells for ${atlasCash(atlasSum(kernelSale(s, 0, good, units)))} here`)); return { title: rows.length > 0 ? `You carry ${goods.length > 3 ? atlasMany(Math.floor(side.held), 'item') : atlasGoods(s, goods)}.` : 'Your bag is empty.', blocks: [...(rows.length > 0 || askLastFind(c) ? [askFacts([...rows, askLastFind(c)])] : []), askText(`${rows.length > 0 ? '' : 'Every trip finds something to sell. '}There is room for ${KERNEL_SPACE} in all. Goods do not go off, and carrying them costs nothing.`)], next: ['Should I sell now?', 'Where do my goods sell best?', next[1]] }; }
    case 'decision': return askSayDecision(c);
    case 'weather': case 'tomorrow': return askSayWeather(c, r.about === 'tomorrow', r);
    case 'level': return {
      title: `You are level ${side.level}. Each level makes every chance 7 points better.`,
      blocks: [askFacts([askRow(`To level ${side.level + 1}`, `${Math.floor(side.xp)} of ${side.level * 100} points`), askRow('Abilities', `strength ${side.stats[0]}, charisma ${side.stats[1]}, luck ${side.stats[2]}, intelligence ${side.stats[3]}`), askRow('Wins in a row', String(side.streak)), s.over || (side.who.talents.sure === 0 && side.who.talents.second === 0) ? null : askRow(side.who.ability, side.abilityLeft >= 1 ? `${side.abilityLeft} left today` : 'used up today'), alone ? null : askRow(foe, `level ${s.sides[1].level}`)]), askText('Winning a site brings 20 points for each step of difficulty. A level adds 1 to all four abilities, which is 5 points of chance each, and 2 points for the level itself. Some levels bring a mastery, too.')],
      next: ['How do masteries work?', 'What do my odds depend on?', next[1]]
    };
    case 'load': return askSayLoad(c);
    case 'event': return askSayEvent(c, r);
    case 'before': return askSayBefore(c);
    case 'score': return askSayScore(c);
    case 'must': return askSayMust(c, r);
    case 'money': return askSayMoneyUse(c, r);
    case 'here': return askSayHere(c);
    case 'players': return askSayPlayers(c);
    case 'stuck': return askSayStuck(c, r);
    case 'history': return askSayHistory(c);
    case 'records': return askSayRecords(c);
    case 'save': if (s.over) return { title: 'The match is over. You can still keep it as a file.', blocks: [askText('A file keeps the match with its last day, and you can load it again at any time. The copy that this browser keeps is for a match you can still play on.'), askDo([ASK_MENU.save])], next }; return { title: 'It is saved in this browser as you play.', blocks: [askText(`Close the page whenever you like. The ${askStart(c.old)} then shows "Resume match" and goes on where you stopped. This is the setting "Autosave & Resume", and it is on unless you switch it off.`), askText('To keep a match somewhere else, or to move it to another device, save it as a file and load that file there.'), askDo([ASK_MENU.save])], next: ['How do I start a new match?', next[1], next[0]] };
    case 'undo': return { title: 'A move cannot be taken back.', blocks: [askText('The dice have fallen, and it stays that way for you and for the other side. You can look back at any earlier day, or load a file you saved before.'), askText(s.over ? 'A finished match can be played on from a morning that this browser has kept. From there everything is open again.' : 'Once the match is over, you can play it on from any morning that this browser has kept.'), askDo([...((on => (on && on.blocked === undefined ? [on] : []))(endingOn(scene))), ...(scene.past.values.length > 1 ? [{ key: `day:${Math.max(1, s.day - 1)}`, title: `Look at day ${Math.max(1, s.day - 1)}` }] : []), ASK_MENU.save])], next: ['What just happened?', next[1], next[0]] };
    case 'settings': {
      const words = ` ${r.words} `, one = / (speed|fast\w*|slow\w*|quick\w*) /.test(words) ? askSeek('Rival turn speed', 'Set the rival\'s speed') : / (sounds?|music|volume|mute|loud|noise) /.test(words) ? askSeek('Sound Effects', 'Sound on or off') : / (text|letters?|fonts?|bigger|larger|small\w*|read) /.test(words) ? askSeek('Text Size', 'Set the text size') : null;
      return { title: 'In the menu, under Settings.', blocks: [askText('Sound, speed, text size, colours and the assistants can be changed at any time, and the match goes on. Only what the match counts, its length and the rival\'s strength stay fixed until the next match.'), askText('A question you switched off with "Don\'t ask me again" can be switched on again there.'), askDo([...(one ? [one] : []), ASK_MENU.settings])], next: ['Can I make the rival easier?', 'How do I save the match?', next[1]] };
    }
    case 'difficulty': return {
      title: alone ? 'You play alone, so there is no rival to set.' : s.over ? 'You can choose another level for the next match.' : `${foe} plays at ${(scene.level ?? 'medium')[0].toUpperCase()}${(scene.level ?? 'medium').slice(1)}, and that is fixed until the match ends.`,
      blocks: [askText(`${scene.aim && !scene.aim.tour ? 'A scenario sets the level itself.' : `For the next match choose Easy, Medium, Hard or Expert${c.old ? ': Settings, Quick Setup, "Difficulty"' : ' in the setup, under "How strong?"'}.`} It changes only how well the rival chooses, not its money or its dice.`), ...(alone || scene.aim ? [] : [askFacts((['easy', 'medium', 'hard', 'expert'] as const).map(level => askRow(ASK_LEVELS[level], v120LevelText(s.rules.contest ? V120_CONTESTED_RULES_VERSION : V120_RULES_VERSION, level) ?? '')))]), ...(c.old ? [askDo([ASK_MENU.settings])] : [])],
      next: [...(alone ? [] : [`Does ${foe} cheat?`]), 'How do I start a new match?', next[1], next[0]]
    };
    case 'new': return { title: s.over ? 'Press "New match" for another one.' : `Leave this match, then start a new one on the ${askStart(c.old)}.`, blocks: [askText(s.over ? `It uses the same setup. The ${askStart(c.old)} lets you choose another character, rival, length or goal first.` : `The game asks before it leaves, and this match stays saved until you start another one. ${c.old ? 'In the main menu you choose your character and rival; what the match counts and how long it takes is in the settings.' : 'There you choose the kind of match, you, your rival, and under "Adjust the rules" what counts and how long it takes.'}`), askDo(s.over ? [{ key: 'new-match', title: 'New match' }, ASK_MENU.main] : [ASK_MENU.leave])], next: ['How do I save the match?', 'Which character is best?', 'Can I play alone, or with a friend?'] };
    case 'help': return { title: 'Help is in the menu, and you can ask me.', blocks: [askText('Help explains every part of the game and lists the keys. I can answer questions about the rules, about this match, and about what to do next.'), askDo([ASK_MENU.help])], next: ['What are the rules in short?', next[1], 'How do I win?'] };
    default: { // season
      const coming = turn === null ? null : (s.season + 1) % t.seasons.length;
      return {
        title: coming === null ? `Not before the end: ${t.seasons[s.season].toLowerCase()} is the last season.` : `On day ${turn}, when ${t.seasons[coming].toLowerCase()} begins.`,
        blocks: [askText(coming === null ? `${s.rules.contest?.shared ? 'Closed sites' : 'Sites you have won'} stay closed until day ${last}.` : `Then ${s.rules.contest ? askTurns(s, turn!) : 'every site you have won opens again'}. It is ${t.seasons[s.season].toLowerCase()} until day ${turn! - 1}.`), askFacts([askRow(`Odds in ${t.seasons[s.season].toLowerCase()}`, askOddsOf(t, t.seasonChance[s.season])), askRow('Trips', askFareOf(t.seasonFare[s.season])), coming === null ? null : askRow(`${t.seasons[coming]} comes next`, `${askOddsOf(t, t.seasonChance[coming])}; trips ${askFareOf(t.seasonFare[coming])}`)]), askText(`${atlasMany(open, 'site')} of ${t.sites.length} ${open === 1 ? 'is' : 'are'} open for you now.`)],
        next: ['Which site is best?', 'Where should I go?', next[1]]
      };
    }
  }
}

/** Equal at the end: what is compared then. */
function askSayTie(c: AskTable): AskSaid {
  const { s, alone, foe } = c, names = { money: 'cash minus loans', netWorth: 'net worth', regions: 'regions held', challenges: 'challenge points' }, order = [...new Set([s.rules.goal, ...s.rules.ties])];
  if (alone) return { title: 'Nobody plays against you, so nothing can be equal.', blocks: [askText(askGoal(c))], next: ['How do I win?', 'What should I do now?'] };
  return { title: `Then ${names[order[1] ?? order[0]]} decide${order[1] === 'netWorth' ? 's' : ''}.`, blocks: [askText(`The match compares ${atlasList(order.map(goal => names[goal]))}, in this order, until one side has more. If all of it is equal, you win, not ${foe}.`)], next: ['Am I winning?', 'What counts in this match?', 'What should I do now?'] };
}

/** Out of money: what happens, and when it is over. */
/** What the last trip found, and what became of it. */
function askLastFind(c: AskTable): AtlasRow | null {
  const { s, scene } = c, last = [...scene.past.moves].reverse().find(x => x.out.seat === 0 && x.out.move.t === 'travel' && (x.out.gained?.length ?? 0) > 0); if (!last) return null;
  const kinds = [...new Set(last.out.gained!)], found = kinds.map((g): readonly [number, number] => [g, last.out.gained!.filter(x => x === g).length]), have = found.filter(([g]) => s.sides[0].goods[g] >= 1);
  return askRow(`Found on day ${last.day}`, `${atlasGoods(s, found)}${have.length === 0 ? ', sold or used since' : `: ${found.length > 1 ? 'they sell' : 'it sells'} for ${atlasCash(atlasSum(have.map(([g, n]) => atlasSum(kernelSale(s, 0, g, Math.min(n, Math.floor(s.sides[0].goods[g])))))))} here`}`);
}
/** Why nothing can be made at the moment: the reason most of the buttons give. */
function askWorkshopOff({ s, scene }: AskTable): string {
  const moves = atlasRecipes(s, scene.wait).flatMap(x => (x.row.move ? [x.row.move] : [])), off = moves.flatMap(move => (move.blocked ? [move.blocked] : []));
  if (moves.length === 0 || off.length < moves.length) return '';
  const most = [...new Set(off)].sort((a, b) => off.filter(x => x === b).length - off.filter(x => x === a).length)[0]; return ` Now they are all off: ${most}${/[.!?]$/.test(most) ? '' : '.'}`;
}
/** What a character is best used for, and how to begin with it. */
/** Somebody asks how to begin. */
const ASK_OPENS = / (start\w*|begin\w*|openings?|open (with|as|the)|how to open|first (few )?(day|days|move|moves|turn|turns)|early) /, ASK_OPENING = 'Move on when what is left pays less than what waits next door. Stakes and prizes grow with your cash, so the first wins matter most.';
function askUseOf(who: KernelCharacter, self: boolean): string {
  const { sure, second, prize, sale, stride, fare } = who.talents, you = self ? 'you' : 'it', use = sure > 0 ? `Best used on the site with the largest prize where it works, with the largest stake the site takes.` : second >= 0 ? `So ${you} can try the harder sites more often than others: two tries at 40% win ${Math.round((1 - (1 - 0.4) * (1 - Math.min(1, 0.4 + second))) * 100)}% of the time.` : stride || fare < 1 ? `So ${self ? 'travel' : 'it travels'} often: every trip finds goods to sell and opens four new sites.` : prize > 1 || sale > 1 ? `So ${self ? 'go' : 'it goes'} for the large prizes, and ${self ? 'sell' : 'sells'} everything on the way.` : '';
  return use;
}

function askSayBroke(c: AskTable, r: AskRequest): AskSaid {
  const { s, alone } = c, side = s.sides[0], cash = Math.floor(side.cash), said = ` ${r.words} `, tonight = / (tonight|today|this (night|evening)) /.test(said), soon = tonight || / (now|already|immediately|instantly|straight|right away|at once|over|(am i|i am|are we|we are|is it|be|being) out|(knocked|kicked|thrown) out) /.test(said), third = side.brokeNights >= BANKRUPTCY_STREAK_DAYS - 1; // "does that mean I am out tonight?"
  return {
    title: soon && !third && !s.over ? `Not ${tonight ? 'tonight' : 'at once'}: you lose after ${BANKRUPTCY_STREAK_DAYS} nights in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)}${side.brokeNights > 0 ? `, and ${atlasMany(side.brokeNights, 'night')} have passed` : ''}.` : side.brokeNights > 0 && !s.over ? `Careful: ${atlasMany(side.brokeNights, 'night')} below ${atlasCash(BANKRUPTCY_THRESHOLD)} already. ${BANKRUPTCY_STREAK_DAYS - side.brokeNights === 1 ? 'One more in a row' : `${BANKRUPTCY_STREAK_DAYS - side.brokeNights} more in a row`} would lose the match.` : `You lose after ${BANKRUPTCY_STREAK_DAYS} nights in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)}.`,
    blocks: [
      askText(`Until then you can go on: work brings ${atlasCash(V101_WORK_WAGE)} for an action, selling takes none, and a loan brings ${atlasCash(LOAN_AMOUNT)} at once for ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} a night. Overnight, goods in your bag are sold for less than they are worth until you have ${atlasCash(BANKRUPTCY_THRESHOLD)} again.`),
      askText(`You have ${atlasCash(cash)} now.${side.brokeNights > 0 && !s.over ? ` The count goes back to nothing as soon as you have ${atlasCash(BANKRUPTCY_THRESHOLD)} or more after a night${kernelDebt(side) > 0 ? ', and the interest of your loans is taken first' : ''}.` : ''}${alone ? '' : ' The same rule holds for the other side.'}`)
    ],
    next: ['Should I take a loan?', 'How do I get more money fast?', 'What should I do now?']
  };
}

/** The most today can cost when every attempt fails, and how likely that is. */
function askSayWorst(c: AskTable): AskSaid {
  const { s, scene, alone } = c, tries: Array<{ name: string; times: number; lost: number }> = [], start = s.sides[0].cash, next = ['What is the safest option?', 'Could I still win after two losses?', 'How much should I stake?'];
  if (scene.wait !== '') return askWaiting(c);
  const button = atlasFinalAdvised(scene, c.best), left = Math.max(1, Math.floor(kernelActionsLeft(s, 0)));
  if (button) return { title: `${atlasCash(MINIMUM_WAGER * left)}: ${atlasMany(left, 'try', 'tries')} at the final, ${atlasCash(MINIMUM_WAGER)} each.`, blocks: [askText('More is not needed: a win ends the race whatever you stake.'), askDo([button])], offers: [button], next };
  let x = s, all = 1, lost = 0; // the same site again counts together
  for (let n = 0; n < 12; n++) {
    const move = n === 0 ? c.best : atlasBest(x, atlasStakes(x, scene.stake).bet, undefined, undefined, undefined, scene.aim);
    if (!move) break;
    const [chance] = move.t === 'challenge' ? atlasOdds(x, move) : [1];
    if (move.t !== 'challenge' || chance >= 1) { for (const one of move.t === 'sell' ? atlasSales(x) : [move]) x = mindOnAverage(x, one); continue; }
    const after = mindIf(x, move, false);
    if (!after) break;
    all *= 1 - chance; lost += move.stake; const name = s.rules.tables.sites[move.site].name, same = tries.find(row => row.name === name); if (same) { same.times++; same.lost += move.stake; } else tries.push({ name, times: 1, lost: move.stake });
    x = after;
  }
  if (tries.length === 0) return { title: 'Nothing: no attempt I would recommend today puts money at risk.', blocks: [askText(`You have ${atlasCash(Math.floor(start))}. Money is only at risk when you stake it on a site${s.sides[0].loans.length > 0 ? ', and your loan charges interest every night' : ''}.`)], next };
  const said = scene.foresee(x);
  return {
    title: `${atlasCash(lost)} at most, if everything I recommend today fails.`,
    blocks: [{ kind: 'log', rows: tries.map(x => `${x.name}${x.times > 1 ? `, ${x.times} tries` : ''}: ${atlasPlus(-x.lost)}`) }, askText(`All of it fails about ${atlasPercent(Math.max(0.01, all))} of the time. You would have ${atlasCash(Math.floor(x.sides[0].cash))} left${alone || said.chance === null ? '' : `, and your win chance would ${askInstead(said.chance, scene.ahead.chance!)}`}.`)], next
  };
}

/** Today's weather and what it changes, or tomorrow's. */
function askSayWeather(c: AskTable, tomorrow: boolean, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, next = ['Which site is best?', 'What should I do now?', 'Which season is it?'], ahead = atlasInSight(s), known = ahead[0], last = s.day + 1 >= s.rules.totalDays, name = (w: number): string => t.weathers[w] ?? 'Average weather';
  const effect = (w: number): AtlasBlock => askFacts([askRow('Odds', askOddsOf(t, t.weatherChance[w])), askRow('Trips', askFareOf(t.weatherFare[w]))]);
  const then = known ? ` Tomorrow: ${name(known.weather).toLowerCase()}.` : last ? '' : ' Nobody knows tomorrow\'s.';
  const places = r.site !== null ? [r.site] : r.region !== null ? atlasOpen(s, r.region).slice(0, 4) : [], odds = (weather: number, k: number): string => atlasPercent(kernelChance({ ...s, weather }, 0, k)), where = r.site === null && r.region !== null ? ` in ${atlasRegionName(s, r.region)}, as in every region` : '';
  if (tomorrow || / (tomorrow|next day) /.test(` ${r.words} `)) {
    if (known && places.length > 0) { // "how is the weather tomorrow in Brisbane, good for surfing?"
      const [first] = places, [now, then] = [kernelChance(s, 0, first), kernelChance({ ...s, weather: known.weather }, 0, first)], place = atlasSiteAs(t.sites[first].name), told = r.site === null && places.length > 1 ? '' : then < now - 0.005 ? `, and that is bad for ${place}: ${atlasPercent(then)} instead of ${atlasPercent(now)}` : then > now + 0.005 ? `, and that is good for ${place}: ${atlasPercent(then)} instead of ${atlasPercent(now)}` : `: ${place} stays at ${atlasPercent(then)}`;
      return { title: `${name(known.weather)} tomorrow${where}${told}.`, blocks: [askFacts(places.map(k => askRow(t.sites[k].name, `${odds(known.weather, k)} tomorrow, ${odds(s.weather, k)} today`))), effect(known.weather), ...(ahead.length > 1 ? [askText(`After that: ${atlasList(ahead.slice(1).map(sky => `${name(sky.weather).toLowerCase()} on day ${sky.day}`))}. The weather is the same in every region.`)] : [])], next };
    }
    if (!known && !last && places.length > 0) return { title: `Nobody can know: the weather is drawn anew every morning${where === '' ? '' : ', the same for every region'}.`, blocks: [askHead(t.sites[places[0]].name), askFacts([0, 1, 2, 3].map(w => askRow(name(w), `${odds(w, places[0])}${w === s.weather ? ' (today)' : ''}`))), askText('Sunny, cloudy, rainy and stormy weather are equally likely, whatever it is today.')], next };
    if (last) return { title: 'There is no tomorrow: this is the last day.', blocks: [askText(`${name(s.weather)} today.`), effect(s.weather)], next };
    const mine = known && places.length === 0 ? atlasOpen(s, s.sides[0].region).slice(0, 4).map(k => ({ k, now: kernelChance(s, 0, k), then: kernelChance({ ...s, weather: known.weather }, 0, k) })) : [], up = mine.filter(x => x.then > x.now + 0.005).length, down = mine.filter(x => x.then < x.now - 0.005).length; // "does that change my odds?"
    if (known) return { title: `${name(known.weather)} tomorrow${known.weather === s.weather ? ', as today: it changes nothing about your odds' : mine.length === 0 ? '' : up === 0 && down === 0 ? ': your odds here stay as they are' : `: your odds here ${up > 0 && down > 0 ? 'rise at some sites and fall at others' : up > 0 ? 'rise' : 'fall'}`}.`, blocks: [...(mine.length === 0 || known.weather === s.weather ? [] : [askFacts(mine.map(x => askRow(t.sites[x.k].name, `${atlasPercent(x.then)} tomorrow, ${atlasPercent(x.now)} today`)))]), effect(known.weather), ...(ahead.length > 1 ? [askText(`After that: ${atlasList(ahead.slice(1).map(sky => `${name(sky.weather).toLowerCase()} on day ${sky.day}`))}.`)] : [])], next };
    return { title: 'Nobody can know: it is drawn anew every morning.', blocks: [askText('Sunny, cloudy, rainy and stormy weather are equally likely, whatever it is today.'), askFacts([0, 1, 2, 3].map(w => askRow(name(w), `${askOddsOf(t, t.weatherChance[w])}; trips ${askFareOf(t.weatherFare[w])}`)))], next };
  }
  const named = [/ (sun|sunny|sunshine) /, / (cloud|clouds|cloudy) /, / (rain|rains|rainy|raining|wet) /, / (storm|storms|stormy) /].findIndex(x => x.test(` ${r.words} `)), { site } = r;
  if (site !== null) { // "does rain matter at the reef?"
    const at = (weather: number): string => atlasPercent(kernelChance({ ...s, weather }, 0, site)), place = t.sites[site].name;
    return { title: named < 0 || named === s.weather ? `${place}: ${at(s.weather)} today, in ${name(s.weather).toLowerCase()} weather.` : `${place}: ${at(s.weather)} today, ${at(named)} in ${name(named).toLowerCase()} weather.`, blocks: [askFacts([0, 1, 2, 3].map(w => askRow(name(w), `${at(w)}${w === s.weather ? ' (today)' : ''}`))), askText(`The weather is the same in every region and holds for one day.${then}`)], next: ['Should I wait for better weather?', 'What do my odds depend on?', next[1]] };
  }
  if (named >= 0 && named !== s.weather) return { title: `${name(named)} weather: ${askOddsOf(t, t.weatherChance[named])}.`, blocks: [askFacts([askRow('Trips', askFareOf(t.weatherFare[named])), askRow('Today', `${name(s.weather).toLowerCase()}: ${askOddsOf(t, t.weatherChance[s.weather])}`)]), askText('Each of the four kinds of weather is equally likely every morning, in every region and for both sides.')], next: ['What will the weather be tomorrow?', ...next.slice(0, 2)] };
  const near = r.region === null || r.region === s.sides[0].region ? 'here' : 'there', at = places.length > 0 ? places : atlasOpen(s, s.sides[0].region).slice(0, 4), shift = (k: number): number => t.weatherChance[s.weather][k] ?? 0, up = at.filter(k => shift(k) > 0.005).length, down = at.filter(k => shift(k) < -0.005).length; // "it is raining in Darwin, is that bad for me?"
  const asks = at.length > 0 && / (bad|good|fine|matters?|mean|means|hurts?|helps?|problem|affects?|effect|worse|better|influence|changes?|worry|worried|avoid|does|do) /.test(` ${r.words} `), verdict = !asks ? '' : up > 0 && down > 0 ? `: good for some sites ${near}, bad for others` : up > 0 ? `: good for the sites ${near}` : down > 0 ? `: bad for the sites ${near}` : `: it changes nothing about the odds ${near}`, shown = asks ? at : places;
  return { title: `${name(s.weather)} today${where}${verdict}.`, blocks: [...(shown.length > 0 ? [askFacts(shown.map(k => askRow(t.sites[k].name, `${odds(s.weather, k)} today${asks && Math.abs(shift(k)) > 0.005 ? `, ${askPoints(shift(k))} from the weather` : ''}`)))] : []), effect(s.weather), askText(`Weather holds for one day, in every region and for both sides.${then}`)], next: last ? next : ['What will the weather be tomorrow?', ...next.slice(0, 2)] };
}

// ---- How the game works ----------------------------------------------------------------------------------------------

/** The parts a chance is made of: always the same ones in the same order, also those that change nothing now. Together they are the chance. */
export function askOddsList(s: KernelState, site: number): ReadonlyArray<readonly [string, number]> {
  const t = s.rules.tables, side = s.sides[0], at = t.sites[site], holder = atlasByInfluence(s) ? kernelHolder(s, at.region) : null, names = ['strength', 'charisma', 'luck', 'intelligence'], stat = kernelStat(side, at.stat), gear = side.mods.gearChance ? side.mods.gearChance[at.type] || 0 : 0;
  const parts: Array<readonly [string, number]> = [
    ['Everybody starts at', 0.5], [`Your ${names[at.stat] ?? 'abilities'} (${atlasTenths(stat).replace(/\.0$/, '')})`, stat * 0.05], [`Difficulty ${at.difficulty}`, -at.difficulty * 0.1], [`Your level (${side.level})`, side.level * 0.02], [side.who.name, side.who.talents.chance],
    [t.weathers[s.weather] ?? 'Weather', t.weatherChance[s.weather][site]], [t.seasons[s.season], t.seasonChance[s.season][site]], ['An event', atlasSum(s.events.map(e => e.chance[site]))], ['Tired from today', -side.tired], ['Sabotage', -side.mods.jitters], ['Equipment', gear],
    ...(s.rules.contest ? [[holder === 1 ? 'The other side holds the region' : 'You hold the region', holder === 0 ? s.rules.contest.ground : holder === 1 ? -s.rules.contest.ground : 0] as const] : [])
  ];
  const rest = kernelChance(s, 0, site) - atlasSum(parts.map(([, n]) => n));
  return [...parts, [s.rules.handicap ? 'Other rules and limits' : `The limit: never below 10% or above ${askShare(s.rules.ceiling)}`, rest]];
}
/** Those that count now. */
export const askOddsParts = (s: KernelState, site: number): ReadonlyArray<readonly [string, number]> => askOddsList(s, site).filter(([, n]) => Math.abs(n) >= 0.0005);
function askSayOdds(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, site = askSite(c, r) ?? t.sitesIn[s.sides[0].region][0], parts = askOddsParts(s, site);
  return {
    title: 'Your ability, your level, the site, the weather and the season.',
    blocks: [
      askHead(`${t.sites[site].name}: ${atlasPercent(kernelChance(s, 0, site))}`), askFacts(parts.map(([label, n], i) => askRow(label, i === 0 ? askShare(n) : askPoints(n)))),
      askText('The percentage you see has all of it in it already. Better odds: win sites to rise in level (every level adds 7 points), and choose sites that suit your strongest ability. The weather changes every morning, and the odds with it.'),
      askText('Every attempt tires you by one point, five at most; half of that is gone by the next morning.')
    ],
    next: ['Which site is the easiest?', 'What does a level bring?', 'Is 60% good enough?']
  };
}

/** The strengths of every character in a match like this one: a match started before V11.5 knows the ones a name has always stood for. */
export const askTalentsNow = (s: KernelState): Record<string, KernelTalents> | undefined => (s.rules.version < V115_RULES_VERSION ? undefined : { ...Object.fromEntries(Object.keys(KERNEL_TALENTS).map(name => [name, kernelNewTalents(name, s.rules.contest !== null)])), ...Object.fromEntries(s.sides.map(side => [side.who.name, side.who.talents])) });
/** Whether the character is a good choice: the same start with every character, worked out by the forecast. */
function askSayCharacter(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, own = s.sides[0].who.name, other = s.sides[1].who.name, level = scene.level ?? 'medium', t = s.rules.tables, first = scene.past.first, start: [string, string] = [t.regions[first?.sides[0].region ?? 3] ?? 'QLD', t.regions[first?.sides[1].region ?? 1] ?? 'NSW'];
  const talents = askTalentsNow(s), rows = Object.keys(KERNEL_TALENTS).map(name => { const f = atlasLong(scene, `a new match as ${name}`, () => mindForecast(kernelNewMatch(name, name === other ? own : other, s.rules, start, talents), level, mindFollower())); return { name, end: f.end[0], chance: alone ? null : f.chance }; }), rank = (x: typeof rows[number]): number => x.chance ?? x.end, sorted = [...rows].sort((a, b) => rank(b) - rank(a) || b.end - a.end);
  const tell = (x: typeof rows[number]): string => `${x.chance === null ? '' : `${atlasChance(x.chance)} to win, `}likely finish ${atlasAbout(s, x.end)}`, place = sorted.findIndex(x => x.name === own);
  const named = r.who !== null && r.who !== own && sorted.some(x => x.name === r.who) ? r.who : null, about = named === null ? s.sides[0].who : kernelCharacter(named, talents?.[named]), its = sorted.findIndex(x => x.name === named), RANKS = ['the strongest choice', 'the second best choice', 'the third best choice', 'the weakest choice'];
  return {
    title: named !== null ? `The ${named} is ${RANKS[its]} for a match like this.${place < its ? ` Your ${own} does better.` : ''}` : place === 0 ? `The ${own} is the strongest choice for a match like this.` : `The ${sorted[0].name} does best in a match like this. You play the ${own}.`,
    blocks: [askText(`The ${about.name}: ${askLower(askTalentsOf(about, named === null))}`), askFacts(sorted.map(x => askRow(x.name === own ? `${x.name} (you)` : x.name, tell(x)))), askText(`Worked out for a new match with these rules${alone ? '' : ` against ${foe}${other === own ? '' : ` (the ${other} itself against the ${own})`}`}, played as well as the adviser would. A character stays the same for the whole match: you choose it ${c.old ? 'in the main menu' : 'on the start page'} before the next one.`)],
    next: ['How does my ability work?', 'Am I winning?', 'What should I do now?']
  };
}

/** What makes a character special, in plain sentences. */
export function askTalentsOf(who: KernelCharacter, self: boolean): string {
  const { sure, second, chance, prize, sale, fare, find, xp, stride, trade, yield: pays, claim } = who.talents, you = self ? 'you' : 'it';
  return [
    sure > 0 ? `Once a day a site of ${askEasy(sure)} is a sure win.` : '', second > 0 ? `After a loss ${you} may try the same site again at once, with ${Math.round(second * 100)} points better odds.` : second === 0 ? `After a loss ${you} may try the same site again at once: the same odds, a new stake and no action.` : '', chance > 0 ? `Every chance is ${Math.round(chance * 100)} points better.` : '',
    prize > 1 ? `Wins pay ${askShare(prize - 1)} more.` : '', sale > 1 ? `Goods sell for ${askShare(sale - 1)} more.` : '', stride ? 'The first trip of a day takes no action.' : '', fare < 1 ? `Trips cost ${askShare(1 - fare)} less.` : '', find >= 1 ? 'Every trip finds a second good.' : find > 0 ? `Trips find ${askShare(find)} more.` : '', xp > 1 ? `${self ? 'You learn' : 'It learns'} ${askShare(xp - 1)} faster.` : '',
    trade < 1 ? `Businesses cost ${askShare(1 - trade)} less.` : '', pays > 1 ? `Businesses pay ${askShare(pays - 1)} more.` : '', claim <= 0 ? 'Backing a region costs no money.' : claim < 1 ? `Backing a region costs ${askShare(1 - claim)} less.` : ''
  ].filter(text => text !== '').join(' ');
}

/** How a part of the game works, with this match's own numbers. */
export function askExplain(c: AskTable, topic: string, r: AskRequest = ASK_NO_REQUEST): AskSaid {
  const { s, scene, foe, alone } = c, self = r.who === null || r.who === s.sides[0].who.name, side = s.sides[self || r.who !== s.sides[1].who.name ? 0 : 1], who = self || r.who === s.sides[1].who.name ? side.who : kernelCharacter(r.who, askTalentsNow(s)?.[r.who!]), t = s.rules.tables, next = ['What should I do now?', 'How do I win?', 'Am I winning?'], days = s.rules.totalDays - 1;
  const say = (title: string, ...texts: string[]): AskSaid => ({ title, blocks: texts.map(askText), next }), facts = (about: string): AskSaid => askSayFacts(c, { ...ASK_NO_REQUEST, about });
  const manual = (id: string): AskSaid => { const entry = MECHANICS_DIRECTORY_ENTRIES.find(e => e.id === id)!; return { ...say(`${entry.title}.`, entry.body), blocks: [askText(entry.body), askDo([ASK_MENU.help])] }; };
  switch (topic) {
    case 'game': return {
      title: alone ? `Finish day ${days} with as much ${atlasGoalWords(s)} as you can.` : `Finish day ${days} with more ${atlasGoalWords(s)} than ${foe}.`,
      blocks: [askFacts([
        askRow('Every day', s.rules.limited ? `you have ${atlasMany(s.rules.actions[0], 'action')}, then the night comes` : 'you play as long as you like, then the night comes'), askRow('Sites', `stake money on an attempt: a win pays a prize, a loss costs the stake${s.rules.contest?.shared ? '. A site one of you wins is closed to both until the season turns' : ''}`), askRow('Trips', 'cost a fare and an action, open new sites and find goods'),
        askRow('Goods', 'sell for cash without an action'), askRow('Regions', atlasByInfluence(s) ? `go to the side that leads by ${s.rules.contest!.lead} in influence, and pay it every night${s.rules.goal === 'regions' ? '; they decide this match' : ''}. A site won adds 1; backing${s.rules.contest!.once ? ', once a day in each region,' : ''} adds ${s.rules.contest!.push}` : s.rules.goal === 'regions' ? 'belong to the larger stake, and decide this match' : s.rules.contest ? 'pay whoever holds them' : 'belong to the larger stake, and do not count in this match'),
        (s.rules.contest?.owners ?? 0) > 0 ? askRow('Businesses', 'one in every region: only one side can own it, and it pays every night') : s.rules.assets ? askRow('Businesses', 'one in every region, bought from anywhere, and it pays you every night') : null
      ]), askText(`${c.old ? 'The page' : 'The Adviser'} shows a good next move at any time. Follow it for a few days, and you will know the game.`)],
      next: ['What should I do now?', 'How does a site work?', 'What does a trip cost in general?']
    };
    case 'streak': return say('Wins in a row pay more.', `The fifth win in a row pays ${askShare(RULE_STREAK_PAY[5])} more, the seventh ${askShare(RULE_STREAK_PAY[7])}, the tenth ${askShare(RULE_STREAK_PAY[10])}. One loss ends the row. You have ${side.streak} now.`);
    case 'mastery': return say('Winning the same site again pays more, and levels bring perks.', `The second win at a site adds ${askShare(RULE_MASTERY_PAY[2])}, the third ${askShare(RULE_MASTERY_PAY[3])}, the fourth ${askShare(RULE_MASTERY_PAY[4])}.`, `${who.name}: ${atlasList(who.masteries.map(([level, , name]) => `${name} at level ${level}`))}. You are level ${side.level}.`);
    case 'number': return askSayNumber(c, r);
    case 'ceiling': return askSayCeiling(c, r);
    case 'both': return askSayBothSides(c);
    case 'night': return askSayNightRule(c);
    case 'meet': return askSayMeet(c);
    case 'scores': return askSayScores(c);
    case 'asks': return askSayAsks(c);
    case 'level': return facts('level');
    case 'season': return facts('season');
    case 'weather': return facts('weather');
    case 'win': return facts('goal');
    case 'actions': { // what takes one, from this match's own table
      const cost = s.rules.costs[0], one = (label: string, n: number): AtlasRow => askRow(label, n > 0 ? atlasMany(n, 'action') : 'no action'), left = Math.floor(kernelActionsLeft(s, 0));
      return {
        title: s.rules.limited ? `You have ${atlasMany(s.rules.actions[0], 'action')} a day. Selling and loans take none.` : 'This match has no limit on actions.',
        blocks: [askFacts([one('Trying a site', cost.challenge), side.who.talents.stride ? askRow('A trip', `none for the first of the day, then ${atlasMany(cost.travel, 'action')}`) : one('A trip', cost.travel), one('Buying goods of one kind', cost.buy), one('Making something', cost.craft), one('Working for wages', cost.work), ...(atlasByInfluence(s) ? [one('Backing a region', cost.stake), ...(s.rules.contest!.owners > 0 ? [one('Buying a business', cost.stake)] : [])] : [one('Staking on a region', cost.stake), ...(s.rules.assets ? [one('Buying a business', s.rules.assets[0])] : [])]), one('Selling', cost.sell), one('Loans', 0)]), askText(`${s.rules.limited ? 'Actions you do not use are lost overnight. ' : ''}${s.rules.limited && s.rules.extraAllowed ? `You can buy up to ${s.rules.extraMax} more a day, ${atlasCash(kernelExtraPrice(s, 0))} for the next one. ` : ''}${s.rules.limited && !s.over ? `You have ${left} left today.` : ''}`.trim())],
        next: ['Is anything still worth doing today?', 'Should I buy one more action?', 'What should I do now?']
      };
    }
    case 'loan': return { ...say(((night: number, odd: number | undefined): string => (odd === undefined ? `${atlasCash(LOAN_AMOUNT)} now, ${askShare(LOAN_INTEREST_RATE)} every night.` // "I borrowed 500, why do I owe 625?"
      : odd === LOAN_AMOUNT + night && !side.loans.some(loan => loan.amount > LOAN_AMOUNT) ? `Because the first night is due at once: ${atlasCash(LOAN_AMOUNT)}, and ${atlasCash(night)} of interest.` : `Because interest that your cash did not cover was added to it: ${atlasCash(night)} a night, ${askShare(LOAN_INTEREST_RATE)} of the ${atlasCash(LOAN_AMOUNT)}.`))(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE), r.amounts.find(n => n > LOAN_AMOUNT && n <= 8 * LOAN_AMOUNT)),
      `${self && side.loans.length > 0 ? `You owe ${atlasCash(atlasSum(side.loans.map(kernelLoanDue)))} now. ` : ''}Each loan costs ${atlasCash(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE))} a night from your cash until you pay it back. That sum stays the same. But what your cash does not cover is added to what you owe: with nothing in hand the ${atlasCash(LOAN_AMOUNT)} become ${atlasList([1, 2, 3].map(n => atlasCash(LOAN_AMOUNT + n * Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE))))} after one, two and three nights.`, `You can have ${MAX_ACTIVE_LOANS} at a time${askCountsMoney(s) && !c.scene.aim ? ', and what you owe is taken off your score' : ''}. Borrowing and paying back take no action, and only a whole loan can be paid back: for ${atlasCash(LOAN_AMOUNT + Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE))} on the day you took it, because the first night is due at once, and for ${atlasCash(LOAN_AMOUNT)} from the next morning on.`, ...(c.scene.extras?.bank ? ['This match has a bank, too: its loans cost less, but it takes the money back by itself when their days are over.'] : [])), next: [c.scene.extras?.bank ? 'Which loan is worth taking?' : 'Should I take a loan?', 'How much do I owe?', next[0]] };
    case 'luck': return { ...say('Chance decides every attempt, and it is fair.', 'Every attempt is rolled at the odds you see, for both sides alike. The dice of a match are fixed when it starts, so nobody can bend them later: loading a saved match does not bring other luck. They do not remember what came before either: after three losses the odds are the same.', 'Weather, market trends and finds are drawn, too. A win pays more the lower the odds are, so a hard site is not a bad site.'), next: ['Was I unlucky?', alone ? 'How do I win?' : `Does ${foe} cheat?`, next[0]] };
    case 'ability': {
      const [first, ...more] = askTalentsOf(who, self).split(/(?<=\.) /), opens = ASK_OPENS.test(` ${r.words} `), start = opens && self && scene.wait === '' && !s.over && s.day <= 5 ? atlasStepsOf(scene).steps.slice(0, 3).map((step, i) => (i === 0 ? step.title : askLower(step.title))) : [];
      const plain = self ? first : `${who.name}: ${askLower(first)}`, begin = start.length > 0 ? `Begin like this: ${start.join(', then ')}.` : `${self ? '' : `As the ${who.name}: `}${self ? 'Win' : 'win'} the best sites where you begin, sell everything on the way, and move on next door.`;
      return {
        ...say(opens ? begin : plain, ...(opens ? [ASK_OPENING, plain] : []), ...(more.length > 0 ? [more.join(' ')] : []), askUseOf(who, self || who.name !== foe), who.talents.sure > 0 || who.talents.second >= 0 ? `${who.ability}: ${s.over || !self ? '' : side.abilityLeft >= 1 ? `${atlasMany(side.abilityLeft, 'use')} left today. ` : 'used up for today. '}${s.over || !self ? 'it' : 'It'} comes back every morning.${self && !s.over ? who.talents.sure > 0 ? ' The attempt itself uses it, so it takes no action of its own, and a site where it works says so.' : ' The second try takes no action.' : ''}` : 'That works all the time: there is nothing to switch on.'),
        next: [!self ? 'How does my ability work?' : who.talents.sure > 0 ? 'Where should I use my sure win?' : 'What do my odds depend on?', 'Is my character a good choice?', next[0]]
      };
    }
    case 'character': return askSayCharacter(c, r);
    case 'networth': return { title: 'Everything you own, minus what you owe.', blocks: [askText(s.rules.contest ? 'Cash, goods at today\'s market price and your businesses at their price, minus loans.' : 'Cash, goods at today\'s market price, investments and equipment, minus loans.'), askFacts([askRow('You', atlasCash(Math.floor(kernelGoalValue(s, 0, 'netWorth')))), alone ? null : askRow(foe, atlasCash(Math.floor(kernelGoalValue(s, 1, 'netWorth'))))]), askText(s.rules.goal === 'netWorth' ? 'It decides this match.' : scene.aim ? askWorthCounts(c) : `This match counts ${atlasGoalWords(s)}, so net worth only matters when both sides are equal.`)], next: ['How much money do I have?', 'What counts in this match?', next[0]] };
    case 'regions': if (atlasByInfluence(s)) return askContestRegion(c, { ...r, kind: 'region', about: 'worth' })!; return { ...say(s.rules.goal === 'regions' ? 'This match counts regions.' : `Regions do not decide this match: ${scene.aim ? askCounts(c) : `it counts ${atlasGoalWords(s)}`}.`, `The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least. You stake where you stand, for one action.${alone ? '' : ` ${foe} takes it back by staking more.`}`, ...(s.rules.goal === 'regions' ? [] : scene.aim ? [askLandCounts(c).trim()] : [`Before a match starts you can choose what it counts: ${c.old ? 'Settings, "How to win"' : '"What counts" in the setup'}.`])), next: ['Which region should I take next?', 'Which regions do I own?', next[0]] };
    case 'stake': return { title: 'The money you risk on one attempt.', blocks: [askText('If you win, you keep the stake and the prize comes on top. If you lose, the stake is gone, and nothing else. A larger stake wins more money; it does not change your odds.'), askText(`You choose it before the attempt, from ${atlasCash(MINIMUM_WAGER)} up to ${atlasCash(Math.max(...t.sites.map((_, k) => kernelStakeLimit(s, 0, k))))}. ${atlasByInfluence(s) ? 'Backing a region is something else: it has a fixed price and adds to your influence there.' : 'A stake on a region is something else: it stays there and holds the region.'}`)], next: ['How much should I stake?', 'What happens if I lose?', next[0]] };
    case 'odds': return askSayOdds(c, r);
    case 'travel': return askSayWay(c, r) ?? { ...say(/ (twice|two|2|three|3|several|again|same day|one day|often) /.test(` ${r.words} `) && s.rules.limited ? who.talents.stride ? 'As many trips a day as you have actions, and one more: the first takes none.' : 'As many trips a day as you have actions: each one takes one.' : who.talents.stride ? 'A trip costs money, and an action from the second of the day on. It finds something to sell.' : 'A trip costs money and an action, and finds something to sell.', `A region next door costs ${atlasCash(RULE_FARE_NEAR)}, one farther away ${atlasCash(RULE_FARE_FAR)}, Tasmania ${atlasCash(RULE_FARE_TASMANIA)}, before weather, season and your own discounts${who.talents.fare < 1 ? ` (${who.name}: ${askShare(1 - who.talents.fare)} less)` : ''}. The tab of a region shows today's fare.`, 'You can go from every region to every other one in a single trip.'), next: ['Which trip is the cheapest?', 'Where should I go?', next[0]] };
    case 'prices': return { ...say('Prices change every night.', 'Every third day a new trend is drawn: steady, rising, falling or jumping. Prices stay between 40% and 200% of the usual one and drift back towards it.', 'Most regions pay 10% to 20% more for certain goods. Selling several of one good at once lowers its price for a while. Selling uses no action.'), next: ['What sells well in another region?', 'Are prices high now?', 'Should I sell now?'] };
    case 'craft': return { ...say(((off: string): string => (off !== '' && / (can not|cannot|unable|off|out|grey|gray|greyed|grayed|disabled|nothing|will not|does not|not|blocked|why) /.test(` ${r.words} `) ? `All off now: ${off.replace(/^ Now they are all off: /, '').replace(/^./, first => first.toLowerCase())}` : 'Buy the parts, make something of them, and sell that for more.'))(askWorkshopOff(c)), `Each kind of part you buy takes one action, however many of it, and making it takes one more. It succeeds ${askShare(Math.min(1, who.craftChance))} of the time, and what you make can be sold like other goods.`, `The Workshop is in the tab of the region where you stand, under "More you can do here".${s.over ? '' : ` ${((): string => { const ready = atlasRecipes(s, scene.wait).filter(x => x.ready).map(x => x.row.label); return ready.length > 0 ? `You have the parts for ${atlasList(ready.slice(0, 3))} now.` : 'You do not have all the parts for anything now, so its buttons buy what is missing first.'; })()} A button is off while an action, the money or room in your bag is missing.${askWorkshopOff(c)}`}`), next: ['What is worth making?', 'What can I make out of what I carry?', next[0]] };
    case 'chance': return s.over ? { ...say('It shows how likely you are to win, and now it is decided.', `During a match the game works out how both sides are likely to go on to the last day, and how far luck can push the result. ${askStanding(c)}`), next } : alone ? { ...say('You play alone, so there is no win chance: only your likely finish.', askStanding(c)), next } : { ...say(`${atlasChance(scene.ahead.chance ?? 0.5)} is your chance to win this match. The rest is ${foe}'s.`, `The game works out how both sides are likely to go on from here to the last day, from what everybody can see, and how far luck can push the result. ${askStanding(c)}`, 'It is an estimate. Of ten matches with a chance of 70%, about seven are won.'), next: ['Am I winning?', 'Why did my win chance change?', next[0]] };
    case 'chart': return { ...say(c.own ? 'What you had after every day, and where it is heading.' : `Your lead over ${foe} after every day, and where it is heading.`, `${c.own ? '' : 'The line in the middle is level: above it you are ahead, below it behind. '}Up to today the line is what happened. After today the shaded band shows where 8 of 10 forecasts land, and the line inside it the likely one.`, 'It is in the Plan tab. Point at a day, or tap it, to read what happened then.'), next: ['Why did the line go down?', 'Am I winning?', next[0]] };
    case 'map': return {
      title: 'The buttons above the map choose what its colours mean.',
      blocks: [askFacts([
        askRow('Who holds it', `gold is yours${alone ? '' : `, striped magenta is ${foe}'s`}, sand is nobody's`), askRow('Best value', 'the darker a region, the more its best open site is worth on average'), alone || s.over ? null : askRow(foe, 'striped regions are where it is likely to go next; the arrows show the same with a percentage'), ...(s.over ? [] : [askRow('Under “What the map shows” in the menu', 'your best odds, what your goods sell for, the fares, and where something is going on')]),
        askRow('Gold diamond', 'you'), alone ? null : askRow('Magenta circle', foe), askRow('Small signs', `a dark ring is an open site, a gold tick one you have won${s.rules.contest?.shared ? ', a magenta cross one the rival has won' : ''}`), askRow('White tags', 'your odds at the open sites of the region you selected'), s.star >= 0 && (s.rules.contest?.star ?? 1) > 1 ? askRow('White star', 'the star region: it pays double') : null
      ])], next: ['Where should I go?', 'Which site is best?', next[0]]
    };
    case 'decisions': return askSayDecisions(c);
    case 'turns': return askSayTurns(c);
    case 'order': return askSayOrder(c);
    case 'screen': return askSayScreen(c, r);
    case 'plan': return askSayPlanTab(c);
    case 'worth': return askSayWorth(c, r);
    case 'sites': return { ...say('You stake money on an attempt: a win pays a prize, a loss takes the stake.', `You keep the stake when you win, and the prize is larger the lower the odds are. ${s.rules.contest?.shared ? `${askOnce(c)} It opens again when the season turns.` : 'A site you have won opens again when the season turns.'}`, 'Odds grow with your level and the ability that fits, and change with weather and season.'), next: ['Which site is best?', 'What do my odds depend on?', next[0]] };
    case 'fog': return say('With fog of war on, assistants only use what you could have seen.', 'It hides nothing on the play screen. It is a setting, and off unless you switch it on.');
    case 'guardian': if (!c.old) return { title: 'Before a move that could cost you the match, the game asks once.', blocks: [askText('It looks at what is left tonight if the move goes wrong, the way back, the days left, the odds, and what you promised. It never forbids a move: “Do it anyway” is always there. The Co-Pilot stops at the same point and hands back.'), askDo([askSeek('Questions before risky moves', 'Choose how often it asks')])], next }; return say('Guardian warns before a serious mistake.', 'It checks moves that the Co-Pilot or an automation wants to make, and your own when you ask for that. It never plays by itself. You choose in the settings how strict it is.');
    case 'copilot': return askSayHandover(c, { ...ASK_NO_REQUEST, about: 'on' });
    case 'equipment': return c.old ? say('Equipment helps your moves for the rest of the match.', 'It is an optional rule. When it is on, the shop is in the menu. Each piece has its price and says what it changes.') : askSayGear(c);
    case 'sabotage': return c.old ? say('Sabotage hurts the other side for a few days.', 'It is an optional rule. When it is on, it is in the menu, and the rival may use it too.') : askSaySlow(c);
    case 'double': return askSayDouble(c);
    case 'team': return { ...say(alone ? 'You play this match alone.' : `It is you against ${foe}: there is no team in this match.`, 'The Co-Pilot can play some of your moves for you, within limits you set.'), next: ['Play for me', ...next.slice(0, 2)] };
    case 'investments': return (s.rules.contest?.owners ?? 0) > 0 || s.rules.assets ? askSayBusiness(c, r) : manual('infrastructure');
    case 'contracts': return c.old ? manual('contracts') : askSayContracts(c);
    case 'diplomacy': return askSayDeals(c) ?? manual('rivals');
    case 'projects': return { ...manual('infrastructure'), title: `Projects need capital: you have ${atlasCash(Math.floor(side.cash))}.` };
    default: return askSayUnknown(c, ASK_NO_REQUEST);
  }
}

// ---- Small talk, and what is not understood --------------------------------------------------------------------------

export function askSayChat(c: AskTable, r: AskRequest): AskSaid {
  if (r.about === 'language') return askSayLanguage(c);
  if (r.about === 'down') return askSayDown(c, r);
  if (r.about === 'side') return askSaySide(c);
  if (r.about === 'else') return { title: 'I only know this match.', blocks: [askText('I am a part of the game: I know its rules, everything that has happened here, and what is likely to come. For anything else you need somebody else.')], next: ['What should I do now?', 'Am I winning?', 'What are the rules in short?'] };
  const thanks = / (thanks?|thank|thx|ty|ta|cheers|great|good|nice|cool|awesome|brilliant|perfect|well done|love|helpful|helped|helps|worked|works|spot on|were right|was right) /.test(` ${r.words} `) && !/ (who|what|are you) /.test(` ${r.words} `), next = c.s.over ? ['Where did my money go?'] : ['What should I do now?', 'Am I winning?', 'What are the rules in short?'];
  return { title: thanks ? 'You are welcome.' : 'Hello! I am the adviser of this match.', blocks: [askText(`${thanks ? '' : 'I am a part of the game, not a person: I know its rules, everything that has happened in this match, and what is likely to come. '}${askStanding(c)}`)], next };
}

/** "Are you helping him, too?" */
function askSaySide(c: AskTable): AskSaid {
  const { alone, foe } = c, next = ['Is this game only luck?', alone ? 'How do I win?' : `Does ${foe} cheat?`, 'What should I do now?'];
  if (alone) return { title: 'I only work for you: nobody plays against you.', blocks: [askText('What I say comes from the rules, from what has happened in this match, and from what is likely to come.')], next };
  return {
    title: `I work for you, and only for you.`,
    blocks: [askFacts([askRow(foe, 'chooses for itself, by the same rules. It never sees my advice, your plan or what you ask me'), askRow('I', `see what you can see: where ${foe} is, what it has and what it has done. Its plan is hidden from me, too`)]), askText(`What I say about its next move is a guess from that, so it can be wrong.`)], next
  };
}
/** Both sides in one region. */
function askSayMeet(c: AskTable): AskSaid {
  const { s, alone, foe } = c, { contest } = s.rules, shared = contest?.shared === true, influence = atlasByInfluence(s), same = !alone && s.sides[0].region === s.sides[1].region, next = alone ? ['How do I win?', 'What should I do now?'] : [`Should I follow ${foe} or keep away?`, `What will ${foe} do next?`, 'What should I do now?'];
  if (alone) return { title: 'That cannot happen here: you play alone.', blocks: [askText('Nobody plays against you in this match.')], next };
  return {
    title: shared ? 'Nothing by itself. But what one of you wins there is closed to both.' : 'Nothing: you can both be there, and both win the same sites.',
    blocks: [askFacts([
      askRow('Sites', shared ? 'whoever wins one first closes it to both until the season turns' : 'each side wins them for itself, once a season'),
      influence ? askRow('The region', `both can back it on the same day; a lead of ${contest!.lead} in influence holds it`) : s.rules.goal === 'regions' ? askRow('The region', 'both can stake on it; the larger stake holds it') : null,
      askRow('Who goes first', `you do, every day; ${foe} plays when you end your day`), askRow('Now', same ? `you are both in ${atlasRegionName(s, s.sides[0].region)}` : `you are in ${atlasRegionName(s, s.sides[0].region)}, ${foe} is in ${atlasRegionName(s, s.sides[1].region)}`)
    ])], next
  };
}

/** The question that stands for a topic, with the names of the question before: "Should I go to Victoria?" */
export function askStandsFor(c: AskTable, topic: string, r: AskRequest): string | null {
  const card = ASK_CARDS.find(([id]) => id === topic), { tables: t } = c.s.rules;
  if (!card || c.alone && (topic.startsWith('rival/') || ['standing/need', 'standing/when', 'standing/catch', 'why/chance', 'region/stop', 'region/against', 'region/kick', 'facts/tie', 'facts/score', 'explain/turns', 'explain/both', 'explain/meet', 'chat/side'].includes(topic))) return null;
  if (['region/influence', 'region/star', 'region/back', 'region/fade', 'region/kick', 'region/pay'].includes(topic) && !atlasByInfluence(c.s) || ['region/business', 'region/payoff', 'region/sellit', 'loan/invest'].includes(topic) && !atlasByInfluence(c.s) && !c.s.rules.assets) return null; // no such thing in this match
  if (topic === 'region/against' && !atlasByInfluence(c.s) && c.s.rules.goal !== 'regions' || topic === 'facts/money' && c.s.rules.goal === 'money') return null;
  if (topic === 'region/since' && !atlasByInfluence(c.s) && c.s.rules.goal !== 'regions' && !atlasWantsLand(c.scene.aim) || topic === 'facts/before' && askNextSeason(c.s) === null || topic === 'handover/why' && !c.scene.past.moves.some(({ by, out }) => by === 'copilot' && out.seat === 0)) return null;
  const { aim } = c.scene;
  if (['facts/final', 'facts/stamps', 'rival/needs'].includes(topic) && !aim?.tour || topic === 'facts/goals' && (!aim || aim.tour)) return null;
  if (topic.endsWith('/decision') || topic.endsWith('/decisions')) { if (!c.s.rules.contest) return null; }
  if (topic === 'explain/ability' && r.who !== null) return `What can the ${r.who} do?`;
  const named: Readonly<Record<string, string | null>> = {
    region: r.region === null ? null : atlasRegionName(c.s, r.region), site: r.site === null ? null : atlasSiteAs(t.sites[r.site].name), good: r.good === null ? null : t.goods[r.good], place: r.site !== null ? atlasSiteAs(t.sites[r.site].name) : r.region !== null ? atlasRegionName(c.s, r.region) : null,
    money: typeof r.amount === 'number' ? atlasCash(r.amount) : null, percent: r.percent === null ? null : `${r.percent}%`
  };
  return card[1].replace(/\{(\w+)\|([^}]*)\}/g, (_, what: string, other: string) => named[what] ?? other).replace('{rival}', c.foe);
}

/** Nothing certain: the closest topics as questions to press. */
export function askSayUnknown(c: AskTable, r: AskRequest): AskSaid {
  const guesses = (r.maybe ?? []).map(topic => askStandsFor(c, topic, r)).filter((text): text is string => text !== null);
  const search: AtlasBlock[] = r.words === '' ? [] : [{ kind: 'moves', rows: [{ key: `find:${r.words}`, title: 'Search settings and screens', style: 'plain' }] }];
  return { title: guesses.length > 0 ? 'I am not sure what you mean. Is it one of these?' : 'I am not sure what you mean.', blocks: [askText(guesses.length > 0 ? 'Press the question that fits for the whole answer, or ask it in other words.' : 'I know the rules, everything that has happened in this match, and what is likely to come. Try one of the questions below.'), ...search], next: [...new Set([...guesses, 'What should I do now?', 'Am I winning?', ...(c.alone ? ['How do I win?'] : [`What will ${c.foe} do next?`])])].slice(0, 3) };
}
