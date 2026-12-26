// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { type AtlasBlock, type AtlasMove, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { atlasRegionKnown } from '../../atlas/panels';
import { RULE_FARE_NEAR } from '../../kernel/arithmetic';
import { kernelCopy, kernelRise, type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelBusinessPay, kernelBusinessPrice, kernelDebt, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder, kernelLoanDue,
  type KernelMove, kernelMoveActions, kernelRefusal, kernelSale, kernelStakeLimit,
} from '../../kernel/play';
import { kernelExpect, kernelExpectNight, kernelMeanFind, type KernelSpread } from '../../kernel/expect';
import { MIND_STEADY, mindForage, mindRepay, type MindStyle } from '../../mind/forage';
import { mindIf, mindOnAverage } from '../../mind/news';
import { mindFoe, type MindLevel } from '../../mind/forecast';
import { kernelCheapestLoan } from '../play/kernel-match';
import {
  atlasBlocked, atlasCash, atlasKey, atlasList, atlasMany, atlasMoves, atlasOffer, type AtlasOffer, atlasPlus, atlasSales, atlasShopping, atlasStakes,
  atlasValue,
} from '../play/atlas-quotes';
import {
  ATLAS_NOTABLE, atlasAbout, atlasBagWorth, atlasBest, atlasBetween, atlasChance, atlasChoices, atlasCompare, atlasGoalWords, atlasGoods, atlasImagine,
  atlasLead, atlasMoveOf, atlasMoveRow, atlasNamed, atlasNext, atlasOdds, atlasOpen, atlasOptions, atlasPlanned, atlasPoints, atlasReason, atlasRecipes,
  atlasRegionName, atlasSameMove, type atlasSteps, atlasStepsOf, atlasSum, atlasTake, atlasTenths, atlasTitle, atlasWorth,
} from '../play/atlas-view';
import { atlasAsked, atlasBeforeAll, atlasByInfluence } from '../play/atlas-contest';
import { atlasFinalAdvised, atlasTourChange } from '../play/atlas-aim';
import { type AskRequest } from './ask-request';
import {
  ASK_NO_REQUEST, askA, askAttempted, askButton, askChange, askCounts, askCountsMoney, askDo, askFacts, askFails, askHead, askLastDay, askLate, askLower,
  askMapped, askMoved, askNextSeason, askOffer, askOffers, askOutcome, type AskOutcome, askPace, askPlayed, askPriceIn, askRanked, askRanking, askRow,
  type AskSaid, askSaleIn, askShort, askSite, askStanding, type AskTable, askText, askTrial, type AskTrial, askTries, askUpper, askVerdict,
} from './ask-parts';
import { askLines, askSayWhy } from './ask-match';
import { askSayGoods, askSayRegion, askSaySite } from './ask-map';
import { askExplain, askGoal } from './ask-rules';
import { askSayBank } from './ask-extras';
import { askOtherAnswers, askSayBacking, askSayWhyAnswer } from './ask-contest';
import { askMeanSays, askOpenOffers, askPlaceSays, askSayNot, askSayPress, askSayToday } from './ask-versus';
import { askSayBorrowToBuy } from './ask-land';
import { askIdleSays, askSayCatch } from './ask-outlook';
import { askSayPlanOdds } from './ask-numbers';
import { ASK_ENDS_IN, askCashWhen, askEndingIn, askSayWhyPlace } from './ask-asides';
import { ASK_ITS } from './ask-past';
import { askSayUntil } from './ask-season';
// </imports>
// ============================================================================
// ASK: WHAT TO DO, WHAT IF, WHICH PLAN, LOANS
// ============================================================================

export const ASK_END_DAY: AtlasMove = { key: 'end-day', title: 'End the day' };

// ---- What to do ------------------------------------------------------------------------------------------------------

/** "Not your turn": said instead of any advice while somebody else plays. */
export const askWaiting = ({ scene, alone, foe }: AskTable): AskSaid => {
  const pilot = scene.wait === ASK_PILOT, next = [...(alone ? [] : [`What will ${foe} do next?`]), 'Am I winning?', 'What is the plan for the next five days?'];
  return pilot ? { title: 'The Co-Pilot chooses your moves now.', blocks: [askText('Take over if you want to play yourself: it stops at once, and then I tell you what I would do.'), askDo([ASK_TAKE_OVER])], offers: [ASK_TAKE_OVER], next } : { title: `${scene.wait}.`, blocks: [askText('Nothing can be played before it is your turn again. Ask me then.')], next };
};
export const ASK_PILOT = 'Co-Pilot is playing for you', ASK_TAKE_OVER: AtlasMove = { key: 'take-over', title: 'Take over' };

export function askSayMove(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, bet, foe, alone } = c, side = s.sides[0], here = side.region, home = atlasRegionName(s, here);
  if (r.about === 'button') return askSayPress(c);
  if (scene.wait !== '') return askWaiting(c);
  const options = atlasOptions(s, bet, best, '', scene.rival, scene.known), button = best ? [askButton(c, best)] : [];
  if (r.about === 'left') return askSayLeft(c);
  if (r.about === 'safe') {
    const small = Math.min(bet, atlasStakes(s, null).options[0]), sites = atlasOpen(s, here).map(site => { const offer = atlasOffer(s, site, small); return offer.chance >= 1 ? atlasOffer(s, site, bet) : offer; }).sort((a, b) => b.chance - a.chance).slice(0, 2);
    const made = side.who.craftChance >= 0.995 ? atlasRecipes(s, scene.wait).filter(x => x.row.move && !x.row.move.blocked && x.rate > V101_WORK_WAGE).slice(0, 2) : [], [craft] = made;
    const rows = [
      ...made.map(x => ({ ...x.row, label: `Make ${x.row.label}`, text: `${atlasPlus(x.rate * x.takes)} for ${x.takes === 1 ? 'the action' : `${x.takes} actions${x.ready ? '' : ' with the shopping'}`}, and it cannot fail` })),
      ...(atlasSales(s).length > 0 ? [askRow('Sell everything', `${atlasPlus(atlasBagWorth(s))}, nothing at risk`, askShort(c, { t: 'sell', good: 0, units: 1 }, 'Sell'))] : []),
      ...sites.map(offer => askRow(s.rules.tables.sites[offer.site].name, offer.chance >= 1 ? `certain to win ${atlasCash(offer.prize)}` : `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, ${atlasCash(offer.move.stake)} at risk`, askShort(c, offer.move, 'Try it'))),
      askRow('Work for wages', `${atlasPlus(V101_WORK_WAGE)}, nothing at risk`, askShort(c, { t: 'work' }, 'Work'))
    ], top = sites[0];
    const risked = best?.t === 'challenge' && atlasOffer(s, best.site, best.stake).chance < 1 ? best.stake : 0;
    return { title: top && top.chance >= 1 && !(craft && craft.rate > top.prize) ? `${s.rules.tables.sites[top.site].name}: today you cannot lose there.` : craft ? `Make ${craft.row.label}: it cannot fail, and it brings ${atlasPlus(craft.rate * craft.takes)}${craft.takes === 1 ? '' : ` for ${craft.takes} actions`}.` : top && top.chance >= 0.75 ? `${askUpper(atlasSiteAs(s.rules.tables.sites[top.site].name))} is the safest attempt: ${atlasPercent(top.chance)}.` : `Only work is safe here: ${atlasCash(V101_WORK_WAGE)} for an action.`, blocks: [askFacts(rows), askText(`A small stake keeps a loss small. Playing safe all match earns less than it saves.${best && risked > 0 ? ` What I would do without that wish: ${askButton(c, best).title}, with ${atlasCash(risked)} at risk.` : ''}`)], offers: askOffers(rows), next: ['Which plan is best?', 'Should I take more risks?', 'What happens if I lose?'] };
  }
  if (r.about === 'travel') {
    const trips = options.filter(row => row.key.startsWith('travel:')).slice(0, best?.t === 'travel' ? 2 : 3), left = atlasOpen(s, here).length;
    return {
      title: best?.t === 'travel' ? `Go to ${atlasRegionName(s, best.to)}.` : left > 0 ? `Stay in ${home}: ${atlasMany(left, 'open site')} left here.` : `Stay in ${home} for now.`,
      blocks: [askText(best?.t === 'travel' ? atlasReason(scene, best) : trips.length > 0 ? 'When you do go, these trips pay best:' : `${askLate(s)}No trip pays more than it costs right now.`), ...(best?.t === 'travel' ? [askDo(button)] : []), ...(trips.length > 0 ? [askFacts(trips)] : [])],
      offers: [...(best?.t === 'travel' ? button : []), ...askOffers(trips)], next: ['Why?', 'Which trip is the cheapest?', 'What should I do now?']
    };
  }
  const answers = askOtherAnswers(c), second = answers.length > 0 ? answers : options.slice(0, r.about === '' ? 1 : 2), offers = [...button, ...askOffers(second)];
  const later = atlasStepsOf(scene).steps.slice(best ? 1 : 0, best ? 3 : 2).map(step => `${step.title}${step.when === `Day ${s.day}` ? '' : ` (${step.when.toLowerCase()})`}`);
  const blocks: AtlasBlock[] = [askText(atlasReason(scene, best))];
  if (button.length > 0) blocks.push(askDo(button));
  const sum = r.about === 'earn' && !/ (more|extra|another|additional|a day|per day|each day|every day) /.test(` ${r.words} `) ? r.amounts.find(n => n > side.cash) : undefined, on = sum === undefined ? null : askCashWhen(c, sum), shop = sum !== undefined && r.region !== null && atlasByInfluence(s) && (s.rules.contest?.owners ?? 0) > 0 && Math.abs(kernelBusinessPrice(s, r.region, 0) - sum) < 1 ? r.region : null;
  if (sum !== undefined) blocks.unshift(askText(`You have ${atlasCash(Math.floor(side.cash))}, so ${atlasCash(Math.ceil(sum - side.cash))} is missing. ${on === null ? 'With average luck you do not get there before the end.' : `With average luck you have it ${on === s.day ? 'today' : on === s.day + 1 ? 'tomorrow' : `on day ${on}`} when you play on as I advise.`}${shop === null || on === null ? '' : ` ${s.rules.tables.business[shop].name} pays ${atlasCash(kernelBusinessPay(s, shop, 0))} a night: bought on day ${on}, that is ${atlasCash(kernelBusinessPay(s, shop, 0) * Math.max(0, s.rules.totalDays - on))} until the end.`} This comes first:`));
  if (r.about === 'spend') blocks.push(askText(`Stakes on open sites, trips to new sites${atlasByInfluence(s) ? ', regions and businesses that pay every night,' : s.rules.assets ? ', businesses that pay every night,' : ''} and one more action a day are what pays money back here.${s.rules.goal === 'money' && !s.rules.contest ? ' A region you hold pays nothing by itself in this match.' : ''}`));
  if (r.about === '' && later.length > 0) blocks.push(askText(`After that I would go on with ${atlasList(later)}. ${askStanding(c)}`));
  if (second.length > 0) blocks.push(askHead(answers.length > 0 ? 'The other answers' : second.length > 1 ? 'What pays next best' : 'The runner-up'), askFacts(second));
  return { title: sum !== undefined && best && best.t !== 'decide' ? `${askButton(c, best).title} first${on === null ? `, but ${atlasCash(sum)} is out of reach on average` : `: with average luck you have ${atlasCash(sum)} ${on === s.day ? 'today' : on === s.day + 1 ? 'tomorrow' : `on day ${on}`}`}.` : r.about === 'earn' && best && best.t !== 'decide' ? askFree(best) ? `${askButton(c, best).title} first: that takes no action.` : `${askButton(c, best).title} ${askCanWait(c) === '' ? 'brings most now' : 'first'}.` : atlasTitle(s, best), blocks, offers, next: ['Why?', second.length > 0 ? 'What else could I do?' : 'Which plan is best?', best?.t === 'challenge' ? 'What happens if I lose?' : 'What is the plan for the next five days?'] };
}

/** Whether anything is still worth an action today. */
export function askSayLeft(c: AskTable): AskSaid {
  const { s, scene, best } = c, left = Math.floor(Math.min(99, kernelActionsLeft(s, 0))), side = s.sides[0], price = kernelExtraPrice(s, 0);
  const have = !s.rules.limited ? '' : left < 1 ? 'You have no actions left today.' : `You have ${atlasMany(left, 'action')} left. What you do not use is lost overnight.`;
  if (best) return { title: `Not done yet: ${askButton(c, best).title}.`, blocks: [askText(`${atlasReason(scene, best)}${have === '' || best.t === 'extra' ? '' : ` ${have}`}`), askDo([askButton(c, best)])], offers: [askButton(c, best)], next: ['Why?', 'What else could I do?', 'What happens if I do nothing?'] };
  const more = left < 1 && s.rules.extraAllowed && side.bought < s.rules.extraMax && side.cash >= price ? ` One more would cost ${atlasCash(price)}, and nothing here brings that much on average.` : '';
  return { title: left < 1 ? 'You are done for today.' : 'Nothing that is left pays today.', blocks: [askText(`${have}${more}`.trim() || 'Every open site and trip was looked at.'), askDo([ASK_END_DAY])], offers: [ASK_END_DAY], next: ['What is the plan for the next five days?', 'Should I buy one more action?', 'Am I winning?'] };
}

export function askSayOthers(c: AskTable, r: AskRequest): AskSaid {
  if (r.about === 'best' && r.of?.kind === 'compare') return askSayCompare(c, r.of);
  const answers = c.scene.wait === '' ? askOtherAnswers(c) : [], rows = answers.length > 0 ? answers : c.scene.wait === '' ? atlasOptions(c.s, c.bet, c.best, '', c.scene.rival, c.scene.known).slice(0, 3) : [];
  if (c.scene.wait === '' && c.best?.t === 'work' && / (work\w*|jobs?|wages?) /.test(` ${r.words} `)) return { title: 'I only say "work" when nothing else pays.', blocks: [askText(atlasReason(c.scene, c.best)), ...(rows.length > 0 ? [askHead('What comes closest'), askFacts(rows)] : [])], offers: askOffers(rows), next: ['Is anything still worth doing today?', 'Where should I go?', 'What is the plan for the next five days?'] };
  if (r.about === 'best' || rows.length === 0) return askSayMove(c, { ...r, about: '' });
  return { title: answers.length > 0 ? `Instead of “${askButton(c, c.best!).title}”, you could give one of these answers.` : `Instead of ${c.best ? askButton(c, c.best).title : 'ending the day'}, you could do this.`, blocks: [askFacts(rows)], offers: askOffers(rows), next: ['Which plan is best?', 'What is the safest option?', 'What happens if I do nothing?'] };
}

/** A move shown with its button: nothing is played by a word alone. */
function askReady(c: AskTable, move: AtlasMove, note = ''): AskSaid {
  const ready = move.blocked === undefined;
  return { title: `${ready ? 'Ready' : 'Not now'}: ${move.title}.`, blocks: [askText(ready ? `${note === '' ? '' : `${note} `}Press the button and it is done.` : `${move.blocked}.`), askDo([move])], offers: [move], next: ['What else could I do?', 'What should I do now?', 'Am I winning?'] };
}

/** "Do that", "the second one": the move of the answer before is shown once more. */
export function askSayPick(c: AskTable, r: AskRequest): AskSaid {
  const list = c.offered, at = r.about === 'last' ? list.length - 1 : Number(r.about), chosen = list[at];
  if (!chosen) return list.length > 0 ? { title: `There ${list.length === 1 ? 'was only one move' : `were only ${list.length} moves`} in that answer.`, blocks: [askDo(list)], offers: list, next: ['What else could I do?', 'What should I do now?', 'Am I winning?'] } : askSayMove(c, { ...r, about: '' });
  const moves = atlasMoves(c.s, chosen.key), blocked = moves ? atlasBlocked(c.s, moves, c.scene.wait) : chosen.blocked, first = moves?.[0], { blocked: _, ...button } = chosen;
  return { ...askReady(c, { ...(first && moves.length === 1 ? askButton(c, first) : button), ...(blocked === undefined ? {} : { blocked }) }), next: ['What happens if I lose?', 'What else could I do?', 'Am I winning?'] };
}

/** An order: "go to Perth", "sell the coral", "end my turn". */
export function askSayDo(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, side = s.sides[0], t = s.rules.tables;
  if (scene.wait !== '') return askWaiting(c);
  switch (r.about) {
    case 'travel': {
      const to = r.region ?? (r.site !== null ? t.sites[r.site].region : best?.t === 'travel' ? best.to : null);
      if (to === null) return askSayMove(c, { ...r, about: 'travel' });
      if (to === side.region) return { ...askSayMove(c, { ...r, about: '' }), title: `You are in ${atlasRegionName(s, to)} already.` };
      return askReady(c, askButton(c, { t: 'travel', to }), `${atlasMany(atlasOpen(s, to).length, 'site')} ${atlasOpen(s, to).length === 1 ? 'is' : 'are'} open for you there.`);
    }
    case 'sell': {
      const units = r.good === null ? 0 : Math.floor(side.goods[r.good]), but = r.goods.length > 0 && / (except|excluding|besides|apart from|other than|but) /.test(` ${r.words} `), kept = but ? r.goods.filter(g => side.goods[g] >= 1) : [];
      if (but && kept.length === 0) return askSayDo(c, { ...r, words: 'sell everything', goods: [], good: null });
      if (kept.length > 0) { // "sell everything except the gold"
        const rows = side.goods.flatMap((n, good) => (n >= 1 && !kept.includes(good) ? [askRow(atlasGoods(s, [[good, Math.floor(n)]]), `${atlasCash(askSaleIn(s, side.region, good))} here`, { ...askSaleButton(c, { t: 'sell', good, units: Math.floor(n) }), title: 'Sell' })] : [])), left = atlasList(kept.map(g => t.goods[g]));
        return rows.length === 0 ? { title: `You carry nothing but ${left}.`, blocks: [askText('So there is nothing else to sell.')], next: [`Should I sell ${t.goods[kept[0]]} now?`, 'Where should I go?', 'What should I do now?'] } : { title: `Everything but ${left}: one press for each.`, blocks: [askFacts(rows), askText('Selling uses no action.')], offers: askOffers(rows), next: [`Should I sell ${t.goods[kept[0]]} now?`, 'What else could I do?', 'What should I do now?'] };
      }
      if (atlasSales(s).length === 0 || (r.good !== null && units < 1)) return { title: r.good === null ? 'You have nothing to sell.' : `You carry no ${t.goods[r.good]}.`, blocks: [askText('Every trip finds something to sell.')], next: ['What am I carrying?', 'Where should I go?', 'What should I do now?'] };
      return askReady(c, r.good === null ? askButton(c, { t: 'sell', good: 0, units: 1 }) : askSaleButton(c, { t: 'sell', good: r.good, units: r.count !== null && r.count >= 1 ? Math.min(units, Math.floor(r.count)) : units }), 'Selling uses no action.');
    }
    case 'try': {
      const site = askSite(c, r);
      if (site === null || side.closed[site]) return askSaySite(c, { ...r, about: 'odds' });
      const place = t.sites[site];
      if (place.region !== side.region) { // the trip first, and then the stake that was named
        const there = askOffer(c, site, r.amount), said = askReady(c, askButton(c, { t: 'travel', to: place.region }), `${askUpper(atlasSiteAs(place.name))} is in ${atlasRegionName(s, place.region)}, so the trip comes first. There ${there.chance >= 1 ? `it is certain to win ${atlasCash(there.prize)}` : `you stake ${atlasCash(there.move.stake)}: ${atlasPercent(there.chance)} to win ${atlasCash(there.prize)}, as things are now`}.`);
        return r.amount === null || !said.title.startsWith('Ready') ? said : { ...said, title: `Two steps: travel to ${atlasRegionName(s, place.region)}, then stake ${atlasCash(there.move.stake)} on ${atlasSiteAs(place.name)}.` };
      }
      const offer = askOffer(c, site, r.amount);
      return askReady(c, askButton(c, offer.move), offer.chance >= 1 ? `${side.who.ability} makes it certain.` : `You stake ${atlasCash(offer.move.stake)} and lose it if it fails.`);
    }
    case 'end': {
      const left = s.rules.limited ? Math.floor(kernelActionsLeft(s, 0)) : 0;
      return { ...askReady(c, ASK_END_DAY, left < 1 ? '' : `You still have ${atlasMany(left, 'action')}, and ${best ? `${askButton(c, best).title} is still worth doing.` : atlasFinalAdvised(scene, best) ? 'the final is open: try it first.' : 'nothing that pays is left.'}`), next: ['Is anything still worth doing today?', 'What should I do now?', 'Am I winning?'] };
    }
    case 'buy': {
      if (r.good === null) return askSayGoods(c, { ...r, kind: 'goods' });
      if (t.crafted[r.good]) return askReadyMade(c, r.good, `${t.goods[r.good]} cannot be bought, only made.`);
      return askReady(c, askButton(c, { t: 'buy', good: r.good, units: Math.max(1, Math.floor(r.count ?? 1)) }), `It sells for ${atlasCash(askPriceIn(s, side.region, r.good))} here, so buying pays only for something you make. One purchase takes one action, however many you buy.`);
    }
    case 'craft': return r.good === null ? askSayGoods(c, { ...r, kind: 'goods' }) : askReadyMade(c, r.good);
    case 'work': return askReady(c, askButton(c, { t: 'work' }), best && best.t !== 'work' ? `${askButton(c, best).title} is worth more on average.` : atlasFinalAdvised(scene, best) ? 'The final is open, and a win there ends the race.' : 'Nothing better is open within reach.');
    case 'borrow': return askReady(c, askButton(c, { t: 'borrow' }), `It costs ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} every night until you pay it back.`);
    case 'repay': return side.loans.length === 0 ? askSayLoan(c, { ...r, about: 'owe' }) : askReady(c, askButton(c, { t: 'repay', loan: kernelCheapestLoan(side) }), 'Paying back uses no action.');
    default: return askSayMove(c, { ...r, about: '' });
  }
}

/** A thing to be made: its button, or the one that buys the parts. */
function askReadyMade(c: AskTable, good: number, first = ''): AskSaid {
  const name = c.s.rules.tables.goods[good], made = atlasRecipes(c.s, c.scene.wait).find(x => x.row.label === name), next = ['What is worth making?', 'How does crafting work?', 'What should I do now?'], note = first === '' ? '' : `${first} `;
  if (!made) return { title: `${name} cannot be made.`, blocks: [askText('It is found on trips, or bought on the market.')], next: [`Where do I find ${name}?`, ...next.slice(1)] };
  const { move, text } = made.row, button = move ? { ...move, title: made.ready ? `Make ${name}` : `Buy the parts for ${name}`, ...(made.ready || !move.title.includes(', ') ? {} : { detail: move.title.split(', ')[1] }) } : null;
  if (!button) return { title: `Not now: ${name}.`, blocks: [askText(`${note}${text ?? ''} One of the parts cannot be bought.`)], next };
  const { blocked } = button;
  return { title: blocked !== undefined ? `Not now: ${button.title}.` : made.ready ? `Ready: ${button.title}.` : `First the parts, then ${name}.`, blocks: [askText(`${note}${text ?? ''}${blocked !== undefined ? ` ${blocked}.` : ''}`), askDo([button])], offers: [button], next };
}

/** One good as a button: the adviser's own sale button always means everything. */
export const askSaleButton = (c: AskTable, sale: KernelMove): AtlasMove => { const blocked = atlasBlocked(c.s, [sale], c.scene.wait); return sale.t !== 'sell' ? askButton(c, sale) : { key: atlasKey(sale), title: `Sell ${atlasGoods(c.s, [[sale.good, sale.units]])}`, detail: atlasCash(atlasSum(kernelSale(c.s, 0, sale.good, sale.units))), ...(blocked === undefined ? {} : { blocked }) }; };

// ---- Why this move ---------------------------------------------------------------------------------------------------

/** A trip that brings more for each action than the recommended site. It can wait: what is open here would be left behind. */
function askCanWait({ s, scene, best, bet }: AskTable): string {
  if (best?.t !== 'challenge') return '';
  const list = atlasChoices(s, bet, scene.rival), own = list.find(x => atlasSameMove(x.move, best)), top = list[0];
  return own && top.move.t === 'travel' && top.rate > own.rate ? `the trip to ${atlasRegionName(s, top.move.to)}` : '';
}
/** What a move is good for in one line, when it takes no action. */
export const askFree = (best: KernelMove): boolean => best.t === 'sell' || best.t === 'repay' || best.t === 'borrow';
/** The move that counts: a sale takes no action, so after it the next step of today's plan is what I really recommend. */
export function askMain(c: AskTable): KernelMove | null {
  const { s, scene, best } = c; if (!best || !askFree(best)) return best;
  const next = scene.wait === '' && s.over === null ? atlasStepsOf(scene).today.find(({ move }) => !askFree(move))?.move : undefined;
  return next && kernelRefusal(s, 0, next) === null ? next : atlasChoices(s, c.bet, scene.rival)[0]?.move ?? best;
}
/** The first press as buttons: the recommended move, and behind a sale the move that counts. */
export function askFirst(c: AskTable): AtlasMove[] {
  const { best } = c, main = askMain(c); return !best ? [] : main && !atlasSameMove(main, best) ? [askButton(c, best), askButton(c, main)] : [askButton(c, best)];
}

/** "Why?" about the answer before, and everything else about the advice itself. */
/** Somebody weighs a place against something else: "why not", "instead of", "rather than". */
const ASK_RATHER = / (not|no|never|nor|instead|rather|than|over|other|else|skip|skipping|better|worse|against|without|avoid|ignore|ignoring|nothing|closed|empty|finished) /;
export function askSayBecause(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, foe, alone } = c, of = r.of?.kind ?? 'move';
  if (r.about === 'how') return askSayMethod(c);
  if (r.about === 'aim') return askSayAim(c);
  if (r.about === 'lost') return askSayFailed(c, r);
  if (scene.wait !== '' && (r.about === 'sure' || r.about === 'not' || of === 'move')) return askWaiting(c);
  if (r.about === 'sure') return askSaySure(c);
  if (r.about === 'not') return r.region !== null && r.site === null && r.sites.length === 0 && r.goods.length === 0 && new Set(r.regions).size <= 1 && s.over === null && !scene.aim?.tour && !ASK_RATHER.test(` ${r.words} `) ? askSayWhyPlace(c, r, r.region) : askSayNot(c, r);
  const place = r.region ?? (r.site !== null && s.rules.tables.sites[r.site].region !== s.sides[0].region ? s.rules.tables.sites[r.site].region : null);
  if (r.about === '' && of === 'move' && s.over === null && !scene.aim?.tour) { if (place !== null) return askSayWhyPlace(c, r, place); if (r.site !== null) return askSayNot(c, { ...r, about: 'not' }); }
  if (of === 'rival' && !alone) {
    const top = scene.heading[0], open = top ? s.rules.tables.sitesIn[top.region].filter(site => !s.sides[1].closed[site]).length : 0;
    return top ? { title: `${atlasRegionName(s, top.region)} has ${atlasMany(open, 'site')} that ${foe} has not won yet.`, blocks: [askText(`I go by what everybody can see: what the trip costs ${foe}, which sites are open for it there, what they pay, and where it has been already. How much each of these counts was measured in earlier matches: of ten guesses like this one, about ${Math.max(1, Math.round(top.chance * 10))} come true. I cannot see its plan.`)], next: [`How much money does ${foe} have?`, 'Am I winning?', 'What should I do now?'] } : atlasNext(scene);
  }
  if (['standing', 'why', 'money', 'plan', 'recover', 'compare'].includes(of)) return askSayWhy(c, { ...r, about: '' });
  if (!best) return { title: atlasTitle(s, best), blocks: [askText(atlasReason(scene, best))], next: ['What is the plan for the next five days?', 'Am I winning?', 'How do you work this out?'] };
  if (best.t === 'decide') return askSayWhyAnswer(c, best.option);
  const other = atlasOptions(s, c.bet, best, '', scene.rival, scene.known)[0], waits = askCanWait(c);
  return { title: best.t === 'sell' ? `Because selling uses no action and brings ${atlasCash(atlasBagWorth(s))} here.` : best.t === 'repay' ? 'Because the loan costs you money every night.' : best.t === 'borrow' ? 'Because you have too little left to stake.' : waits !== '' ? `Because ${askButton(c, best).title} is open here, and ${waits} can wait.` : `Because ${askButton(c, best).title} is worth most now.`, blocks: [askText(best.t === 'sell' ? 'The money can be staked today. Goods in the bag bring nothing.' : `${atlasReason(scene, best)}${best.t === 'travel' && s.rules.limited && !askLastDay(s) && kernelActionsLeft(s, 0) <= kernelMoveActions(s, 0, best) ? ` It uses your last action of today, so you start in ${atlasRegionName(s, best.to)} tomorrow with all of them.` : ''}`), ...(best.t === 'travel' && !scene.aim?.tour ? [askFacts([best.to, s.sides[0].region].map((i, n) => askRow(n === 0 ? `There, ${atlasRegionName(s, i)}` : `Here, ${atlasRegionName(s, i)}`, askPlaceSays(c, i))))] : []), ...(other ? [askText('The runner-up:'), askFacts([other])] : []), askText('I compare what every move brings on average for each action it takes, trips and the days that are left included.')], offers: [askButton(c, best), ...(other ? askOffers([other]) : [])], next: ['How sure are you?', 'What else could I do?', 'Am I winning?'] };
}

/** How sure the recommended move is, and what can go wrong with it. */
function askSaySure(c: AskTable): AskSaid {
  const { s, scene, best, bet, foe, alone } = c, next = ['What else could I do?', 'What is the safest option?', 'How do you work this out?'];
  if (best?.t === 'decide') return { ...askSayWhyAnswer(c, best.option), title: `The answer does exactly what it says${alone ? '' : `; what ${foe} will answer, nobody knows`}.` };
  if (!best) return { title: 'As sure as I can be: nothing that is left pays today.', blocks: [askText('Every open site, every trip and every sale was looked at. None brings more than it costs.')], next };
  const other = atlasOptions(s, bet, best, '', scene.rival, scene.known)[0], button = askButton(c, best), second = other ? [askHead('The runner-up'), askFacts([other])] : [], offers = [button, ...(other ? askOffers([other]) : [])];
  if (best.t === 'challenge') {
    const [chance, prize] = atlasOdds(s, best), won = mindIf(s, best, true), lost = mindIf(s, best, false), waits = askCanWait(c);
    if (chance >= 1) return { title: `Certain: ${s.sides[0].who.ability} makes it a sure win.`, blocks: [askText(`It pays ${atlasCash(prize)}, and nothing is at risk.`), askDo([button])], offers, next };
    const then = (x: KernelState | null): string => (x === null ? '' : `, ${c.own ? 'likely finish' : 'win chance'} ${c.own ? atlasAbout(s, scene.foresee(x).end[0]) : atlasChance(scene.foresee(x).chance!)}`);
    return {
      title: `It works ${atlasPercent(chance)} of the time${waits !== '' ? `, and ${waits} can wait.` : '. On average nothing brings more.'}`,
      blocks: [askFacts([askRow(`If it works, ${atlasPercent(chance)}`, `${atlasPlus(prize)}${then(won)}`), askRow(`If it fails, ${askFails(chance)}`, `${atlasPlus(-best.stake)}${then(lost)}`)]), askText('The odds are exact: the dice use the same ones. What nobody knows is how this one attempt ends.'), ...second],
      offers, next
    };
  }
  const say: Partial<Record<KernelMove['t'], readonly [string, string]>> = {
    travel: ['The trip itself is certain, what you find there is not.', `${atlasReason(scene, best)} The sites there stay open for you.`],
    sell: [`Certain: selling here brings ${atlasCash(atlasBagWorth(s))}.`, `The money can work for you today. ${askLastDay(s) ? 'There is no later day for a better price.' : 'Prices tomorrow are a guess.'}`],
    work: [`Certain: ${atlasCash(V101_WORK_WAGE)} for one action.`, 'Nothing better is open within reach today, so it is small but sure.'],
    extra: ['The extra action is certain, what you win with it is not.', atlasReason(scene, best)],
    stake: ['Certain for now: the stake takes the region at once.', alone ? 'Nobody can take it from you.' : `${foe} can still take it back by staking more.`],
    repay: ['Certain: the loan costs nothing any more from tonight.', atlasReason(scene, best)],
    borrow: ['The money is certain, and so is what it costs every night.', atlasReason(scene, best)]
  };
  const [title, text] = say[best.t] ?? ['Nothing I know of brings more on average.', atlasReason(scene, best)];
  return { title, blocks: [askText(text), askDo([button]), ...second], offers, next };
}

/** How the advice is worked out, and how it has done so far. */
function askSayMethod(c: AskTable): AskSaid {
  const { s, scene, alone, foe } = c, tries = askTries(scene.past, 0), hoped = tries.reduce((sum, x) => sum + x.chance, 0), won = tries.filter(x => x.won).length;
  return {
    title: 'I work out what every move brings on average.',
    blocks: [
      askText(`For each open site, trip and sale I take today\'s odds, prizes, fares and prices, and the days until the sites open again. What brings most for each action comes first${scene.aim ? '; when regions are asked for, they are taken in one round as soon as the money is in hand' : ''}. It is worked out again after every move, so only the newest advice counts.${c.old ? '' : ' The Plan tab uses the same calculation, and its first step is the advice.'}`),
      askText(`The forecast then plays ${c.own ? 'your match' : 'both sides'} on to the last day with average luck. I use only what you can see, too: never the dice${alone ? '' : `, never ${foe}'s plan`}.`),
      askText(`So the advice is right on average, not every time: of ten attempts at 70%, three fail.${tries.length > 0 ? ` So far you won ${won} of ${atlasMany(tries.length, 'attempt')}; the odds promised ${atlasTenths(hoped)}.` : ''}`)
    ],
    next: ['How sure are you?', 'Was I unlucky?', 'What should I do now?']
  };
}

/** What the advice is out for: the most on average, and not bolder or more careful because of the score. */
function askSayAim(c: AskTable): AskSaid {
  const { s, scene, alone, foe } = c, { goal } = s.rules, bold = s.over || scene.wait !== '' ? null : askOutcome(scene.foresee(s, ASK_BOLD)), moved = bold === null || askSame(bold, askOutcome(scene.ahead)) ? '' : askMoved(c, bold);
  return {
    title: goal === 'challenges' ? 'For the most points, and for the money that wins more of them.' : goal === 'regions' ? `For ${alone ? 'as many regions as possible' : `more regions than ${foe}`} on the last evening, and for the money to take them.` : `For the most ${atlasGoalWords(s)} on the last evening, on average.`,
    blocks: [
      askText('I look for the round of sites and trips that brings most until the end, and never put more than about half of your cash on one attempt.'),
      askText(`I do not play bolder when you are behind, or more carefully when you are ahead.${moved === '' || moved.includes(' stays at ') ? '' : ` Bigger stakes would change this now: ${moved}.`}`)
    ],
    next: ['Should I take more risks?', 'Which plan is best?', 'How do you work this out?']
  };
}

/** They followed the advice and lost. */
function askSayFailed(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, tries = askTries(scene.past, 0), meant = [...tries].reverse().filter(x => !x.won), last = meant.find(x => (r.site !== null ? x.site === r.site : r.region !== null && s.rules.tables.sites[x.site].region === r.region)) ?? meant[0], next = ['Was I unlucky?', 'What is the safest option?', 'What should I do now?'];
  if (!last) return { title: 'You have not lost an attempt so far.', blocks: [askText('Every attempt can fail as often as its odds say, also a good one.')], next };
  const name = askUpper(atlasSiteAs(s.rules.tables.sites[last.site].name)), won = tries.filter(x => x.won).length, hoped = tries.reduce((sum, x) => sum + x.chance, 0), points = s.rules.goal === 'challenges';
  return {
    title: `${name} had ${askA(last.chance)} chance: ${askFails(last.chance)} of such attempts fail.`,
    blocks: [
      askText(last.worth > 0 || points ? `It was still a good attempt: worth ${atlasPlus(last.worth)} on average. A good move can end badly, and I would recommend it again at the same odds.` : `It was worth ${atlasPlus(last.worth)} on average, so it was not one to recommend.`),
      askFacts([askRow('All your attempts', `${won} of ${tries.length} won, the odds promised ${atlasTenths(hoped)}`), s.rules.goal === 'regions' ? null : askRow('Your luck so far', atlasValue(s, scene.past.luck[0], true))])
    ], next
  };
}

// ---- What if ---------------------------------------------------------------------------------------------------------

/** "With 4 days to go, what if I just sit on it?" speaks of all the days that are left, not of this evening. */
const ASK_ALL_DAYS = / (sit|sits|sitting|coast|coasting|rest of|(till|until|til|to) the (very )?end|from now on|every day|each day|any ?more|\d+ (more )?(days?|turns?|nights?) (to go|left|more)|(days|turns) (to go|left)|remaining|the rest|(until|till) (it|the (game|match))( is| has)? (finish\w*|end|ends|ended|over|done)|each time|every turn) /;
/** The trip that would bring most now. Null = none pays. */
const askBestTrip = ({ s, bet, scene }: AskTable): number | null => { const trip = atlasChoices(s, bet, scene.rival).find(({ move }) => move.t === 'travel')?.move; return trip?.t === 'travel' ? trip.to : null; };
export function askSayWhatIf(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best, foe, alone } = c;
  if (scene.wait !== '') return askWaiting(c);
  if (r.about === 'lose') return askSayLosing(c, r);
  if (r.about === 'stake' && atlasByInfluence(s)) return askSayBacking(c, r);
  if (r.about === 'nothing' && !alone && scene.ahead.chance !== null && s.day + 1 < s.rules.totalDays && ASK_ALL_DAYS.test(` ${r.words} `)) return askSayCatch(c, { ...r, kind: 'standing', about: 'catch' });
  const next = ['What should I do now?', 'Which plan is best?', alone ? 'Where should I go?' : `What will ${foe} do next?`];
  if (r.about === 'try') { const site = askSite(c, r); if (site !== null && !s.sides[0].closed[site]) return askSayTrying(c, site, r); }
  if (r.about === 'work' && / (every day|each day|all day|always|only|nothing but|(till|until|to) the end|rest of the (match|game)|from now on|just work) /.test(` ${r.words} `)) {
    const days = s.rules.totalDays - s.day, each = s.rules.limited ? s.rules.actions[0] : 1, total = V101_WORK_WAGE * (Math.max(0, Math.floor(Math.min(99, kernelActionsLeft(s, 0)))) + each * (days - 1)), end = kernelGoalValue(s, 0, s.rules.goal) + (askCountsMoney(s) ? total : 0);
    return {
      title: `Only work until the end: ${atlasPlus(total)} in all.`,
      blocks: [askFacts([askRow('You would finish with', atlasAbout(s, end)), askRow('Played on as I would', `likely ${atlasAbout(s, scene.ahead.end[0])}`), c.own ? null : askRow(foe, `likely ${atlasAbout(s, scene.ahead.end[1])}`)]), askText(`Work brings ${atlasCash(V101_WORK_WAGE)} for an action, whatever happens. It is for the moments when nothing better is within reach.`)], next
    };
  }
  const trial = askTrial(c, r);
  if (!trial) return r.about === 'sell' ? askSayGoods(c, { ...r, kind: 'goods' }) : r.about === 'repay' ? askSayLoan(c, { ...r, kind: 'loan', about: 'owe' }) : r.about === 'travel' ? askSayRegion(c, { ...r, about: 'go' }) : askSaySite(c, { ...r, about: 'odds' });
  if (!trial.said) return { title: `Not today: ${trial.label}.`, blocks: [askText(trial.why)], next };
  const offers = trial.moves.length > 0 ? [trial.moves[0].t === 'sell' && trial.moves.length === 1 ? askSaleButton(c, trial.moves[0]) : askButton(c, trial.moves[0])] : [], blocks: AtlasBlock[] = [], after = trial.after!, cash = Math.floor(after.sides[0].cash);
  if (r.about === 'stake') {
    const stake = trial.moves[trial.moves.length - 1] as Extract<KernelMove, { t: 'stake' }>, name = atlasRegionName(s, stake.region), left = kernelActionsLeft(after, 0);
    const cannot = [cash < MINIMUM_WAGER ? 'any site' : cash < c.bet ? `a stake of ${atlasCash(c.bet)}` : '', cash < RULE_FARE_NEAR ? 'a trip' : '', cash < s.rules.extraPrice ? 'one more action' : ''].filter(x => x !== '');
    blocks.push(askFacts([askRow('Region', `${kernelHolder(after, stake.region) === 0 ? 'yours' : 'still not yours'} with ${atlasCash(after.stakes[stake.region])} staked`), askRow('Cash left', `${atlasCash(cash)}${cannot.length > 0 ? `: too little for ${cannot.length > 1 ? `${cannot.slice(0, -1).join(', ')} or ${cannot[cannot.length - 1]}` : cannot[0]}` : ''}`), Number.isFinite(left) ? askRow('Actions left', String(Math.round(left))) : null]));
    if (s.rules.goal !== 'regions' && !s.rules.contest) blocks.push(askText(`This match counts ${atlasGoalWords(s)}. Holding ${name} pays nothing by itself, and ${s.rules.cashOut ? 'half of the stake comes back when you give it up' : 'the stake does not come back'}.`));
  } else if (r.about === 'nothing') blocks.push(askText(`${s.rules.limited && kernelActionsLeft(s, 0) >= 1 ? `You would leave ${atlasMany(Math.round(Math.min(99, kernelActionsLeft(s, 0))), 'action')} unused, and they are lost overnight. ` : ''}${best ? `${askButton(c, best).title} is still worth doing.` : 'Nothing is left that pays today.'}`));
  else if (r.about === 'extra') {
    const open = atlasOpen(s, s.sides[0].region).length, left = Math.floor(Math.min(99, kernelActionsLeft(s, 0))), day = askNextSeason(s);
    const price = kernelExtraPrice(s, 0), site = askOpenOffers(c, s.sides[0].region)[left] ?? null, steps = s.rules.contest?.extra;
    blocks.push(askText(`It costs ${atlasCash(price)} now, and each further one on the same day costs more.${steps ? ` The first one of a day: ${steps.map((n, i) => `${atlasCash(n)} from day ${i * 7 + 1}`).join(', ')}.` : ''} ${left >= 1 ? 'One more only pays when a good site is still open after them.' : 'It pays when a good site is open and no action is left.'}`));
    if (site && askCountsMoney(s)) blocks.push(askText(`${left >= 1 ? 'What would be left here after them' : 'The best site here'}, ${atlasSiteAs(s.rules.tables.sites[site.site].name)}, brings ${atlasPlus(site.worth)} on average: ${site.worth > price ? `${atlasCash(site.worth - price)} more than the action costs` : 'less than the action costs'}.`));
    if (open > 0) blocks.push(askText(`${open === 1 ? 'One site is' : `${open} sites are`} open here. What you do not get to today stays open ${day === null ? 'until the end' : `until day ${day}`}${alone ? '' : s.rules.contest?.shared ? `, unless ${foe} wins it first` : `, also when ${foe} comes here: what it wins closes nothing for you`}.`));
  }
  else if (r.about === 'work') blocks.push(askText(`Work brings ${atlasCash(V101_WORK_WAGE)} for one action.${best && best.t !== 'work' ? ` ${askButton(c, best).title} is worth more on average.` : ''} It is for days with too little cash for a stake, or with nothing left to try.`));
  else if (r.about === 'sell') blocks.push(askText(`You would have ${atlasCash(cash)}. Selling uses no action, so the money can be staked today.`));
  else if (r.about === 'borrow') return askSayLoan(c, { ...r, kind: 'loan' });
  else if (r.about === 'travel' && r.region !== null) return askSayRegion(c, { ...r, kind: 'region', about: 'go' });
  if (offers.length > 0) blocks.push(askDo(offers));
  const free = r.about === 'extra' && s.rules.limited ? Math.floor(Math.min(99, kernelActionsLeft(s, 0))) : 0;
  return { title: free >= 1 ? `Not yet: use your ${atlasMany(free, 'action')} first.` : `${trial.label}? ${askChange(c, trial)}`, blocks, offers, next };
}

/** Trying one site, with the usual stake or with "everything": what it does if it works, and if not. */
function askSayTrying(c: AskTable, site: number, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, t = s.rules.tables, place = t.sites[site], there = place.region === s.sides[0].region, shared = s.rules.contest?.shared === true, trial = askAttempted(c, site, r.amount), offer = askOffer(c, site, r.amount), { stake } = offer.move;
  const next = ['How much should I stake?', 'What is the safest option?', 'What should I do now?'], button = askButton(c, there ? offer.move : { t: 'travel', to: place.region });
  if (!trial.said) return { title: `Not today: ${trial.label}.`, blocks: [askText(trial.why)], next };
  if (offer.chance >= 1) return askSaySite(c, { ...r, site, about: 'odds' });
  const purse = c.own && askCountsMoney(s) && s.rules.goal !== 'netWorth', own = purse ? Math.floor(s.sides[0].cash) : kernelGoalValue(s, 0, s.rules.goal) - (c.own ? 0 : kernelGoalValue(s, 1, s.rules.goal)), gain = askCountsMoney(s) ? 1 : 0, points = atlasPoints(s, site), lead = (n: number): string => (purse ? `you have ${atlasCash(own + n)}` : c.own ? `you have ${atlasValue(s, Math.floor(own + n))}` : `${atlasValue(s, Math.abs(own + n))} ${own + n >= 0 ? 'ahead' : 'behind'}`);
  const asked = r.amount === 'all' ? Math.floor(s.sides[0].cash) : r.amount === 'half' ? Math.floor(s.sides[0].cash / 2) : r.amount;
  const row = (label: string, said: AskOutcome | undefined, cash: number, won: boolean): AtlasRow => askRow(label, `${atlasPlus(cash)}${points > 0 && won ? ` and ${atlasMany(points, 'point')}` : ''}, ${lead(cash * gain + (won ? points : 0))}${said && said.chance !== null ? `, win chance ${atlasChance(said.chance)}` : ''}`);
  return {
    title: asked !== null && asked > stake ? `${stake >= kernelStakeLimit(s, 0, site) ? `One attempt takes ${atlasCash(stake)} at most` : `You have ${atlasCash(stake)}`}: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)} at ${atlasSiteAs(place.name)}.` : `${place.name}: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}.`,
    blocks: [
      askFacts([row('If it works', trial.won, offer.prize, true), row('If it fails', trial.lost, -stake, false), askRow('Now', `${lead(0)}${alone || scene.ahead.chance === null ? '' : `, win chance ${atlasChance(scene.ahead.chance)}`}`)]),
      askText(`${there ? '' : `It is in ${atlasRegionName(s, place.region)}, so the trip for ${atlasCash(kernelFare(s, 0, place.region))} comes first. `}${offer.worth > 0 ? `On average it is worth ${atlasPlus(offer.worth)}` : `On average it costs more than it brings: ${atlasPlus(offer.worth)}`}${alone || shared ? '' : `, and ${foe} is not touched by it`}.${shared ? ` A win closes the site to ${foe}, too, and adds 1 to your influence in ${atlasRegionName(s, place.region)}.` : ''}`),
      askDo([button])
    ],
    offers: [button], next
  };
}

/** Losing the next attempts: what is left of the chance. */
function askSayLosing(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone } = c, times = Math.max(1, Math.min(5, Math.round(r.count ?? (/ (twice|two|both|couple) /.test(` ${r.words} `) ? 2 : 1)))), rows: AtlasRow[] = [];
  let x = s, lost = 0, said = askOutcome(scene.ahead);
  const show = (o: AskOutcome): string => (c.own ? `likely finish ${atlasAbout(s, o.end[0])}` : `win chance ${atlasChance(o.chance!)}`);
  rows.push(askRow('Now', show(said)));
  for (let n = 1; n <= times; n++) {
    // The attempt I would recommend, when there is one that can fail: then this is what the screen shows after it.
    const { bet } = atlasStakes(x, scene.stake), next = scene.wait !== '' || s.over ? null : n === 1 ? c.best : atlasBest(x, bet, undefined, undefined, undefined, scene.aim), failed = next?.t === 'challenge' && atlasOdds(x, next)[0] < 1 ? mindIf(x, next, false) : null, had = x.sides[0].cash;
    if (failed) x = failed; else { x = kernelCopy(x); x.sides[0].cash -= Math.min(bet, had); x.sides[0].streak = 0; x.sides[0].used += kernelActionsLeft(x, 0) >= 1 ? 1 : 0; }
    lost += had - x.sides[0].cash;
    said = askOutcome(scene.foresee(x)); rows.push(askRow(n === 1 ? 'After one loss' : `After ${n} losses`, `${atlasPlus(-lost)}, ${show(said)}`));
  }
  const chance = said.chance ?? 1;
  return { title: c.own ? `You would be likely to finish with ${atlasAbout(s, said.end[0])}.` : chance >= 0.55 ? `You would still be the favourite: ${atlasChance(chance)} to win.` : chance >= 0.45 ? `It would be too close to call: ${atlasChance(chance)} to win.` : chance >= 0.15 ? `You could still win, but it gets harder: ${atlasChance(chance)}.` : atlasChance(chance) === atlasChance(scene.ahead.chance ?? 1) ? `Your win chance would stay at ${atlasChance(chance)}.` : `Your win chance would be only ${atlasChance(chance)}.`, blocks: [askFacts(rows), askText('Each loss is counted with the stake I would take at that moment.')], next: ['How much should I stake?', 'What is the safest option?', alone ? 'What should I do now?' : 'How can I recover?'] };
}

// ---- One thing against another ---------------------------------------------------------------------------------------

export function askSayCompare(c: AskTable, r: AskRequest): AskSaid {
  const next = ['Why?', 'What should I do now?', 'What is the safest option?'];
  if (c.scene.wait !== '' && r.about === 'moves') return askWaiting(c);
  if (r.about === 'style') return askSayStyle(c, r);
  if (r.about === 'ways') return askSayWays(c, r);
  if (r.about === 'own') return askSayOwn(c, r);
  if (r.about === 'moves') {
    const never: Readonly<Record<string, readonly [string, string]>> = { repay: ['Paying back a loan', 'You owe nothing.'], sell: ['Selling', 'You have nothing to sell.'], travel: ['The trip', 'You are there already.'] };
    const alike = (a: AskRequest, b: AskRequest): boolean => a.about === b.about && a.region === b.region && a.site === b.site && a.good === b.good && a.amount === b.amount, options = r.options.filter((option, i) => !r.options.slice(0, i).some(other => alike(other, option))), [only] = options;
    if (options.length === 1 && r.options.length > 1) return only.region !== null && / (leave out|leaving out|leave .+ out|skip\w*|without|avoid\w*|miss|missing|ignor\w*) /.test(` ${r.words} `) ? askSayPlan(c, { ...r, kind: 'plan', about: 'without', region: only.region, options: [], words: r.words }) : askSayWhatIf(c, { ...only, words: r.words }); // the same one twice
    const { s, scene } = c, here = s.sides[0].region, elsewhere = (option: AskRequest): boolean => option.about === 'sell' && option.region !== null && option.region !== here, carries = (g: number | null): boolean => (g === null ? atlasSales(s).length > 0 : s.sides[0].goods[g] >= 1);
    const sales = options.filter(elsewhere).map(({ good, region }) => { const name = good === null ? 'goods' : s.rules.tables.goods[good]; return askText(carries(good) ? `Your ${name} would bring ${atlasCash(askSaleIn(s, region!, good))} in ${atlasRegionName(s, region!)} and ${atlasCash(askSaleIn(s, here, good))} here. Selling takes no action anywhere.` : `You carry no ${name}, so there is nothing to sell in ${atlasRegionName(s, region!)} but what you find on the way.`); });
    const trials = options.map(option => (elsewhere(option) ? { ...option, about: 'travel' } : option.about === 'travel' && option.region === null && option.site === null ? { ...option, region: askBestTrip(c) } : option.about === 'travel' && option.region === here ? { ...option, about: 'stay' } : option)).map((option): AskTrial | null => askTrial(c, option) ?? (never[option.about] ? { label: never[option.about][0], moves: [], why: never[option.about][1], said: null, after: null } : null)).filter((x): x is AskTrial => x !== null), ready = trials.filter(trial => trial.said !== null), off = trials.filter(trial => trial.said === null);
    if (ready.length === 0 && off.length >= 1) {
      const said = askSayMove(c, { ...r, about: '' });
      const tries = options.some(option => option.about === 'try') ? askOpenOffers(c, here).slice(0, 3) : [], why = off[0].why.startsWith(off[0].label) ? off[0].why : `${off[0].label} is not possible now: ${askLower(off[0].why)}`;
      return { ...said, title: off.length >= 2 ? `${off.length === 2 ? 'Neither' : 'None'} of them is possible now.` : why, blocks: [...(off.length >= 2 ? [askFacts(off.map(trial => askRow(trial.label, trial.why)))] : []), ...(tries.length > 0 ? [askHead(`Open in ${atlasRegionName(s, here)}`), askFacts(tries.map(offer => askRow(s.rules.tables.sites[offer.site].name, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}: worth ${askMeanSays(s, offer)} on average`, askShort(c, offer.move, 'Try it'))))] : []), ...sales, askHead('What I would do'), askText(said.title), ...said.blocks], next };
    }
    if (ready.length < 2) return ready.length === 1 && off.length >= 1 ? { title: `Only one of them is possible now: ${ready[0].label}.`, blocks: [askText(`${off[0].label}: ${askLower(off[0].why)}`), ...sales, askText(askVerdict(c, ready[0])), ...(ready[0].moves.length > 0 ? [askDo([askButton(c, ready[0].moves[0])])] : [])], offers: ready[0].moves.length > 0 ? [askButton(c, ready[0].moves[0])] : [], next } : askSayMove(c, { ...r, about: '' });
    const said = askRanked(c, ready.map(trial => ({ name: trial.label, said: trial.said!, moves: trial.moves, about: askBrief(c, trial.moves) })), name => name, askRanking(c)), close = said.title.startsWith('Too close');
    // Two sites in the same place both stay open, so the forecast hardly tells them apart: the better one first.
    const sites = ready.map(trial => trial.moves[trial.moves.length - 1]).flatMap(move => (move?.t === 'challenge' ? [atlasOffer(c.s, move.site, move.stake)] : [])).sort((a, b) => atlasWorth(c.s, b) - atlasWorth(c.s, a)), name = (offer: AtlasOffer): string => c.s.rules.tables.sites[offer.site].name;
    // What I would do myself, when it is none of them: "stay for now: Kangaroo Island comes first, then Western Australia".
    const main = askMain(c), other = main && !ready.some(({ moves: [first] }) => first && atlasSameMove(first, main)) ? askButton(c, main) : null, stays = ready.some(trial => trial.label === `Stay in ${atlasRegionName(s, here)}`) && main?.t !== 'travel', trip = other ? atlasStepsOf(scene, 5, 40).steps.find(step => / travel:\d+$/.test(step.key)) : undefined, goes = trip && main?.t !== 'travel' ? `, then ${askLower(trip.title)}${trip.when === `Day ${s.day}` ? ' today' : ` on ${askLower(trip.when)}`}` : '';
    const ends = [...ready].sort((a, b) => b.said!.end[0] - a.said!.end[0]), leads = ends.length > 1 && atlasAbout(s, ends[0].said!.end[0]) !== atlasAbout(s, ends[1].said!.end[0]) && !scene.aim ? `${ends[0].label}, by a little: likely ${atlasAbout(s, ends[0].said!.end[0])} at the end, against ${atlasAbout(s, ends[1].said!.end[0])}.` : null;
    // Two trips that end alike: the better open site decides.
    const lands = close ? ready.flatMap(({ label, moves: [first] }) => (first?.t === 'travel' ? [{ label, best: askOpenOffers(c, first.to)[0] }] : [])).sort((a, b) => (b.best ? atlasWorth(s, b.best) : 0) - (a.best ? atlasWorth(s, a.best) : 0)) : [], [ahead, behind] = lands;
    const trips = lands.length === ready.length && ahead?.best && behind && (!behind.best || atlasWorth(s, ahead.best) > atlasWorth(s, behind.best)) ? `${ahead.label}, by a little: its best open site is worth ${askMeanSays(s, ahead.best)}${behind.best ? `, against ${askMeanSays(s, behind.best)}` : ', and the other has none'}.` : null;
    const chosen = main ? ready.find(({ moves: [first] }) => first && atlasSameMove(first, main)) : undefined, wait = close && stays && other !== null, kept = wait ? said.blocks.filter(block => block.kind !== 'moves') : said.blocks;
    const mine = other ? [askText(`${stays ? 'I would begin here' : 'Before any of them I would do this'}: ${other.title}${goes}.`), askDo([other])] : [], title = close && sites.length === ready.length && atlasWorth(s, sites[0]) > atlasWorth(s, sites[1]) ? `${name(sites[0])} first, then ${name(sites[1])}: both stay open.` : wait ? `Stay for now: ${other.title} comes first${goes}.` : close && chosen ? `Nearly the same, and I would begin with ${chosen.label}.` : close && leads ? leads : close && trips ? trips : said.title;
    return { ...said, title, blocks: [...sales, ...kept, ...mine], offers: [...(wait ? [] : said.offers ?? []), ...(other ? [other] : [])], next };
  }
  return { ...atlasCompare(c.scene), next };
}

/** What one side of a comparison brings, in a few words. */
function askBrief(c: AskTable, moves: readonly KernelMove[]): string {
  const last = moves[moves.length - 1];
  if (last?.t === 'challenge') { const offer = atlasOffer(c.s, last.site, last.stake); return `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, worth ${askMeanSays(c.s, offer)} on average`; }
  if (last?.t === 'invest') { const nights = c.s.rules.totalDays - c.s.day, pay = kernelBusinessPay(c.s, last.region, 0); return `${atlasCash(kernelBusinessPrice(c.s, last.region, 0))}, pays ${atlasCash(pay)} a night: ${atlasCash(pay * nights)} until the end`; }
  const region = last?.t === 'travel' ? last.to : last ? null : c.s.sides[0].region;
  if (region === null) return '';
  const open = askOpenOffers(c, region);
  return open.length === 0 ? 'No open site' : `${atlasMany(open.length, 'open site')}, the best worth ${askMeanSays(c.s, open[0])}`;
}

/** The day of the other side and the night, on average: for a plan that goes on tomorrow. */
function askSleep(x: KernelState, level: MindLevel): void {
  const spread: KernelSpread = { v: [0, 0], strict: true }, style = mindFoe(x, level);
  if (x.rules.duel) for (let n = 0; n < 60; n++) { const move = mindForage(x, 1, style); if (move === null) break; kernelExpect(x, 1, move, spread); }
  kernelExpectNight(x);
}
const ASK_NIGHTS = 3;

/** Somebody's own plan: every step played on average, and the match after it against what I would do in the same time. */
export function askSayOwn(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, best } = c, t = s.rules.tables, last = s.rules.totalDays - 1, next = ['What should I do now?', 'Which plan is best?', 'What is the plan for the next five days?'];
  if (scene.wait !== '') return askWaiting(c);
  const skips = r.options.filter(step => step.about === 'skip'), steps = r.options.filter(step => step.about !== 'skip'), left = new Set(skips.flatMap(step => (step.site !== null ? [step.site] : []))), far = new Set(skips.flatMap(step => (step.region !== null && step.site === null ? [step.region] : [])));
  if (r.options.length === 0) return { title: 'Tell me the steps, and I work them out.', blocks: [askText(`For example: "sell everything, go to Victoria, then try the museum". I play them with average luck, up to ${ASK_NIGHTS} nights ahead, and compare them with what I would do.`)], next };
  const x = kernelCopy(s), spread: KernelSpread = { v: [0, 0], strict: true }, days = new Map<number, string[]>(), today: KernelMove[] = [], played: Array<KernelMove | 'night'> = [];
  let nights = 0, stop = '', anew = false;
  const note = (text: string): void => { days.set(x.day, [...(days.get(x.day) ?? []), text]); };
  const sleep = (): boolean => { if (nights >= ASK_NIGHTS || x.day >= last) { stop = x.day >= last ? 'The match ends before the rest of it.' : `I look ${ASK_NIGHTS} nights ahead at most, so the rest is not counted.`; return false; } askSleep(x, scene.level ?? 'medium'); nights++; played.push('night'); return true; };
  const play = (moves: readonly KernelMove[]): boolean => {
    for (const move of moves) {
      if (x.rules.limited && kernelMoveActions(x, 0, move) > 0 && kernelActionsLeft(x, 0) < 1 && !sleep()) return false;
      const button = atlasMoveOf(x, move, ''), why = kernelRefusal(x, 0, move), later = move.t === 'travel' && x.day !== s.day ? kernelFare(x, 0, move.to) : 0; // nobody knows that day's weather
      if (why !== null) { stop = `${button.title} on day ${x.day}: ${atlasNamed(x, why)}`; return false; }
      const sales = move.t === 'sell' && sold(move) ? atlasSales(x) : [move];
      note(move.t === 'sell' && sales.length === 1 && atlasSales(x).length > 1 ? `Sell ${atlasGoods(x, [[move.good, move.units]])}` : `${button.title}${later > 0 ? ` (about ${atlasCash(Math.round(later / 10) * 10)})` : button.detail ? ` (${button.detail})` : ''}`);
      for (const one of sales) { kernelExpect(x, 0, one, spread); played.push(one); }
      if (nights === 0) today.push(move);
      if (['stake', 'back', 'invest', 'borrow', 'repay'].includes(move.t)) anew = true;
    }
    return true;
  };
  /** What is left of today in my own way, without what they leave out and without leaving the region. */
  const restOfToday = (): boolean => {
    for (let k = 0; k < 12; k++) {
      const { bet } = atlasStakes(x, scene.stake), then = atlasBest(x, bet, 0, { ...MIND_STEADY, home: x.sides[0].region }, undefined, scene.aim), open = atlasOpen(x, x.sides[0].region).filter(site => !left.has(site)).map(site => atlasOffer(x, site, bet)).filter(offer => offer.worth > 0).sort((a, b) => atlasWorth(x, b) - atlasWorth(x, a));
      const move = then && then.t !== 'travel' && !(then.t === 'sell' && keeps) && !(then.t === 'challenge' && left.has(then.site)) ? then : kernelActionsLeft(x, 0) >= 1 ? open[0]?.move ?? null : null;
      if (!move || kernelRefusal(x, 0, move) !== null) break;
      everything = true; if (!play([move])) return false;
    }
    return true;
  };
  let everything = true; // the sale of the step at hand: all goods, or the one that was named
  const crafts = steps.filter(step => step.about === 'craft'), keeps = crafts.length > 0 || steps.some(step => step.about === 'sell'), needs = (good: number): number => Math.max(1, ...crafts.flatMap(step => t.recipes.filter(recipe => recipe.output === step.good).flatMap(recipe => recipe.inputs.filter(([input]) => input === good).map(([, count]) => count - Math.floor(x.sides[0].goods[good])))));
  const sold = (_: KernelMove): boolean => everything;
  if (steps.length === 0 && left.size + far.size > 0) restOfToday();
  for (const step of steps) {
    if (nights === 0 && / (tomorrow|next (day|morning|turn)|in the morning) /.test(` ${step.words} `)) { if (!restOfToday() || !sleep()) break; }
    const place = step.site !== null ? t.sites[step.site].region : step.region, go = place !== null && place !== x.sides[0].region ? [{ t: 'travel' as const, to: place }] : [];
    if (step.about === 'nothing') { if (!sleep()) break; continue; }
    if (!['work', 'borrow', 'repay', 'extra'].includes(step.about) && !play(go)) break;
    if (step.about === 'buy') { if (!play([{ t: 'buy', good: step.good!, units: Math.max(1, Math.min(5, Math.floor(step.count ?? needs(step.good!)))) }])) break; continue; }
    if (step.about === 'craft') { // the parts that are missing are bought first
      const i = step.good !== null ? t.recipes.findIndex(recipe => recipe.output === step.good) : Number(atlasRecipes(x, '')[0]?.row.key.split(':')[1] ?? -1), parts = i >= 0 ? atlasShopping(x, i) : null;
      if (parts === null) { stop = i < 0 ? 'Nothing can be made of that.' : `A part for ${t.goods[t.recipes[i].output]} cannot be bought.`; break; }
      if (!play([...parts, { t: 'craft', recipe: i }])) break; continue;
    }
    if (step.about === 'try') {
      const { bet } = atlasStakes(x, scene.stake), open = step.site !== null ? [step.site] : [...atlasOpen(x, x.sides[0].region)].sort((a, b) => atlasWorth(x, atlasOffer(x, b, bet)) - atlasWorth(x, atlasOffer(x, a, bet)));
      if (open.length === 0) { stop = `No site is open for you in ${atlasRegionName(s, x.sides[0].region)} then.`; break; }
      const all = step.site === null && / (all|every|each|rest|both|sites|challenges|four|three|two) /.test(` ${step.words} `);
      if (!open.slice(0, all ? 4 : 1).every(site => play([atlasOffer(x, site, atlasStakes(x, scene.stake).bet).move]))) break;
    } else if (step.about === 'sell') {
      const sales = atlasSales(x).filter(move => step.good === null || (move.t === 'sell' && move.good === step.good));
      everything = step.good === null;
      if (sales.length > 0 && !play(everything ? sales.slice(0, 1) : sales)) break;
    } else if (step.about === 'stake' && atlasByInfluence(s)) { if (!play([{ t: 'back', region: x.sides[0].region }])) break; }
    else if (step.about === 'stake') {
      const have = Math.floor(x.sides[0].cash), region = x.sides[0].region, amount = step.amount === 'all' ? have : step.amount === 'half' ? Math.floor(have / 2) : step.amount ?? Math.max(1, atlasTake(x, region));
      if (!play([{ t: 'stake', region, amount }])) break;
    } else if (step.about === 'work' || step.about === 'borrow' || step.about === 'extra') { if (!play([{ t: step.about }])) break; }
    else if (step.about === 'repay' && x.sides[0].loans.length > 0 && !play([{ t: 'repay', loan: kernelCheapestLoan(x.sides[0]) }])) break;
  }
  const rows = [...days].map(([day, moves]) => `Day ${day}: ${moves.join(', ')}`), first = today[0], offers = [...(first ? [first.t === 'sell' && !everything ? askSaleButton(c, first) : askButton(c, first)] : []), ...(best && !(first && atlasSameMove(first, best)) ? [askButton(c, best)] : [])];
  if (rows.length === 0) return { title: 'That does not work now.', blocks: [askText(stop === '' ? 'I see no step in it that changes anything.' : stop), ...(offers.length > 0 ? [askText('This is what I would do:'), askDo(offers)] : [])], offers, next };
  if (scene.aim?.tour) {
    const { gain, won } = atlasTourChange(scene, played);
    return { title: `${gain < 0 ? 'It takes longer' : gain > 0 ? 'Quicker than mine' : 'Your plan is as good as mine'}: ${won === null ? 'the days would not be enough for the final' : `the final on day ${won}`}.`, blocks: [{ kind: 'log', rows }, askText(`${stop === '' ? '' : `${stop}${/[.!?]$/.test(stop) ? '' : '.'} `}Played with average luck; after it I go on in my own way.`), ...(offers.length > 0 ? [askText(offers.length > 1 ? 'Your first step, and mine:' : 'Your first step:'), askDo(offers)] : [])], offers, next };
  }
  let said: AskOutcome;
  if (nights === 0) said = askOutcome(atlasImagine(scene, played.reduce<KernelState>((at, move) => (move === 'night' ? at : mindOnAverage(at, move)), s), anew));
  else { // the same nights with my own moves, and the difference put on the chance that is on the screen
    const y = kernelCopy(s);
    for (let n = 0; n < nights; n++) { for (let k = 0; k < 30; k++) { const then = atlasBest(y, atlasStakes(y, scene.stake).bet, n === 0 ? undefined : 0, undefined, undefined, scene.aim), move = n === 0 && best?.t === 'decide' && atlasAsked(y) && !(then && atlasBeforeAll.has(then.t)) ? best : then; if (!move) break; for (const one of move.t === 'sell' ? atlasSales(y) : [move]) kernelExpect(y, 0, one, spread); } askSleep(y, scene.level ?? 'medium'); }
    const is = askOutcome(scene.foresee(x, MIND_STEADY, true)), was = askOutcome(scene.foresee(y, MIND_STEADY, true)), now = askOutcome(scene.ahead), by = (i: number): number => now.last[i] + is.last[i] - was.last[i];
    said = { chance: now.chance === null ? null : Math.max(0, Math.min(1, now.chance + is.chance! - was.chance!)), end: [now.end[0] + is.end[0] - was.end[0], now.end[1] + is.end[1] - was.end[1]], last: [by(0), by(1), by(2)] };
  }
  const gain = c.own ? (said.end[0] - scene.ahead.end[0]) / Math.max(1, scene.ahead.end[0]) : said.chance! - scene.ahead.chance!, much = c.own ? 0.02 : ATLAS_NOTABLE;
  return {
    title: `${gain < -much ? 'It costs you something' : gain > much ? 'Better than mine' : 'Your plan is as good as mine'}: ${askMoved(c, said)}.`,
    blocks: [{ kind: 'log', rows }, askText(`${stop === '' ? '' : `${stop}${/[.!?]$/.test(stop) ? '' : '.'} `}Played with average luck, against what I would do in the same time.`), ...(offers.length > 0 ? [askText(offers.length > 1 ? 'Your first step, and mine:' : 'Your first step:'), askDo(offers)] : [])],
    offers, next
  };
}

/** Ways to play in general: travelling or staying, trading, regions, sites. */
function askSayStyle(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, words = ` ${r.words} `, here = s.sides[0].region, next = ['Which plan is best?', 'What should I do now?', 'Should I take more risks?'];
  const roams = / (travel\w*|trips?|roam\w*|mov(e|ing) around|around|explor\w+|visit\w*|everywhere|stay\w*|camp\w*|one (place|region|spot|state)|settle\w*|park\w*) /.test(words), other = / (trad\w+|goods|sell\w*|craft\w*|markets?|regions?|hold\w*|own\w*|control\w*|territor\w+|work\w*|wages?) /.test(words) && / (challenges?|sites?|trad\w+|goods|regions?|bet\w*|work\w*|wages?) /.test(words);
  if (roams && !other && atlasOpen(s, here).length > 0) {
    const said = askRanked(c, [{ name: 'Move when it pays', said: askOutcome(scene.ahead) }, { name: `Stay in ${atlasRegionName(s, here)} until nothing is open`, said: askOutcome(scene.foresee(s, { ...MIND_STEADY, home: here })) }], name => `${name} ${c.own ? 'brings most' : 'wins most often'}`, askRanking(c));
    return { ...said, blocks: [...said.blocks, askText('A trip costs a fare and an action, but every region has four sites that open again only when the season turns. Leave when what is left here pays less than what waits elsewhere.')], next };
  }
  return askSayWays(c, r);
}

/** What brings most, one way of earning beside the other. */
/** The one way of playing somebody speaks of: "can I win by trading alone?" Empty when there is none, or more than one. */
function askWayNamed(words: string): string {
  const ways = ([['trade', / (trad\w+|buying and selling|merchant) /], ['craft', / (craft\w*|making (things|stuff|goods)|workshop) /], ['work', / (work|working|wages?|jobs?) /], ['land', / (regions?|states?|territor\w+|land) /], ['easy', / (easy|easiest|safe|safest|simple|low risk) /]] as const).filter(([, says]) => says.test(words));
  return ways.length === 1 && / (only|just|alone|all|always|purely|solely|nothing but|by|focus\w*|concentrat\w+|rely\w*|win with|live (on|off)) /.test(words) ? ways[0][0] : '';
}
/** Easy, medium and hard sites that are open now, by what an attempt brings on average. */
function askByHardness(c: AskTable): { readonly title: string; readonly rows: AtlasRow[] } | null {
  const { s, bet } = c, t = s.rules.tables, points = s.rules.goal === 'challenges', names = ['Easy sites', 'Medium sites', 'Hard sites'];
  const groups = [1, 2, 3].map((hard, i) => { const offers = t.sites.flatMap((site, k) => (site.difficulty === hard && !s.sides[0].closed[k] && atlasRegionKnown(t.regions[site.region]) ? [atlasOffer(s, k, bet)] : [])), mean = (f: (offer: AtlasOffer) => number): number => atlasSum(offers.map(f)) / Math.max(1, offers.length); return { name: names[i], open: offers.length, chance: mean(o => o.chance), brings: mean(o => (points ? o.chance * atlasPoints(s, o.site) : o.worth)) }; }).filter(x => x.open > 0);
  if (groups.length < 2 || groups[0].name !== names[0]) return null;
  const [easy] = groups, top = [...groups].sort((a, b) => b.brings - a.brings)[0], show = (n: number): string => (points ? `${atlasTenths(n)} points` : atlasPlus(n));
  return { title: top === easy ? `Easy sites bring most for an attempt now: ${show(easy.brings)}.` : `Not only easy ones: ${top.name.toLowerCase()} bring ${show(top.brings)} an attempt, easy ones ${show(easy.brings)}.`, rows: groups.map(x => askRow(x.name, `${atlasMany(x.open, 'site')} open, ${atlasPercent(x.chance)} on average: ${show(x.brings)} an attempt`)) };
}
export function askSayWays(c: AskTable, r: AskRequest = ASK_NO_REQUEST): AskSaid {
  const { s, scene, bet } = c, here = s.sides[0].region, next = ['What should I do now?', 'Which plan is best?', 'What is worth making?'];
  const paying = atlasChoices(s, bet, scene.rival), site = paying.find(x => x.move.t === 'challenge'), trip = paying.find(x => x.move.t === 'travel'), craft = atlasRecipes(s, '').map(x => x.rate).reduce((a, b) => Math.max(a, b), 0), find = askMapped(s).filter(i => i !== here).map(i => kernelMeanFind(s, 0, i)).reduce((a, b) => Math.max(a, b), 0);
  const each = (n: number): string => `about ${atlasPlus(n)} for each action`, lands = s.rules.goal === 'regions', rates = [site?.rate ?? 0, trip?.rate ?? 0];
  const rows = [
    askRow('Sites here', site ? `${each(site.rate)} at the best one` : 'none is open for you now'), askRow('A trip to new sites', trip && trip.move.t === 'travel' ? `${each(trip.rate)}, fare included, to ${atlasRegionName(s, trip.move.to)}` : 'costs more than it brings now'),
    askRow('Trading', `goods found on a trip sell for up to ${atlasCash(find)}; goods you buy cost more than they bring`), askRow('Making things', craft > 0 ? `${each(craft)} at best` : 'pays nothing right now'),
    askRow('Regions', lands ? 'decide this match: the side that holds more wins' : s.rules.contest ? `pay their holder every night, ${atlasCash(kernelRise(s.rules, s.rules.contest.income, s.chapter))} now` : 'pay nothing by themselves in this match'), askRow('Wages', `${atlasPlus(V101_WORK_WAGE)} for each action`)
  ];
  const most = Math.max(...rates, 0), named = askWayNamed(` ${r.words} `), hard = named === 'easy' ? askByHardness(c) : null;
  if (hard) return { title: hard.title, blocks: [askFacts(hard.rows), askText(`An easy site fails less often, but it pays less. What counts is what an attempt brings on average, and the number of attempts you get out of a day.`)], next };
  const only = named === 'trade' ? `Trading alone does not carry a match: goods you buy cost more than they bring.` : named === 'craft' && !lands ? (craft > most ? `Making things pays best right now: ${each(craft)}.` : `Making things alone brings less: ${craft > 0 ? each(craft) : 'nothing right now'}, and sites ${each(most)}.`) : named === 'work' ? `Work alone brings ${atlasPlus(V101_WORK_WAGE)} for each action, and sites ${each(most)}.` : named === 'land' && !lands ? (s.rules.contest ? 'Regions pay every night, but the money for them comes from sites.' : `Regions alone win nothing here: ${askCounts(c)}.`) : '';
  if (only !== '') return { title: only, blocks: [askFacts(rows), askText(`These are today's numbers for ${s.sides[0].who.name}, on average. The best plan mixes them: whatever brings most at the moment.`)], next };
  return { title: lands ? 'Hold regions, and win sites to pay for them.' : `${rates[0] >= rates[1] ? 'Sites' : 'New sites'} bring most: ${each(Math.max(...rates, 0))}.`, blocks: [askFacts(rows), askText(`These are today's numbers for ${s.sides[0].who.name}, on average${s.rules.contest ? ', and they count what a move changes on the map' : ''}.`)], next };
}

// ---- And then? -------------------------------------------------------------------------------------------------------

export const askByDay = (steps: ReturnType<typeof atlasSteps>['steps']): string[] => [...new Set(steps.map(step => step.when))].map(when => `${when}: ${steps.filter(step => step.when === when).map(step => (step.detail ? `${step.title} (${step.detail})` : step.title)).join(', ')}`);

export function askSayPlan(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, alone, foe } = c, { ahead } = scene, count = ahead.ahead.length - 1, days = r.days ?? (r.day !== null && r.day > s.day ? r.day - s.day : r.about === 'amount' ? 99 : 5);
  if (r.about === 'last') return askSayLastDay(c);
  if (r.about === 'stop') return askSayUntil(c);
  if (r.about === 'today') return askSayToday(c);
  if (r.about === 'odds') return askSayPlanOdds(c, r);
  if (r.about === 'without' && r.region === null) { const names = [...new Set([s.rules.tables.regions.indexOf('TAS'), s.sides[0].region, s.sides[1].region])].filter(i => i >= 0).slice(0, 2).map(i => atlasRegionName(s, i)); return { title: 'Which region do you want to leave out?', blocks: [askText('Name it, and I work out the plan without it, and what that costs you.')], next: [...names.map(name => `What is the plan without ${name}?`), 'What is the plan for the next five days?'] }; }
  if (r.about === 'without' && r.region !== null) return askSayWithout(c, r.region, Math.min(5, days), r.words);
  if (r.about === '' && r.region !== null && ASK_ENDS_IN.test(` ${r.words} `) && scene.wait === '' && s.over === null && !scene.aim?.tour) return askEndingIn(c, r.region, Math.min(5, days));
  // "In five days" is five nights away; "the next five days" begin today.
  const at = Math.max(0, Math.min(count, r.about === 'amount' ? days : days - 1)), day = s.day + at, lead = ahead.ahead[at], sides = ahead.sides[at], last = at >= count;
  const outlook = !lead || !sides ? [] : [askFacts([askRow('You', `likely ${atlasAbout(s, sides[0])}${last && ahead.own && !c.own ? `, mostly ${atlasBetween(s, ahead.own, false)}` : ''}`), c.own ? null : askRow(foe, `likely ${atlasAbout(s, sides[1])}`), askRow(c.own ? 'Range' : 'Your lead', `${c.own ? '' : `likely ${atlasAbout(s, lead[1], true)}, `}8 in 10 ${atlasBetween(s, lead, !c.own)}`)])];
  const its = !alone && (ASK_ITS.test(` ${r.words} `) || r.who === foe) && !/ (i|me|my|we|us|our) /.test(` ${r.words} `); // "how much will he have at the end?"
  if (r.about === 'amount' && sides) return { title: `${its ? `${foe}: about` : 'About'} ${atlasAbout(s, sides[its ? 1 : 0])} at the end of day ${day}.`, blocks: [...outlook, askText(`${last ? 'That is the last day of the match. ' : ''}${its ? `${foe} has` : 'You have'} ${atlasValue(s, Math.floor(ahead.now[its ? 1 : 0]))} now. This is a forecast with average luck, played on as well as so far.`)], next: ['What is the plan for the next five days?', 'Which plan is best?', 'What should I do now?'] };
  const { steps, brings, lasting, until } = atlasStepsOf(scene, Math.min(5, at + 1), 40), money = askCountsMoney(s), byDay = askByDay(steps);
  const way = scene.wait === '' && !s.over ? steps.slice(0, 3).map(step => askLower(step.title)).filter((_, i, all) => all.slice(0, i + 1).join(', then ').length < 75) : [];
  const wins = r.about === 'win' ? [askText(askGoal(c)), ...(alone ? [] : [askText(askStanding(c))])] : [];
  return {
    title: r.about === 'win' ? `Finish with more ${atlasGoalWords(s)} than ${alone ? 'you have now' : foe}${way.length > 0 ? `: ${way.join(', then ')}` : ''}.` : `The plan until day ${until}${Math.round(brings) !== 0 ? `: ${atlasValue(s, money ? Math.round(brings / 10) * 10 : brings, true)} on average` : ''}.`,
    blocks: [...wins, ...(r.about === 'win' && byDay.length > 0 ? [askHead('How I would go on')] : []), ...(byDay.length > 0 ? [{ kind: 'log' as const, rows: byDay }] : []), ...(outlook.length > 0 ? [askHead(last ? 'The likely finish' : `The outlook for the end of day ${day}`), ...outlook] : []), askText(`${money && lasting > 0 ? `${atlasCash(lasting)} of it goes into ${s.rules.contest ? 'regions and businesses' : 'businesses'} that pay every night. ` : ''}The plan is worked out again after every move: a site that fails or a lucky find changes it.`)],
    next: ['Which plan is best?', 'What should I do now?', alone ? 'Where did my money go?' : 'How can I recover?']
  };
}

/** The same plan with one region left out. */
function askSayWithout(c: AskTable, avoid: number, days: number, words: string): AskSaid {
  const { s, scene } = c, style = { ...MIND_STEADY, avoid }, { steps, today } = atlasPlanned(scene, days, 40, { style }), first = scene.wait === '' ? today[0] : undefined, button = first ? [askButton(c, first.move.t === 'sell' ? { t: 'sell', good: 0, units: 1 } : first.move)] : [], said = askOutcome(scene.foresee(s, style)), name = atlasRegionName(s, avoid), rows = askByDay(steps), stands = s.sides[0].region === avoid, open = atlasOpen(s, avoid).length, cost = c.own ? (scene.ahead.end[0] - said.end[0]) / Math.max(1, scene.ahead.end[0]) : scene.ahead.chance! - said.chance!;
  const missed = / (miss|missing|lose|losing|cost|costs|matters?|give up|giving up) /.test(` ${words} `); // "if I leave it out, what am I missing?"
  return { title: `${missed ? `${cost > 0.02 ? 'A real cost' : 'You miss little'}: without` : first ? `${first.title} next: without` : 'Without'} ${name} ${askMoved(c, said)}.`, offers: button, blocks: [...(button.length > 0 ? [askDo(button)] : []), ...(stands ? [askText(`You are in ${name} now. This plan leaves it and does not come back.`)] : []), ...(rows.length > 0 ? [{ kind: 'log' as const, rows }] : []), askText(cost > 0.02 ? `That is a real cost: ${atlasMany(open, 'site')} ${open === 1 ? 'is' : 'are'} open for you in ${name}, and they pay well now.` : 'It costs little: there are seven other regions with four sites each.')], next: ['What is the plan for the next five days?', 'Which plan is best?', 'What should I do now?'] };
}

/** What is different on the last day. */
function askSayLastDay(c: AskTable): AskSaid {
  const { s, scene, best } = c, last = s.rules.totalDays - 1, today = s.day >= last, { goal } = s.rules, debt = kernelDebt(s.sides[0]), counts = askCountsMoney(s), button = today && best && scene.wait === '' ? [askButton(c, best)] : [], loans = counts && debt > 0;
  const what = goal === 'money' ? `use every action, and sell everything${loans ? ' and pay back your loans' : ''} at the end` : goal === 'netWorth' ? `use every action${loans ? ', and pay back your loans' : ''}` : goal === 'challenges' ? 'use every action on a site' : 'put what you have into regions';
  return {
    title: `${today ? 'This is the last day' : `Day ${last} is the last one`}: ${what}.`,
    blocks: [
      askFacts([
        askRow('Actions', 'what you do not use is lost'), askRow('Goods', goal === 'money' ? 'do not count, only the cash they bring' : goal === 'netWorth' ? 'count at their market price, so selling changes little' : 'only help when you need their money for a last stake'),
        askRow('Trips', 'only with an action left after them; where you stand at the end does not matter'), loans ? askRow('Loans', `you owe ${atlasCash(debt)}, and the last night charges interest once more`) : null,
        s.rules.contest && counts ? askRow('Regions and businesses', 'pay once more in the last night') : s.rules.assets && counts ? askRow('Businesses', 'pay once more in the last night') : null,
        goal === 'regions' ? askRow('Regions', atlasByInfluence(s) ? `a lead of ${s.rules.contest!.lead} in influence holds a region; ${c.foe} plays its last turn after yours` : 'the larger stake holds a region, and nobody can answer a stake after the last evening') : askRow('Sites', 'an attempt is still right when it is worth more than nothing on average')
      ]), ...(button.length > 0 ? [askText('This comes first now:'), askDo(button)] : today ? [] : [askText(`Until then ${last - s.day === 1 ? 'one more day is' : `${last - s.day} more days are`} left to earn.`)])
    ],
    offers: button, next: ['What should I do now?', 'Do my goods still count at the end?', c.alone ? 'How do I win?' : 'Who wins if we are equal?']
  };
}

interface AskWay { name: string; said: AskOutcome; moves?: readonly KernelMove[] }
/** The three best of the ways to get back into the match, the risky ones included. */
export function askWaysBack(c: AskTable, r: AskRequest): { readonly ways: AskWay[]; readonly loan: AskTrial | null } {
  const { s, scene } = c, here = s.sides[0].region, loan = s.sides[0].cash < 300 && s.sides[0].loans.length === 0 ? askTrial(c, { ...r, about: 'borrow' }) : null; // almost broke: a loan is the risky way back
  const ways: AskWay[] = [
    { name: 'Move when it pays', said: askOutcome(scene.ahead) },
    { name: 'Bigger stakes', said: askOutcome(scene.foresee(s, ASK_BOLD)) },
    { name: 'More actions a day', said: askOutcome(scene.foresee(s, { ...MIND_STEADY, extra: 0.8 })) },
    ...(loan?.said ? [{ name: `Borrow ${atlasCash(LOAN_AMOUNT)} first`, said: loan.said, moves: loan.moves }] : []),
    ...(atlasOpen(s, here).length > 0 ? [{ name: `Finish ${atlasRegionName(s, here)} first`, said: askOutcome(scene.foresee(s, { ...MIND_STEADY, home: here })) }] : []),
    { name: 'Small stakes only', said: askOutcome(scene.foresee(s, ASK_SHY)) }
  ];
  const rank = (x: AskOutcome): number => (c.own ? x.end[0] : x.chance!);
  return { ways: ways.filter((way, i) => ways.findIndex(x => askSame(x.said, way.said)) === i).sort((a, b) => rank(b.said) - rank(a.said)).slice(0, 3), loan };
}
/** Ways to get back into the match, the risky ones included. */
export function askSayRecover(c: AskTable, r: AskRequest): AskSaid {
  if (r.about === 'risk') return askSayRisk(c, r);
  const { s, scene } = c, { ways: top, loan } = askWaysBack(c, r), said = askRanked(c, top, name => `Your best way back is "${name}"`, loan?.said ? `Bigger stakes and extra actions win more and lose more. A loan costs ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} every night: pay it back as soon as you have twice its price.` : 'Bigger stakes and extra actions win more and lose more: they help most when you are far behind. Small stakes help when you are ahead.');
  const now = scene.ahead.chance ?? 0, best = top[0].said.chance ?? 0, lead = atlasLead(s, scene.rival), lands = s.rules.goal === 'regions' ? askSayRegion(c, { ...r, about: 'take', region: null }) : null; // regions decide such a match: how to get more of them
  const title = c.own ? said.title : best - now >= 0.02 ? `"${top[0].name}" helps most: from ${atlasChance(now)} to ${atlasChance(best)}.` : now >= 0.5 ? `You are the favourite: ${atlasChance(now)} to win.` : lands?.offers?.length ? `Take regions, ${lands.title.replace(/ next\.$/, ' first.')}` : `No plan changes much: your win chance is ${atlasChance(now)}.`;
  const days = s.rules.totalDays - s.day, first = c.best && scene.wait === '' && !lands?.offers?.length ? askFirst(c) : [], begin = [askText(`${!c.alone && lead < 0 && !scene.aim ? `You are ${atlasValue(s, Math.round(-lead))} behind with ${atlasMany(days, 'day')} left${askPace(s, -lead, days, c.foe)}. ` : ''}${first.length > 0 ? 'Begin with this:' : ''}`.trim()), ...(first.length > 0 ? [askDo(first)] : [])].filter(block => block.kind !== 'text' || block.text !== '');
  return { ...said, title, blocks: [...begin, ...said.blocks, ...(lands ? lands.blocks : [])], offers: [...first, ...(said.offers ?? []), ...(lands?.offers ?? [])], next: ['What should I do now?', c.own ? 'Where did my money go?' : lead === 0 ? 'Am I winning?' : `Why am I ${lead > 0 ? 'ahead' : 'behind'}?`, 'Should I take more risks?'] };
}
export const ASK_BOLD: MindStyle = { ...MIND_STEADY, nerve: 1.8, low: 0.35, high: 0.75 }, ASK_SHY: MindStyle = { ...MIND_STEADY, low: 0.1, high: 0.1, cap: 200 };

/** Two ways to go on that come to the same moves, such as "bigger stakes" where the stake limit is reached anyway. */
const askSame = (a: AskOutcome, b: AskOutcome): boolean => Math.abs(a.last[1] - b.last[1]) < 0.5 && Math.abs(a.end[0] - b.end[0]) < 0.5;

/** Bolder or more careful: the same plan with other stakes. */
export function askSayRisk(c: AskTable, r: AskRequest = ASK_NO_REQUEST): AskSaid {
  const { s, scene } = c, rest = !c.alone && !scene.aim && s.rules.goal !== 'regions' && / (sit|sitting|stop|stopping|wait|waiting|hold|holding|coast|coasting|nothing|rest|resting|relax|defend|protect|safe) /.test(` ${r.words} `), own = askOutcome(scene.ahead), bold = askOutcome(scene.foresee(s, ASK_BOLD)), shy = askOutcome(scene.foresee(s, ASK_SHY)), rank = (x: AskOutcome): number => (c.own ? x.end[0] / Math.max(1, own.end[0]) : x.chance!), tries = askTries(scene.past, 0), small = `Stakes of ${atlasCash(ASK_SHY.cap)} at most`;
  const said = askRanked(c, [...(askSame(bold, own) ? [] : [{ name: 'Bigger stakes', said: bold }]), { name: 'The stakes I recommend', said: own }, { name: small, said: shy }], name => name, askRanking(c)), up = rank(bold) - rank(own), down = rank(shy) - rank(own);
  const what = c.own ? 'your likely finish' : 'your win chance', same = askSame(bold, own), worse = (x: number): boolean => x < -0.02;
  const usual = tries.length > 0 ? `Your stakes so far: ${atlasCash(tries.reduce((sum, x) => sum + x.stake, 0) / tries.length)} on average, at ${atlasPercent(tries.reduce((sum, x) => sum + x.chance, 0) / tries.length)}. ` : '';
  return {
    ...said, title: up > 0.02 && up >= down ? `Be bolder: ${askMoved(c, bold)}.` : down > 0.02 ? `Rather play it safer: ${askMoved(c, shy)}.` : worse(up) && worse(down) ? `Keep to the stakes I recommend: bigger and smaller ones both lower ${what}.` : worse(down) ? `${same ? 'You already play for the most a site takes' : 'Bigger stakes would hardly help'}. ${small} would cost you: ${askMoved(c, shy)}.` : worse(up) ? `Bigger stakes would cost you: ${askMoved(c, bold)}.` : `Other stakes hardly change ${what}.`,
    blocks: [...said.blocks, ...(rest ? [askText(`If you did nothing any more and only ended the days: ${askIdleSays(c)}. So keep playing, whatever the stakes.`)] : []), askText(`${usual}Bigger stakes help most when you are far behind, small ones when you are far ahead. The largest stake I would take now is ${atlasCash(c.bet)}.`)], next: ['How much should I stake?', 'What is the safest option?', 'What should I do now?']
  };
}

// ---- Loans -----------------------------------------------------------------------------------------------------------

export function askSayLoan(c: AskTable, r: AskRequest): AskSaid {
  if (c.scene.extras?.bank) return askSayBank(c, r);
  const { s, scene } = c, side = s.sides[0], night = Math.round(LOAN_AMOUNT * LOAN_INTEREST_RATE), due = atlasSum(side.loans.map(kernelLoanDue)), rate = `${Math.round(LOAN_INTEREST_RATE * 100)}%`, open = side.loans.length;
  if (r.about === 'explain') return askExplain(c, 'loan');
  if (r.about === 'invest') return askSayBorrowToBuy(c, r);
  if (r.about === 'end') return {
    title: askCountsMoney(s) ? 'What you still owe is taken off your score.' : 'Nothing happens: this match does not count money.',
    blocks: [askText(`${open > 0 ? `You owe ${atlasCash(due)} now. ` : ''}Nobody forces you to pay a loan back before the end. Until then ${open > 1 ? 'they cost' : 'each one costs'} ${atlasCash(night * Math.max(1, open))} every night: ${atlasCash(night * Math.max(1, open) * (s.rules.totalDays - s.day))} up to the end.${askCountsMoney(s) ? ` ${atlasCash(LOAN_AMOUNT)} that you owe on the last evening counts as ${atlasCash(LOAN_AMOUNT)} less.` : ''} The last night still charges interest, so pay it back on the last day if you can. A loan taken on that day costs its ${atlasCash(night)}, too.`)],
    next: ['Should I pay off my loan?', 'How much do I owe?', 'What should I do now?']
  };
  if (r.about === 'more') return {
    title: open >= MAX_ACTIVE_LOANS ? `${MAX_ACTIVE_LOANS} loans at a time is the most, and you have them.` : open === 0 ? `Up to ${MAX_ACTIVE_LOANS} loans at a time.` : `You have ${open} of ${MAX_ACTIVE_LOANS} loans: ${MAX_ACTIVE_LOANS - open} more ${MAX_ACTIVE_LOANS - open === 1 ? 'is' : 'are'} possible.`,
    blocks: [askText(`Each one brings ${atlasCash(LOAN_AMOUNT)} and costs ${atlasCash(night)} every night${open > 0 ? `; ${open === 1 ? 'yours costs' : 'yours cost'} ${atlasCash(night * open)} a night now` : ''}. ${open > 0 ? 'I would pay one back before taking another.' : 'One is enough to get back into play.'}`)], next: ['Should I pay off my loan?', 'How much do I owe?', 'What should I do now?']
  };
  if (r.about === 'owe' || (r.about === 'repay' && open === 0)) {
    const nights = r.days !== null ? Math.min(r.days, s.rules.totalDays - s.day) : 0, later = (n: number, loans: number): AtlasRow => askRow(`After ${atlasMany(n, 'night')}`, `${atlasCash(night * loans * n)} of interest paid from your cash, and still ${atlasCash(LOAN_AMOUNT * loans)} to pay back`);
    if (open === 0) return { title: side.otherDebt > 0 ? `You owe ${atlasCash(side.otherDebt)}.` : nights > 0 ? `You owe nothing now. After ${atlasMany(nights, 'night')} a loan would have cost ${atlasCash(night * nights)}.` : 'You owe nothing.', blocks: [askText(`You could borrow ${atlasCash(LOAN_AMOUNT)} at any time. It costs ${atlasCash(night)} every night until you pay it back: whole, with one press and without an action.`), ...(nights > 0 ? [askFacts([later(nights, 1)])] : [])], next: ['Should I take a loan?', 'What should I do now?', 'Am I winning?'] };
    const rows = side.loans.map((loan, i) => atlasMoveRow(s, scene.wait, `repay:${i}`, `Loan ${i + 1}`, `${atlasCash(kernelLoanDue(loan))} to pay it back, ${rate} of ${atlasCash(loan.principal ?? loan.amount)} a night until then`, [{ t: 'repay', loan: i }], 'Repay'));
    return { title: `You owe ${atlasCash(due)}.`, blocks: [askFacts([...rows, later(nights > 0 ? nights : Math.min(3, Math.max(1, s.rules.totalDays - s.day)), open)]), askText('What your cash cannot cover is added to the loan.')], offers: askOffers(rows), next: ['Should I pay off my loan?', 'What happens if I never pay it back?', 'What should I do now?'] };
  }
  if (r.about === 'repay') { // the adviser's own rule (mindRepay): as soon as as much again is left
    const pay = mindRepay(s, 0), price = kernelLoanDue(side.loans[kernelCheapestLoan(side)]), one = open > 1 ? 'one of them' : 'it', trial = askPlayed(c, 'Repay a loan', [pay ?? { t: 'repay', loan: kernelCheapestLoan(side) }], true), button = askButton(c, trial.moves[0]);
    const cost = open > 1 ? `They cost ${atlasCash(night * open)} every night.` : `It costs ${atlasCash(night)} every night.`, next = ['How much do I owe?', 'How do I get more money fast?', 'What should I do now?'];
    if (!trial.said) return { title: `You cannot pay ${one} back yet.`, blocks: [askText(`${trial.why} ${cost}`)], next };
    return {
      title: pay ? `Pay ${one} back now.` : `Not yet: pay ${one} back as soon as you have ${atlasCash(2 * price)}.`,
      blocks: [askText(`${r.amount !== null ? 'Only a whole loan can be paid back, not a part of it. ' : ''}${cost} ${pay ? `You would keep ${atlasCash(Math.floor(side.cash - price))} for the sites.` : `But only ${atlasCash(Math.floor(side.cash - price))} would be left for the sites, which bring more than the loan costs.`} ${askChange(c, trial)}`), askDo([button])],
      offers: [button], next
    };
  }
  const trial = askTrial(c, { ...r, about: 'borrow' })!, button = askButton(c, trial.moves[0]), advised = c.best?.t === 'borrow';
  if (!trial.said) return { title: 'You cannot borrow now.', blocks: [askText(trial.why), askText(`A loan costs ${atlasCash(night)} every night.`)], next: ['How do I get more money fast?', 'What should I do now?', 'Am I winning?'] };
  if (r.about === 'borrow' && / (tomorrow|overnight|(one|a|1) (night|day)|next (day|morning)|(right|straight) back) /.test(` ${r.words} `)) { // borrowed today, paid back tomorrow
    const fits = side.cash >= c.bet, extra = Math.min(LOAN_AMOUNT, Math.max(0, Math.max(...s.rules.tables.sites.map((_, k) => kernelStakeLimit(s, 0, k))) - side.cash));
    return {
      title: fits ? `No need: one night costs ${atlasCash(night)}, and you can stake without it.` : `Only if you stake it today: one night costs ${atlasCash(night)}.`,
      blocks: [
        askFacts([askRow('Today', `${atlasPlus(LOAN_AMOUNT)} in your hand`), askRow('Tonight', `${atlasPlus(-night)} of interest`), askRow('Tomorrow', `${atlasCash(LOAN_AMOUNT)} to pay back, ${atlasCash(LOAN_AMOUNT + night)} in all`)]),
        askText(`${fits ? `Your ${atlasCash(Math.floor(side.cash))} already cover the stakes I would make, so the loan would only lie there.` : `It pays when it lets you stake about ${atlasCash(extra)} more at good odds today, and win more than ${atlasCash(night)} with it.`} ${askChange(c, trial)}`), askDo([button])
      ],
      offers: [button], next: ['What should I do now?', 'How do I get more money fast?', 'How do loans work?']
    };
  }
  return {
    title: advised ? 'I would: it gets you back into play.' : side.cash < MINIMUM_WAGER * 2 ? 'Only to get back into play.' : 'I would not: you can stake without it.',
    blocks: [askText(`${askChange(c, trial)} That is with the loan paid back as soon as you have twice its price. ${atlasCash(LOAN_AMOUNT)} costs ${atlasCash(night)} every night, so it only pays when it lets you try sites you could not afford.`), askDo([button])],
    offers: [button], next: ['What should I do now?', 'How do I get more money fast?', 'How can I recover?']
  };
}

// ---- Somebody else at the wheel --------------------------------------------------------------------------------------

/** On the older play page, where the Co-Pilot has a window of its own with its own words. */
export function askSayHandoverOld(c: AskTable, r: AskRequest): AskSaid {
  const playing = c.scene.wait === ASK_PILOT;
  if (r.about === 'status' && !playing) return { ...askSayHandoverOld(c, { ...r, about: 'on' }), title: 'Nothing: you are playing yourself.' };
  if (r.about === 'off') return playing ? { title: 'Take back control?', blocks: [askText('The Co-Pilot stops at once, and the rest of the day is yours.'), askDo([ASK_TAKE_OVER])], offers: [ASK_TAKE_OVER], next: ['Am I winning?', 'What should I do now?'] } : { title: 'You are playing yourself.', blocks: [askText('Nobody plays for you at the moment.')], next: ['Play for me', 'What should I do now?', 'Am I winning?'] };
  if (playing) { // what it has done today, and the way back
    const day = c.scene.past.moves[c.scene.past.moves.length - 1]?.day, own = c.scene.past.moves.filter(m => m.out.seat === 0 && m.day === day);
    return { title: 'The Co-Pilot is playing for you now.', blocks: [...(own.length > 0 ? [askHead(`Your moves on day ${day}`), { kind: 'log' as const, rows: askLines(c.s, own, 'You') }] : []), askText('You can take back control at any time.'), askDo([ASK_TAKE_OVER])], offers: [ASK_TAKE_OVER], next: ['Am I winning?', 'What happened last?'] };
  }
  const open: AtlasMove = { key: 'menu:copilot', title: 'Open the Co-Pilot' };
  return { title: 'The Co-Pilot can play for you.', blocks: [askText(`The Adviser only says what to do; the Co-Pilot does it${c.s.rules.contest ? ', and in this match it plays what the Adviser recommends' : ''}. Open it, choose “Full Co-Pilot” under “Mode & Limits” and press “Start Co-Pilot”. It keeps to the limits you set, and you can take back control at any time.`), askDo([open])], offers: [open], next: ['What should I do now?', 'What is the plan for the next five days?', 'Am I winning?'] };
}
