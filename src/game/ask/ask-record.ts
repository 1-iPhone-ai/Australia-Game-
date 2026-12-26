// <imports> written by `npm run imports`: do not edit this block
import { type AtlasMove, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { type KernelState } from '../../kernel/state';
import { kernelHolder, type KernelMove } from '../../kernel/play';
import { type KernelHold, type KernelPast } from '../../kernel/chronicle';
import { atlasCash, atlasList, atlasMany, atlasPlus, atlasValue } from '../play/atlas-quotes';
import { atlasChance, atlasGoods, atlasRegionName, atlasSum, atlasTenths } from '../play/atlas-view';
import { atlasByInfluence } from '../play/atlas-contest';
import { type AskRequest } from './ask-request';
import { askDo, askFacts, askLower, askRow, type AskSaid, type AskTable, askText, askTries, type AskTry, askUpper } from './ask-parts';
import { askFirst } from './ask-moves';
import { ASK_LEVELS, askSayWhy } from './ask-match';
import { askGripOf, askHeld } from './ask-contest';
// </imports>
// ============================================================================
// ASK: WHAT THE RECORD OF THE MATCH TELLS
// ============================================================================
// Since when a region has its holder, how many attempts were won, why the Co-Pilot did what it did, and whether somebody who
// is discouraged has a reason to be. All of it is read from the journal, and no answer judges a move by how the dice fell.
// ============================================================================


/** Every change of a region's holder, in order: by a move, by a decision of the region, or overnight. */
export const askChangedHands = ({ scene }: AskTable, region: number): readonly KernelHold[] => scene.past.holds.filter(x => x.region === region);
/** How somebody came to hold it. */
export function askTookBy(s: KernelState, { out, asked }: KernelHold): string {
  const move = out?.move;
  return move?.t === 'challenge' ? ` by winning ${atlasSiteAs(s.rules.tables.sites[move.site].name)}` : move?.t === 'back' ? ' by backing it' : move?.t === 'stake' ? ` with a stake of ${atlasCash(move.amount)}` : move?.t === 'decide' ? ` when “${asked}” was decided` : '';
}
/** What ended it: "until influence faded on day 8", "until day 9, when Explorer backed it". */
function askLostBy(s: KernelState, { day, out, asked }: KernelHold, who: (seat: number) => string): string {
  if (out === null) return `until influence faded on day ${day}`;
  const { move, seat } = out, name = who(seat);
  return `until day ${day}, when ${move.t === 'challenge' ? `${name} won ${atlasSiteAs(s.rules.tables.sites[move.site].name)}` : move.t === 'back' ? `${name} backed it` : move.t === 'stake' ? `${name} staked as much there` : move.t === 'cashout' ? `${name} gave it up` : `“${asked}” was decided`}`;
}

/** "Since when does he have Victoria? I didn't even notice." */
export function askSaySince(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, t = s.rules.tables, who = (seat: number | null): string => (seat === 0 ? 'you' : seat === 1 ? foe : 'nobody'), theirs = t.regions.flatMap((_, i) => { const last = kernelHolder(s, i) === 1 ? askChangedHands(c, i).at(-1) : undefined; return last ? [{ i, day: last.day }] : []; }).sort((a, b) => b.day - a.day);
  const region = r.region ?? theirs[0]?.i ?? s.sides[0].region, name = atlasRegionName(s, region), holder = kernelHolder(s, region), changes = askChangedHands(c, region), last = changes.at(-1), taken = holder !== null ? last : undefined, was = changes.map((x, k) => ({ ...x, until: changes[k + 1]?.day })), before = (taken ? was.slice(0, -1) : was.slice(0, -2)).reverse().find(x => x.holder !== null);
  const next = [holder === 0 ? `Is ${name} safe?` : `How do I take ${name}?`, 'What changed overnight?', 'What should I do now?'];
  if (r.region === null && theirs.length === 0 && !alone) {
    const from = t.regions.flatMap((_, i) => (kernelHolder(s, i) === 1 ? [atlasRegionName(s, i)] : [])), mine = t.regions.flatMap((_, i) => { const taken = kernelHolder(s, i) === 0 ? askChangedHands(c, i).at(-1) : undefined; return taken ? [askRow(atlasRegionName(s, i), `yours since day ${taken.day}`)] : []; });
    return { title: from.length > 0 ? `${foe} has held ${atlasList(from)} from the start.` : `${foe} holds no region now.`, blocks: mine.length > 0 ? [askFacts(mine)] : [], next: ['Which region should I take next?', 'What changed overnight?', 'What should I do now?'] };
  }
  const title = holder === null ? last ? `Nobody holds ${name} now. ${askUpper(who(last.had))} had it from day ${changes.at(-2)?.day ?? 1} ${askLostBy(s, last, who)}.` : `Nobody has held ${name} so far.` : taken ? `Since day ${taken.day}: ${who(holder)} took ${name}${askTookBy(s, taken)}.` : `${askUpper(who(holder))} ${holder === 0 ? 'have' : 'has'} held ${name} from the start.`;
  const others = r.region === null || holder !== 1 ? [] : theirs.filter(x => x.i !== region).slice(0, 3);
  return {
    title,
    blocks: [
      askFacts([
        askRow('Held by', atlasByInfluence(s) ? askHeld(c, region) : who(holder)), atlasByInfluence(s) ? askRow('Influence', askGripOf(c, region)) : askRow('Staked there', `you ${atlasCash(s.stakes[region])}${alone ? '' : `, ${foe} ${atlasCash(s.stakes[t.regions.length + region])}`}`),
        before ? askRow('Before that', `${who(before.holder)}, ${before.until === before.day ? 'on' : 'from'} day ${before.day}${before.until === undefined || before.until === before.day ? '' : ` to day ${before.until}`}`) : null, ...others.map(x => askRow(atlasRegionName(s, x.i), `${foe} holds it since day ${x.day}`))
      ]), askText('“What happened” in the menu tells every day of the match, and the card in the morning names each region that changes hands.')
    ], next
  };
}

/** Won and lost, the best and the worst of it. */
export function askSayRecord(c: AskTable): AskSaid {
  const { s, scene, alone, foe } = c, t = s.rules.tables, mine = askTries(scene.past, 0), its = askTries(scene.past, 1), won = mine.filter(x => x.won), lost = mine.filter(x => !x.won), hoped = atlasSum(mine.map(x => x.chance)), next = ['Was I unlucky?', 'What were my mistakes?', s.over ? 'Where did my money go?' : 'What should I do now?'];
  if (mine.length === 0) return { title: 'None yet: you have not tried a site.', blocks: [askText('Every site you try stands here afterwards, with its odds and what it brought.')], next: ['Which site is best?', 'How does a site work?', 'What should I do now?'] };
  const best = won.reduce<AskTry | null>((a, b) => (a && a.cash >= b.cash ? a : b), null), worst = lost.reduce<AskTry | null>((a, b) => (a && a.cash <= b.cash ? a : b), null), tell = (x: AskTry): string => `${t.sites[x.site].name} on day ${x.day}, ${atlasPlus(x.cash)} at ${atlasPercent(x.chance)}`;
  return {
    title: `You have won ${won.length} of ${atlasMany(mine.length, 'attempt')}.`,
    blocks: [askFacts([
      askRow('The odds promised', `${atlasTenths(hoped)}: ${Math.abs(won.length - hoped) < 1 ? 'about what you got' : won.length > hoped ? 'you had some luck' : 'you had some bad luck'}`), best ? askRow('Best win', tell(best)) : null, worst ? askRow('Largest loss', tell(worst)) : null,
      askRow('All together', `${atlasPlus(atlasSum(won.map(x => x.cash)))} won, ${atlasPlus(atlasSum(lost.map(x => x.cash)))} lost`), s.rules.goal === 'challenges' ? askRow('Points', String(s.sides[0].points)) : null, s.over ? null : askRow('Won in a row now', String(s.sides[0].streak)),
      alone ? null : askRow(foe, its.length === 0 ? 'no attempt yet' : `${its.filter(x => x.won).length} of ${its.length} won, ${atlasPlus(atlasSum(its.map(x => x.cash)))} in all`)
    ])], next
  };
}

/** The move of the Co-Pilot somebody asks about: the trip to the region, the attempt at the site, the sale, or its last one. */
function askPilotMove({ s, scene }: AskTable, r: AskRequest): { readonly at: number; readonly own: readonly KernelPast[] } {
  const own = scene.past.moves.filter(({ by, out }) => by === 'copilot' && out.seat === 0), words = ` ${r.words} `, last = (is: (move: KernelMove) => boolean): number => { for (let i = own.length - 1; i >= 0; i--) if (is(own[i].out.move)) return i; return -1; };
  const wish: ReadonlyArray<readonly [boolean, (move: KernelMove) => boolean]> = [
    [r.site !== null, move => move.t === 'challenge' && move.site === r.site], [r.region !== null, move => move.t === 'travel' && move.to === r.region], [r.region !== null, move => 'region' in move && move.region === r.region], [r.good !== null, move => (move.t === 'sell' || move.t === 'buy') && move.good === r.good],
    [/ (go|goes|going|went|travel\w*|trip|fly|flew|moved?|leave|left) /.test(words), move => move.t === 'travel'], [/ (sell|sold|sells|selling) /.test(words), move => move.t === 'sell'], [/ (buy|bought|buying) /.test(words), move => move.t === 'buy' || move.t === 'extra' || move.t === 'invest'], [/ (back|backed|backing|stak\w+ on|put) /.test(words), move => move.t === 'back' || move.t === 'stake'],
    [/ (stake|staked|bet|risk\w*|try|tried|lost|lose|won) /.test(words), move => move.t === 'challenge']
  ];
  for (const [asked, is] of wish) { const at = asked ? last(is) : -1; if (at >= 0) return { at, own }; }
  return { at: own.length - 1, own };
}

/** "Why did the Co-Pilot go all the way to Perth?" */
export function askSayPilotWhy(c: AskTable, r: AskRequest): AskSaid {
  const { s } = c, t = s.rules.tables, { at, own } = askPilotMove(c, r), limits: AtlasMove = { key: 'menu:copilot', title: 'All limits and tasks' }, next = ['What has the Co-Pilot done for me?', 'What is the Co-Pilot allowed to do?', 'What should I do now?'], rule = 'It makes the move I would recommend at that moment: the one that brings most on average for each action, fares counted, within your limits.';
  if (at < 0) return { title: 'The Co-Pilot has not made a move in this match.', blocks: [askText(rule), askDo([limits])], next: ['Play for me', ...next.slice(1)] };
  const { day, out } = own[at], { move } = out, name = move.t === 'travel' ? atlasRegionName(s, move.to) : '', stay = own.slice(at + 1), end = stay.findIndex(x => x.out.move.t === 'travel'), there = (end < 0 ? stay : stay.slice(0, end)).map(x => x.out), brought = atlasSum(there.map(x => x.cash)), tries = there.filter(x => x.move.t === 'challenge'), again = `That was on day ${day}.`;
  const told = ((): readonly [string, ReadonlyArray<AtlasRow | null>] => {
    switch (move.t) {
      case 'travel': return [`For what it could win there: ${name} was worth more than what was left where you were.`, [askRow('The trip', `day ${day}, ${out.cash < 0 ? atlasCash(-out.cash) : 'free'}`), askRow('There it did', there.length === 0 ? 'nothing yet: the trip was its last move' : `${tries.length > 0 ? `${tries.filter(x => x.won).length} of ${atlasMany(tries.length, 'attempt')} won` : atlasMany(there.length, 'move')}, ${atlasPlus(brought)} in all`)]];
      case 'challenge': return [`${t.sites[move.site].name} was worth ${atlasPlus(out.expected)} on average when it staked.`, [askRow('The odds then', atlasPercent(out.chance ?? 0)), askRow('The stake', atlasCash(move.stake)), askRow('What came of it', `${out.won ? 'won' : 'lost'}, ${atlasPlus(out.cash)}`)]];
      case 'sell': return ['Selling uses no action, and the money can be staked at once.', [askRow('The sale', `${atlasGoods(s, [[move.good, move.units]])}, ${atlasPlus(out.cash)}`)]];
      case 'back': case 'stake': return [`To ${out.holder === 0 ? 'hold' : 'win'} ${atlasRegionName(s, move.region)}.`, [askRow('It cost', out.cash < 0 ? atlasCash(-out.cash) : 'an action and no money'), askRow('Held by', kernelHolder(s, move.region) === 0 ? 'you' : kernelHolder(s, move.region) === 1 ? c.foe : 'nobody')]];
      case 'invest': return [`Because ${t.business[move.region].name || 'the business'} pays every night until the end.`, [askRow('It cost', atlasCash(-out.cash))]];
      case 'extra': return ['Because an open site was worth more than the price of one more action.', [askRow('It cost', atlasCash(-out.cash))]];
      case 'buy': case 'craft': return ['To make something that sells for more than its parts.', [askRow('The cash of that move', atlasPlus(out.cash))]];
      case 'work': return ['Nothing else paid more than wages with that action.', [askRow('It brought', atlasPlus(out.cash))]];
      case 'borrow': return ['There was too little money left to stake.', [askRow('It brought', atlasPlus(out.cash))]];
      case 'repay': return ['A loan costs money every night, so it is paid back as soon as the cash allows it.', [askRow('It cost', atlasCash(-out.cash))]];
      default: return ['It was the best move it saw then.', [askRow('It brought', atlasPlus(out.cash))]];
    }
  })();
  return { title: told[0], blocks: [askFacts([...told[1]]), askText(`${again} ${rule} How a single attempt ends is up to the dice.`), askDo([limits])], next };
}

/** "I'm so bad at this": what the record says to that, and the one thing that helps now. */
export function askSayDown(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { past, ahead } = scene, tries = askTries(past, 0), mistake = askSayWhy(c, { ...r, kind: 'why', about: 'mistake' }).title, clean = mistake.startsWith('I see no real mistake') || mistake.startsWith('You have not made'), luck = s.rules.goal === 'regions' ? 0 : past.luck[0], unlucky = luck < (s.rules.goal === 'challenges' ? -1 : -100), p = scene.aim ? null : ahead.chance, level = ASK_LEVELS[scene.level ?? 'medium'], moves = s.over || scene.wait !== '' ? [] : askFirst(c);
  const title = s.over ? s.over.winner === 0 ? 'You won this one.' : unlucky ? `It was not only you: bad luck cost you ${atlasValue(s, Math.abs(luck))}.` : 'One lost match says little.' : tries.length === 0 && p !== null && p >= 0.4 ? 'You have only just begun, and nothing is lost.' : p !== null && p >= 0.5 ? `It goes better than it feels: you win ${atlasChance(p)} of the time from here.` : unlucky ? `It is not you: bad luck has cost you ${atlasValue(s, Math.abs(luck))} so far.` : !clean ? 'One thing would help most, and it is easy to change.' : p !== null && p < 0.35 && !alone ? `Your moves were fine. ${foe} is a strong opponent at "${level}", and it is ahead.` : 'Your moves were fine. The dice, and time, do the rest.';
  return {
    title,
    blocks: [
      askFacts([
        tries.length > 0 ? askRow('Your attempts', `${tries.filter(x => x.won).length} of ${tries.length} won, the odds promised ${atlasTenths(atlasSum(tries.map(x => x.chance)))}`) : null, askRow('Your choices', clean ? 'no real mistake so far' : askLower(mistake)), p === null || s.over || alone ? null : askRow('Win chance', atlasChance(p)),
        askRow('What helps most', 'use every action, stake where the odds are good, and move on when the sites of a region are won')
      ]),
      ...(moves.length > 0 ? [askText('Take it one step at a time. This is the next one:'), askDo(moves)] : []), askText(`${s.over ? 'In the next match' : 'If you like'}, let the Co-Pilot play a day and watch what it does: every move is one I would recommend to you.${alone || (scene.level ?? 'medium') === 'easy' ? '' : ' How strong the rival is you choose anew for every match.'}`)
    ],
    offers: moves, next: s.over ? ['What were my mistakes?', 'Was I unlucky?', 'How do I start a new match?'] : ['Why do you recommend that?', 'Play for me', 'What were my mistakes?']
  };
}
