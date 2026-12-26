// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { type AtlasBlock, type AtlasMove, type AtlasRow } from '../../atlas/types';
import { kernelHolder } from '../../kernel/play';
import { mandateLands } from '../../mind/mandate';
import { atlasCash, atlasList, atlasMany } from '../play/atlas-quotes';
import { atlasGoalWords, atlasRegionName } from '../play/atlas-view';
import { atlasWantsLand } from '../play/atlas-aim';
import { type AskRequest } from './ask-request';
import { askDo, askFacts, type AskSaid, type AskTable, askText } from './ask-parts';
import { ASK_PILOT, ASK_TAKE_OVER, askSayHandoverOld } from './ask-moves';
import { askSayPilotSpent } from './ask-asides';
import { askSayPilotWhy } from './ask-record';
import { PILOT_DRAFT, pilotAsked, pilotBudget, pilotEnding, pilotLog, pilotMay, pilotRegions, pilotShort, pilotStakes, pilotStops } from '../play/atlas-pilot';
import { KNOWN, knownRows } from '../play/atlas-known';
import { pilotOrderText } from '../windows/pilot-page';
// </imports>
// ASK: HANDING OVER. The Co-Pilot plays some days, goes after a region or looks after the money (atlas-pilot.ts). An answer says what exactly it
// would do, within which limits and what stops it, and its button makes that very mandate.

const ASK_ALL_LIMITS: AtlasMove = { key: 'menu:copilot', title: 'All limits and tasks' };
const ASK_ORDER_OFF: AtlasMove = { key: 'pilot:order-off', title: 'End the order' };
const ASK_FORGET: AtlasMove = { key: 'known:forget', title: 'Forget it' };
const ASK_BY_YOURSELF = ['What should I do now?', 'What is the plan for the next five days?', 'Am I winning?'];

export function askSayHandover(c: AskTable, r: AskRequest): AskSaid {
  if (c.old) return askSayHandoverOld(c, r);
  if (r.about === 'why') return askSayPilotWhy(c, r);
  const { s, scene } = c, told = scene.pilot?.told ?? { run: null, order: null }, draft = scene.pilot?.draft ?? PILOT_DRAFT, playing = scene.wait === ASK_PILOT, { run, order } = told, asked: Parameters<typeof pilotAsked>[1] = { s, stake: scene.stake, aim: scene.aim ?? null, draft };
  const rows = (move: AtlasMove): Pick<AskSaid, 'blocks' | 'offers'> => ({ blocks: [askDo([move, ASK_ALL_LIMITS])], offers: [move] });
  if (r.about === 'off') {
    if (playing) return { title: 'Take back control?', blocks: [askText('The Co-Pilot stops at once, and the rest of the day is yours.'), askDo([ASK_TAKE_OVER])], offers: [ASK_TAKE_OVER], next: ['Am I winning?', 'What should I do now?'] };
    return order ? { title: 'End the standing order?', blocks: [askText(pilotOrderText(s, order)), askDo([ASK_ORDER_OFF])], offers: [ASK_ORDER_OFF], next: ASK_BY_YOURSELF } : { title: 'You are playing yourself.', blocks: [askText('Nobody plays for you at the moment.')], next: ['Play for me', ...ASK_BY_YOURSELF.slice(0, 2)] };
  }
  if (r.about === 'known') { // the five habits, what they are used for, and the way to be rid of them
    const { known } = scene;
    if (!known) return { title: 'Nothing yet.', blocks: [askText('After every finished match I keep five habits: how much of your cash you stake, how much you leave alone, what you use your actions for, how often you ask, and how many days you hand over. They only decide where things begin, such as the first stake, and they stay on this device.')], next: ASK_BY_YOURSELF };
    return { title: `This is what I learned from ${known.matches === 1 ? 'one finished match' : `${known.matches} finished matches`}.`, blocks: [askFacts(knownRows(known)), askText(`${known.matches < KNOWN.enough ? 'I use it from the second match on. ' : ''}It only decides where things begin, and you can change all of it. It stays on this device.`), askDo([ASK_FORGET])], offers: [ASK_FORGET], next: ASK_BY_YOURSELF };
  }
  if (r.about === 'status' && !playing && / (spend|spends|spent|spending|money|cash|waste|wasted|wasting|cost|costs|lose|lost|burn|burned|buy|bought) /.test(` ${r.words} `)) return askSayPilotSpent(c);
  if (r.about === 'status' || playing) { // what it is doing, or what it did last, and the way back
    const last = run && (!run.over || run.over.day >= s.day - 3) ? run : null, log = last ? pilotLog(scene, last, 12) : [], extra: AtlasBlock[] = order ? [askText(pilotOrderText(s, order))] : [];
    if (playing) return { title: 'The Co-Pilot is playing for you now.', blocks: [...(log.length > 0 ? log : [askText('It has not done anything yet.')]), askText('You can take back control at any time.'), askDo([ASK_TAKE_OVER])], offers: [ASK_TAKE_OVER], next: ['Am I winning?', 'What happened last?'] };
    if (last) return { title: pilotEnding(scene, last), blocks: [...log, ...extra, askDo([ASK_ALL_LIMITS])], next: ['Play for me', ...ASK_BY_YOURSELF.slice(0, 2)] };
    if (order) return { title: 'It looks after your money, and nothing else.', blocks: [...extra, askDo([ASK_ORDER_OFF, ASK_ALL_LIMITS])], next: ASK_BY_YOURSELF };
    if (/ (did|done|do|doing|happened|gone|away|while|played|moves?) /.test(` ${r.words} `)) return askSayPilotSpent(c); // "what did you do while I was gone?"
    return { title: 'Nothing: you are playing yourself.', blocks: [askText('Nobody plays for you at the moment.')], next: ['Play for me', ...ASK_BY_YOURSELF.slice(0, 2)] };
  }
  if (s.over) return { title: 'The match is over.', blocks: [askText('There is nothing left to hand over.')], next: ['Why did it end this way?', 'What were my mistakes?'] };
  if (r.about === 'limits') {
    const m = pilotAsked(`pilot:play:${pilotShort(s, draft).days}`, asked)!, row = (key: string, label: string, text: string): AtlasRow => ({ key, label, text });
    return {
      title: 'Only what you allow, and you can stop it at any time.', blocks: [askFacts([
        row('stake', 'Stake', `${pilotStakes(m).replace(/^./, first => first.toUpperCase())}.`), row('may', 'Money', pilotMay(m)), row('until', 'How long', `${atlasMany(m.until - s.day + 1, 'day')}, unless you choose another number.`), row('stops', 'What stops it', `It hands back early ${pilotStops(scene, m)}.`), row('same', 'How it plays', 'Every move is one the Adviser would recommend, with the odds and prices you see yourself.')
      ]), askDo([ASK_ALL_LIMITS])], next: ['Play for me', 'Look after my money while I play', 'What should I do now?']
    };
  }
  if (r.about === 'money') {
    if (order) return { title: 'It does that already.', blocks: [askText(pilotOrderText(s, order)), askDo([ASK_ORDER_OFF, ASK_ALL_LIMITS])], offers: [ASK_ORDER_OFF], next: ASK_BY_YOURSELF };
    const move: AtlasMove = { key: 'pilot:money', title: 'Give the order' }, m = pilotAsked(move.key, asked)!, { blocks, offers } = rows(move);
    return { title: 'It can, while you play the rest yourself.', blocks: [askText(`${pilotOrderText(s, m).replace(/^.*?: at/, 'At')} It never stakes, travels or borrows. What it did stands in the morning card.`), ...blocks], offers, next: ['What should I sell?', 'What is the Co-Pilot allowed to do?', 'Play for me'] };
  }
  if (r.about === 'region') return askSayWinRegion(c, r, asked);
  const words = ` ${r.words} `, sum = r.amounts[0], keep = sum !== undefined && / (under|below|less|least|keep|keeps|leave|leaves|reserve|minimum|always|never|without|drop|drops) /.test(words) && !/ (stake|stakes|staking|bet|bets) /.test(words) ? Math.round(sum) : null, land = / (region|regions|state|states|land|territory|territories) /.test(words) && !c.alone; // "never under $3,000", "just don't lose my regions"
  const rest = / (the rest|(to|till|until|til) the (very )?end|finish (it|this|the (match|game))) /.test(words), wish = r.days ?? (rest ? 99 : null) ?? (r.day !== null && r.day >= s.day ? r.day - s.day + 1 : null), days = Math.max(1, Math.min(s.rules.totalDays - s.day, wish ?? pilotShort(s, draft).days)), move: AtlasMove = { key: `pilot:play:${days}${keep === null ? '' : `:${keep}`}`, title: `Hand over ${atlasMany(days, 'day')}` }, m = pilotAsked(move.key, asked)!, { blocks, offers } = rows(move), cash = Math.floor(s.sides[0].cash);
  const safe = keep === null ? '' : cash - keep < MINIMUM_WAGER ? ` You have ${atlasCash(cash)} now, so it could hardly do anything before more has come in: choose a smaller sum under “All limits and tasks”.` : ` You have ${atlasCash(cash)} now.`, holds = land && mandateLands(s) ? ` Nobody can promise that no region is lost overnight. But it stops and hands back as soon as ${c.foe} takes one from you.` : '', goods = r.goods.length > 0 ? ` It sells goods where they pay best on its way. Single goods cannot be held back: to keep ${atlasList([...new Set(r.goods)].slice(0, 3).map(g => s.rules.tables.goods[g]))}, play those days yourself.` : '';
  const back = r.goods.length > 0 && / (not|no|never|keep|except|without|leave|touch|but) /.test(words) ? `It cannot keep ${atlasList([...new Set(r.goods)].slice(0, 3).map(g => s.rules.tables.goods[g]))} back: it sells goods where they pay best.` : '', gone = r.day !== null && r.day < s.day ? `Day ${r.day} is over. It would play the next ${atlasMany(days, 'day')}.` : ''; // "take over, but don't touch my opals"
  return { title: back !== '' ? back : gone !== '' && keep === null ? gone : keep !== null && cash - keep < MINIMUM_WAGER ? `With ${atlasCash(keep)} kept back it could not stake anything yet.` : keep !== null ? `It plays what I would do, and ${atlasCash(keep)} always stay in hand.` : 'It plays what I would do.', blocks: [askText(`For ${atlasMany(days, 'day')}${days > 1 ? `, until the end of day ${m.until}` : ''}, with ${pilotStakes(m)}. ${pilotMay(m)} It hands back early ${pilotStops(scene, m)}.${safe}${holds}${goods}`), ...blocks], offers, next: ['What is the Co-Pilot allowed to do?', 'Look after my money while I play', 'What should I do now?'] };
}

/** One region, perhaps by a day and for an amount. */
function askSayWinRegion(c: AskTable, r: AskRequest, asked: Parameters<typeof pilotAsked>[1]): AskSaid {
  const { s, scene, foe } = c, open = pilotRegions(s, scene.aim), seen = s.rules.tables.regions.indexOf(scene.ui.region), region = r.region ?? (seen >= 0 ? seen : s.sides[0].region), name = atlasRegionName(s, region), next = [`What is ${name} worth to me?`, 'Play for me', 'What should I do now?'];
  if (!mandateLands(s) && !atlasWantsLand(scene.aim)) return { title: `Holding ${name} brings nothing in this match.`, blocks: [askText(`The match is decided by ${atlasGoalWords(s)}. The Co-Pilot can play whole days for you instead.`)], next: ['Play for me', 'What should I do now?'] };
  if (kernelHolder(s, region) === 0 && / (guard\w*|protect\w*|defend\w*|hold|holding|keep|keeping|watch\w*|look after|looking after|secure|safe) /.test(` ${r.words} `)) {
    const days = Math.max(1, Math.min(s.rules.totalDays - s.day, r.days ?? 1)), move: AtlasMove = { key: `pilot:play:${days}`, title: `Hand over ${atlasMany(days, 'day')}` };
    return { title: `It cannot guard ${name} while you play: it plays whole turns, not beside you.`, blocks: [askText(`When it plays, it does what I would do: it ${s.rules.contest ? 'backs a region or wins sites there' : 'raises your stake'} where that is worth it, and it stops and hands back as soon as ${foe} takes a region from you.`), askDo([move, ASK_ALL_LIMITS])], offers: [move], next: [`Is ${name} safe?`, 'What is the Co-Pilot allowed to do?', 'What should I do now?'] };
  }
  if (kernelHolder(s, region) === 0) return { title: `${name} is yours already.`, blocks: [askText(open.length > 0 ? `It can go after ${atlasList(open.slice(0, 3).map(at => atlasRegionName(s, at)))} for you.` : 'You hold every region.')], next: [...open.slice(0, 1).map(at => `Win ${atlasRegionName(s, at)} for me`), ...next.slice(1)] };
  if (!open.includes(region)) return { title: `The Co-Pilot cannot win ${name} here.`, blocks: [askText(s.rules.talks ? 'In this match regions change hands by agreement, not by stakes.' : 'That region cannot be held in this match.')], next: next.slice(1) };
  const last = s.rules.totalDays - 1, until = Math.max(s.day, Math.min(last, r.day ?? (r.days === null ? Math.min(last, s.day + 4) : s.day + r.days - 1))), cash = Math.floor(s.sides[0].cash), wish = r.amount === 'all' ? cash : r.amount === 'half' ? Math.floor(cash / 2) : r.amount ?? 0, budget = wish > 0 ? Math.round(wish) : pilotBudget(s, region), move: AtlasMove = { key: `pilot:region:${region}:${until}:${budget}`, title: `Go after ${name}` }, m = pilotAsked(move.key, asked)!;
  return {
    title: `${name} comes first, and what is left goes as I would play.`,
    blocks: [askText(`Until the end of day ${m.until}, for ${atlasCash(m.budget)} at most${wish > 0 ? '' : ' (what it usually takes)'}, with ${pilotStakes(m)}. It stops as soon as you hold ${name}${scene.rival === '' ? '' : `, and when ${foe} makes that impossible within your limits`}. It also hands back ${pilotStops(scene, m)}.`), askDo([move, ASK_ALL_LIMITS])], offers: [move], next
  };
}
