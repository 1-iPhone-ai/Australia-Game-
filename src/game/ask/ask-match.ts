// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_THRESHOLD } from '../data/regions-challenges-goods';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { v120LevelText } from '../data/foundations-v120';
import { type AtlasBlock, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { type KernelSeat, type KernelState } from '../../kernel/state';
import { kernelDebt, kernelFare, kernelGoalValue, kernelHolder } from '../../kernel/play';
import { type KernelPast } from '../../kernel/chronicle';
import { mindForecast, type MindLevel } from '../../mind/forecast';
import { MIND_TRIP, mindTripFacts } from '../../mind/heading';
import { mindPlans } from '../../mind/rival';
import { atlasCash, atlasList, atlasMany, atlasPlus, atlasValue } from '../play/atlas-quotes';
import { atlasClaimed, atlasRemark, atlasSeen } from '../play/atlas-rival';
import {
  atlasAbout, atlasBetween, atlasChance, atlasDayLines, atlasFinish, atlasGoalWords, atlasGoods, atlasLead, atlasLeads, atlasLong, atlasNext, atlasPoints,
  atlasRegionName, atlasRivalLine, atlasSum, atlasTake, atlasTenths, atlasThen, atlasWhy,
} from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import { atlasWantsLand } from '../play/atlas-aim';
import { type AskRequest } from './ask-request';
import {
  askA, askButton, askCounts, askCountsMoney, askDo, askEnded, askFacts, askFails, askFirstCash, askHead, askLower, askMoney, askMoneyFrom, askMoneyOf,
  askMoneyRows, askRow, type AskSaid, askStanding, type AskTable, askText, askTries, type AskTry,
} from './ask-parts';
import { askSayLoan } from './ask-moves';
import { askTalentsOf } from './ask-rules';
import { askHeld, askLandDraws } from './ask-contest';
import { askSayGap, askSayOvernight, askSayPeak, askSaySoFar, askSayWhen } from './ask-days';
import { askSayComing } from './ask-land';
import { askSayCatch, askSayTarget } from './ask-outlook';
import { askDaySays } from './ask-everyday';
import { askChangedHands, askSayRecord } from './ask-record';
import { endingLesson } from '../play/atlas-ending';
// </imports>
// ============================================================================
// ASK: HOW IT STANDS, WHY, WHERE THE MONEY WENT, THE OTHER SIDE
// ============================================================================

// ---- How it stands ---------------------------------------------------------------------------------------------------

export function askSayStanding(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { ahead } = scene, own = kernelGoalValue(s, 0, s.rules.goal), theirs = kernelGoalValue(s, 1, s.rules.goal), days = Math.max(0, s.rules.totalDays - s.day), last = ahead.ahead[ahead.ahead.length - 1];
  if (r.about === 'record') return askSayRecord(c);
  if (s.over) return askEnded(c);
  if (r.about === 'good') return askSayGood(c, r);
  if (r.about === 'need') return askSayNeed(c);
  if (r.about === 'sofar') return askSaySoFar(c);
  if (r.about === 'when') return askSayWhen(c);
  if (r.about === 'catch') return askSayCatch(c, r);
  if (r.about === 'target') return askSayTarget(c, r);
  const rows = [
    askRow('You', `${atlasValue(s, Math.floor(own))} now${s.rules.goal === 'money' && kernelDebt(s.sides[0]) > 0 ? ', with your loans taken off' : ''}, likely ${atlasAbout(s, ahead.end[0])} at the end`), alone ? null : askRow(foe, `${atlasValue(s, Math.floor(theirs))} now, likely ${atlasAbout(s, ahead.end[1])} at the end`),
    alone || ahead.chance === null ? null : askRow('Win chance', atlasChance(ahead.chance)), last ? askRow(alone ? 'Your finish' : 'Final lead', `8 in 10 land ${atlasBetween(s, last, !alone)}`) : null, askRow('Days left', days === 1 ? 'only today' : `${days}, today included`)
  ];
  const lead = atlasLead(s, scene.rival);
  return { title: askStanding(c), blocks: [askFacts(rows), askText(`The match counts ${atlasGoalWords(s)}. The forecast plays ${alone ? 'the match on to the last day, as well as you have' : 'both sides on to the last day, as well as they have'} played so far.`)], next: alone ? ['What should I do now?', 'What is the plan for the next five days?', 'Where did my money go?'] : [lead === 0 ? 'What should I do now?' : `Why am I ${lead > 0 ? 'ahead' : 'behind'}?`, (ahead.chance ?? 1) >= 0.5 ? `What will ${foe} do next?` : 'How can I recover?', 'Which plan is best?'] };
}

/** "Is $14,000 good for day 9?": against a usual match with this setup, and against the other side. */
function askSayGood(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { goal, totalDays } = s.rules, { first } = scene.past, day = Math.max(1, Math.min(totalDays, r.day ?? s.day)), named = askCountsMoney(s) && typeof r.amount === 'number' && r.amount >= 100;
  const own = named ? r.amount as number : Math.floor(kernelGoalValue(s, 0, goal)), usual = first ? atlasLong(scene, 'the first morning', () => mindForecast(first, scene.level ?? 'medium')) : scene.ahead, start = usual.now[0], typical = day <= 1 ? start : (usual.sides[day - 2] ?? usual.end)[0];
  const ratio = !askCountsMoney(s) && Math.abs(own - typical) < 0.6 ? 1 : own / Math.max(1, typical), when = day >= totalDays ? 'at the end' : `on the morning of day ${day}`;
  if (day <= 1) return { title: 'It is too early to tell: this is the start.', blocks: [askFacts([askRow('You start with', atlasValue(s, start)), alone ? null : askRow(foe, atlasValue(s, usual.now[1])), askRow('Usual finish', atlasAbout(s, usual.end[0]))])], next: ['What is the plan for the next five days?', 'How do I win?', 'What should I do now?'] };
  return {
    title: `${ratio >= 1.1 ? 'That is more than usual' : ratio >= 0.9 ? 'That is about usual' : ratio >= 0.6 ? 'That is a little less than usual' : 'That is low'}: most have about ${atlasAbout(s, typical)} ${when}.`,
    blocks: [
      askFacts([askRow(named ? 'You named' : 'You have', atlasValue(s, own)), askRow(`Usual ${when}`, `about ${atlasAbout(s, typical)}`), alone ? null : askRow(`${foe} now`, atlasValue(s, Math.floor(kernelGoalValue(s, 1, goal)))), alone || scene.ahead.chance === null ? null : askRow('Win chance now', atlasChance(scene.ahead.chance)), s.day < totalDays - 1 ? askRow('Still to play', `${atlasMany(totalDays - s.day, 'day')} of ${totalDays - 1}, today included`) : null]),
      askText(`"Usual" is what the forecast expected for ${s.sides[0].who.name} on the first morning of this match, with average luck.`)
    ],
    next: [alone ? 'Where did my money go?' : 'Am I winning?', 'What is the plan for the next five days?', 'What should I do now?']
  };
}

/** What it takes to overtake the other side by the end. */
function askSayNeed(c: AskTable): AskSaid {
  const { s, scene, alone, foe } = c, { ahead } = scene, days = Math.max(1, s.rules.totalDays - s.day), own = ahead.now[0], target = ahead.end[1], gap = target - own, add = Math.max(0, ahead.end[0] - own), count = !askCountsMoney(s);
  if (alone) return { title: 'There is nobody to overtake: you play alone.', blocks: [askText(`You are likely to finish with ${atlasAbout(s, ahead.end[0])}. That is about ${atlasAbout(s, add / days)} more for each day that is left.`)], next: ['What is the plan for the next five days?', 'Which plan is best?', 'What should I do now?'] };
  const enough = gap < 0, first = own > ahead.now[1], daily = days === 1 ? '' : ' a day', each = (n: number): string => (count ? `${atlasTenths(n / days)}${daily}` : `${atlasAbout(s, n / days)}${daily}`);
  const rows = [askRow(foe, `${atlasValue(s, Math.floor(ahead.now[1]))} now, likely ${atlasAbout(s, target)} at the end`), askRow('You', `${atlasValue(s, Math.floor(own))} now, likely ${atlasAbout(s, ahead.end[0])} at the end`), askRow('Days left', days === 1 ? 'only today' : `${days}, today included`), enough ? null : askRow('You need', `more than ${each(gap)}`), askRow('You are likely to make', `about ${each(add)}`)];
  return {
    title: enough ? `Nothing more: ${foe} is likely to finish with about ${atlasAbout(s, target)}, and you have more already.` : `${first ? 'You are ahead. To stay there you need more' : 'More'} than ${each(gap)} ${days === 1 ? 'today, on the last day' : `for the ${days} days that are left`}.`,
    blocks: [askFacts(rows), askText(`${add >= gap ? 'That is within what you are likely to make' : 'That is more than you are likely to make with average luck'}. ${askStanding(c)}`)], next: [add >= gap ? 'Which plan is best?' : 'How can I recover?', 'What should I do now?', `How does ${foe} earn so much?`]
  };
}

// ---- Why -------------------------------------------------------------------------------------------------------------

export function askSayWhy(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c;
  if (r.about === 'problem') { // what holds the player back when behind, what the other side can do when ahead
    if (!alone && scene.ahead.chance !== null && scene.ahead.chance >= 0.5) return askSayRival(c, { ...r, about: 'threat' });
    if (kernelDebt(s.sides[0]) > 0) return askSayLoan(c, { ...r, kind: 'loan', about: 'owe' });
  }
  if (r.about === 'mistake') return askSayMistake(c, r);
  if (r.about === 'line') return askSayLine(c);
  if (r.about === 'luck') return askSayLuck(c, r);
  if (r.about === 'chance') return askSayGap(c, r);
  if (r.about === 'best') return askSayPeak(c);
  if (alone) { const said = askSayMoney(c, { ...r, about: '' }); return r.about === '' ? { ...said, blocks: [askText('You play alone, so nobody is ahead of you or behind you.'), ...said.blocks] } : said; }
  const answer = atlasWhy(scene), leads = atlasLeads(s, scene.rival);
  if (s.rules.goal === 'regions') return { ...answer, ...(r.about === 'problem' ? { title: `${foe} is likely to end with more regions: ${atlasAbout(s, scene.ahead.end[1])} against your ${Math.round(scene.ahead.end[0])}.` } : {}), next: ['Which region should I take next?', 'Is my region safe?', `What will ${foe} do next?`] };
  const mine = askMoney(scene.past, s, 0), its = askMoney(scene.past, s, 1), rows = mine.map(([label, n]) => [label, n, its.find(([name]) => name === label)?.[1] ?? 0] as const).filter(([, a, b]) => Math.round(a) !== 0 || Math.round(b) !== 0);
  return {
    ...answer, blocks: [...answer.blocks, ...(rows.length > 0 ? [askHead('Where the money came from'), askFacts(rows.map(([label, a, b]) => askRow(label, `you ${atlasPlus(a)}, ${foe} ${atlasPlus(b)}`)))] : [])],
    next: s.over ? ['Was I unlucky?', 'What were my mistakes?', 'Where did my money go?'] : [leads ? `What will ${foe} do next?` : 'How can I recover?', 'Was I unlucky?', 'What were my mistakes?']
  };
}

/** What the player's own choices cost: judged by what they were worth when they were made, never by how the dice fell. */
/** "It was fine until day 10": what both sides made since that morning, and where the difference lies. */
function askSinceDay(c: AskTable, day: number): { readonly title: string; readonly rows: AtlasRow[] } | null {
  const { s, scene, foe, alone } = c, then = scene.past.values[day - 1]; if (!then || alone) return null;
  const [mine, theirs] = ([0, 1] as const).map(seat => kernelGoalValue(s, seat, s.rules.goal) - then[seat]), more = Math.round(theirs - mine), lists = ([0, 1] as const).map(seat => new Map(askMoneyFrom(scene.past, seat, day))), sum = (seat: 0 | 1, label: string): number => Math.round(lists[seat].get(label) ?? 0), before = Math.round(then[0] - then[1]), now = before - more, lead = (n: number): string => (n === 0 ? 'level' : `${atlasValue(s, Math.abs(n))} ${n > 0 ? 'ahead' : 'behind'}`);
  const labels = [...new Set([...lists[0].keys(), ...lists[1].keys()])].filter(label => sum(0, label) !== 0 || sum(1, label) !== 0).sort((a, b) => (sum(1, b) - sum(0, b)) - (sum(1, a) - sum(0, a)));
  return {
    title: more > 0 ? `since day ${day} ${foe} made ${atlasValue(s, more)} more than you` : more < 0 ? `since day ${day} you made ${atlasValue(s, -more)} more than ${foe}` : `since day ${day} both sides made the same`,
    rows: [askRow('Your lead', `${lead(before)} on the morning of day ${day}, ${lead(now)} now`), ...labels.slice(0, 6).map(label => askRow(label, `you ${atlasPlus(sum(0, label))}, ${foe} ${atlasPlus(sum(1, label))}`))]
  };
}
function askSayMistake(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, { past } = scene, t = s.rules.tables, from = r.day !== null && r.day > 1 && r.day < s.day ? r.day : 1, since = from > 1 && !s.over ? askSinceDay(c, from) : null, tries = askTries(past, 0).filter(x => x.day >= from), unused = past.unused.filter(x => x.day >= from), points = s.rules.goal === 'challenges', next = ['Was I unlucky?', 'What should I do now?', s.over ? 'Where did my money go?' : 'Which plan is best?'];
  // A finished match has been read once more: every decision beside what the adviser would have done at that moment.
  const lesson = s.over && scene.ending?.told?.done ? endingLesson(scene) : null;
  if (past.moves.every(({ out }) => out.seat !== 0) && past.unused.length === 0) return { title: 'You have not made a move yet, so there is no mistake to find.', blocks: [askText(askStanding(c))], next: ['What should I do now?', 'How do I win?', 'Which plan is best?'] };
  const poor = points ? [] : tries.filter(x => x.worth < 0), idle = atlasSum(unused.map(x => x.actions)), interest = atlasSum(past.nights.filter(night => night.day > from).map(night => night.sides[0].interest)), lands = s.rules.goal === 'regions' || s.rules.contest || atlasWantsLand(scene.aim) ? 0 : -atlasSum(past.moves.filter(({ day, out }) => day >= from && out.seat === 0 && out.move.t === 'stake').map(({ out }) => out.cash));
  const usual = tries.length > 0 ? Math.max(V101_WORK_WAGE, atlasSum(tries.map(x => x.worth)) / tries.length) : V101_WORK_WAGE;
  const found = [
    { cost: -atlasSum(poor.map(x => x.worth)), name: `${atlasMany(poor.length, 'attempt')} at poor odds`, label: 'Poor odds', text: `${atlasMany(poor.length, 'attempt')} that cost more than they bring on average, together ${atlasPlus(atlasSum(poor.map(x => x.worth)))}` },
    { cost: idle * usual, name: `${atlasMany(idle, 'action')} you did not use`, label: 'Unused actions', text: `${atlasMany(idle, 'action')} on ${atlasMany(unused.length, 'day')}, each worth at least ${atlasCash(V101_WORK_WAGE)}` },
    { cost: lands, name: `${atlasCash(lands)} staked on regions`, label: 'Regions', text: `${atlasCash(lands)} staked, and ${askCounts(c)}` },
    { cost: interest, name: `${atlasCash(interest)} of interest`, label: 'Loans', text: `${atlasCash(interest)} of interest` }
  ].filter(x => x.cost >= 50).sort((a, b) => b.cost - a.cost);
  const worst = tries.filter(x => !x.won).sort((a, b) => a.cash - b.cash)[0], loss = worst ? `Your largest loss was ${atlasCash(-worst.cash)} at ${atlasSiteAs(t.sites[worst.site].name)} on day ${worst.day}, at ${atlasPercent(worst.chance)}: ${worst.worth >= 0 || points ? 'bad luck, not a mistake' : 'the odds were poor, too'}. ` : '';
  if (lesson) return { ...lesson, blocks: [...lesson.blocks, ...(loss === '' ? [] : [askText(loss.trim())])], next };
  return {
    title: found.length === 0 ? `I see no real mistake${s.over ? '' : since ? `, but ${since.title}` : ' so far'}.` : `What cost you most${since ? ` since day ${from}` : ''}: ${found[0].name}.`,
    blocks: [...(found.length > 0 ? [askFacts(found.map(x => askRow(x.label, x.text)))] : []), ...(since ? [askHead(`Since day ${from}`), askFacts(since.rows)] : []), askText(`${loss}A move counts as a mistake here when it was worth less than nothing at the time you made it, however it ended.`)], next
  };
}

/** Bad luck or not: what the attempts paid compared with what their odds promised, and the last ones in a row. */
function askSayLuck(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, tries = askTries(scene.past, 0), won = tries.filter(x => x.won).length, hoped = atlasSum(tries.map(x => x.chance)), next = [alone ? 'Where did my money go?' : 'Am I winning?', 'What were my mistakes?', 'What is the safest option?'];
  if (tries.length === 0) return { title: 'You have not tried a site yet, so luck has not mattered.', blocks: [askText('Every attempt is rolled at the odds you see.')], next: ['What should I do now?', 'Is the game rigged?', 'How do I win?'] };
  let row = 0; while (row < tries.length && !tries[tries.length - 1 - row].won) row++;
  const lost = tries.slice(tries.length - row), all = lost.reduce((product, x) => product * (1 - x.chance), 1), counts = s.rules.goal !== 'regions', own = scene.past.luck[0], size = Math.abs(own), little = s.rules.goal === 'challenges' ? size < 1 : size < 100;
  const poor = counts ? tries.filter(x => x.worth < 0).length : 0, named = r.percent !== null && r.percent > 0 && r.percent < 100 ? `At ${r.percent}% an attempt fails ${100 - r.percent} times in 100. That is normal, also twice in a row. ` : '';
  const streak = row >= 2 ? `You lost the last ${row} attempts. At their odds that happens ${atlasPercent(Math.max(0.01, all))} of the time. It has nothing to do with the next one: the dice do not remember.` : row === 1 ? `Your last attempt had ${askA(lost[0].chance)} chance and failed. That happens ${askFails(lost[0].chance)} of the time.` : '';
  return {
    title: !counts ? `You won ${won} of ${atlasMany(tries.length, 'attempt')}; the odds promised ${atlasTenths(hoped)}.` : little ? `Luck has hardly mattered for you${s.over ? '' : ' so far'}.` : own < 0 ? `Bad luck ${s.over ? 'cost' : 'has cost'} you ${atlasValue(s, size)}.` : `Good luck ${s.over ? 'brought' : 'has brought'} you ${atlasValue(s, size)}.`,
    blocks: [
      askFacts([askRow('Your attempts', `${won} of ${tries.length} won, the odds promised ${atlasTenths(hoped)}`), counts ? askRow('Your luck', atlasValue(s, own, true)) : null, alone || !counts ? null : askRow(`${foe}'s luck`, atlasValue(s, scene.past.luck[1], true))]),
      ...(named || streak ? [askText(`${named}${streak}`.trim())] : []), askText(`${!counts ? '' : poor === 0 ? 'Your choices were not to blame: every attempt was worth more than it cost when you made it. ' : `${atlasMany(poor, 'attempt')} ${poor === 1 ? 'was' : 'were'} at poor odds: ${poor === 1 ? 'it' : 'they'} cost more than ${poor === 1 ? 'it brings' : 'they bring'} on average. `}Luck is what every attempt paid compared with what its odds promised on average.`)
    ], next
  };
}

/** Why the line on the chart moved: the change of the lead since yesterday morning, split into what made it. */
function askSayLine(c: AskTable): AskSaid {
  const { s, scene, own: alone, foe } = c, { values, moves } = scene.past, next = [alone ? 'Where did my money go?' : 'Am I winning?', 'What should I do now?', 'What does the chart show?'];
  const lead = (v: readonly [number, number]): number => v[0] - (alone ? 0 : v[1]), at = values.length - 1, today = atlasLead(s, alone ? '' : scene.rival);
  if (at < 1) return { title: 'Nothing has moved it yet: this is the first day.', blocks: [askText(askStanding(c))], next };
  const from = lead(values[at - 1]), morning = lead(values[at]), day = at, points = s.rules.goal === 'challenges', money = askCountsMoney(s); // values[i] = after day i
  const brings = (seat: KernelSeat, on: number): number => atlasSum(moves.filter(m => m.day === on && m.out.seat === seat).map(({ out }) => (points ? (out.won && out.move.t === 'challenge' ? atlasPoints(s, out.move.site) : 0) : out.move.t === 'borrow' || out.move.t === 'repay' ? 0 : out.cash)));
  const mine = brings(0, day), its = alone ? 0 : -brings(1, day), rest = morning - from - mine - its, now = today - morning, shown = (n: number): string => atlasValue(s, Math.round(n), true);
  const tell = (seat: KernelSeat, on: number): string => { const text = money ? askMoneyOf(moves.filter(m => m.day === on), seat) : ''; return text === '' ? '' : ` (${text})`; };
  const change = today - from, split = money || points, when = s.over ? 'on the last day' : 'since yesterday morning';
  const rows = [
    askRow(`Morning of day ${day}`, alone ? atlasValue(s, Math.floor(from)) : `${shown(from)} lead`), split ? askRow(`Your moves, day ${day}`, `${shown(mine)}${tell(0, day)}`) : null, !split || alone ? null : askRow(`${foe}, day ${day}`, `${shown(its)}${tell(1, day)}`),
    split && Math.abs(rest) >= 1 ? askRow('Overnight', shown(rest)) : null, split && Math.abs(now) >= 1 ? askRow('Today so far', `${shown(now)}${tell(0, s.day)}`) : null, askRow(s.over ? 'At the end' : 'Now', alone ? atlasValue(s, Math.floor(today)) : `${shown(today)} lead`)
  ];
  return {
    title: Math.abs(change) < 1 ? `It hardly moved ${when}.` : alone ? `You ${change > 0 ? 'gained' : 'lost'} ${atlasValue(s, Math.abs(Math.round(change)))} ${when}.` : `${change > 0 ? 'You' : foe} gained ${atlasValue(s, Math.abs(Math.round(change)))} on ${change > 0 ? foe : 'you'} ${when}.`,
    blocks: [askFacts(rows), ...(alone || s.over ? [] : [askText('The win chance also moves by itself: the same lead is worth more the fewer days are left to lose it, and the same gap is harder to close.')])], next
  };
}

// ---- Money -----------------------------------------------------------------------------------------------------------

export function askSayMoney(c: AskTable, r: AskRequest): AskSaid {
  if (r.about === 'night') return askSayNight(c);
  const { s, scene, alone, foe } = c, rows = askMoney(scene.past, s, 0).filter(([, n]) => Math.round(n) !== 0), start = askFirstCash(scene.past, s, 0), all = s.sides[0].cash - start, worst = [...rows].sort((a, b) => a[1] - b[1])[0];
  if (rows.length === 0) return { title: 'You have not earned or spent anything yet.', blocks: [askText(`You started with ${atlasCash(start)}.`)], next: ['What should I do now?', 'How do I win?', 'Which plan is best?'] };
  const where: Readonly<Record<string, string>> = { 'Sites lost': 'stakes on sites that did not work out', Goods: 'buying goods', Trips: 'fares', Regions: 'stakes on regions', 'Backing and businesses': 'backing regions and buying businesses', 'Regions and businesses': 'stakes on regions and buying businesses', Businesses: 'buying businesses', 'Extra actions': 'extra actions', Loans: 'paying back loans', Overnight: 'interest and other costs overnight' };
  return {
    title: worst && worst[1] < 0 && where[worst[0]] ? `Most of what you spent went on ${where[worst[0]]}: ${atlasCash(-worst[1])}.` : `Nothing was lost so far: ${atlasPlus(all)} since the start.`,
    blocks: [{ kind: 'bars', rows: rows.map(([label, value]) => ({ label, value, text: atlasPlus(value) })) }, askText(`Together ${atlasPlus(all)} since the first morning: from ${atlasCash(start)} to ${atlasCash(Math.floor(s.sides[0].cash))} in cash. A won site counts what it paid, a lost one its stake.`)],
    next: [...(alone ? [] : [`How much money does ${foe} have?`]), 'What were my mistakes?', 'Was I unlucky?']
  };
}

/** What the last night did to the cash. */
function askSayNight(c: AskTable): AskSaid {
  const { s, scene } = c, night = scene.past.nights[scene.past.nights.length - 1], next = ['Where did my money go?', s.sides[0].loans.length > 0 ? 'Should I pay off my loan?' : 'What should I do now?', 'What did my last day bring?'];
  if (!night) return { title: 'No night has passed yet.', blocks: [askText('At night the market moves, loans charge interest, and a new day brings your actions back.')], next: ['What should I do now?', 'How do loans work?', 'How do I win?'] };
  const side = night.sides[0], land = night.land?.[0] ?? 0, day = night.day - 1, moved = scene.past.moves.filter(m => m.day === day), own = askMoneyOf(moved, 0), since = scene.past.moves.filter(m => m.day === night.day && m.out.seat === 0), today = askMoneyOf(since, 0), spent = atlasSum(moved.filter(m => m.out.seat === 0).map(m => m.out.cash));
  const rows = [
    side.interest > 0 ? askRow('Loan interest', atlasPlus(-side.interest)) : null, land > 0 ? askRow(s.rules.contest ? 'Regions and businesses' : 'Your businesses', atlasPlus(land)) : null, side.income - land > 0 ? askRow('Income', atlasPlus(side.income - land)) : null, side.forced > 0 ? askRow('Goods sold in need', `${atlasPlus(side.forced)}, a quarter below their price`) : null,
    side.borrowed > 0 ? askRow('Added to your loans', `${atlasCash(side.borrowed)} of interest your cash could not cover`) : null, own !== '' ? askRow(`Day ${day} before that`, `${atlasPlus(spent)} (${own})`) : null,
    today !== '' ? askRow('Today so far', `${atlasPlus(atlasSum(since.map(m => m.out.cash)))} (${today})`) : null
  ];
  return {
    title: Math.abs(side.cash) < 1 ? `The night did not change your cash. Day ${day} did: ${atlasPlus(spent)}.` : `The last night ${side.cash > 0 ? 'brought' : 'cost'} you ${atlasCash(Math.abs(side.cash))}.`,
    blocks: [...(rows.some(row => row !== null) ? [askFacts(rows)] : []), askText(`Overnight only loans${s.rules.contest ? ', businesses and regions' : s.rules.assets ? ' and businesses' : ''} change your cash. If it falls below ${atlasCash(BANKRUPTCY_THRESHOLD)}, goods from your bag are sold for less than they are worth.`)], next
  };
}

export const askLines = (s: KernelState, moves: readonly Pick<KernelPast, 'out' | 'asked' | 'step'>[], who: string): string[] => atlasDayLines(moves.map(move => ({ out: move.out, after: atlasThen(s, move) })), who);

/** What happened last: the player's own last move, how likely it was, the last night, and the other side's last day. */
export function askSayLast(c: AskTable, r: AskRequest): AskSaid {
  if (r.about === 'night') return askSayOvernight(c);
  const { s, scene, alone, foe } = c, mine = scene.past.moves.filter(m => m.out.seat === 0), last = mine[mine.length - 1];
  if (!last) return { title: 'You have not made a move yet.', blocks: [askText(askStanding(c))], next: ['What should I do now?', 'How do I win?', 'Which plan is best?'] };
  const { out, day } = last, t = s.rules.tables, line = atlasRivalLine(atlasThen(s, last), out, 'You') ?? 'Your last craft failed', chance = out.chance ?? 0;
  const text = out.move.t === 'challenge' ? `It had ${askA(chance)} chance: ${out.won ? (chance < 0.4 ? 'that was good luck' : 'the likely result') : chance > 0.6 ? 'that was bad luck' : 'a loss was always possible'}. ${out.won ? `The stake was ${atlasCash(out.move.stake)}; a win pays more the lower the odds are.` : `The stake of ${atlasCash(out.move.stake)} is gone. The site stays open for another try.`}`
    : out.move.t === 'travel' ? `${out.cash < 0 ? `The fare was ${atlasCash(-out.cash)}.` : 'The trip was free.'}${out.gained?.length ? ` You found ${atlasList(out.gained.map(good => t.goods[good]))} on the way.` : ''}` : out.move.t === 'sell' ? 'Selling uses no action.' : out.cash !== 0 ? `It changed your cash by ${atlasPlus(out.cash)}.` : '';
  const night = scene.past.nights[scene.past.nights.length - 1], slept = night && day < s.day && night.day === s.day && Math.abs(night.sides[0].cash) >= 1 ? `The night after it ${night.sides[0].cash > 0 ? 'brought' : 'cost'} you ${atlasCash(Math.abs(night.sides[0].cash))}.` : '';
  const theirs = alone ? [] : scene.past.moves.filter(m => m.out.seat === 1 && m.day === Math.max(...scene.past.moves.filter(x => x.out.seat === 1).map(x => x.day)));
  return { title: `${line}${day === s.day ? '' : ` (day ${day})`}.`, blocks: [...(text || slept ? [askText(`${text}${text && slept ? ' ' : ''}${slept}`)] : []), ...(theirs.length > 0 ? [askHead(`${foe}, day ${theirs[0].day}`), { kind: 'log' as const, rows: askLines(s, theirs, foe) }] : [])], next: ['Am I winning?', 'Was I unlucky?', 'What should I do now?'] };
}

// ---- The other side --------------------------------------------------------------------------------------------------

/** What it says, what it did since, and how much to make of it. */
export const ASK_BELIEVES = / (believe|believes|trust|true|truth|bluff|bluffs|bluffing|lie|lies|lying|really|serious|seriously|honest|mean it|means it|trick|tricks|tricking|fake|faking|joke|joking|kidding|fooling|fool|decoy|trap|bait) /;
function askSayWords(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe } = c, { words, voice } = scene, named = r.region, remarks = words?.said ?? [], last = remarks[remarks.length - 1], next = [`What did ${foe} do last?`, `What will ${foe} do next?`, `Is ${foe} a threat?`];
  if (!last) return { title: voice ? voice.text : `${foe} has not said anything yet.`, blocks: [askText(words ? 'It speaks up when a season begins, and when it notices something about you.' : 'In a match like this it only comments when you switch that on in the settings. Its comments change nothing.')], next };
  const older = remarks.slice(-4, -1).reverse().map(remark => `Day ${remark.day}: “${atlasRemark(s, remark)}”`);
  // "It says it is after Western Australia. Do I believe that?"
  const { claim } = words!, doubts = ASK_BELIEVES.test(` ${r.words} `) || (named !== null && claim !== null && atlasClaimed(claim).includes(named)), share = claim && claim.moves > 0 ? claim.fit / claim.moves : null, chance = named === null ? null : scene.heading.find(h => h.region === named)?.chance ?? 0;
  const verdict = !doubts || !claim ? '' : share === null ? 'Nothing shows yet whether it means it: it has only just said so.' : share >= 0.6 ? `So far it does what it says: ${claim.fit} of ${claim.moves} moves fit.` : share >= 0.3 ? `Only partly: ${claim.fit} of ${claim.moves} moves fit what it says.` : `It does not look like it: only ${claim.fit} of ${claim.moves} moves fit what it says.`;
  const is = named !== null && s.sides[1].region === named, likely = verdict !== '' && named !== null && !c.alone && s.over === null && (is || (chance ?? 0) >= 0.4), holds = likely && atlasByInfluence(s) && kernelHolder(s, named!) === 1;
  const silent = doubts && named !== null && s.over === null && !c.alone && !(claim && atlasClaimed(claim).includes(named)) && !remarks.some(remark => atlasRemark(s, remark).includes(atlasRegionName(s, named))); // "it says it wants Victoria", and it never did
  return {
    title: silent ? `It has not said that it wants ${atlasRegionName(s, named!)}${is ? ', but it is there now' : `: it goes there next ${atlasPercent(chance ?? 0)} of the time`}.` : likely ? `For ${atlasRegionName(s, named!)} it looks true: ${foe} ${is ? `is there now${holds ? ' and holds it' : ''}` : `goes there next ${atlasPercent(chance!)} of the time${holds ? ', and holds it' : ''}`}.` : verdict !== '' ? verdict : `“${atlasRemark(s, last)}”`,
    blocks: [
      askFacts([verdict !== '' ? askRow('It said', `“${atlasRemark(s, claim!.day === last.day ? last : remarks.find(remark => remark.day === claim!.day) ?? last)}”`) : null, askRow('Said on', `day ${verdict !== '' ? claim!.day : last.day}`), claim ? askRow('What it did', `${atlasSeen(claim, s.day).replace(/\.$/, '')}${likely && share !== null && share < 0.6 ? ': so it means only a part of it' : ''}`) : null,
        named !== null && chance !== null && !c.alone && s.over === null ? askRow(atlasRegionName(s, named), `${s.sides[1].region === named ? `${foe} is there now` : `${foe} goes there next ${atlasPercent(chance)} of the time`}${atlasByInfluence(s) ? `; ${askHeld(c, named)}` : ''}`) : null]),
      askText(words!.bluffs ? `At this level ${foe} does not always mean it when it says what it is after: compare it with what it does. What it says about your habits, your regions and your word is always true.` : `At this level ${foe} means what it says.`),
      ...(older.length > 0 ? [askHead('Before that'), { kind: 'log' as const, rows: older }] : [])
    ],
    next
  };
}

/** What the other side has done to the player so far, and how the match is likely to end. */
function askHarmDone(c: AskTable): AtlasRow[] {
  const { s, scene, foe } = c, t = s.rules.tables, { ahead } = scene.ahead, last = ahead[ahead.length - 1], shut = s.rules.contest?.shared ? t.sites.filter((_, k) => s.sides[0].closed[k] && scene.past.winner(k)?.seat === 1).length : 0;
  const held = t.regions.map((_, i) => i).filter(i => kernelHolder(s, i) === 1), from = t.regions.map((_, i) => i).filter(i => { const all = askChangedHands(c, i); return all.some(x => x.out?.seat === 1 && x.had === 0); });
  return [
    ...(last && !c.own ? [askRow('Final lead', `likely ${atlasFinish(s, last[1], true)}, 8 in 10 ${atlasBetween(s, last, true)}`)] : []), ...(shut > 0 ? [askRow('Sites it closed to you', `${shut} this season`)] : []),
    ...(held.length > 0 && (s.rules.contest || s.rules.goal === 'regions') ? [askRow('It holds', atlasList(held.map(i => atlasRegionName(s, i))))] : []), ...(from.length > 0 ? [askRow('Regions it took from you', atlasList(from.map(i => atlasRegionName(s, i))))] : []), askRow(`${foe} has`, `${atlasCash(Math.floor(s.sides[1].cash))}, you ${atlasCash(Math.floor(s.sides[0].cash))}`)
  ];
}

export function askSayRival(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, t = s.rules.tables, side = s.sides[1], next = [`What will ${foe} do next?`, `How much money does ${foe} have?`, 'Am I winning?'], shared = s.rules.contest?.shared === true;
  if (alone) return { title: 'You play this match alone.', blocks: [askText('Nobody plays against you: the match counts what you have on the last evening.')], next: ['How do I win?', 'What should I do now?', 'What is the plan for the next five days?'] };
  if (r.about === 'who') return askSayOpponent(c);
  if (r.about === 'coming') return askSayComing(c, r);
  if (r.about === 'said') return askSayWords(c, r);
  if (r.about === 'bag') return askSayItsBag(c);
  if (r.about === 'hurt') return askSayHarm(c, r);
  if (r.about === 'why') return askSayReasons(c, r);
  const mine = askTries(scene.past, 0), its = askTries(scene.past, 1), odds = (list: readonly AskTry[]): string => (list.length === 0 ? 'none yet' : `${list.filter(x => x.won).length} of ${list.length} won, the odds promised ${atlasTenths(atlasSum(list.map(x => x.chance)))}`);
  if (r.about === 'cash') {
    const rows = askMoney(scene.past, s, 1).filter(([, n]) => Math.round(n) !== 0), goods = Math.round(atlasSum(side.goods.map((units, g) => units * (g < t.priced ? s.prices[g] : t.basePrice[g])))), debt = kernelDebt(side);
    return { title: `${foe} has ${atlasCash(Math.floor(side.cash))} in cash. You have ${atlasCash(Math.floor(s.sides[0].cash))}.`, blocks: [askFacts([askRow('Goods', goods > 0 ? `worth about ${atlasCash(goods)}` : 'none'), debt > 0 ? askRow('Loans', `owes ${atlasCash(debt)}`) : null, ...rows.map(([label, n]) => askRow(label, `${atlasPlus(n)} since the start`))])], next: [next[0], next[2], `How does ${foe} earn so much?`] };
  }
  if (r.about === 'did' || (r.about === 'how' && (r.amounts.length >= 2 || / (yesterday|today|tonight|last (turn|day|night)|this (turn|morning)|just now|overnight|over night|in (one|a single|1) (night|turn|day|go)|suddenly|all of a sudden) /.test(` ${r.words} `)))) {
    const all = scene.past.moves.filter(m => m.out.seat === 1), day = all[all.length - 1]?.day, moves = all.filter(m => m.day === day), brought = atlasSum(moves.map(m => m.out.cash)), night = scene.past.nights[scene.past.nights.length - 1], land = Math.round(night?.land?.[1] ?? 0), rest = night ? Math.round(night.sides[1].cash) - land : 0;
    if (moves.length === 0) return { title: `${foe} has not played yet.`, blocks: [askText(`It is in ${atlasRegionName(s, side.region)} and has ${atlasCash(Math.floor(side.cash))}.`)], next };
    const [most] = [...askMoneyRows(moves, 1), ['The map', day === night?.day ? land : 0] as const].sort((a, b) => b[1] - a[1]), all2 = brought + (day === night?.day ? land : 0); // "how does it make 700 in a day?"
    return { title: r.about === 'how' && all2 > 0 && most[1] > 0 ? `Mostly ${askLower(most[0]) === 'the map' ? 'what its regions pay' : askLower(most[0])}: ${atlasPlus(most[1])} on day ${day}, ${atlasPlus(all2)} in all.` : askDaySays(s, `Day ${day}: `, [[foe, moves]]), blocks: [{ kind: 'log', rows: askLines(s, moves, foe) }, askText(`Together ${atlasPlus(brought)} for its cash.${land > 0 && day === night?.day ? ` In the night after it the map paid it ${atlasCash(land)}${Math.abs(rest) >= 1 ? `, and ${rest > 0 ? 'other income' : 'interest and the like'} made ${atlasPlus(rest)}` : ''}.` : ''} It has ${atlasCash(Math.floor(side.cash))} and is in ${atlasRegionName(s, side.region)} now.`)], next };
  }
  if (r.about === 'where') return { title: `${foe} is in ${atlasRegionName(s, side.region)}.`, blocks: s.over || scene.heading.length === 0 ? [askText(`It has ${atlasCash(Math.floor(side.cash))} in cash.`)] : [{ kind: 'title', text: 'Its likely next stops' }, ...atlasNext(scene).blocks], next: [next[1], 'Am I winning?', 'Where should I go?'] };
  if (r.about === 'threat') {
    const chance = scene.ahead.chance ?? 0.5, holds = t.regions.map((_, i) => i).filter(i => kernelHolder(s, i) === 0);
    const text = s.rules.contest ? `${foe} can win sites before you do and take regions from you.` : `${foe} cannot take your money or your sites: each side can win every site once a season.${holds.length > 0 ? ` It can only take a region from you by staking more there than you did.` : ''} The match is decided by who ends with more ${atlasGoalWords(s)}.`;
    const counts = s.rules.goal === 'regions' && !s.rules.contest, asks = / (matter|matters|affect|affects|effect|influence|influences|ignore|relevant|irrelevant|touch|touches|to me|care about|bother (about|with)) /.test(` ${r.words} `), wins = `${foe} wins ${atlasChance(1 - chance)} of the time from here`; // "does he even matter? he never does anything to me"
    const title = asks ? (s.rules.contest ? `${foe} matters: it can win sites before you do and take regions from you.` : counts ? `${foe} matters in one way: it can take a region from you by staking more there.` : `Only its result matters: ${foe} cannot touch your money or your sites.`) : `${chance >= 0.45 && chance <= 0.55 ? 'It is too close to call: ' : chance < 0.25 ? 'A serious threat: ' : chance < 0.45 ? 'A real threat: ' : chance <= 0.75 ? 'A threat, but you are the favourite: ' : 'Hardly a threat: '}${wins}.`;
    return { title, blocks: [askFacts([...(asks ? [askRow('Now', `${wins}, you ${atlasChance(chance)}`)] : []), ...askHarmDone(c)]), askText(text), askText(`Its ability: ${askTalentsOf(s.sides[1].who, false)}`), askText(askStanding(c))], next: [next[0], chance < 0.5 ? 'How can I recover?' : 'What should I do now?', `How does ${foe} earn so much?`] };
  }
  if (r.about === 'how') {
    const rows = askMoney(scene.past, s, 1).filter(([, n]) => Math.round(n) !== 0).sort((a, b) => b[1] - a[1]), own = askMoney(scene.past, s, 0), ownOf = (label: string): number => own.find(([name]) => name === label)?.[1] ?? 0, more = own.filter(([label, n]) => Math.round(n) !== 0 && !rows.some(([name]) => name === label)), won = its.filter(x => x.won), prizes = atlasSum(won.map(x => x.cash)), luck = scene.past.luck[1], few = s.rules.goal === 'challenges' ? Math.abs(luck) < 1 : Math.abs(luck) < 100;
    if (its.length === 0) return { title: `${foe} has not earned anything yet.`, blocks: [askText(`It began with ${atlasCash(askFirstCash(scene.past, s, 1))}, you with ${atlasCash(askFirstCash(scene.past, s, 0))}.`)], next };
    // "What does it do better than me?": where most of its lead comes from.
    const gap = [...rows, ...more.map(([label]) => [label, 0] as const)].map(([label, n]) => ({ label, its: n, mine: ownOf(label), more: n - ownOf(label) })).sort((a, b) => b.more - a.more)[0], better = s.sides[1].cash > s.sides[0].cash && gap !== undefined && gap.more > 0 && / (better|than me|than i|than mine|more than|ahead|advantage|different|differently|richer) /.test(` ${r.words} `);
    return {
      title: better ? `${gap.its >= 0 ? `Mostly ${askLower(gap.label)}` : `It loses less (${askLower(gap.label)})`}: ${atlasPlus(gap.its)}, and you ${atlasPlus(gap.mine)}.` : rows[0] && rows[0][0] !== 'Sites won' && rows[0][1] > prizes ? `Most of it came from ${askLower(rows[0][0]).replace('paid by the map', 'the map').replace('paid by businesses', 'its businesses')}: ${atlasPlus(rows[0][1])} so far.` : `${foe} won ${won.length} of ${atlasMany(its.length, 'site attempt')}, and that paid ${atlasCash(prizes)}.`,
      blocks: [askFacts([...rows.map(([label, n]) => askRow(label, `${atlasPlus(n)}; you ${Math.round(ownOf(label)) === 0 ? 'nothing' : atlasPlus(ownOf(label))}`)), ...more.map(([label, n]) => askRow(label, `nothing; you ${atlasPlus(n)}`)), askRow('Attempts that worked', `${won.length} of ${its.length}; you ${mine.filter(x => x.won).length} of ${mine.length}`)]), askText(`It began with ${atlasCash(askFirstCash(scene.past, s, 1))}. ${s.rules.goal === 'regions' ? '' : few ? 'Luck has hardly mattered for it. ' : `Luck has ${luck > 0 ? 'brought' : 'cost'} it ${atlasValue(s, Math.abs(luck))}. `}It plays by the same rules as you.`)],
      next: [atlasLeads(s, scene.rival) ? 'Why am I ahead?' : 'Why am I behind?', `Does ${foe} cheat?`, next[0]]
    };
  }
  if (r.about === 'site') {
    const site = r.site, name = site !== null ? atlasSiteAs(t.sites[site].name) : null, won = site !== null ? scene.past.winner(site, 1) : null, where = scene.heading[0];
    return {
      title: shared ? 'A site that one side has won is closed to both until the season turns.' : `${foe} cannot take ${name ?? 'a site'} away from you.`,
      blocks: [askText(shared ? 'So go first where both of you want to win.' : `Each side can win every site once a season. ${name && won ? `${foe} won ${name} on day ${won.day}, and it is still open for you.` : 'What it wins stays open for you.'} There is no race for sites in this match.`), ...(where && where.chance >= 0.35 ? [askText(`${foe} is most likely in ${atlasRegionName(s, where.region)} next (${atlasPercent(where.chance)}).`)] : [])],
      next: [next[0], 'What should I do now?', 'Which site is best?']
    };
  }
  if (r.about === 'follow') {
    const lands = s.rules.goal === 'regions', button = c.best && scene.wait === '' ? [askButton(c, c.best)] : [];
    return {
      title: shared ? `Keep away from where ${foe} is heading.` : lands ? `Only to take a region back from ${foe}.` : `Neither: ${foe} is not in your way.`,
      blocks: [askText(shared ? 'A site it wins is closed to you, too, until the season turns. Go where it is not.' : lands ? 'A region is held by the larger stake, and you have to be there to stake. Otherwise go where your own sites pay best.' : `You can both be in the same region, and both win the same sites. Go where your own sites pay best and leave ${foe} alone.`), ...(button.length > 0 ? [askText(`${shared ? 'My advice now' : 'That is what I recommend now'}: ${button[0].title}.`), askDo(button)] : [])],
      offers: button, next: [next[0], `Is ${foe} a threat?`, 'Where should I go?']
    };
  }
  if (r.about === 'cheat') return {
    title: `${foe} plays by the same rules as you.`,
    blocks: [
      askText(`It has the same odds, prizes, fares and prices${s.rules.actions[0] === s.rules.actions[1] ? ` and ${atlasMany(s.rules.actions[1], 'action')} a day` : ''}, and its attempts are rolled like yours. It may buy one more action as you may, and it can run out of money as you can. Its strength only changes how well it chooses. It cannot see your plans or what you ask me.${s.rules.handicap ? ' "Adaptive Balancing" is on in this match: whoever is behind gets better odds, you as well.' : ''}`),
      askFacts([askRow(`${foe}'s attempts`, odds(its)), askRow('Your attempts', odds(mine))]), ...askItsMoney(c)
    ],
    next: ['Was I unlucky?', `How does ${foe} earn so much?`, 'Can I make the rival easier?']
  };
  return { ...atlasNext(scene), next: [scene.heading.length > 0 ? 'Why?' : next[1], `What did ${foe} do last?`, `Is ${foe} a threat?`] };
}

/** Where the other side's cash comes from: its largest sources, and what it began with. */
function askItsMoney(c: AskTable): AtlasBlock[] {
  const { s, scene, foe } = c, rows = askMoney(scene.past, s, 1).filter(([, n]) => Math.round(n) > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const start = askFirstCash(scene.past, s, 1), rest = s.sides[1].cash - start - atlasSum(rows.map(([, n]) => n));
  return rows.length === 0 ? [] : [askHead(`Where its ${atlasCash(Math.floor(s.sides[1].cash))} came from`), askFacts([askRow(`${foe} began with`, atlasCash(start)), ...rows.map(([label, n]) => askRow(label, atlasPlus(n))), Math.abs(rest) < 1 ? null : askRow(rest < 0 ? 'What it spent and lost' : 'Everything else', atlasPlus(rest))])];
}

export const ASK_LEVELS: Readonly<Record<MindLevel, string>> = { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' };
/** Who the other side is: its character, how well it plays, and that it follows the same rules. */
function askSayOpponent(c: AskTable): AskSaid {
  const { s, scene, foe } = c, side = s.sides[1], { who, stats } = side, able = ['strength', 'charisma', 'luck', 'intelligence'].map((name, i) => ({ name, n: stats[i] })).sort((a, b) => b.n - a.n), level = ASK_LEVELS[scene.level ?? 'medium'], plays = v120LevelText(s.rules.version, scene.level ?? 'medium');
  return {
    title: `The ${who.name}, played by the computer at "${level}".`,
    blocks: [
      askFacts([
        askRow('What it can do', askTalentsOf(who, false) || who.ability), askRow('Its abilities', able.map(({ name, n }) => `${name} ${Math.round(n)}`).join(', ')), askRow('Its level', `${side.level}; you are at level ${s.sides[0].level}`),
        askRow(s.over ? 'At the end' : 'Now', `in ${atlasRegionName(s, side.region)}, with ${atlasCash(Math.floor(side.cash))}`)
      ]), askText(`${plays ? `"${level}": ${plays}` : `"${level}" only says how well it chooses.`} Its odds, prizes and fares follow the same rules as yours.`)
    ],
    next: [`What will ${foe} do next?`, `How does ${foe} earn so much?`, 'Can I make the rival easier?']
  };
}

/** What it carries. */
function askSayItsBag(c: AskTable): AskSaid {
  const { s, foe } = c, t = s.rules.tables, bag = s.sides[1].goods.flatMap((units, g) => (units >= 1 ? [{ g, units: Math.floor(units), price: g < t.priced ? s.prices[g] : t.basePrice[g] }] : [])).sort((a, b) => b.units * b.price - a.units * a.price), all = Math.round(atlasSum(bag.map(x => x.units * x.price)));
  return {
    title: bag.length === 0 ? `${foe} carries nothing${s.over ? '' : ' now'}.` : `${foe} carries ${atlasMany(atlasSum(bag.map(x => x.units)), 'item')}, worth about ${atlasCash(all)}.`,
    blocks: [...(bag.length > 0 ? [askFacts(bag.slice(0, 6).map(({ g, units, price }) => askRow(atlasGoods(s, [[g, units]]), `about ${atlasCash(units * price)}`)))] : []), askText('Its goods are its own: you cannot trade with each other.')],
    next: [`How much money does ${foe} have?`, `What will ${foe} do next?`, 'What am I carrying?']
  };
}

/** Whether the two sides can get at each other. */
function askSayHarm(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe, old } = c, { contest, goal } = s.rules, counts = goal === 'regions' || atlasWantsLand(scene.aim), region = s.sides[1].region, held = kernelHolder(s, region) === 1, steals = / (steal|steals|stealing|stole|take|taking|grab|rob|robs|robbing|nick|swipe|get) /.test(` ${r.words} `) && (r.goods.length > 0 || / (goods|bag|money|cash|dollars|stuff|things|loot) /.test(` ${r.words} `)), next = [counts ? 'Which region should I take next?' : 'Which plan is best?', `Is ${foe} a threat?`, 'What should I do now?'];
  return {
    title: steals ? `Goods and cash stay with their owner: you cannot take them from ${foe}, and ${foe} cannot take yours.` : contest ? `You can win sites before ${foe} does, and take its regions.` : counts ? 'Only over regions: the larger stake takes one.' : 'Neither of you can harm the other.',
    blocks: [
      askText(contest ? (steals ? `What you can do: win sites before ${foe} does, and take its regions by leading in influence there. The same goes for the other side.` : 'The same goes for the other side. You cannot take each other\'s cash or goods.') : `You cannot steal from each other, block each other or trade. Each side has its own cash, its own goods and its own sites. ${counts ? `You can take a region from ${foe} by staking more there, and it can do the same to you${held ? `: ${atlasRegionName(s, region)} is its own now, and ${atlasCash(atlasTake(s, region))} would take it` : ''}.` : scene.aim?.tour ? `The way to beat ${foe} is to win the final first.` : scene.aim ? 'You need not beat it: only your goals decide.' : `The way to beat ${foe} is to end with more ${atlasGoalWords(s)}.`}`),
      ...(old || s.over ? [] : [askText('Sabotage is an extra rule: only when it is switched on for this match, it is in the menu.')])
    ], next
  };
}

/** What a region is called good for when it stands out by more or by less of something, in the order of mindTripFacts. */
const ASK_TRIP_WORDS: readonly (readonly [more: string, less: string])[] = [['a dear trip', 'a cheap trip'], ['many open sites', 'few open sites'], ['places it knows already', 'places it has not seen yet'], ['goods that sell well', 'goods that sell for little'], ['a site that pays well', 'no site that pays well'], ['a region it can take', 'no region it can take']];
/** Whether more of each of them draws somebody there (1), keeps them away (−1) or does not matter (0; the last one does where money staked on regions decides): for a rival that thinks for itself, where no weights were measured. */
const ASK_TRIP_SIGNS: readonly number[] = [-1, 1, 0, 1, 1, 0], askSpread = (list: readonly number[]): number => { const mean = atlasSum(list) / Math.max(1, list.length); return Math.sqrt(atlasSum(list.map(x => (x - mean) ** 2)) / Math.max(1, list.length)); };
/** Why it goes where it goes, as far as everybody can see it. */
function askSayReasons(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe } = c, t = s.rules.tables, side = s.sides[1], region = r.region ?? scene.heading[0]?.region ?? side.region, name = atlasRegionName(s, region), likely = scene.heading.find(h => h.region === region), next = [`What will ${foe} do next?`, `Should I follow ${foe} or keep away?`, 'What should I do now?'];
  const open = t.sitesIn[region].filter(site => !side.closed[site]), hidden = 'This is read from what everybody can see: its plan is hidden from me, too.';
  if (region === side.region) {
    const came = [...scene.past.moves].reverse().find(({ out }) => out.seat === 1 && out.move.t === 'travel' && out.move.to === region), won = askTries(scene.past, 1).filter(x => x.won && t.sites[x.site].region === region && x.day >= (came?.day ?? 1));
    return {
      title: came ? `${foe} came to ${name} on day ${came.day}.` : `${foe} began in ${name}.`,
      blocks: [askFacts([came ? askRow('The trip', came.out.cash < 0 ? atlasCash(-came.out.cash) : 'free') : null, askRow('Won there since', won.length === 0 ? 'nothing yet' : `${atlasList(won.map(x => t.sites[x.site].name))}, ${atlasPlus(atlasSum(won.map(x => x.cash)))}`), askRow('Still open for it', open.length === 0 ? 'nothing' : atlasMany(open.length, 'site'))]), askText(hidden)], next
    };
  }
  const facts = mindTripFacts(s, 1), own = facts.find(x => x.region === region), alike = s.rules.contest !== null || mindPlans(s), weights = alike ? ASK_TRIP_SIGNS.map((sign, i) => (i === 5 && s.rules.goal === 'regions' && !s.rules.contest ? 1 : sign) / Math.max(0.01, askSpread(facts.map(x => x.values[i])))) : MIND_TRIP[scene.level ?? 'medium'], least = alike ? 0.6 : 0.15;
  if (!own) return { title: `${foe} cannot pay the trip to ${name} now.`, blocks: [askFacts([askRow('The trip', atlasCash(kernelFare(s, 1, region))), askRow(`${foe} has`, atlasCash(Math.floor(side.cash)))]), askText(hidden)], next };
  const [fare, sites, been, price, best] = own.values, mean = (i: number): number => atlasSum(facts.map(x => x.values[i])) / facts.length, counts = own.values.map((x, i) => ({ i, more: x > mean(i), n: weights[i] * (x - mean(i)) })).sort((a, b) => b.n - a.n);
  const good = counts.filter(x => x.n > least).slice(0, 2), bad = counts.filter(x => x.n < -least).slice(-2).reverse(), words = (list: typeof counts): string[] => list.map(x => ASK_TRIP_WORDS[x.i][x.more ? 0 : 1]), draws = [...askLandDraws(c, region), ...words(good)].slice(0, 2), against = atlasList(words(bad));
  return {
    title: likely ? `${name}: ${draws.length > 0 ? atlasList(draws) : 'it is about as good as the others'}.` : `${foe} is not likely to go to ${name} next${against !== '' ? `: ${against}` : ''}.`,
    blocks: [
      askFacts([
        likely ? askRow('Next stop', `${atlasPercent(likely.chance)} likely`) : null, askRow('The trip', fare > 0 ? `${atlasCash(fare * 100)} for it` : 'free for it'), askRow('Open for it', sites === 0 ? 'nothing' : `${atlasMany(sites, 'site')}${best > 0 ? `, the best worth about ${atlasPlus(best * 100)}` : ''}`),
        s.rules.contest ? askRow('Held by', askHeld(c, region)) : askRow('Been there', been ? 'yes' : 'not yet'), askRow('It finds', `goods for about ${atlasCash(price * 100)}`)
      ]), askText(`${likely && against !== '' ? `Against it: ${against}. ` : ''}${hidden}`)
    ], next
  };
}
