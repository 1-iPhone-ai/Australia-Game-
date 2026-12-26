// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE } from '../data/regions-challenges-goods';
import { type AtlasBlock, type AtlasRow } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { atlasRegionKnown } from '../../atlas/panels';
import { kernelCopy } from '../../kernel/state';
import { kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder, kernelIncome } from '../../kernel/play';
import { kernelExpect } from '../../kernel/expect';
import { atlasCash, atlasList, atlasOffer, atlasSales } from '../play/atlas-quotes';
import { atlasBagWorth, atlasGoalWords, atlasLead, atlasOpen, atlasPoints, atlasRegionName, atlasStepsOf, atlasTenths, atlasWorth } from '../play/atlas-view';
import { atlasAssets } from '../play/atlas-assets';
import { type AskRequest } from './ask-request';
import { askButton, askCountsMoney, askDo, askFacts, askHead, askMapped, askPoints, askRow, type AskSaid, type AskTable, askText, askUpper } from './ask-parts';
import { askOddsList } from './ask-rules';
import { askEasy, askHeld } from './ask-contest';
import { askSayPlanTab } from './ask-screen';
// </imports>
// ============================================================================
// ASK: WHAT A NUMBER ON THE SCREEN MEANS
// ============================================================================
// Somebody reads a number off the screen and asks what it stands for. It is looked up among everything the screen shows
// now: the odds, the arrows, the plan, fares, prizes, what regions pay. Then: the highest chance there is, and why the
// plan shows other odds than the region.
// ============================================================================

/** One place on the screen where a number stands. */
interface AskPlaceOf { readonly what: string; readonly more: string; /** Its exact value, where somebody named it in round figures. */ readonly is?: number; /** What everybody knows by heart, or chose: said only when somebody asks for the number itself. */ readonly plain?: true }
const ASK_LISTED = 3;

/** Every percentage on the screen that reads like this. */
function askPercentOf(c: AskTable, n: number): AskPlaceOf[] {
  const { s, scene, foe, alone, bet } = c, t = s.rules.tables, here = s.sides[0].region, like = (share: number): boolean => Math.round(share * 100) === Math.round(n), out: AskPlaceOf[] = [];
  for (const h of scene.heading) if (like(h.chance)) out.push({ what: `how likely ${foe} is to travel to ${atlasRegionName(s, h.region)} next`, more: `The arrow on the map shows it. It is a guess from what everybody can see, not its plan: about ${Math.max(1, Math.round(h.chance * 10))} of 10 such guesses come true.` });
  if (!alone && scene.ahead.chance !== null && like(Math.max(0.01, Math.min(0.99, scene.ahead.chance)))) out.push({ what: 'your chance to win the match', more: `It stands at the top. The rest is ${foe}'s.` });
  const sites = t.sites.flatMap((site, k) => (s.sides[0].closed[k] || !atlasRegionKnown(t.regions[site.region]) ? [] : [atlasOffer(s, k, bet)])).filter(offer => like(offer.chance)).sort((a, b) => Number(t.sites[b.site].region === here) - Number(t.sites[a.site].region === here));
  for (const offer of sites.slice(0, ASK_LISTED)) { const at = t.sites[offer.site].region; out.push({ what: `your odds at ${atlasSiteAs(t.sites[offer.site].name)}${at === here ? '' : ` in ${atlasRegionName(s, at)}`}`, more: offer.chance >= 1 ? 'A sure win: it cannot fail.' : `Of ten attempts at ${atlasPercent(offer.chance)}, about ${Math.round(offer.chance * 10)} work.` }); }
  if (scene.wait === '' && !s.over) for (const step of atlasStepsOf(scene).steps) { const at = /^(\d+) site (\d+)$/.exec(step.key); if (at && step.detail.startsWith(`${Math.round(n)}%`)) out.push({ what: `your odds at ${atlasSiteAs(t.sites[Number(at[2])].name)} when the plan gets there, on day ${at[1]}`, more: 'The plan counts what changes until then, so it can differ from the odds of now.' }); }
  if (Math.round(n) === Math.round(LOAN_INTEREST_RATE * 100)) out.push({ what: 'what a loan costs every night', more: `${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} for each loan of ${atlasCash(LOAN_AMOUNT)}.` });
  return out;
}

/** Every sum on the screen that reads like this; a large round one ("43K", "nearly 9k") also stands for the cash or the lead that it is rounded from. */
function askSumOf(c: AskTable, n: number): AskPlaceOf[] {
  const exact = askSumNear(c, n, 1), unit = n % 1000 === 0 ? 1000 : n % 100 === 0 ? 100 : 10;
  return exact.length > 0 || n < 1000 || n % 10 !== 0 ? exact : askSumNear(c, n, unit / 2 + 0.5, true);
}
function askSumNear(c: AskTable, n: number, slack: number, purses = false): AskPlaceOf[] {
  const { s, scene, foe, alone, bet } = c, t = s.rules.tables, here = s.sides[0].region, { contest } = s.rules, like = (x: number): boolean => Math.abs(Math.round(x) - n) < slack, out: AskPlaceOf[] = [], add = (x: number, what: string, more: string, plain?: true): void => { if (x > 0 && like(x)) out.push({ what, more, ...(Math.round(x) === n ? {} : { is: Math.round(x) }), ...(plain ? { plain } : {}) }); };
  add(s.sides[0].cash, 'your cash', '', true); if (!alone) add(s.sides[1].cash, `the cash of ${foe}`, ''); if (!alone && askCountsMoney(s)) add(Math.abs(atlasLead(s, scene.rival)), `the lead of ${atlasLead(s, scene.rival) >= 0 ? 'yours' : foe}`, 'The difference between both sides now.');
  if (purses) return out;
  for (const i of askMapped(s)) {
    const name = atlasRegionName(s, i), open = atlasOpen(s, i).map(site => atlasOffer(s, site, bet));
    if (i !== here) add(kernelFare(s, 0, i), `the fare to ${name}`, 'It takes an action, too.');
    if (open.length > 0) add(Math.max(...open.map(offer => offer.worth)), `what the best open site in ${name} is worth on average`, `You get it by trying that site, not by going there: wins and losses together, by the odds.${i === here ? '' : ` The trip costs ${atlasCash(kernelFare(s, 0, i))}, and that is not counted in it.`} The map shows it under “Best value”.`);
    for (const offer of open) { add(offer.prize, `the prize at ${atlasSiteAs(t.sites[offer.site].name)}`, `At ${atlasPercent(offer.chance)}, for a stake of ${atlasCash(offer.move.stake)}.`); add(offer.worth, `what an attempt at ${atlasSiteAs(t.sites[offer.site].name)} is worth on average`, 'Wins and losses together, by the odds.'); }
    if (c.best?.t === 'challenge' && t.sites[c.best.site].region === i) add(c.best.stake, `what I would stake at ${atlasSiteAs(t.sites[c.best.site].name)}`, `You lose it only when the attempt fails.${c.best.stake === bet ? '' : ` The tab of the region has ${atlasCash(bet)} instead: you choose that amount above the sites.`}`);
    if (contest) add(kernelIncome(s, i), `what ${name} pays every night`, `${askUpper(askHeld(c, i))}.`);
    if (contest && contest.owners > 0) { add(kernelBusinessPrice(s, i, 0), `the price of ${t.business[i].name}, the business in ${name}`, ''); add(kernelBusinessPay(s, i, 0), `what ${t.business[i].name}, the business in ${name}, pays every night`, ''); }
  }
  if (contest && contest.lead > 0) add(kernelBackingPrice(s, 0), 'what backing a region costs', `It adds ${contest.push} to your influence there.`);
  for (const x of atlasAssets(s)) { add(x.price, `the price of ${x.name}`, `A business in ${atlasRegionName(s, x.region)}.`); add(x.nightly, `what ${x.name} pays a night`, ''); }
  if (s.rules.limited && s.rules.extraAllowed) add(kernelExtraPrice(s, 0), 'the price of one more action today', 'Each further one is dearer.');
  if (atlasSales(s).length > 0) add(atlasBagWorth(s), 'what everything in your bag sells for here', '');
  add(bet, 'the most you stake on one attempt now', 'You choose it above the sites.', true); add(LOAN_AMOUNT, 'one loan', `It costs ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} a night.`, true);
  const seen = new Set<string>(); return out.filter(x => !seen.has(x.what) && (seen.add(x.what), true));
}

/** Words of somebody who reads a number off the screen, or asks what it is. */
const ASK_QUOTES = / (say|says|said|saying|show|shows|showing|shown|mean|means|meaning|number|numbers|figure|figures|what is|why|how come|a night|per night|nightly|every night|his|its|their|button|tab|map|screen|plan|adviser|advisor|chart) /;
/** A sum that somebody has, lacks or owes is no number of the screen: "got 180 bucks", "1200 up", "210 left". */
function askOwnSum(words: string, sum: number): boolean {
  const all = words.split(' '), is = (word: string): boolean => { const m = /^\$?(\d[\d,]*(?:\.\d+)?)(k?)$/.exec(word); return m !== null && Math.abs(Number(m[1].replace(/,/g, '')) * (m[2] === 'k' ? 1000 : 1) - sum) < 0.5; };
  return all.some((word, i) => is(word) && (/^(got|have|having|with|left|only|down|up|behind|ahead|short|under|over|borrow|borrowed|owe|owing|has|had)$/.test(all[i - 1] ?? '') || /^(bucks|left|up|down|behind|ahead|short|dollars)$/.test(all[i + 1] ?? '')));
}

/** The numbers of the screen that a question quotes and the answer says nothing about, each with what it is. */
export function askQuoted(c: AskTable, r: AskRequest, told: readonly AtlasBlock[]): AtlasBlock[] {
  if (c.s.over || ['chat', 'do', 'pick', 'handover'].includes(r.kind) || (r.kind === 'explain' && r.about === 'number')) return [];
  const { s } = c, t = s.rules.tables, said = JSON.stringify(told), quotes = ASK_QUOTES.test(` ${r.words} `), near = (x: AskPlaceOf): number => Number(r.region !== null && x.what.includes(atlasRegionName(s, r.region))) + 2 * Number(r.site !== null && x.what.includes(atlasSiteAs(t.sites[r.site].name)));
  const rows = [...(r.percent === null ? [] : [{ text: `${Math.round(r.percent)}%`, found: askPercentOf(c, r.percent) }]), ...r.amounts.filter(n => !askOwnSum(r.words, n)).map(n => ({ text: atlasCash(n), found: askSumOf(c, n).filter(x => quotes || near(x) > 0) }))].flatMap(({ text, found }) => {
    const [first] = found.filter(x => !x.plain).sort((a, b) => near(b) - near(a)); if (!first) return [];
    const exact = first.is === undefined ? text : atlasCash(first.is); return said.includes(exact) ? [] : [askRow(exact, `${first.what}${first.more === '' ? '' : `. ${first.more}`}`)];
  }).slice(0, 2);
  return rows.length === 0 ? [] : [askHead(rows.length === 1 ? 'The number you named' : 'The numbers you named'), askFacts(rows)];
}

/** What a number means: where it stands on the screen now, or what the numbers there mean in general. */
export function askSayNumber(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, foe, alone } = c, t = s.rules.tables, here = s.sides[0].region, lead = s.rules.contest?.lead ?? 0, next = ['What do the colours on the map mean?', 'What do my odds depend on?', 'What should I do now?'];
  if (r.ratio && lead > 0) {
    const [a, b] = r.ratio, all = t.regions.map((_, i) => i), of = (i: number): readonly [number, number] => [s.sides[0].influence[i], s.sides[1].influence[i]], fits = (i: number): boolean => { const [x, y] = of(i); return (x === a && y === b) || (x === b && y === a); };
    const i = r.region !== null && fits(r.region) ? r.region : fits(here) ? here : all.find(fits) ?? -1;
    if (i >= 0) {
      const [mine, its] = of(i), holder = kernelHolder(s, i), name = atlasRegionName(s, i), need = lead - (mine - its);
      return {
        title: `The influence in ${name}: you have ${mine}, ${foe} has ${its}.`,
        blocks: [askText(`Whoever leads by ${lead} holds the region and gets its ${atlasCash(kernelIncome(s, i))} a night. ${holder === 0 ? `You lead by ${mine - its}, so you hold it.` : holder === 1 ? `${foe} leads by ${its - mine}, so it holds it.` : `Now nobody leads by ${lead}, so nobody holds it${need > 0 ? `: you need ${need} more` : ''}.`}`), askText(`A site you win there adds 1, backing the region adds ${s.rules.contest!.push}.`)],
        next: [holder === 0 ? 'Is my region safe?' : `How do I take ${name}?`, 'How does influence work?', 'What should I do now?']
      };
    }
  }
  const n = r.percent ?? r.amounts[0] ?? r.count, found = r.percent !== null ? askPercentOf(c, r.percent) : r.amounts.length > 0 ? askSumOf(c, r.amounts[0]) : [], said = r.percent !== null ? `${Math.round(r.percent)}%` : r.amounts.length > 0 ? atlasCash(r.amounts[0]) : n === null ? '' : String(n);
  if (r.percent === null && r.amounts.length === 0 && n !== null) { // points and influence
    for (const i of askMapped(s)) { const worth = Math.max(0, ...atlasOpen(s, i).map(site => atlasOffer(s, site, c.bet)).map(offer => offer.chance * atlasPoints(s, offer.site))); if (worth > 0 && atlasTenths(worth) === atlasTenths(n) && !Number.isInteger(n)) found.push({ what: `how many points the best open site in ${atlasRegionName(s, i)} brings on average`, more: 'Its points times your odds: 2 points at 45% are worth 0.9.' }); }
    ([0, 1] as const).forEach(seat => { if (seat === 1 && alone) return; const value = kernelGoalValue(s, seat, s.rules.goal); if (!askCountsMoney(s) && value === n) found.push({ what: seat === 0 ? `your ${atlasGoalWords(s)}` : `the ${atlasGoalWords(s)} of ${foe}`, more: '' }); if (lead > 0) for (const i of askMapped(s)) if (s.sides[seat].influence[i] === n && n > 0 && (r.region === i || (r.region === null && i === here))) found.push({ what: `the influence of ${seat === 0 ? 'you' : foe} in ${atlasRegionName(s, i)}`.replace('of you ', 'you have '), more: `A lead of ${lead} holds a region.` }); });
  }
  if (r.region !== null) found.sort((a, b) => Number(b.what.includes(atlasRegionName(s, r.region!))) - Number(a.what.includes(atlasRegionName(s, r.region!))));
  if (r.site !== null) found.sort((a, b) => Number(b.what.includes(atlasSiteAs(t.sites[r.site!].name))) - Number(a.what.includes(atlasSiteAs(t.sites[r.site!].name))));
  const [first, ...others] = found;
  const general = askFacts([
    askRow('A percentage at a site', 'your odds there: how often such an attempt works'), alone || s.over ? null : askRow('A percentage at an arrow', `how likely ${foe} is to go there next`), scene.ahead.chance === null ? null : askRow('The percentage at the top', 'your chance to win the match'),
    askRow('A sum with a plus', 'what a move brings on average, wins and losses together'), lead > 0 ? askRow('Two numbers like 6 to 3', 'the influence of both sides in a region') : null
  ]);
  if (!first) return { title: said === '' ? 'Percentages are chances, sums with a plus are averages.' : `I do not find ${said} on the screen now.`, blocks: [...(said === '' ? [] : [askText('These are the numbers it shows:')]), general], next };
  return {
    title: `${first.is === undefined ? said : atlasCash(first.is)} is ${first.what}.`,
    blocks: [...(first.more === '' ? [] : [askText(first.more)]), ...(others.length > 0 ? [askText(`It also stands for ${atlasList(others.slice(0, ASK_LISTED).map(x => x.what))}.`)] : [])],
    next: r.percent !== null ? ['What do my odds depend on?', alone ? 'How do I win?' : `What will ${foe} do next?`, 'What should I do now?'] : next
  };
}

/** The highest chance there is, what 100% means, and how often a sure win comes. */
export function askSayCeiling(c: AskTable, r: AskRequest): AskSaid {
  const { s, bet, alone, foe } = c, t = s.rules.tables, side = s.sides[0], { sure } = side.who.talents, { ceiling } = s.rules, top = atlasPercent(ceiling), text = ` ${r.words} `, ready = side.abilityLeft >= 1, next = [sure > 0 ? 'Where should I use my sure win?' : 'What do my odds depend on?', 'Which site is best?', 'What should I do now?'];
  const certain = r.percent === 100 || / (certain|certainly|surely|sure|guaranteed|fail|fails|failed|hundred) /.test(text), often = sure > 0 && / (one|once|only|many|often|each|every|per|another|second|twice|more|again|left|daily) /.test(text) && / (sure|ability|certain|guaranteed|100|hundred|day) /.test(text);
  const offers = atlasOpen(s, side.region).map(site => atlasOffer(s, site, bet)).sort((a, b) => atlasWorth(s, b) - atlasWorth(s, a)), best = offers[0], full = offers.filter(offer => offer.chance >= ceiling - 0.0001);
  return {
    title: often ? `One a day: ${side.who.ability} comes back every morning.` : certain && sure > 0 ? '100% cannot fail: that is your sure win of the day.' : certain ? `100% would be a sure win, but ${top} is the most your attempts can have.` : `${top} is the most an attempt can have, 10% the least.`,
    blocks: [
      askFacts([
        sure > 0 ? askRow('Your sure win', s.over ? 'once a day' : ready ? `ready: the first attempt today at a site of ${askEasy(sure)}` : 'used up for today') : null, askRow(sure > 0 ? 'Every other attempt' : 'An attempt', `${top} at most, however strong you are`),
        ...(s.over ? [] : offers.slice(0, 4).map(offer => askRow(t.sites[offer.site].name, `${atlasPercent(offer.chance)}, wins ${atlasCash(offer.prize)}`))), !alone && s.sides[1].who.talents.sure > 0 ? askRow(foe, 'has a sure win once a day, too') : null
      ]),
      askText(`${sure > 0 ? `Only ${side.who.ability} shows 100%, and a site at 100% cannot be lost. After it the others fall back to their own odds, so the plan shows less for them.` : `No character is certain of a site, except the one whose ability says so.`}${full.length >= 2 && best ? ` Where several sites show ${top}, the prize decides: ${atlasSiteAs(t.sites[best.site].name)} is worth most here.` : ''}`)
    ], next
  };
}

/** Why the plan shows other odds for a site than the region's tab does. */
export function askSayPlanOdds(c: AskTable, r: AskRequest): AskSaid {
  const { s, scene, bet } = c, t = s.rules.tables, next = ['What do my odds depend on?', 'What does the Plan tab show?', 'What should I do now?'];
  if (scene.wait !== '' || s.over) return askSayPlanTab(c);
  const { best } = c, risked = r.percent === null && r.amounts.length > 0 && best?.t === 'challenge' && (r.site === null || r.site === best.site) ? best : null;
  if (risked && risked.stake !== bet) { // "the adviser says $130, the tab says $200"
    const [mine, tab] = [atlasOffer(s, risked.site, risked.stake), atlasOffer(s, risked.site, bet)], row = (label: string, offer: typeof mine): AtlasRow => askRow(label, `${atlasCash(offer.move.stake)} staked: ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}, and ${atlasCash(offer.move.stake)} lost if it fails`);
    return {
      title: `Both are right: a lost attempt costs its stake, and I would stake ${atlasCash(risked.stake)} where the tab has ${atlasCash(bet)}.`,
      blocks: [askHead(t.sites[risked.site].name), askFacts([row('My recommendation', mine), row('The tab of the region', tab)]), askText('The odds are the same. The smaller stake loses less and wins less: I fit it to the odds and to the cash you have. What you lose or win is what stands beside the button that you press, and you choose the amount of the tab above its sites.'), askDo([askButton(c, risked)])],
      offers: [askButton(c, risked)], next: ['How much should I stake?', ...next.slice(0, 1), next[2]]
    };
  }
  const plan = atlasStepsOf(scene), now = (site: number): number => atlasOffer(s, site, bet).chance;
  const steps = plan.steps.flatMap(step => { const at = /^(\d+) site (\d+)$/.exec(step.key), odds = /^(\d+)%/.exec(step.detail); return at && odds ? [{ day: Number(at[1]), site: Number(at[2]), odds: Number(odds[1]) }] : []; }), differs = steps.filter(x => x.odds !== Math.round(now(x.site) * 100));
  const step = steps.find(x => x.site === r.site) ?? differs.find(x => x.odds === r.percent || Math.round(now(x.site) * 100) === r.percent) ?? differs[0] ?? steps[0];
  if (!step) return askSayPlanTab(c);
  const { name } = t.sites[step.site], is = now(step.site), x = step.day === s.day ? kernelCopy(s) : step.day === plan.next?.day ? kernelCopy(plan.next.state) : null;
  if (x && step.day === s.day) for (const { move } of plan.today) { if (move.t === 'challenge' && move.site === step.site) break; kernelExpect(x, 0, move, { v: [0, 0], strict: true }); }
  const was = askOddsList(s, step.site), then = x ? askOddsList(x, step.site) : [], names = ['', 'Your ability', '', 'Your level', '', 'The weather', 'The season', 'An event', 'Tired from the attempts before it', 'Sabotage', 'Equipment'];
  const parts = is >= 1 || !x ? [] : was.flatMap(([label, n], i) => { const by = (then[i]?.[1] ?? n) - n; return Math.abs(by) >= 0.005 && i < was.length - 1 ? [askRow(names[i] || label, askPoints(by))] : []; });
  const used = is >= 1 && step.odds < 100;
  return {
    title: step.odds === Math.round(is * 100) ? `They agree now: ${name} has ${atlasPercent(is)} in both.` : `Both are right: ${atlasPercent(is)} is ${name} now, ${step.odds}% when the plan gets to it.`,
    blocks: [
      askFacts([askRow('In the tab of the region', `${atlasPercent(is)}, if you try it now`), askRow('In the plan', `${step.odds}% on day ${step.day}${step.day === s.day ? ', after the steps before it' : ''}`)]),
      ...(step.odds === Math.round(is * 100) ? (parts.length > 0 && is >= s.rules.ceiling - 1e-9 ? [askText(`More than ${atlasPercent(s.rules.ceiling)} is not possible, so what gets better until then does not show.`)] : []) : used ? [askText(`${s.sides[0].who.ability} makes one attempt a day certain. In the plan it is used up before, so ${name} has its own odds then.`)] : parts.length > 0 ? [askHead('What changes until then'), askFacts(parts)] : [askText('Until then you will be tired from other attempts or higher in level, and nobody knows the weather of later days: the plan takes an average.')]),
      askText('What counts is the number beside the button at the moment you press it: the dice use exactly that one.')
    ], next
  };
}
