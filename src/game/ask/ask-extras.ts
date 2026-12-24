// <imports> written by `npm run imports`: do not edit this block
import { EQUIPMENT_SHOP_REGIONS, LOAN_AMOUNT, LOAN_INTEREST_RATE, SHOP_ITEMS } from '../data/regions-challenges-goods';
import { type AtlasRow } from '../../atlas/types';
import { kernelLoanDue } from '../../kernel/play';
import { MIND_TUNE } from '../../mind/tour';
import { kernelCheapestLoan } from '../play/kernel-match';
import { atlasCash, atlasList, atlasMany } from '../play/atlas-quotes';
import { atlasMoveRow, atlasSum } from '../play/atlas-view';
import { atlasExtraBlocked, atlasExtraMove, atlasExtraPays, atlasExtraTold, atlasExtraWorth, type AtlasGear, atlasLoanTold, atlasRiskIt } from '../play/atlas-extras';
import { type AskRequest } from './ask-request';
import { askDo, askFacts, askHead, askOffers, askRow, type AskSaid, type AskTable, askText } from './ask-parts';
import { askShare } from './ask-rules';
import { dealContracts, dealOffers, dealRules } from '../windows/deal-pages';
// </imports>
// ============================================================================
// ASK: EQUIPMENT, SABOTAGE, DOUBLE OR NOTHING, THE BANK, CONTRACTS, DEALS
// ============================================================================
// What a piece of equipment or a sabotage is worth is not guessed: the one forecast looks at the match as it would stand
// after it. Pieces that another one beats in every way are left out, so a question needs a handful of forecasts.
// ============================================================================

const ASK_RULE_OFF = 'It is an optional rule, chosen before a match: in the setup under “Adjust the rules”.';

/** The pieces worth a look: of the same kind only the cheapest for its effect, and a stronger one where money allows it. */
export function askGearToWeigh(gear: readonly AtlasGear[], cash: number): readonly AtlasGear[] {
  const effect = (one: AtlasGear): Readonly<Record<string, number>> => { const item = SHOP_ITEMS.find(x => x.id === one.id)?.effects as { travelDiscount?: number; xpBonus?: number; challengeBonus?: Record<string, number> } | undefined; return { fares: item?.travelDiscount ?? 0, xp: item?.xpBonus ?? 0, ...(item?.challengeBonus ?? {}) }; };
  const open = gear.filter(one => one.works && !one.own).map(one => ({ one, does: effect(one) })), beats = (a: typeof open[number], b: typeof open[number]): boolean => a !== b && a.one.price <= b.one.price && Object.entries(b.does).every(([kind, much]) => (a.does[kind] ?? 0) >= much);
  const kept = open.filter(b => !open.some(a => beats(a, b))), rate = (x: typeof open[number]): number => Object.values(x.does).reduce((sum, much) => sum + much, 0) / x.one.price;
  return kept.filter(x => x.one.price <= Math.max(cash, 2000)).sort((a, b) => rate(b) - rate(a)).slice(0, 7).map(x => x.one);
}

/** "Which equipment is worth buying?" */
export function askSayGear(c: AskTable): AskSaid {
  const { s, scene, alone } = c, { extras, aim, wait } = scene, gear = extras?.gear ?? null, next = ['What should I do now?', 'Which plan is best?', alone ? 'How do I win?' : 'Am I winning?'];
  if (!gear) return { title: 'Equipment is not part of this match.', blocks: [askText(`Each piece would help your moves for the rest of a match: lower fares, better odds, more experience. ${ASK_RULE_OFF}`)], next };
  const own = gear.filter(one => one.own), yours = own.length > 0 ? [askFacts(own.map(one => askRow(one.name, one.does)))] : [], rule = `A piece is bought once, in New South Wales or Victoria${s.rules.limited && extras!.takes.gear > 0 ? `, takes ${atlasMany(extras!.takes.gear, 'action')}` : ''} and works until the end. ${s.rules.goal === 'netWorth' ? 'Net worth counts, so its price is not lost.' : 'Its price does not come back.'}`;
  if (s.over) return { title: own.length > 0 ? `You owned ${atlasList(own.map(one => one.name))}.` : 'You bought no equipment.', blocks: [...yours, askText(rule)], next: [] };
  if (aim?.tour) return { title: 'None, in this race.', blocks: [askText('Stamps and the final decide it within a few days. A piece costs the money and the action that a stamp would need.'), ...yours], next };
  const cash = Math.floor(s.sides[0].cash), here = EQUIPMENT_SHOP_REGIONS.includes(s.rules.tables.regions[s.sides[0].region]);
  const weighed = askGearToWeigh(gear, cash).flatMap(one => { const worth = atlasExtraWorth(scene, `gear:${one.id}`); return worth ? [{ one, worth, pays: atlasExtraPays(s, worth) }] : []; }).sort((a, b) => (b.worth.chance ?? 0) - (a.worth.chance ?? 0) || b.worth.end - a.worth.end), best = weighed[0];
  if (!best) return { title: own.length > 0 ? 'You own everything that would help.' : 'There is nothing to compare.', blocks: [...yours, askText(rule)], next };
  const buys = best.pays && here && wait === '' ? [atlasExtraMove(scene, `gear:${best.one.id}`, `Buy ${best.one.name}`, atlasCash(best.one.price))] : [], short = cash < best.one.price;
  const rows = weighed.map(({ one, worth }) => askRow(`${one.name}, ${atlasCash(one.price)}`, `${one.does}: ${atlasExtraTold(s, worth)}`));
  return {
    title: !best.pays ? 'None of them earns its price.' : `${best.one.name}: ${atlasExtraTold(s, best.worth)}.`,
    blocks: [
      askText(!best.pays ? `The best of them would be ${best.one.name} for ${atlasCash(best.one.price)}: ${atlasExtraTold(s, best.worth)}.` : `${best.one.does}, for ${atlasCash(best.one.price)}.${short ? ` You are ${atlasCash(best.one.price - cash)} short of it.` : here ? '' : ' You can buy it as soon as your way leads through New South Wales or Victoria; a trip only for that is not counted here.'}`),
      ...(buys.length > 0 ? [askDo(buys)] : []), askHead('Compared'), askFacts(rows), ...(yours.length > 0 ? [askHead('Yours'), ...yours] : []), askText(rule)
    ],
    offers: buys, next
  };
}

/** "Which sabotage is worth its price?" */
export function askSaySlow(c: AskTable): AskSaid {
  const { s, scene, alone, foe } = c, { extras, wait } = scene, harm = extras?.harm ?? null, next = [alone ? 'How do I win?' : `What will ${foe} do next?`, 'What should I do now?', 'Which plan is best?'], suffered = extras?.suffered ?? [], onYou = suffered.length > 0 ? [askHead('On you now'), askFacts(suffered.map(one => askRow(one.name, one.does.replace(/^./, letter => letter.toUpperCase()))))] : [];
  if (alone) return { title: 'There is nobody to slow down: you play alone.', blocks: [], next };
  if (!harm) return { title: 'Sabotage is not part of this match.', blocks: [askText(`Where it is, both sides can pay to slow the other one down for a turn or two. ${scene.aim ? 'It works in matches of one against one, not in this kind of match.' : ASK_RULE_OFF}`), ...onYou], next };
  const { chance } = harm[0], rule = `It hits ${foe}’s next turn, the longer ones also the turn after it, and then wears off.${s.rules.limited && extras!.takes.harm > 0 ? ` It takes ${atlasMany(extras!.takes.harm, 'action')}.` : ''} ${chance < 1 ? `It works ${askShare(chance)} of the time now: the standing somebody has in a region protects them there.` : `Nothing protects against it, and ${foe} can do the same to you.`}`;
  if (s.over) return { title: 'Sabotage was allowed in this match.', blocks: [askText(rule)], next: [] };
  const weighed = harm.filter(one => one.left === 0).flatMap(one => { const worth = atlasExtraWorth(scene, `harm:${one.id}`); return worth ? [{ one, worth, pays: atlasExtraPays(s, worth) }] : []; }).sort((a, b) => (b.worth.chance ?? 0) - (a.worth.chance ?? 0) || b.worth.end - a.worth.end), best = weighed[0], works = harm.filter(one => one.left > 0);
  const buys = best?.pays && wait === '' ? [atlasExtraMove(scene, `harm:${best.one.id}`, best.one.name, atlasCash(best.one.price))] : [];
  return {
    title: !best ? 'All of them work already.' : best.pays ? `${best.one.name}: ${atlasExtraTold(s, best.worth)}.` : 'None of them is worth its price now.',
    blocks: [
      ...(best ? [askText(best.pays ? `${best.one.does.replace(/^./, letter => letter.toUpperCase())} for ${foe}, for ${atlasCash(best.one.price)}.` : `The money does more in your own hands. The best of them, ${best.one.name} for ${atlasCash(best.one.price)}: ${atlasExtraTold(s, best.worth)}.`)] : []),
      ...(buys.length > 0 ? [askDo(buys)] : []), ...(works.length > 0 ? [askText(`${atlasList(works.map(one => one.name))} ${works.length === 1 ? 'works' : 'work'} on ${foe} now.`)] : []),
      ...(weighed.length > 0 ? [askHead('Compared'), askFacts(weighed.map(({ one, worth }) => askRow(`${one.name}, ${atlasCash(one.price)}`, `${one.does}: ${atlasExtraTold(s, worth)}`)))] : []), ...onYou, askText(rule)
    ],
    offers: buys, next
  };
}

/** Questions about loans in a match with a bank: what each loan costs, whether to take one, and which to pay back first. */
export function askSayBank(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene } = c, { extras, wait } = scene, bank = extras!.bank!, side = s.sides[0], cash = Math.floor(side.cash), usual = atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE), owed = [...bank.owed].sort((a, b) => b.night / b.amount - a.night / a.amount);
  const rule = `The bank takes a loan back by itself when its days are over. The ordinary loan runs until you pay it back and costs ${usual} a night.${bank.credit === '' ? '' : ` ${bank.credit}`}`, sum = atlasSum(bank.owed.map(loan => loan.owes)) + atlasSum(side.loans.map(kernelLoanDue));
  if (s.over) return { title: sum > 0 ? `You owed ${atlasCash(sum)} at the end.` : 'You owed nothing at the end.', blocks: [askText(rule)], next: [] };
  const rows: AtlasRow[] = [
    ...side.loans.map((loan, i) => atlasMoveRow(s, wait, `repay:${i}`, 'Ordinary loan', `${atlasCash(kernelLoanDue(loan))} to pay back. ${usual} interest a night, without an end.`, [{ t: 'repay', loan: i }], 'Repay')),
    ...owed.map(loan => askRow(loan.name, atlasLoanTold(s, loan), atlasExtraMove(scene, `pay:${loan.id}`, `Pay ${atlasCash(loan.now)}`)))
  ];
  if (sum > 0 && r.about !== 'borrow' && r.about !== 'more' && r.about !== 'explain') {
    const dear = side.loans.length > 0, price = dear ? kernelLoanDue(side.loans[kernelCheapestLoan(side)]) : owed[0].now, name = dear ? 'the ordinary loan' : owed[0].name, rich = cash >= 2 * price;
    return {
      title: r.about === 'owe' ? `You owe ${atlasCash(sum)}.` : rich ? `Pay ${name} back now.` : `Not yet: pay ${name} back as soon as you have ${atlasCash(2 * price)}.`,
      blocks: [askText(r.about === 'owe' ? rule : rich ? 'You keep enough for your stakes, and every night it costs you interest for nothing.' : 'What would be left is too little for good stakes, and they bring more than the interest costs.'), askFacts(rows), ...(r.about === 'owe' ? [] : [askText(rule)])],
      offers: askOffers(rows), next: ['Which loan is worth taking?', 'How do I get more money fast?', 'What should I do now?']
    };
  }
  if (sum === 0 && ['owe', 'repay', 'end'].includes(r.about)) return { title: 'You owe nothing.', blocks: [askText(`The bank lends from ${atlasCash(bank.offers[0].amount)} on, for ${atlasCash(bank.offers[0].night)} a night. ${rule}`)], next: ['Which loan is worth taking?', 'How do I get more money fast?', 'What should I do now?'] };
  const poor = cash < MIND_TUNE.broke, open = bank.offers.filter(loan => atlasExtraBlocked({ s, wait: '', extras }, `loan:${loan.id}`) === undefined);
  const weighed = open.flatMap(loan => { const worth = atlasExtraWorth(scene, `loan:${loan.id}`); return worth ? [{ loan, worth, pays: poor || atlasExtraPays(s, worth) }] : []; }).sort((a, b) => (b.worth.chance ?? 0) - (a.worth.chance ?? 0) || b.worth.end - a.worth.end), best = weighed[0];
  const buys = best?.pays && wait === '' ? [atlasExtraMove(scene, `loan:${best.loan.id}`, `Borrow ${atlasCash(best.loan.amount)}`, best.loan.name)] : [], full = bank.owed.length >= bank.most;
  return {
    title: full ? `You have ${atlasMany(bank.owed.length, 'loan')} of the bank, and more are not allowed.` : best?.pays ? `${best.loan.name}${poor ? ': it gets you back into play.' : `: ${atlasExtraTold(s, best.worth)}.`}` : 'None now: you can stake without one.',
    blocks: [
      askText(full ? 'Pay one of them back first.' : best?.pays ? `${atlasCash(best.loan.amount)} at once. ${atlasLoanTold(s, best.loan)}` : `More money helps only as long as it lets you stake more. With ${atlasCash(cash)} in hand ${(best?.worth.end ?? 0) > 0 ? 'that brings hardly more than the interest costs' : 'the interest costs more than that brings'}.`),
      ...(buys.length > 0 ? [askDo(buys)] : []), ...(rows.length > 0 ? [askHead('You owe'), askFacts(rows)] : []), askHead('What the bank lends'),
      askFacts(bank.offers.map(loan => { const said = weighed.find(one => one.loan === loan), blocked = said ? undefined : atlasExtraBlocked({ s, wait: '', extras }, `loan:${loan.id}`); return askRow(`${loan.name}, ${atlasCash(loan.amount)}`, `${atlasLoanTold(s, loan)}${said ? ` For you now: ${atlasExtraTold(s, said.worth)}.` : blocked ? ` ${blocked}.` : ''}`); })),
      askText(rule)
    ],
    offers: buys, next: [...(sum > 0 ? ['Should I pay off my loan?'] : []), 'How do I get more money fast?', 'What should I do now?', 'Which plan is best?']
  };
}

/** "Which contract is worth it?" */
export function askSayContracts(c: AskTable): AskSaid {
  const { s, scene, alone } = c, { deals } = scene, all = deals && dealRules(deals).contracts ? dealContracts(deals, scene) : null, next = ['What should I do now?', alone ? 'How do I win?' : 'Am I winning?', 'Which plan is best?'];
  const what = 'A region asks for goods, cash or nights spent there, and pays when everything is done.', open = askDo([{ key: 'menu:contracts', title: 'Open the contracts' }]);
  if (!all) return { title: 'There are no contracts in this match.', blocks: [askText(`${what} ${s.rules.contest ? 'Contested matches do without them.' : ASK_RULE_OFF}`)], next };
  const of = (state: string): typeof all => all.filter(one => one.state === state), running = of('running'), offered = of('open'), best = offered.find(one => one.good), past = of('past');
  if (s.over) return { title: past.length > 0 ? `You had ${atlasMany(past.length, 'contract')}.` : 'You had no contract.', blocks: past.length > 0 ? [askFacts(past.map(one => askRow(one.title, one.next)))] : [askText(what)], next: [] };
  const row = (one: typeof all[number]): AtlasRow => askRow(one.title, `${one.asks}. Pays ${one.pays}. ${one.worth}`.trim());
  if (running.length > 0) return { title: running.length === 1 ? `“${running[0].title}”: ${running[0].so.replace(/^./, letter => letter.toLowerCase())}.` : `${atlasMany(running.length, 'contract')} are running.`, blocks: [askFacts(running.map(one => askRow(one.title, `${one.so}, until the end of day ${one.until}. ${one.next}`, one.moves[0]))), open, ...(best ? [askHead('Worth accepting, too'), askFacts([row(best)])] : [])], next };
  return {
    title: best ? `“${best.title}” is worth it.` : offered.length > 0 ? 'None of them brings more than an ordinary day.' : 'No region has one for you today.',
    blocks: [askText(best ? `${best.asks}. It pays ${best.pays}. ${best.worth}` : what), open, ...(offered.length > (best ? 1 : 0) ? [askHead(best ? 'The others' : 'On offer'), askFacts(offered.filter(one => one !== best).slice(0, 4).map(row))] : [])], next
  };
}
/** "Can I make a deal with the rival?" Null = this match has no deals. */
export function askSayDeals(c: AskTable): AskSaid | null {
  const { s, scene, foe } = c, { deals } = scene;
  if (!deals || c.old || !dealRules(deals).offers) return null;
  const offers = dealOffers(deals, scene), waits = offers.filter(one => one.state === 'waits'), others = offers.filter(one => one.state === 'agreed' || one.state === 'sent'), next = ['What should I do now?', 'Am I winning?', 'Which plan is best?'];
  if (s.over) { const settled = offers.filter(one => one.text === 'Settled').length; return { title: settled > 0 ? `${atlasMany(settled, 'deal')} ${settled === 1 ? 'was' : 'were'} settled.` : 'No deal was settled.', blocks: [], next: [] }; }
  const rows = (list: typeof offers): AtlasRow[] => list.map(one => askRow(one.title.replace(/\.$/, ''), one.text));
  return {
    title: waits.length > 0 ? `${foe} waits for your answer.` : `Regions change hands by agreement: offer ${foe} a price.`,
    blocks: [askText(`Whoever pays, holds the region. ${foe} answers when you end the day.`), ...(waits.length > 0 ? [askFacts(rows(waits))] : []), ...(others.length > 0 ? [askHead('Agreed or on their way'), askFacts(rows(others))] : []), askDo([{ key: 'menu:negotiate', title: waits.length > 0 ? 'Answer' : 'Open the deals' }])], next
  };
}

/** "Double or nothing?" */
export function askSayDouble(c: AskTable): AskSaid {
  const { s, scene, alone } = c, { extras } = scene, risk = extras?.risk ?? 0, blocks = atlasRiskIt(scene).slice(1), next = ['What should I do now?', alone ? 'How do I win?' : 'Am I winning?'];
  if (risk > 0 && !s.over) return { title: `You can risk the ${atlasCash(risk)} of your last win.`, blocks, offers: askOffers(blocks.flatMap(block => (block.kind === 'moves' ? block.rows.map(move => ({ key: move.key, label: '', move })) : []))), next };
  return { title: extras?.doubles ? 'After a win you can risk the prize once.' : 'Double or nothing is not part of this match.', blocks: [askText(`One even draw for the prize you just won: the same again, or gone. It takes no action and brings nothing on average, so it only helps somebody who is behind.${extras?.doubles ? ' The offer stands until your next attempt or the end of the day.' : ` ${ASK_RULE_OFF}`}`)], next };
}
