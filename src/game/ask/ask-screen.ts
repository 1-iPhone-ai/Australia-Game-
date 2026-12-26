// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasBlock, type AtlasMove } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { atlasRegionKnown } from '../../atlas/panels';
import { type KernelState } from '../../kernel/state';
import { kernelActionsLeft, kernelBackedToday, kernelFare, type KernelMove, kernelMoveActions, kernelMoveCost, kernelRefusal } from '../../kernel/play';
import { atlasCash, atlasMany, atlasOffer, atlasPlus, atlasSales, atlasStakes, atlasValue } from '../play/atlas-quotes';
import { atlasGoalWords, atlasGoods, atlasNamed, atlasOpen, atlasRegionName, atlasStepsOf, atlasSummary, atlasTake } from '../play/atlas-view';
import { atlasByInfluence, atlasInSight } from '../play/atlas-contest';
import { type AskRequest } from './ask-request';
import {
  askButton, askCountsMoney, askDo, askFacts, askFails, askHead, askLastDay, askMapped, askNextSeason, type AskReply, askRow, type AskSaid, type AskTable,
  askText, askTries,
} from './ask-parts';
import { ASK_END_DAY, ASK_PILOT, ASK_TAKE_OVER } from './ask-moves';
import { ASK_MENU, askStart } from './ask-rules';
import { ASK_OFF_LISTED, askOffNow, askStillHere } from './ask-asides';
import { SETUP_KINDS } from '../setup/match-setup';
// </imports>
// ============================================================================
// ASK: THE SCREEN AND THE PROGRAM
// ============================================================================
// Where to press, whose turn it is, where the player stands, what to do when nothing seems to work, and what words mean.
// ============================================================================

// ---- Where to press --------------------------------------------------------------------------------------------------

/** One thing somebody looks for: the words that ask for it, where it is, and its button when it can be pressed at once. */
interface AskSpot { readonly words: RegExp; readonly title: string; readonly text: string | ((c: AskTable) => string); /** Only in matches like this. */ readonly only?: (s: KernelState) => boolean; readonly move?: (c: AskTable) => AtlasMove | null }
export const ASK_MORE_HERE = 'In the tab of the region where you stand, under "More you can do here"', askSeek = (words: string, title: string): AtlasMove => ({ key: `find:${words}`, title });
/** The first one that fits answers. */
const ASK_SPOTS: readonly AskSpot[] = [
  { words: / (skip\w*|faster|speed|slow|slower|(too|so|very) slowly) /, title: 'At the bottom: "Skip", while the other side plays.', text: 'How fast its turn is shown in general is a setting: "Rival turn speed".', move: () => askSeek('Rival turn speed', 'Set the speed') },
  { words: / (end|ending|finish\w*|done with) (\w+ )?(day|turn|go|round) | (next day|sleep) /, title: 'At the bottom: "End day".', text: 'Actions you do not use are lost overnight, so the game asks before it ends a day with some left.', move: () => ASK_END_DAY },
  { words: / (loans?|borrow\w*|repay\w*|pay (it |them )?back|debts?) /, title: `${ASK_MORE_HERE}: "Loans".`, text: 'Borrowing and paying back take no action.' },
  { words: / (extra|another|more|additional|fourth) (action|move|turn|go)s? /, title: `${ASK_MORE_HERE}: "One more action today".`, text: 'The price goes up each time you buy one.', move: c => askButton(c, { t: 'extra' }) },
  { words: / (work\w*|wages?|jobs?) /, title: `${ASK_MORE_HERE}: "Work for wages".`, text: 'It takes an action.', move: c => askButton(c, { t: 'work' }) },
  { words: / (craft\w*|mak(e|ing)|build\w*|recipes?|workshop|buy\w*|parts?|ingredients?) /, title: `${ASK_MORE_HERE}: "Workshop".`, text: 'Every line there is something you can make. Its button buys the parts that are missing, or makes it when you have them all.' },
  { words: / (sell\w*|sale|goods|bag|carry\w*) /, title: 'In the tab of the region where you stand, below the sites: "Sell everything".', text: 'The button is there whenever you carry something. "More you can do here" sells one good at a time. Selling takes no action.', move: c => (atlasSales(c.s).length > 0 ? askButton(c, { t: 'sell', good: 0, units: 1 }) : null) },
  { words: / (business(es)?|invest\w*|compan(y|ies)|shops? to buy) /, only: s => !!s.rules.assets, title: 'In the tab of any region, in the fold-out at its end: "Business".', text: 'Every region has one, and you can buy it from anywhere. "Businesses" in the menu compares them all.' },
  { words: / (business(es)?|invest\w*|compan(y|ies)|shops? to buy) /, only: atlasByInfluence, title: `${ASK_MORE_HERE}: "Business".`, text: 'Every region has one business. Its button shows the price and says what it pays every night.' },
  { words: / (hold\w*|claim\w*|own\w*|tak(e|ing) over|captur\w*|conquer\w*|control\w*|back(ing)?|influence) /, only: atlasByInfluence, title: 'In the tab of the region where you stand, below the sites: "Back this region".', text: 'It costs money and an action, can be done once a day in each region, and adds to your influence there. The block above the sites shows the influence of both sides.', move: c => askButton(c, { t: 'back', region: c.s.sides[0].region }) },
  { words: / (hold\w*|claim\w*|own\w*|tak(e|ing) over|captur\w*|conquer\w*|control\w*) /, title: 'In the tab of the region where you stand.', text: 'Where regions count, the button "Hold this region" is right below the sites. In every other match it is under "More you can do here".' },
  { words: / (stakes?|staking|bets?|betting|wager\w*|amounts?|how much) /, title: 'Above the list of sites: "Most you will stake on one site".', text: c => `There are ${atlasStakes(c.s, null).options.length === 2 ? 'two' : 'three'} amounts to choose from. For another one tell me, for example: "try the best site here with $120".` },
  { words: / (travel\w*|trips?|fly\w*|driv\w*|flights?|go to|get to|going|mov(e|ing) to|leav(e|ing)) /, title: 'Select a region on the map, then press "Travel here" in its tab.', text: 'The button shows the fare. A trip takes an action, and it finds something to sell.', move: c => (c.best?.t === 'travel' ? askButton(c, c.best) : null) },
  { words: / (try\w*|tries|attempt\w*|challeng\w*|sites?|visit\w*|odds|chances?|gambl\w*) /, title: 'In the tab of a region: every open site there has its odds and a button "Try it".', text: 'You have to be in the region: otherwise travel first. The white tags on the map show the same odds.', move: c => (c.best?.t === 'challenge' ? askButton(c, c.best) : null) },
  { words: / (sav(e|ing)|load\w*|files?|resume) /, title: 'In the menu, under "Save or load".', text: 'The "Menu" button is above the map. The match is also saved by itself while you play.', move: () => ASK_MENU.save },
  { words: / (sounds?|music|volume|mute|text size|fonts?|letters|settings?|options?|preferences?|dark|difficulty) /, title: 'In the menu, under "Settings".', text: 'The "Menu" button is above the map. "Find anything" in the same menu searches every setting by its name.', move: () => ASK_MENU.settings },
  { words: / (help|manual|instructions?|keys|keyboard|shortcuts?) /, title: 'In the menu, under "Help".', text: 'It explains the game and lists the keys. You can also ask me here.', move: () => ASK_MENU.help },
  { words: / (quit\w*|exit\w*|main menu|stop playing|get out) /, title: 'In the menu, at the bottom: "Leave the match".', text: 'The match stays saved, and "Resume" on the start page goes on where you stopped.', move: () => ASK_MENU.leave },
  { words: / (co ?pilot|autopilot|play for me|automatic\w*) /, title: 'In the Adviser tab: "Play for me".', text: 'It plays for you within the limits you set, and you can take over at any time. The window with every limit and task is in the menu, under "Co-Pilot".', move: () => ({ key: 'menu:copilot', title: 'Open the Co-Pilot' }) },
  { words: / (history|past|earlier|look(ing)? back|yesterday|messages?|log|happened) /, title: 'In the menu, under "What happened".', text: 'It tells the match day by day, with every message in a second tab. "Look back, day by day" in the Plan tab shows how you stood on any earlier day.', move: () => ({ key: 'menu:history', title: 'Open what happened' }) },
  { words: / (plans?|charts?|graphs?|outlook|forecasts?|lines?) /, title: 'In the Plan tab.', text: 'It shows the next days, the chart of your lead, the outlook, other good moves and every earlier day.' },
  { words: / (advi\w+|ask\w*|questions?|hints?|tips?|recommend\w*) /, title: 'In the Adviser tab.', text: 'My recommendation is on top with its button, then come the questions, and the field where you type your own.' },
  { words: / (map|colou?rs?|layers?|arrows?|value|zoom) /, title: 'The three buttons above the map change what its colours mean.', text: c => (c.scene.aim?.tour ? '"Stamps", "Best value", and the third with the name of the other side: the stamps it still needs.' : '"Who holds it", "Best value", and the third with the name of the other side: where it is likely to go next.') },
  { words: / (score|money|cash|points|win chance|days?) /, title: 'At the top of the map.', text: c => `The summary shows the day, the season, ${c.alone ? 'your score and your likely finish' : `both sides and ${c.own ? 'what is still to be done' : 'your win chance'}`}.` },
  { words: / menu /, title: 'The "Menu" button is above the map.', text: 'It has saving and loading, the settings, help, the messages and the way out.' }
];

/** Where something is on the screen. */
export function askSayScreen(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, tab = scene.ui.region, next = ['What do the colours on the map mean?', 'What does the Plan tab show?', 'What should I do now?'];
  if (s.over) return {
    title: 'The match is over: you can look at everything, but not play on.',
    blocks: [askFacts([askRow('Adviser tab', 'why it ended that way, "Look back", "Full results" and "New match"'), askRow('Plan tab', 'the chart, and every day as it was'), askRow('Menu', `save this match, or go back to the ${askStart(c.old)}`)])], next: ['How do I start a new match?', 'Where can I see what happened before?']
  };
  const spot = ASK_SPOTS.find(({ words, only }) => words.test(` ${r.words} `) && (only === undefined || only(s))) ?? (r.site !== null ? ASK_SPOTS.find(({ words }) => words.test(' try ')) : r.region !== null ? ASK_SPOTS.find(({ words }) => words.test(' travel ')) : undefined), move = scene.wait === '' ? spot?.move?.(c) ?? null : null;
  if (spot) return { title: spot.title, blocks: [askText(typeof spot.text === 'string' ? spot.text : spot.text(c)), ...(move ? [askDo([move])] : [])], offers: move ? [move] : [], next: [next[2], next[0], next[1]] };
  return {
    title: 'Select a region on the map; the panel beside or below it shows what you can do.',
    blocks: [
      askFacts([
        askRow(`First tab, now ${tab}`, `the region you selected: its sites with "Try it", "Travel here", selling, and under "More you can do here" ${c.s.rules.contest || c.s.rules.assets ? 'wages, businesses, the workshop and loans' : 'wages, the workshop and loans'}`), askRow('Adviser tab', 'the move I recommend with its button, and your questions'),
        askRow('Plan tab', 'the next days, the outlook, and every earlier day'), askRow('At the bottom', `the actions you have left, and "End day"${alone ? '' : `; "Skip" while ${foe} plays`}`), askRow('Above the map', 'what its colours mean, and the menu with saving, settings and help')
      ]), askText('Nothing happens by looking around: only the buttons of a move play it.')
    ], next
  };
}

/** What the Plan tab is good for. */
/** "Why does the Explorer have two numbers and I only one?" */
export function askSayScores(c: AskTable): AskSaid {
  const { s, scene, alone } = c, { scores, outlook } = atlasSummary(scene), tour = scene.aim?.tour, goals = scene.aim !== null && scene.aim !== undefined && !tour, two = scores.some(x => x.name.includes(', $')), counted = tour ? 'the stamps' : { money: 'cash minus loans', netWorth: 'the net worth', regions: 'the regions held', challenges: 'the points of the sites won' }[s.rules.goal];
  return {
    title: goals ? `The money ${alone ? 'you have' : 'of both sides'}, and how many goals are met: only the goals count.` : `The large number is what counts: ${counted}.${two ? ' The small one after a name is the cash.' : ''}`,
    blocks: [
      askFacts([s.rules.goal === 'netWorth' && !tour ? askRow('Net worth', atlasByInfluence(s) ? 'cash, goods and businesses, minus loans' : 'cash, goods, investments and equipment, minus loans') : null, ...scores.map(x => { const at = x.name.indexOf(', $'); return askRow(at < 0 ? x.name : x.name.slice(0, at), at < 0 ? x.text : `${x.text}, with ${x.name.slice(at + 2)} in cash`); }), askRow(outlook.label, `${outlook.text}: ${s.over ? 'how it ended' : outlook.share === null || tour || scene.aim ? 'where it is heading' : alone ? 'what you are likely to finish with' : 'how likely you are to win from here'}`)]),
      goals ? askText('The Adviser tab shows every goal with what is still missing.') : askText(two ? 'The cash only stands there when it is not the same as what counts. It tells what a side can still do.' : 'When something else than cash counts, the cash stands beside the name as well.')
    ],
    next: ['What counts in this match?', alone ? 'How much will I have at the end?' : 'Am I winning?', 'What should I do now?']
  };
}
/** "It asks me if I'm sure. Should I be worried?" */
export function askSayAsks(c: AskTable): AskSaid {
  const { s, scene, best } = c, button = best && scene.wait === '' && !s.over ? [askButton(c, best)] : [], often = askSeek('Questions before risky moves', 'Choose how often it asks');
  return {
    title: 'It asks before a move you could regret. You decide.',
    blocks: [
      askFacts([askRow('When it asks', 'the move could leave you stranded or out of money, break a promise, or cost much for little; also when you end a day with actions left'), askRow('What it says', 'what can go wrong, with its numbers, and a safer move'), askRow('“Do it anyway”', 'is always there. The question does not mean that the move is forbidden, only that it has a price')]),
      ...(button.length > 0 ? [askText('What I would do now needs no such question:'), askDo(button)] : []), askDo([often])
    ],
    offers: button, next: ['What is the safest option?', 'How much can I lose today?', 'What should I do now?']
  };
}
export function askSayPlanTab(c: AskTable): AskSaid {
  const { s, foe } = c, left = s.rules.totalDays - s.day, days = left < 2 ? 'The last day' : left < 5 ? 'The rest of the match' : 'The next few days';
  return {
    title: s.over ? 'What the match was like, day by day.' : 'How the match is likely to go on, and what it was like before.',
    blocks: [
      askFacts([
        s.over ? null : askRow(days, 'the moves I would make, day by day, played with average luck'), askRow('The chart', `${c.own ? 'what you had' : `your lead over ${foe}`} after every day${s.over ? '' : ', and the range it is likely to end in'}`),
        s.over ? null : askRow('The outlook', `where ${c.own ? 'you are' : 'both sides are'} likely to stand ${left < 5 ? 'at the end' : 'in five days'}`), s.over ? null : askRow('Other good moves', 'what else pays now'), atlasInSight(s).length === 0 ? null : askRow('Weather and events ahead', atlasInSight(s).length === 1 ? 'what tomorrow brings' : `what the next ${atlasInSight(s).length} days bring`), askRow('Look back', 'every earlier day as it was that morning')
      ]), askText(s.over ? 'Point at a day of the chart, or tap it, to read what happened then.' : 'It is worked out again after every move, so it changes when something succeeds or fails. It plays nothing by itself.')
    ],
    next: [s.over ? 'What does the chart show?' : 'What is the plan for the next five days?', 'Which plan is best?', 'What does the chart show?']
  };
}

/** "Worth +$140": what an average means, with a real attempt as the example. */
export function askSayWorth(c: AskTable, r: AskRequest): AskSaid {
  const { s, bet } = c, t = s.rules.tables, next = ['Which site is best?', 'Is 60% good enough?', 'What should I do now?'];
  const list = t.sites.flatMap((site, k) => (s.sides[0].closed[k] || !atlasRegionKnown(t.regions[site.region]) ? [] : [atlasOffer(s, k, bet)])).filter(offer => offer.chance < 1), here = list.filter(offer => t.sites[offer.site].region === s.sides[0].region), offer = list.find(x => x.site === r.site) ?? [...(here.length > 0 ? here : list)].sort((a, b) => b.worth - a.worth)[0];
  return {
    title: 'What it brings on average, if you could do it many times.',
    blocks: [
      ...(offer ? [askHead(t.sites[offer.site].name), askFacts([askRow(`If it works, ${atlasPercent(offer.chance)}`, atlasPlus(offer.prize)), askRow(`If it fails, ${askFails(offer.chance)}`, atlasPlus(-offer.move.stake)), askRow('On average', atlasPlus(offer.worth))])] : []),
      askText(`One attempt brings one or the other, never the average. Over many attempts the average is what counts, so I compare moves by it.${s.rules.goal === 'challenges' ? ' In this match I count the points of a win as well.' : ''}`)
    ], next
  };
}

// ---- Whose turn, and in which order ----------------------------------------------------------------------------------

/** Who plays when, and who has the last move. */
export function askSayTurns(c: AskTable): AskSaid {
  const { s, scene, alone, foe, old } = c, own = s.rules.limited ? `${atlasMany(s.rules.actions[0], 'action')} a day, and as much time as you like` : 'as many moves and as much time as you like', now = s.over ? '' : scene.wait === '' ? 'It is your turn now.' : `${scene.wait}.`;
  const pace = askSeek('Rival turn speed', 'Set the speed of its turn');
  return {
    title: alone ? 'You play alone: end the day, and the next one begins.' : `After you: ${foe} plays when you end your day.`,
    blocks: [
      askFacts([askRow('You', own), alone ? null : askRow(foe, `${s.rules.limited ? `${atlasMany(s.rules.actions[1], 'action')} a day` : 'its moves'}, right after yours${old ? '' : '; "Skip" at the bottom shows only the result'}`), askRow('The night', `${s.rules.contest ? 'regions and businesses pay, ' : ''}loans charge interest, prices and weather change, and your actions come back`)]),
      askText(`${now}${alone ? '' : ` You begin every day, so ${foe} has the last move of the match.`}`.trim()), ...(alone || old ? [] : [askDo([pace])])
    ],
    next: [alone ? 'How do I win?' : `What will ${foe} do next?`, 'Does the order of my actions matter?', 'What should I do now?']
  };
}

/** What to do first. */
export function askSayOrder(c: AskTable): AskSaid {
  const { s, scene, best } = c, steps = scene.wait === '' && best ? atlasStepsOf(scene, 1).steps.filter(step => step.when === `Day ${s.day}`) : [], button = steps.length > 0 && best ? [askButton(c, best)] : [];
  return {
    title: 'It does: sell first, then try the best site, and travel last.',
    blocks: [
      askFacts([
        askRow('Selling', 'takes no action, and gives you money to stake'), askRow('Sites', 'the best one first: every attempt tires you by one point, five at most, and half of that is gone by the morning. A win can also raise your level for the next attempt'),
        askRow('A trip', 'when what is left here pays less than what waits elsewhere'), s.rules.contest ? askRow('Backing and businesses', 'any time before the day ends: they pay from tonight') : null
      ]), ...(steps.length > 0 ? [askHead('Today I would do it like this'), { kind: 'log' as const, rows: steps.map(step => (step.detail ? `${step.title} (${step.detail})` : step.title)) }, askDo(button)] : [])
    ],
    offers: button, next: ['What should I do now?', 'What uses up an action?', 'Which site is best?']
  };
}

// ---- Where am I, and what is wrong? ----------------------------------------------------------------------------------

/** The place where the player stands. */
export function askSayHere(c: AskTable): AskSaid {
  const { s, alone, foe, old } = c, t = s.rules.tables, here = s.sides[0].region, open = atlasOpen(s, here).length, near = askMapped(s).filter(i => i !== here && t.near[here][i]).map(i => ({ i, fare: kernelFare(s, 0, i) })).sort((a, b) => a.fare - b.fare);
  return {
    title: `You ${s.over ? 'ended' : 'are'} in ${atlasRegionName(s, here)}.`,
    blocks: [
      askFacts([
        s.over ? null : askRow('Day', `${s.day} of ${s.rules.totalDays - 1}, ${t.seasons[s.season].toLowerCase()}`), s.over ? null : askRow('Open sites here', open === 0 ? s.rules.contest?.shared ? 'none until the season turns' : 'none: you have won them all' : `${open} of ${t.sitesIn[here].length}`),
        s.over || near.length === 0 ? null : askRow('Next door', near.map(({ i, fare }) => `${atlasRegionName(s, i)} (${fare > 0 ? atlasCash(fare) : 'free'})`).join(', ')), alone ? null : askRow(foe, `${s.sides[1].region === here ? 'is here, too' : `in ${atlasRegionName(s, s.sides[1].region)}`}`)
      ]), ...(old ? [] : [askText(`On the map you are the gold diamond${alone ? '' : `, and ${foe} is the magenta circle`}.`)])
    ],
    next: ['Which sites are open here?', 'Where should I go?', 'What should I do now?']
  };
}

/** Something does not work: the reason that the match itself knows, and what helps in general. */
/** The move whose button does nothing, as somebody names it: "back this region is grey". */
function askStuckMove(c: AskTable, r: AskRequest): KernelMove | null {
  const { s, best } = c, here = s.sides[0].region, says = (pattern: RegExp): boolean => pattern.test(` ${r.words} `), land = atlasByInfluence(s);
  if (land && says(/ (back|backing|influence) /) && !says(/ (go|going|come|get|take me|turn|switch) back /)) return { t: 'back', region: here };
  if ((s.rules.contest?.owners ?? 0) > 0 && says(/ (business|invest|investing|purchase|buy (it|this|the)) /)) return { t: 'invest', region: here };
  if (says(/ (extra|another|one more|more|additional) (action|actions|move|turn) /)) return { t: 'extra' };
  if (says(/ (borrow|borrowing|loan) /)) return { t: 'borrow' };
  if (r.site !== null) return atlasOffer(s, r.site, c.bet).move;
  if (r.region !== null && r.region !== here) return { t: 'travel', to: r.region };
  if (!land && says(/ (hold|holding|claim|stake) /) && says(/ (region|state|place) /)) return { t: 'stake', region: here, amount: atlasTake(s, here) };
  if (says(/ (travel|trip|fly|leave|going|go) /)) return best?.t === 'travel' ? best : null;
  if (says(/ (try|challenge|challenges|site|sites|attempt) /)) { const open = atlasOpen(s, here); return open.length > 0 ? atlasOffer(s, open[0], c.bet).move : null; }
  return says(/ (work|working|wages|job) /) ? { t: 'work' } : null;
}
/** When a move works again that the rulebook refuses now. */
function askWorksAgain(c: AskTable, move: KernelMove): string {
  const { s } = c, side = s.sides[0], price = kernelMoveCost(s, 0, move), last = askLastDay(s);
  if (move.t === 'back' && kernelBackedToday(side, move.region)) return last ? 'A region can be backed once a day, and this is the last day.' : 'A region can be backed once a day. Tomorrow it works again, if you are still there.';
  if (s.rules.limited && kernelActionsLeft(s, 0) < Math.max(1, kernelMoveActions(s, 0, move)) && move.t !== 'extra' && move.t !== 'borrow') return last ? 'This is the last day, so only one more action, which you can buy, would help.' : `It takes ${atlasMany(Math.max(1, kernelMoveActions(s, 0, move)), 'action')}: tomorrow you have new ones${s.rules.extraAllowed ? ', or you buy one more today' : ''}.`;
  if (price > side.cash) return `You need ${atlasCash(Math.ceil(price))} for it and have ${atlasCash(Math.floor(side.cash))}. Selling takes no action, and a won site pays at once.`;
  if (move.t === 'challenge' && side.closed[move.site]) { const day = askNextSeason(s); return day === null ? 'It stays closed until the end.' : `It opens again on day ${day}, when the season turns.`; }
  if (move.t === 'challenge' && s.rules.tables.sites[move.site].region !== side.region) return `It is in ${atlasRegionName(s, s.rules.tables.sites[move.site].region)}: travel there first.`;
  return 'Something else is possible right now:';
}
export function askSayStuck(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, old } = c, side = s.sides[0], cash = Math.floor(side.cash), open = atlasOpen(s, side.region).length, next = ['What should I do now?', 'Where do I press to do something?', 'How do I save the match?'], off = s.over || scene.wait !== '' || old ? [] : askOffNow(c), still = s.over || scene.wait !== '' || old || open > 0 ? [] : askStillHere(c);
  const found = ((): readonly [string, string, AtlasMove | null] => {
    if (s.over) return ['The match is over, so nothing can be played any more.', 'You can look at every day once more, or start another match.', { key: 'new-match', title: 'New match' }];
    if (scene.wait === ASK_PILOT) return ['The Co-Pilot plays for you, so your own buttons wait.', 'Take over, and it stops at once.', ASK_TAKE_OVER];
    if (scene.wait !== '') return [`${scene.wait}, so your buttons wait.`, 'They come back by themselves.', { key: 'skip', title: 'Skip its turn' }];
    const named = askStuckMove(c, r), why = named ? kernelRefusal(s, 0, named) : null;
    if (named && why !== null) return [atlasNamed(s, why).replace(/([^.!?])$/, '$1.'), askWorksAgain(c, named), best ? askButton(c, best) : ASK_END_DAY];
    if (named && named.t !== 'travel') return [`“${askButton(c, named).title}” works at the moment.`, 'It is your turn, and nothing stands in its way. Here is the same button:', askButton(c, named)];
    if (s.rules.limited && kernelActionsLeft(s, 0) < 1) return ['You have no actions left today.', `You can still sell and pay back loans. ${askLastDay(s) ? (s.rules.extraAllowed ? 'Everything else takes one more action, which you can buy.' : 'Then end the day, and with it the match.') : `Everything else waits for tomorrow${s.rules.extraAllowed ? ', or for one more action that you buy' : ''}.`}`, best ? askButton(c, best) : ASK_END_DAY];
    if (cash < MINIMUM_WAGER) return [`You have ${atlasCash(cash)}: too little for a stake or a trip.`, `The smallest stake is ${atlasCash(MINIMUM_WAGER)}. Selling takes no action, work brings ${atlasCash(V101_WORK_WAGE)}, and a loan brings ${atlasCash(LOAN_AMOUNT)} at once.`, best ? askButton(c, best) : null];
    if (!old && r.region !== null && r.region !== side.region) return ['A tap on the map only shows a region.', 'The trip itself is the button "Travel here" in its tab, below the sites.', askButton(c, { t: 'travel', to: r.region })];
    if (open === 0 && still.length > 0) return [`The sites in ${atlasRegionName(s, side.region)} are ${s.rules.contest?.shared ? 'closed' : 'won'}, but ${still[0].label === 'Work for wages' ? 'you can still work here' : still[0].label.startsWith('Back ') ? 'you can still back the region' : still[0].label.startsWith('Sell') ? 'you can still sell here' : 'there is still something to do here'}.`, `The sites open again when the season turns${askNextSeason(s) === null ? ', and that does not happen any more' : `, on day ${askNextSeason(s)}`}. What I would do now:`, best ? askButton(c, best) : ASK_END_DAY];
    if (open === 0) return [`${s.rules.contest?.shared ? 'Every site is closed' : 'You have won every site'} in ${atlasRegionName(s, side.region)}, so there is nothing left to try here.`, 'Travel to another region.', best ? askButton(c, best) : null];
    if (off.length > 0) return [off.length === 1 ? `Off now: ${off[0].label}.` : 'These buttons are off now, each for a reason of its own.', off.length > ASK_OFF_LISTED ? 'More trips cost too much for now as well. What I would do:' : 'Everything else can be pressed. What I would do:', best ? askButton(c, best) : ASK_END_DAY];
    return ['It is your turn, and I see nothing that blocks you.', `You have ${s.rules.limited ? `${atlasMany(Math.floor(kernelActionsLeft(s, 0)), 'action')} and ` : ''}${atlasCash(cash)}.`, best ? askButton(c, best) : ASK_END_DAY];
  })(), [title, text, move] = found;
  return {
    title, blocks: [
      ...(title.startsWith('Off now') || title.startsWith('These buttons') ? [askFacts(off.slice(0, ASK_OFF_LISTED))] : title.startsWith('The sites in ') ? [askFacts(still.slice(0, 4))] : []), askText(text), ...(move ? [askDo([move])] : []),
      askText(`${old ? '' : 'Point at a button that is off to read why, or ask me: "Why can I not go to Tasmania?" A window over the map closes with Escape. '}If nothing reacts at all, load the page again: ${s.over ? 'a finished match is kept only when you save it as a file' : 'the match is saved as you play, and "Resume match" goes on from here'}.`)
    ],
    offers: move ? [move] : [], next
  };
}

/** How many can play, and against whom. */
export function askSayPlayers(c: AskTable): AskSaid {
  const { alone, foe } = c;
  return {
    title: 'One person plays: alone, or against the computer.',
    blocks: [
      askFacts([
        ...(c.old ? [askRow('Single Player Mode', 'you alone, for the best result'), askRow('AI Opponent Mode', 'you against one computer player: Easy, Medium, Hard or Expert'), askRow('Grand Tour Rival Race', 'a race against the computer to the final challenge'), askRow('Team Mode', 'you and a computer player against two others')]
          : SETUP_KINDS.map(kind => askRow(kind.title, `${kind.text.charAt(0).toLowerCase()}${kind.text.slice(1).replace(/\.$/, '')}`)))
      ]), askText(`${alone ? 'This match is a single one' : `This match is against ${foe}`}; you choose the kind of match on the ${askStart(c.old)}, before it begins. Two people cannot play against each other. The game needs no internet once it is open.`)
    ],
    next: ['How do I start a new match?', 'Can I make the rival easier?', 'What should I do now?']
  };
}

// ---- Looking back, saving, records -----------------------------------------------------------------------------------

export function askSayHistory(c: AskTable): AskSaid {
  const { s, scene } = c, played = scene.past.values.length - 1, day = Math.max(1, Math.min(played, s.over ? played : s.day - 1)), rows: AtlasMove[] = [...(played >= 1 ? [{ key: `day:${day}`, title: `Look at day ${day}` }] : []), { key: 'menu:history', title: 'Open what happened' }], next = ['What just happened?', 'Where were we?', 'What should I do now?'];
  return {
    title: played < 1 ? 'Nothing yet: this is the first day.' : 'In the Plan tab, under "Look back, day by day".',
    blocks: [askText(played < 1 ? 'From tomorrow on the Plan tab shows every earlier day as it was: the map, the odds, the prices and what happened.' : 'Choose a day, and the map shows it as it was that morning, with its odds and prices. The Adviser tab tells what happened on it.'), askText('"What happened" in the menu tells the match day by day, with every message in a second tab.'), askDo(rows)], next
  };
}

/** The best of this match. */
export function askSayRecords(c: AskTable): AskSaid {
  const { s, scene } = c, t = s.rules.tables, tries = askTries(scene.past, 0), won = tries.filter(x => x.won), top = [...won].sort((a, b) => b.cash - a.cash)[0], money = askCountsMoney(s), next = ['Am I winning?', 'When was I furthest ahead?', 'What should I do now?'];
  let row = 0, longest = 0; for (const x of tries) { row = x.won ? row + 1 : 0; longest = Math.max(longest, row); }
  const sold = scene.past.moves.filter(({ out }) => out.seat === 0 && out.move.t === 'sell').map(({ day, out }) => ({ day, cash: out.cash, good: out.move.t === 'sell' ? out.move.good : 0, units: out.move.t === 'sell' ? out.move.units : 0 })).sort((a, b) => b.cash - a.cash)[0];
  const had = scene.past.values.map((v, i) => ({ day: i, n: v[0] })), most = money && had.length > 1 ? had.reduce((a, b) => (b.n > a.n ? b : a)) : null, progress = askSeek('Progress', 'Open "Progress"');
  return {
    title: top ? `Your best win in this match: ${atlasCash(top.cash)} at ${atlasSiteAs(t.sites[top.site].name)}.` : 'You have not won a site in this match yet.',
    blocks: [
      askFacts([
        top ? askRow('Best win', `${atlasCash(top.cash)} on day ${top.day}, at ${atlasPercent(top.chance)}`) : null, longest > 0 ? askRow('Longest row of wins', String(longest)) : null, askRow('Sites won', `${won.length} of ${atlasMany(tries.length, 'attempt')}`),
        sold ? askRow('Best sale', `${atlasGoods(s, [[sold.good, sold.units]])} for ${atlasCash(sold.cash)} on day ${sold.day}`) : null, most ? askRow(`Most ${atlasGoalWords(s)}`, `${atlasValue(s, Math.floor(most.n))}, ${most.day === 0 ? 'at the start' : `after day ${most.day}`}`) : null
      ]), askText('The page "Progress" keeps these records, too. They begin anew with every match; to keep a match, save it as a file.'), askDo([progress])
    ], next
  };
}

export function askSayLoad(c: AskTable): AskSaid {
  return {
    title: 'In the menu, under "Save or load".',
    blocks: [
      askText('Choose a file that you saved before. The game shows what is in it first, and asks before it takes the place of this match.'), askText(`A match that you only closed needs no file: the ${askStart(c.old)} shows "Resume match" and goes on where you stopped.`),
      askText('The dice are saved with the match, so loading it again does not bring other luck.'), askDo([ASK_MENU.save])
    ],
    next: ['How do I save the match?', c.s.over ? 'How do I start a new match?' : 'Can I take a move back?', 'What should I do now?']
  };
}

// ---- Words -----------------------------------------------------------------------------------------------------------

/** What the words in an answer mean, in even plainer ones. */
const ASK_PLAIN_WORDS: readonly (readonly [RegExp, string, string])[] = [
  [/\bwin chance\b/i, 'Win chance', 'how likely you are to win the match'], [/\bon average\b|\bworth [+−]/i, 'On average', 'what it brings if you could do it many times'], [/\bodds\b|\d% to win\b/i, 'Odds', 'how often it works: 60% means 6 times in 10'],
  [/\bstakes?\b|\bstaked\b/i, 'Stake', 'the money you risk. You lose it when the attempt fails'], [/\bfares?\b|\btrip costs\b/i, 'Fare', 'what a trip costs'], [/\binterest\b/i, 'Interest', 'what a loan costs every night'], [/\b8 in 10\b/i, '8 in 10', '8 of 10 matches end inside this range'],
  [/\blead\b|\b(ahead|behind)\b/i, 'Lead', 'how much more you have than the other side'], [/\bnet worth\b/i, 'Net worth', 'everything you own, minus what you owe'], [/\bseason\b/i, 'Season', 'seven days. After them every site opens again'], [/\bactions?\b/i, 'Action', 'one move of your day'],
  [/\blikely\b/i, 'Likely', 'a guess with average luck, not a promise']
];
/** The answer before in one or two sentences, with its words explained. */
export function askInShort(c: AskTable, before: AskReply): AskSaid {
  const text = before.blocks.find((block): block is Extract<AtlasBlock, { kind: 'text' }> => block.kind === 'text')?.text ?? '', first = /^.{20,}?[.!?](?= |$)/.exec(text)?.[0] ?? text, said = `${before.title} ${first}`, words = ASK_PLAIN_WORDS.filter(([word]) => word.test(said)).slice(0, 4), offers = before.offers.slice(0, 1);
  return { title: `In short: ${before.title}`, blocks: [...(first === '' ? [] : [askText(first)]), ...(words.length > 0 ? [askHead('What the words mean'), askFacts(words.map(([, name, meaning]) => askRow(name, meaning)))] : []), ...(offers.length > 0 ? [askDo(offers)] : [])], offers, next: before.next };
}

export const askSayLanguage = (c: AskTable): AskSaid => ({
  title: 'In English only, but short and simple words are enough.', blocks: [askText('"go perth?" or "best site" works, and so do spelling mistakes. The names of regions, sites and goods can be shortened, too.')], next: c.s.over ? ['Where did my money go?'] : ['What should I do now?', 'What are the rules in short?', 'Where do I press to do something?']
});
