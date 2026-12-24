// <imports> written by `npm run imports`: do not edit this block
import { REGION_CONTROL_MAJORITY, SHOP_ITEMS } from '../data/regions-challenges-goods';
import { type GameModeSelection, getActionPointCost, type Proposal } from '../data/types';
import { type GameSettingsState } from '../saves/save-load-replay';
import { isCompetitiveModeSelection } from '../rules/actions-and-reducer';
import { contractObjectivesDone, listRegionalContracts } from '../assistants/guardian';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { v101WorldEntryGate } from '../world/world-layer-honesty';
import { v111DeliveryCash, v111WorldBlocker, type V111WorldButton } from '../data/foundations-v111';
import { isContestedMatch } from '../data/foundations-v115';
import { dealRegionValue, dealStyle, dealThreshold, proposalPayer } from '../rules/deal-rules';
import { type AtlasBlock, type AtlasMove, type AtlasPage, type AtlasPagePart, type AtlasRow } from '../../atlas/types';
import { kernelNumber, kernelRecord } from '../../kernel/tables';
import { kernelCopy, kernelList, type KernelState } from '../../kernel/state';
import { KERNEL_SPACE, kernelActionsLeft, kernelFare, kernelHolder, type KernelMove, kernelPurchase, kernelSale } from '../../kernel/play';
import { type GuardPromise } from '../../mind/guard';
import { atlasBlocked, atlasCash, atlasKey, atlasList, atlasMany, atlasPlus } from '../play/atlas-quotes';
import { atlasRegionName, type AtlasScene, atlasSum } from '../play/atlas-view';
import { atlasWantsLand } from '../play/atlas-aim';
import { atlasExtraTold, atlasWorthOf } from '../play/atlas-extras';
import { regionalSays } from '../play/regional-decision';
import { marketRoom, type MarketScene } from './market-page';
// </imports>
// ============================================================================
// CONTRACTS AND DEALS AS PLAIN DATA (V12.0)
// ============================================================================
// Regional contracts and the deals between the two sides are older systems that the shared rulebook does not know. Here they become
// sentences and buttons: what is asked, what it pays, how that compares with an ordinary day, and for a deal what the one
// forecast says about the match after it. Nothing here changes anything; the game carries the presses out.
// ============================================================================

/** What contracts and deals are read from: the match, the settings and both sides as the game keeps them. */
export interface DealWorld { readonly gameState: unknown; readonly settings: unknown; readonly you: unknown; readonly foe: unknown }
export type DealScene = Pick<AtlasScene, 's' | 'wait' | 'rival' | 'ahead' | 'foresee' | 'aim'>;
type DealMove = AtlasMove & { readonly style?: 'main' | 'plain' };

/** The buttons: a contract is accepted, delivered to, paid out; an offer is agreed to (the rival pays), taken at its price (the player pays), refused, settled or taken back. */
export type DealPress = 'accept' | 'deliver' | 'fulfil' | 'agree' | 'deal' | 'decline' | 'settle' | 'withdraw' | 'offer';
export const DEAL_KEY = /^(accept|deliver|fulfil|agree|deal|decline|settle|withdraw):/;
/** Messages of these systems that answer a press, and those that a window or the morning card tells already. */
export const DEAL_ANSWERS = /^(Contract (accepted|complete): |Delivered |Paid in |Nothing was taken from you\. )/, DEAL_TOLD = /^(Proposal (declined|cancelled|accepted)\.$|Proposal for .* has expired\.$|Proposal sent to )/;

export interface DealContract {
  readonly id: string;
  /** Accepted, on offer, on offer but not for this player yet, over. */
  readonly state: 'running' | 'open' | 'closed' | 'past';
  readonly title: string;
  readonly asks: string;
  readonly pays: string;
  /** How far it is, the last day to finish it, and what to do next. */
  readonly so: string;
  readonly until: number;
  readonly next: string;
  /** What it is worth beside an ordinary day, in words; whether it is worth more; and by how much, for the order. */
  readonly worth: string;
  readonly good: boolean;
  readonly gain: number;
  readonly moves: readonly DealMove[];
}
export interface DealOffer {
  readonly id: string;
  /** Waits for the player's answer, waits for the rival's, agreed but not settled, over. */
  readonly state: 'waits' | 'sent' | 'agreed' | 'past';
  readonly region: string;
  readonly title: string;
  readonly text: string;
  readonly moves: readonly DealMove[];
}

/** Which of the two this match has. */
export function dealRules({ gameState, settings }: Pick<DealWorld, 'gameState' | 'settings'>): { readonly contracts: boolean; readonly offers: boolean } {
  const live = kernelRecord(gameState), set = kernelRecord(settings), mode = String(live.selectedMode ?? '');
  if (isContestedMatch(live)) return { contracts: false, offers: false };
  return {
    contracts: v101WorldEntryGate(gameState, settings, 'region_contracts').allowed || listRegionalContracts(gameState).some((c: { status?: string }) => c?.status === 'active'),
    offers: set.negotiationMode === true && (mode === 'scenario' || isCompetitiveModeSelection(mode as GameModeSelection))
  };
}
/** Changes whenever contracts or deals do, or what the player has for them. Empty = this match has neither. */
export function dealsKey(world: DealWorld): string {
  const rules = dealRules(world), live = kernelRecord(world.gameState), me = kernelRecord(world.you), foe = kernelRecord(world.foe);
  if (!rules.contracts && !rules.offers) return '';
  return JSON.stringify([rules, live.day, live.turnCounter, me.currentRegion, Math.floor(kernelNumber(me.money)), me.inventory, me.overridesUsedToday,
    rules.contracts && listRegionalContracts(world.gameState).map((c: Record<string, unknown>) => [c.id, c.status, c.turnsRemaining, kernelList(c.objectives).map(o => kernelRecord(o).currentProgress)]),
    rules.offers && [kernelList(live.proposals).map(p => [kernelRecord(p).id, kernelRecord(p).status]), live.regionDeposits, Math.floor(kernelNumber(foe.money))]]);
}

const dealName = (s: KernelState, code: unknown): string => { const r = s.rules.tables.regions.indexOf(String(code ?? '')); return r >= 0 ? atlasRegionName(s, r) : 'Australia'; };
const dealFirst = (text: string): string => text.replace(/^./, letter => letter.toUpperCase());
const dealRow = (key: string, label: string, text: string, move?: AtlasMove): AtlasRow => ({ key, label, text, ...(move ? { move } : {}) });
/** Why nothing can be pressed now, whatever it is. */
const dealWaits = ({ s, wait }: Pick<DealScene, 's' | 'wait'>): string | undefined => (s.over ? 'The match is over' : wait !== '' ? wait : undefined);

// ---- Contracts -------------------------------------------------------------------------------------------------------

/** One goal of a contract: what it asks for, how far it is, what it still costs, and what to do about it. `known` = its cost can be told. */
interface DealTask { readonly asks: string; readonly so: string; readonly next: string; readonly cost: number; readonly actions: number; readonly nights: number; readonly known: boolean; readonly press: string; readonly at: number; /** What the market here sells of what is still missing. */ readonly buys: { readonly good: number; readonly units: number } | null }
function dealTask(s: KernelState, raw: Record<string, unknown>, takes: number): DealTask {
  const t = s.rules.tables, side = s.sides[0], need = kernelNumber(raw.targetValue), has = Math.min(need, kernelNumber(raw.currentProgress)), rest = raw.completed === true ? 0 : Math.max(0, need - has);
  const at = t.regions.indexOf(String(raw.targetRegion ?? '')), there = at < 0 || side.region === at, name = at >= 0 ? atlasRegionName(s, at) : '', where = at >= 0 ? ` in ${name}` : '';
  const task = (own: Partial<DealTask>): DealTask => ({ asks: '', so: '', cost: 0, actions: rest > 0 ? takes : 0, nights: 0, known: true, press: '', at: rest > 0 ? at : -1, buys: null, ...own, next: rest > 0 ? own.next ?? '' : '' });
  if (raw.type === 'invest_capital') return task({ asks: `a payment of ${atlasCash(need)}${where}`, so: `${atlasCash(has)} of ${atlasCash(need)} paid`, cost: rest, next: there ? 'Pay here, also in parts.' : `Go to ${name} and pay there.` });
  if (raw.type === 'maintain_presence') return task({ asks: `${atlasMany(need, 'night')}${where}`, so: `${has} of ${atlasMany(need, 'night')}`, nights: rest, actions: 0, next: there ? 'End the day here: every night counts.' : `Go to ${name} and end the day there.` });
  if (raw.type === 'deliver_resource') {
    const named = t.goodOf[String(raw.targetItem)], any = named === undefined, daily = Array.from({ length: t.priced }, (_, g) => g), good = any ? daily.reduce((best, g) => (t.basePrice[g] < t.basePrice[best] ? g : best), 0) : named, label = any ? 'everyday goods' : t.goods[good];
    const held = any ? atlasSum(daily.map(g => Math.floor(side.goods[g]))) : Math.floor(side.goods[good]), own = Math.min(rest, held), buy = rest - own, loads = Math.ceil(rest / KERNEL_SPACE), price = buy > 0 ? atlasSum(kernelPurchase(s, 0, good, Math.min(buy, KERNEL_SPACE))) * Math.max(1, buy / KERNEL_SPACE) : 0;
    return task({
      asks: `${need} ${label}${any ? ' of any kind' : ''}, handed over${where}`, so: `${has} of ${need} handed over`, cost: price + (any ? own * t.basePrice[good] : atlasSum(kernelSale(s, 0, good, own))), actions: loads * (takes + (buy > 0 ? s.rules.costs[0].buy : 0)), press: own > 0 && there ? `Hand over ${own} ${any ? 'goods' : label}` : 'Hand over', buys: buy > 0 && !t.crafted[good] ? { good, units: Math.max(1, Math.min(buy, marketRoom(s))) } : null,
      next: [buy > 0 ? `You need ${buy}${own > 0 ? ' more' : ''} ${label}${any ? '' : `, about ${atlasCash(price)} today`}.` : there ? 'Hand them over here.' : '', there ? '' : `${buy > 0 ? 'Bring them' : 'Bring yours'} to ${name}.`].filter(text => text !== '').join(' ')
    });
  }
  return task({ asks: `a finished project${where}`, so: rest > 0 ? 'not built yet' : 'built', known: rest === 0, next: `It needs a finished project${where}.` });
}
/** The game's reasons in the words of the Atlas. */
function dealWhy(s: KernelState, text: string, home: string): string {
  const cash = /requires \$([\d,]+) \(have/.exec(text), gear = /requires equipment: (.+)$/.exec(text), standing = /requires (\d+) regional standing \(have (-?[\d.]+)\)/.exec(text), goods = /requires resources: (.+)$/.exec(text), trip = /^Travel to (\w+) to/.exec(text), none = /^No (.+) in inventory$/.exec(text), project = /operating infrastructure project in (\w+)/.exec(text);
  if (cash) return `You need $${cash[1]} in hand; you have ${atlasCash(Math.floor(s.sides[0].cash))}`;
  if (gear) return `You need ${gear[1]}${SHOP_ITEMS.some(item => item.name === gear[1]) ? '' : ', which nobody sells'}`;
  if (standing) return `You need a standing of ${standing[1]} in ${home}; yours is ${Math.round(Number(standing[2]))}`;
  if (goods) return `You need ${goods[1]} in your bag`;
  if (trip) return `Go to ${dealName(s, trip[1])} first`;
  if (project) return `It needs a finished project in ${dealName(s, project[1])}`;
  if (none) return `You have no ${none[1] === 'deliverable resources' ? 'goods for it' : none[1]}`;
  return regionalSays(text).replace(/\.$/, '').replace(/\b[A-Z]{2,3}\b/g, code => (s.rules.tables.regions.includes(code) ? dealName(s, code) : code));
}

/** Every contract of this match: running ones first, then those worth most. */
export function dealContracts({ gameState, settings, you }: DealWorld, scene: DealScene): readonly DealContract[] {
  const { s, wait, ahead, aim } = scene, set = settings as GameSettingsState, takes = getActionPointCost('contract_objective', set, false), signs = getActionPointCost('contract_accept', set, false), side = s.sides[0], left = s.rules.totalDays - s.day, daily = Math.max(1, s.rules.actions[0]);
  const counts = !aim?.tour && (s.rules.goal === 'money' || s.rules.goal === 'netWorth'), standing = set.regionalStandingEnabled || aim?.goals.some(goal => /standing/i.test(goal.type)) === true;
  const usual = counts ? Math.max(0, (ahead.end[0] - ahead.now[0]) / Math.max(1, left)) : 0, acts = (n: number): string => (s.rules.limited && n > 0 ? atlasMany(n, 'action') : 'no action');
  const why = (button: V111WorldButton, id: string, home: string, n: number): { readonly blocked?: string } => {
    const reason = v111WorldBlocker(button, { contractId: id }, gameState, you, settings), blocked = dealWaits(scene) ?? (reason ? dealWhy(s, reason, home) : s.rules.limited && n > 0 && kernelActionsLeft(s, 0) < n ? 'No actions left today' : undefined);
    return blocked === undefined ? {} : { blocked };
  };
  const order = { running: 0, open: 1, closed: 2, past: 3 };
  return listRegionalContracts(gameState).flatMap((raw: unknown): DealContract[] => {
    const c = kernelRecord(raw), id = String(c.id), rewards = kernelRecord(c.rewards), pays = kernelNumber(c.rewardCash ?? rewards.money), boost = kernelNumber(c.rewardPrestige ?? rewards.regionalStandingBoost), home = dealName(s, c.issuingRegionId), tasks = kernelList(c.objectives).map(one => dealTask(s, kernelRecord(one), takes));
    const base = { id, title: regionalSays(String(c.title ?? id)), asks: dealFirst(tasks.map(task => task.asks).join(', and ')), pays: `${atlasCash(pays)}${standing && boost > 0 ? `, and your standing in ${home} grows by ${boost}` : ''}`, so: dealFirst(tasks.map(task => task.so).join(', ')), next: '', worth: '', good: false, gain: 0, moves: [] };
    if (c.status !== 'available' && c.status !== 'active') return c.assignedActorId !== 'player' ? [] : [{ ...base, state: 'past', until: 0, next: c.status === 'completed' ? `Paid ${atlasCash(pays)}.` : 'Its time ran out.' }];
    const running = c.status === 'active', days = Math.max(1, kernelNumber(running ? c.turnsRemaining : c.durationTurns ?? c.turnsRemaining, 1)), until = Math.min(s.day + days, s.rules.totalDays) - 1, places = [...new Set(tasks.map(task => task.at).filter(at => at >= 0 && at !== side.region))];
    const nights = Math.max(0, ...tasks.map(task => task.nights)), actions = atlasSum(tasks.map(task => task.actions)) + places.length * s.rules.costs[0].travel + (running ? 0 : signs), net = pays - atlasSum(tasks.map(task => task.cost)) - atlasSum(places.map(at => kernelFare(s, 0, at)));
    const time = Math.max(nights, Math.ceil(actions / daily)), fits = time <= until - s.day + 1, known = tasks.every(task => task.known), spent = nights > 0 ? nights : actions / daily, gain = known && fits && counts ? net - usual * spent : 0;
    const worth = !known ? '' : !fits ? 'There is not enough time left for it.' : !counts ? 'It pays cash, which does not decide this match.' : `${net > 0 ? `${atlasPlus(net)} for you once everything is paid` : net < 0 ? `It costs you ${atlasCash(-net)} more than it pays` : 'It pays just what it costs you'}, for ${nights > 0 ? atlasMany(nights, 'night') : acts(actions)}. An ordinary day brings you about ${atlasCash(usual)}.`;
    if (!running) {
      const press = why('accept', id, home, signs), can = press.blocked === undefined || press.blocked === wait, good = gain > 0 && can;
      return [{ ...base, state: can ? 'open' : 'closed', until, worth, good, gain, moves: [{ key: `accept:${id}`, title: 'Accept', detail: acts(signs), spoken: `Accept ${base.title}`, style: good ? 'main' : 'plain', ...press }] }];
    }
    const done = contractObjectivesDone(c), next = tasks.map(task => task.next).filter(text => text !== '').join(' '), pay = v111DeliveryCash(c, you), hands = tasks.find(task => task.press !== '' && task.next !== '');
    const moves: DealMove[] = done ? [{ key: `fulfil:${id}`, title: `Collect ${atlasCash(pays)}`, detail: acts(takes), spoken: `Collect ${atlasCash(pays)} for ${base.title}`, ...why('fulfil', id, home, takes) }]
      : tasks.some(task => task.next !== '' && task.nights === 0) ? [{ key: `deliver:${id}`, title: hands?.press ?? (pay > 0 ? `Pay ${atlasCash(pay)}` : 'Pay'), detail: acts(takes), spoken: `${hands?.press ?? 'Pay'} for ${base.title}`, ...why('deliver', id, home, takes) }] : [];
    const buy = done ? null : tasks.find(task => task.buys !== null)?.buys ?? null, purchase: KernelMove | null = buy && { t: 'buy', good: buy.good, units: buy.units }, off = purchase ? atlasBlocked(s, [purchase], wait) : undefined;
    if (buy && purchase) moves.unshift({ key: atlasKey(purchase), title: `Buy ${buy.units} ${s.rules.tables.goods[buy.good]}, ${atlasCash(atlasSum(kernelPurchase(s, 0, buy.good, buy.units)))}`, spoken: `Buy ${buy.units} ${s.rules.tables.goods[buy.good]} for ${base.title}`, style: hands === undefined || moves[0]?.blocked !== undefined ? 'main' : 'plain', ...(off === undefined ? {} : { blocked: off }) });
    return [{ ...base, state: 'running', until, next: done ? 'Everything is done: the money waits for you.' : next, worth: '', gain, moves }];
  }).sort((a, b) => order[a.state] - order[b.state] || b.gain - a.gain);
}

/** What the player has agreed on and can still keep, for the safety check: goods and nights a running contract needs, one that can be finished now and ends tonight, a payment for a region. */
export function dealPromises(world: DealWorld | null | undefined, s: KernelState): readonly GuardPromise[] {
  if (!world || s.over) return [];
  const { gameState, settings, you } = world, rules = dealRules(world), t = s.rules.tables, side = s.sides[0], nights = s.rules.totalDays - s.day, takes = getActionPointCost('contract_objective', settings as GameSettingsState, false), out: GuardPromise[] = [];
  for (const raw of rules.contracts ? listRegionalContracts(gameState) as unknown[] : []) {
    const c = kernelRecord(raw), id = String(c.id), title = regionalSays(String(c.title ?? id)), done = contractObjectivesDone(c), left = done ? nights : Math.min(Math.max(1, kernelNumber(c.turnsRemaining, 1)), nights), button: V111WorldButton = done ? 'fulfil' : 'deliver';
    if (c.status !== 'active') continue;
    let ready = true;
    for (const one of kernelList(c.objectives).map(kernelRecord)) {
      const rest = one.completed === true ? 0 : Math.max(0, kernelNumber(one.targetValue) - kernelNumber(one.currentProgress)), region = t.regions.indexOf(String(one.targetRegion ?? '')), good = t.goodOf[String(one.targetItem)];
      if (rest <= 0) continue;
      if (one.type === 'maintain_presence') { ready = false; if (region >= 0 && rest <= left) out.push({ kind: 'stay', title, region, nights: rest, left }); } else if (one.type === 'deliver_resource') { ready = ready && good !== undefined && side.goods[good] >= rest; if (good !== undefined) out.push({ kind: 'goods', title, good, units: rest }); } else ready = ready && one.type === 'invest_capital' && side.cash >= rest;
    }
    if (left <= 1 && ready && (!s.rules.limited || kernelActionsLeft(s, 0) >= takes) && !v111WorldBlocker(button, { contractId: id }, gameState, you, settings)) out.push({ kind: 'due', title, key: `${button}:${id}`, button: done ? 'Collect the money' : 'Finish it now' });
  }
  if (rules.offers) for (const p of kernelList(kernelRecord(gameState).proposals) as readonly Proposal[]) if (p.status === 'accepted' && proposalPayer(p) === 'player' && dealPrice(p) > 0) out.push({ kind: 'pay', title: '', region: t.regions.indexOf(p.region), amount: dealPrice(p), until: s.rules.totalDays - 1 });
  return out;
}
/** The cash that a button of a contract or a deal takes. */
export function dealPays({ gameState, you }: DealWorld, kind: string, id: string): number {
  if (kind === 'deliver') { const c = listRegionalContracts(gameState).find((one: { id?: string }) => one?.id === id); return c ? v111DeliveryCash(c, you) : 0; }
  if (kind !== 'deal' && kind !== 'settle') return 0;
  const p = (kernelList(kernelRecord(gameState).proposals) as readonly Proposal[]).find(one => one.id === id);
  return p && proposalPayer(p) === 'player' ? dealPrice(p) : 0;
}

/** What running contracts still ask for and the market here sells: which good, how many, for which contract. */
export function dealWanted(world: DealWorld, s: KernelState): MarketScene['wanted'] {
  if (!dealRules(world).contracts) return [];
  return listRegionalContracts(world.gameState).flatMap((raw: unknown) => {
    const c = kernelRecord(raw);
    return c.status !== 'active' || contractObjectivesDone(c) ? [] : kernelList(c.objectives).flatMap(one => { const { buys } = dealTask(s, kernelRecord(one), 0); return buys ? [{ ...buys, title: regionalSays(String(c.title ?? c.id)) }] : []; });
  });
}

/** The window with the contracts. `closed` = why none can be signed in this match, '' = they can. */
export function pageOfContracts(contracts: readonly DealContract[], closed: string): AtlasPage {
  const part = (c: DealContract): AtlasPagePart => ({
    key: c.id, title: c.title, blocks: [
      { kind: 'facts', rows: [
        dealRow('asks', 'Asks for', `${c.asks}.`), dealRow('pays', 'Pays', `${c.pays}.`), ...(c.state === 'running' ? [dealRow('so', 'So far', `${c.so}.`)] : []),
        c.state === 'running' ? dealRow('until', 'Last day', `Day ${c.until}.`) : dealRow('until', 'Time', `Until the end of day ${c.until}, if you accept today.`), ...(c.worth === '' ? [] : [dealRow('worth', 'Worth it?', c.worth)])
      ] },
      ...(c.next === '' ? [] : [{ kind: 'text' as const, text: c.next }]), ...(c.moves.length > 0 ? [{ kind: 'moves' as const, rows: c.moves }] : [])
    ]
  });
  const of = (state: DealContract['state']): readonly DealContract[] => contracts.filter(c => c.state === state), open = [...of('running'), ...of('open')];
  return {
    name: 'contracts', title: 'Regional contracts', actions: [], parts: [
      ...(closed === '' ? [] : [{ key: 'off', alert: true, blocks: [{ kind: 'text' as const, text: `${closed}${of('running').length > 0 ? ' What you have accepted can still be finished.' : ''}` }] }]),
      ...(open.length > 0 ? open.map(part) : closed === '' ? [{ key: 'none', blocks: [{ kind: 'text' as const, text: 'No region has a contract for you today. New ones come with the days, and the morning card names them.' }] }] : []),
      ...(of('closed').length > 0 ? [{ key: 'closed', title: 'Not for you yet', fold: true, blocks: [{ kind: 'facts' as const, rows: of('closed').map(c => dealRow(c.id, c.title, `${c.asks}. Pays ${c.pays}. ${c.moves[0]?.blocked ?? ''}.`)) }] }] : []),
      ...(of('past').length > 0 ? [{ key: 'past', title: 'Over', fold: true, blocks: [{ kind: 'facts' as const, rows: of('past').map(c => dealRow(c.id, c.title, c.next)) }] }] : [])
    ]
  };
}

// ---- Deals between the two sides -------------------------------------------------------------------------------------

const dealPrice = (p: Pick<Proposal, 'termDetails'>): number => Math.max(0, Math.floor(Number(p.termDetails?.cashAmount) || 0));
/** What is paid in a deal: cash, goods, or a win that somebody promises. */
function dealTerms(p: Pick<Proposal, 'termDetails'>): string {
  const { resources, challengeNames, customText } = p.termDetails ?? {}, cash = dealPrice(p);
  const list = [cash > 0 ? atlasCash(cash) : '', ...Object.entries(resources ?? {}).filter(([, n]) => Number(n) > 0).map(([good, n]) => (Number(n) > 1 ? `${n} × ${good}` : good)), ...(challengeNames ?? []).map(name => `a win at ${name}`), customText ? `“${customText}”` : ''].filter(text => text !== '');
  return list.length > 0 ? atlasList(list) : 'nothing';
}
/** The match after a deal: the payment changes hands, and the side that pays holds the region. */
export function dealAfter(s: KernelState, p: Pick<Proposal, 'region' | 'from' | 'payer' | 'termDetails'>): KernelState | null {
  const c = kernelCopy(s), n = s.rules.tables.regions.length, region = s.rules.tables.regions.indexOf(p.region), payer = proposalPayer(p) === 'ai' ? 1 : 0, other = 1 - payer, cash = dealPrice(p);
  if (region < 0) return null;
  c.sides[payer].cash -= cash; c.sides[other].cash += cash;
  for (const [name, count] of Object.entries(p.termDetails?.resources ?? {})) {
    const good = s.rules.tables.goodOf[name], moved = good === undefined ? 0 : Math.min(c.sides[payer].goods[good], Number(count) || 0);
    if (moved > 0) { c.sides[payer].goods[good] -= moved; c.sides[payer].held -= moved; c.sides[other].goods[good] += moved; c.sides[other].held += moved; }
  }
  c.stakes[payer * n + region] = Math.max(c.stakes[payer * n + region], Math.max(c.stakes[region], c.stakes[n + region]) + 1, REGION_MIN_CONTROL_STAKE);
  return c;
}
/** What holding a region is good for in this match. */
function dealLands({ s, aim }: Pick<DealScene, 's' | 'aim'>): string {
  if (aim) return atlasWantsLand(aim) ? 'Your goals count the regions you hold when a day ends.' : 'Your goals do not ask for regions, so only the payment matters.';
  return s.rules.goal === 'regions' ? 'The side that holds more regions at the end wins this match.' : 'Holding a region does not count in this match, so only the payment matters.';
}
/** What a deal does for the player: how many regions both would hold where they count, and what the one forecast says of the match after it. That forecast knows regions that are taken by stakes, not bought, so a match for regions gets the count alone. */
function dealVerdict(scene: DealScene, p: Pick<Proposal, 'region' | 'from' | 'payer' | 'termDetails'>): string {
  const { s, rival, aim } = scene, after = aim?.tour ? null : dealAfter(s, p);
  if (!after) return '';
  const held = (seat: 0 | 1): number => after.rules.tables.regions.filter((_, r) => kernelHolder(after, r) === seat).length, lands = aim ? atlasWantsLand(aim) : s.rules.goal === 'regions';
  return [lands ? `you would hold ${atlasMany(held(0), 'region')}, ${rival} ${held(1)}` : '', !aim && s.rules.goal === 'regions' ? '' : atlasExtraTold(s, atlasWorthOf(scene, [{ s: after, share: 1 }]))].filter(text => text !== '').join('; ');
}
/** A goal that counts the deals themselves. */
const dealGoal = ({ aim }: Pick<DealScene, 'aim'>): string => { const goal = aim?.goals.find(one => /proposals/.test(one.type)); return goal ? `“${goal.name}” asks for ${atlasMany(goal.needs, 'offer')} that the other side accepts; so far ${goal.has}.` : ''; };

/** Every deal of this match, those that wait for the player first. */
export function dealOffers({ gameState, settings, foe }: DealWorld, scene: DealScene): readonly DealOffer[] {
  const { s, rival } = scene, options = (settings as GameSettingsState).negotiationOptions, cash = Math.floor(s.sides[0].cash), order = { waits: 0, agreed: 1, sent: 2, past: 3 };
  const wait = dealWaits(scene), evening = wait === undefined ? {} : { blocked: wait }, all = kernelList(kernelRecord(gameState).proposals) as readonly Proposal[], afford = (price: number): { readonly blocked?: string } => (wait === undefined && cash < price ? { blocked: `That costs ${atlasCash(price)}; you have ${atlasCash(cash)}` } : evening);
  return all.flatMap((p): DealOffer[] => {
    const pays = proposalPayer(p) === 'player', terms = dealTerms(p), name = dealName(s, p.region), price = dealPrice(p), empty = !pays && price === 0 && Object.keys(p.termDetails?.resources ?? {}).length === 0;
    const base = { id: p.id, region: p.region, title: pays ? `You pay ${terms} and take ${name}.` : `${rival} ${empty ? 'offers' : 'pays you'} ${terms} and takes ${name}.` };
    if (p.status === 'completed' || p.status === 'cancelled' || p.status === 'declined') return [{ ...base, state: 'past', text: p.status === 'completed' ? 'Settled' : p.status === 'declined' ? 'Refused' : 'Withdrawn or run out', moves: [] }];
    if (p.status === 'accepted') {
      const hand = pays && price > 500 && options.confirmExpensiveTasks && !options.autoCompleteReadyTasks, poor = pays ? cash < price : Math.floor(kernelNumber(kernelRecord(foe).money)) < price;
      return [{ ...base, state: 'agreed', text: hand ? 'A payment above $500 waits for your button.' : poor ? `It is settled at the end of a day on which ${pays ? 'you have' : `${rival} has`} the money.` : 'It is settled when you end the day.', moves: hand ? [{ key: `settle:${p.id}`, title: `Pay ${atlasCash(price)}`, detail: 'no action', spoken: `Pay ${atlasCash(price)} for ${name}`, ...afford(price) }] : [] }];
    }
    if (p.to !== 'player') return [{ ...base, state: 'sent', text: `${rival} answers when you end the day.`, moves: [{ key: `withdraw:${p.id}`, title: 'Take it back', spoken: `Take back the offer for ${name}`, style: 'plain', ...evening }] }];
    // An offer that nobody answers runs out after some turns; a day has two of them.
    const turns = options.proposalExpirationTurns, last = turns > 0 ? Math.max(s.day, Math.ceil(((p.createdTurn ?? 0) + turns + 3) / 2) - 1) : 0;
    const told = dealVerdict(scene, p), first = p.counterProposalOf ? all.find(one => one.id === p.counterProposalOf) : undefined;
    const text = [first ? `Its answer to your offer of ${dealTerms(first)}.` : '', empty ? 'It brings you nothing.' : told === '' ? '' : `For you: ${told}.`, last > 0 ? (last <= s.day ? 'It stands until you end the day.' : `It stands until the end of day ${Math.min(last, s.rules.totalDays - 1)}.`) : ''].filter(line => line !== '').join(' ');
    return [{ ...base, state: 'waits', text, moves: [
      pays ? { key: `deal:${p.id}`, title: `Pay ${atlasCash(price)}`, detail: 'no action', spoken: `Pay ${atlasCash(price)} for ${name}`, ...afford(price) } : { key: `agree:${p.id}`, title: 'Accept', detail: 'no action', spoken: `Accept: ${base.title}`, ...evening },
      { key: `decline:${p.id}`, title: 'Refuse', spoken: `Refuse: ${base.title}`, style: 'plain', ...evening }
    ] }];
  }).sort((a, b) => order[a.state] - order[b.state]);
}

/** A new offer as the player has it before them. */
export interface DealDraft { readonly region: string; readonly cash: number | null }
/** What the rival counts a region worth, and from which sum on it usually agrees. */
export function dealAgrees({ settings, foe }: DealWorld, { s }: Pick<DealScene, 's'>, code: string): { readonly worth: number; readonly from: number } {
  const t = s.rules.tables, region = t.regions.indexOf(code), worth = dealRegionValue(code), theirs = t.regions.filter((_, r) => kernelHolder(s, r) === 1).length;
  return { worth, from: Math.ceil((worth * dealThreshold(String(kernelRecord(settings).winCondition), dealStyle(kernelRecord(kernelRecord(foe).character).aiStrategy), theirs < REGION_CONTROL_MAJORITY, region >= 0 && kernelHolder(s, region) === 1)) / 50) * 50 };
}
/** The window for deals with the rival: what waits, what is agreed, and an offer of one's own. */
export function pageOfOffers(world: DealWorld, scene: DealScene, draft: DealDraft): AtlasPage {
  const { s, rival } = scene, t = s.rules.tables, offers = dealOffers(world, scene), cash = Math.floor(s.sides[0].cash), region = t.regions.indexOf(draft.region), name = dealName(s, draft.region), counts = dealAgrees(world, scene, draft.region);
  const most = Math.max(100, Math.min(3000, Math.floor(cash / 50) * 50)), sum = Math.min(most, Math.max(100, draft.cash ?? counts.from)), mine = region >= 0 && kernelHolder(s, region) === 0, goal = dealGoal(scene);
  const told = mine || cash < sum ? '' : dealVerdict(scene, { region: draft.region, from: 'player', termDetails: { cashAmount: sum } });
  const blocked = dealWaits(scene) ?? (mine ? `You hold ${name} already` : cash < 100 ? `You have ${atlasCash(cash)}` : offers.some(one => one.state === 'sent' && one.region === draft.region) ? `An offer for ${name} is on its way` : undefined);
  const list = (state: DealOffer['state'], title: string): AtlasPagePart[] => {
    const rows = offers.filter(one => one.state === state);
    return rows.length === 0 ? [] : [{ key: state, title, blocks: rows.flatMap((one): AtlasBlock[] => [{ kind: 'text', text: `${one.title} ${one.text}` }, ...(one.moves.length > 0 ? [{ kind: 'moves' as const, rows: one.moves }] : [])]) }];
  };
  const past = offers.filter(one => one.state === 'past').slice(-12).reverse();
  return {
    name: 'offers', title: `Deals with ${rival}`, actions: [], parts: [
      { key: 'rules', blocks: [{ kind: 'text', text: `Regions change hands by agreement here: whoever pays, holds the region. ${dealLands(scene)}${goal === '' ? '' : ` ${goal}`}` }] },
      ...list('waits', 'Waits for your answer'), ...list('agreed', 'Agreed'), ...list('sent', 'Your open offers'),
      { key: 'new', title: 'Make an offer', fields: [
        { kind: 'list', key: 'region', label: 'Region', value: draft.region, options: t.regions.map((code, r) => { const holder = kernelHolder(s, r); return { value: code, label: `${atlasRegionName(s, r)}${holder === null ? '' : holder === 0 ? ' (yours)' : ` (${rival} holds it)`}` }; }) },
        { kind: 'range', key: 'cash', label: 'What you pay', value: sum, min: 100, max: most, step: 50, shown: atlasCash(sum), text: `${rival} counts ${name} worth ${atlasCash(counts.worth)} and usually agrees from about ${atlasCash(counts.from)} on.` }
      ] },
      { key: 'send', blocks: [...(told === '' ? [] : [{ kind: 'text' as const, text: `If it agrees, for you: ${told}.` }]), { kind: 'moves', rows: [{ key: 'offer', title: `Offer ${atlasCash(sum)}`, detail: 'no action', spoken: `Offer ${atlasCash(sum)} for ${name}`, ...(blocked === undefined ? {} : { blocked }) }] }] },
      ...(past.length > 0 ? [{ key: 'past', title: 'Earlier', fold: true, blocks: [{ kind: 'facts' as const, rows: past.map(one => dealRow(one.id, one.text, one.title)) }] }] : [])
    ]
  };
}

// ---- In the Adviser tab and on the morning card ------------------------------------------------------------------------

const DEAL_OPEN = (title: string): AtlasMove => ({ key: 'menu:contracts', title: 'Open', spoken: `Open the contract ${title}` });
/** Contracts that run or are worth more than an ordinary day, and offers that wait for an answer. */
export function dealToday(scene: DealScene & Pick<AtlasScene, 'that' | 'deals'>): readonly AtlasBlock[] {
  const { s, that, deals } = scene;
  if (!deals || that || s.over) return [];
  const rules = dealRules(deals), contracts = rules.contracts ? dealContracts(deals, scene) : [], running = contracts.filter(c => c.state === 'running'), best = contracts.find(c => c.state === 'open' && c.good), offers = rules.offers ? dealOffers(deals, scene) : [], waits = offers.filter(one => one.state === 'waits'), due = offers.filter(one => one.state === 'agreed' && one.moves.length > 0);
  const rows: AtlasRow[] = [
    ...running.map(c => dealRow(`contract ${c.id}`, c.title, `${c.so}, until the end of day ${c.until}. ${c.next}`, c.moves[0] && c.moves[0].blocked === undefined ? c.moves[0] : DEAL_OPEN(c.title))),
    ...(best ? [dealRow(`contract ${best.id}`, `Worth it: ${best.title}`, `${best.asks}. ${best.worth}`, DEAL_OPEN(best.title))] : []),
    ...due.map(one => dealRow(`offer ${one.id}`, `Agreed: ${one.title.replace(/^You/, 'you').replace(/\.$/, '')}`, one.text, one.moves[0])),
    ...waits.map(one => dealRow(`offer ${one.id}`, one.title.replace(/\.$/, ''), one.text, { key: 'menu:negotiate', title: 'Answer', spoken: `Answer: ${one.title}` }))
  ];
  return rows.length === 0 ? [] : [{ kind: 'title', text: running.length === 0 && !best ? (waits.length + due.length > 1 ? 'Deals wait for you' : due.length > 0 ? 'A deal waits for you' : 'An offer waits for you') : waits.length + due.length > 0 ? 'Contracts and deals' : running.length + (best ? 1 : 0) > 1 ? 'Contracts' : 'A contract' }, { kind: 'facts', rows }];
}
/** What became of offers since yesterday evening, for the morning card. */
export function dealMorning(world: DealWorld | null | undefined, s: KernelState, rival: string): readonly string[] {
  if (!world || !dealRules(world).offers) return [];
  const live = kernelRecord(world.gameState), all = kernelList(live.proposals) as readonly Proposal[], told = kernelList(live.negotiationLogs).map(kernelRecord).filter(e => e.turn === s.day - 1 && !/^Player /.test(String(e.details)));
  return told.flatMap((e): string[] => {
    const p = all.find(one => one.id === e.proposalId);
    if (!p) return [];
    const name = dealName(s, p.region), terms = dealTerms(p), theirs = /^AI /.test(String(e.details)), first = all.find(one => one.id === p.counterProposalOf);
    switch (e.eventType) {
      case 'proposal_accepted': return theirs && !told.some(other => other.eventType === 'proposal_completed' && other.proposalId === p.id) ? [`${rival} agrees to ${terms} for ${name}`] : [];
      case 'proposal_declined': return theirs && !all.some(one => one.counterProposalOf === p.id) ? [`${rival} refuses ${terms} for ${name}`] : [];
      case 'counter_proposal': return [`${rival} wants ${terms} for ${name}${first ? `, not ${dealTerms(first)}` : ''}`];
      case 'proposal_sent': return theirs ? [`${rival} offers ${terms} for ${name}`] : [];
      case 'proposal_completed': return !/transferred/.test(String(e.details)) ? [] : [proposalPayer(p) === 'player' ? `You paid ${terms}, and ${name} is yours` : `${rival} paid you ${terms} and holds ${name} now`];
      case 'proposal_cancelled': return /expired/.test(String(e.details)) ? [`Nobody answered in time: the offer for ${name} is over`] : [];
      default: return [];
    }
  });
}
