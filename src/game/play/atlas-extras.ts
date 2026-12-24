// <imports> written by `npm run imports`: do not edit this block
import { EQUIPMENT_SHOP_REGIONS, LOAN_AMOUNT, LOAN_INTEREST_RATE, LOAN_TIERS, SABOTAGE_ACTIONS, SHOP_ITEMS } from '../data/regions-challenges-goods';
import { type GameModeSelection, getActionPointCost, upsertDebuff } from '../data/types';
import { type GameSettingsState } from '../saves/save-load-replay';
import { isCompetitiveModeSelection } from '../rules/actions-and-reducer';
import { advancedLoanRate, getCreditScoreRange, getEarlyRepaymentDiscount, getEffectiveItemCost } from '../rules/economy-and-teams';
import { getActorRegionalStanding } from '../assistants/command-center';
import { applyReputationToShopPrice } from '../rules/challenge-decisions';
import { type AtlasBlock, type AtlasMove, type AtlasRegionPanel, type AtlasRow } from '../../atlas/types';
import { atlasPercent } from '../../atlas/layout';
import { kernelNumber, kernelRecord } from '../../kernel/tables';
import { kernelBeside, kernelCopy, kernelList, kernelReadMods, type KernelState } from '../../kernel/state';
import { kernelActionsLeft, type KernelMove } from '../../kernel/play';
import { type MindForecast } from '../../mind/forecast';
import { atlasCash, atlasList, atlasMany, atlasPlus, atlasValue } from './atlas-quotes';
import { atlasChance, type AtlasScene } from './atlas-view';
// </imports>
// ============================================================================
// V12.0 THE ATLAS: EQUIPMENT, SABOTAGE, DOUBLE OR NOTHING, THE BANK
// ============================================================================
// Four optional systems that are no moves of the shared rulebook: the game carries them out itself, and the rulebook reads
// what they changed (odds, fares, cash, debts). Here they become plain data, rows and answers. What one of them is worth is asked
// of the one forecast: the match as it would stand after it, against the match as it stands.
// ============================================================================

export interface AtlasGear {
  readonly id: string;
  readonly name: string;
  /** What it changes, in words, and whether that is anything in this match. */
  readonly does: string;
  readonly works: boolean;
  readonly price: number;
  readonly own: boolean;
}
export interface AtlasHarm {
  readonly id: string;
  readonly name: string;
  readonly does: string;
  readonly price: number;
  /** For how many of the rival's days, and how many are left while it works. */
  readonly days: number;
  readonly left: number;
  /** How likely it works: always, unless the match counts regional standing. */
  readonly chance: number;
}
/** A loan of the bank: one on offer, or one that runs. */
export interface AtlasLoan {
  readonly id: string;
  readonly name: string;
  readonly amount: number;
  /** Interest of one night. */
  readonly night: number;
  /** What is owed today, and what paying it back costs now (less, where early repayment is rewarded). A loan on offer owes its amount. */
  readonly owes: number;
  readonly now: number;
  /** What the bank takes by itself when the days are over, and in the night after which day. */
  readonly takes: number;
  readonly ends: number;
  /** The level it is given from. */
  readonly level: number;
}
/** `most` = how many may run at a time; `credit` = what the credit score does to the interest, '' where it does not count. */
export interface AtlasBank { readonly owed: readonly AtlasLoan[]; readonly offers: readonly AtlasLoan[]; readonly most: number; readonly credit: string }
/** What of these systems this match has. `gear`, `harm` or `bank` null = that rule is off; `risk` = the prize that may be doubled or lost, 0 = none. */
export interface AtlasExtras {
  readonly gear: readonly AtlasGear[] | null;
  readonly harm: readonly AtlasHarm[] | null;
  readonly bank: AtlasBank | null;
  readonly risk: number;
  readonly doubles: boolean;
  /** Actions a purchase and a sabotage take. */
  readonly takes: { readonly gear: number; readonly harm: number };
  /** Sabotage that the player suffers today. */
  readonly suffered: readonly { readonly name: string; readonly does: string }[];
  /** What this does to the match: every outcome with its share. Empty = no such thing. */
  readonly after: (s: KernelState, key: string) => readonly { readonly s: KernelState; readonly share: number }[];
}
type AtlasExtraScene = Pick<AtlasScene, 's' | 'wait' | 'rival' | 'extras' | 'aim' | 'ahead' | 'foresee' | 'that'>;

const ATLAS_SITE_KINDS: Readonly<Record<string, string>> = { physical: 'active sites', social: 'social sites', wildlife: 'wildlife sites', educational: 'learning sites' };
function atlasGearDoes(effects: { readonly travelDiscount?: number; readonly xpBonus?: number; readonly challengeBonus?: Readonly<Record<string, number>> }): string {
  const list = [effects.travelDiscount ? `fares ${Math.round(effects.travelDiscount * 100)}% lower` : '', effects.xpBonus ? `${Math.round(effects.xpBonus * 100)}% more experience` : '', ...Object.entries(effects.challengeBonus ?? {}).map(([kind, bonus]) => `${ATLAS_SITE_KINDS[kind] ?? kind} +${Math.round(bonus * 100)} points`)].filter(text => text !== '');
  return list.join(', ').replace(/^./, letter => letter.toUpperCase());
}
const ATLAS_HARM_DOES: Readonly<Record<string, string>> = { customs_hold: 'No trips', border_lockdown: 'No trips', rumors: 'Goods sell for 20% less', market_panic: 'Goods sell for 35% less', challenge_jitters: 'Odds 12 points lower', gear_jam: 'Equipment does nothing' };
const atlasHarmDoes = (id: string, days: number): string => `${ATLAS_HARM_DOES[id] ?? 'It hurts'} ${days > 1 ? 'today and tomorrow' : 'today'}`;
/** How likely sabotage works against somebody whose region stands behind them. */
export function sabotageChance(gameState: unknown, attacker: string, target: { readonly id: string; readonly currentRegion?: string }): number {
  const region = target.currentRegion || 'NSW';
  return 0.70 - Math.min(0.50, Math.max(0, getActorRegionalStanding(gameState, target.id, region) * 0.005)) + Math.min(0.25, Math.max(0, getActorRegionalStanding(gameState, attacker, region) * 0.0025));
}
export const equipmentPrice = (item: (typeof SHOP_ITEMS)[number], player: unknown, region: string, gameState: unknown, settings: GameSettingsState): number =>
  Math.round(applyReputationToShopPrice(getEffectiveItemCost(item, { ...kernelRecord(player), currentRegion: region }, gameState), kernelRecord(player), region, settings));

/** The bank's loans for the player. `ease` = the lighter terms of a side that is far behind. */
function atlasBank(day: number, me: Record<string, unknown>, set: GameSettingsState, ease: number): AtlasBank {
  const penalty = set.defaultPenaltyMultiplier, credit = getCreditScoreRange(kernelNumber(me.creditScore) || 50), dearer = Math.round((credit.multiplier - 1) * 100);
  const loan = (id: string, tier: string, amount: number, rate: number, term: number, accrued: number, left: number, level: number): AtlasLoan => {
    const night = amount * (rate / term) * set.interestAccrualRate, owes = amount + accrued;
    return { id, name: LOAN_TIERS.find(one => one.id === tier)?.name ?? 'Loan', amount, night, owes, now: amount + accrued * (set.earlyRepaymentEnabled ? getEarlyRepaymentDiscount() : 1), takes: (owes + left * night) * penalty, ends: day + left - 1, level };
  };
  return {
    owed: kernelList(me.advancedLoans).map(kernelRecord).map(one => loan(String(one.id), String(one.tierId), kernelNumber(one.amount), kernelNumber(one.actualInterestRate), Math.max(1, kernelNumber(one.term)), kernelNumber(one.accrued), Math.max(1, kernelNumber(one.daysRemaining)), 0)),
    offers: LOAN_TIERS.map(tier => loan(tier.id, tier.id, tier.amount, advancedLoanRate(tier, kernelNumber(me.creditScore), set, ease), tier.term, 0, tier.term, tier.levelRequired)), most: set.maxSimultaneousLoans,
    credit: !set.creditScoreEnabled ? '' : `Your credit score is ${Math.round(kernelNumber(me.creditScore) || 50)}, ${credit.label.toLowerCase()}: ${dearer === 0 ? 'the usual interest' : `${Math.abs(dearer)}% ${dearer > 0 ? 'more' : 'less'} interest`}.`
  };
}

const atlasExtraRules = (live: Record<string, unknown>, set: Record<string, unknown>): { shop: boolean; harms: boolean; doubles: boolean; lends: boolean } => ({ lends: set.advancedLoansEnabled === true && set.advancedLoansAccessMode !== 'ai_only', shop: set.equipmentShopEnabled === true, harms: set.sabotageEnabled === true && isCompetitiveModeSelection(live.selectedMode as GameModeSelection), doubles: set.doubleOrNothingEnabled === true });
/** Changes whenever the answer of atlasExtras would. Empty = none of the four systems is switched on. */
export function atlasExtrasKey(match: unknown, you: unknown, foe: unknown, settings: unknown, ease = 1): string {
  const live = kernelRecord(match), me = kernelRecord(you), other = kernelRecord(foe), set = kernelRecord(settings), { shop, harms, doubles, lends } = atlasExtraRules(live, set);
  if (!shop && !harms && !doubles && !lends) return '';
  return JSON.stringify([lends && [me.advancedLoans, me.creditScore, ease, set.creditScoreEnabled, set.maxSimultaneousLoans, set.interestAccrualRate, set.loanTierUnlockSpeedMultiplier, set.earlyRepaymentEnabled, set.defaultPenaltyMultiplier], shop, harms, doubles, me.equipment, me.debuffs, me.currentRegion, other.debuffs, other.currentRegion, live.day, live.turnCounter, live.weather, live.season, live.eventMultiplier, live.activeEvent, live.currentTurn, live.doubleOrNothingAvailable === true && live.lastChallengeReward, set.regionalStandingEnabled === true && live.standingPerActor, set.challengeApproachesEnabled === true && me.regionalReputation, set.actionPointCosts]);
}
/** What this match has of the four systems, or null when none of them is switched on. */
export function atlasExtras(match: unknown, you: unknown, foe: unknown, settings: unknown, ease = 1): AtlasExtras | null {
  const live = kernelRecord(match), me = kernelRecord(you), other = kernelRecord(foe), set = kernelRecord(settings), { shop, harms, doubles, lends } = atlasExtraRules(live, set);
  if (!shop && !harms && !doubles && !lends) return null;
  const owned = kernelList(me.equipment).map(String), at = String(me.currentRegion ?? ''), store = EQUIPMENT_SHOP_REGIONS.includes(at) ? at : EQUIPMENT_SHOP_REGIONS[0], chosen = settings as GameSettingsState, takes = { gear: getActionPointCost('equipment_purchase', chosen, false), harm: getActionPointCost('sabotage', chosen, false) };
  const left = (raw: unknown, id: string): number => Math.max(0, ...kernelList(raw).map(kernelRecord).filter(one => one.type === id).map(one => kernelNumber(one.remainingDays))), standing = set.regionalStandingEnabled === true;
  const gear = !shop ? null : SHOP_ITEMS.map((item): AtlasGear => { const does = atlasGearDoes(item.effects as Parameters<typeof atlasGearDoes>[0]); return { id: item.id, name: item.name, works: does !== '', does: does || 'Changes nothing in this match', price: equipmentPrice(item, me, store, live, chosen), own: owned.includes(item.id) }; });
  const harm = !harms ? null : SABOTAGE_ACTIONS.map((one): AtlasHarm => ({ id: one.id, name: one.name, does: atlasHarmDoes(one.id, one.duration), price: one.cost, days: one.duration, left: left(other.debuffs, one.id), chance: standing ? sabotageChance(live, String(me.id ?? 'player'), { id: String(other.id ?? 'ai'), currentRegion: String(other.currentRegion ?? '') }) : 1 }));
  const bank = lends ? atlasBank(kernelNumber(live.day), me, chosen, ease) : null, risk = doubles && live.doubleOrNothingAvailable === true ? Math.max(0, kernelNumber(live.lastChallengeReward)) : 0;
  return {
    gear, harm, bank, risk, doubles, takes,
    suffered: set.sabotageEnabled !== true ? [] : SABOTAGE_ACTIONS.flatMap(one => { const days = left(me.debuffs, one.id); return days > 0 ? [{ name: one.name, does: atlasHarmDoes(one.id, days).replace(/^./, letter => letter.toLowerCase()) }] : []; }),
    after: (s, key) => {
      const [kind, id] = key.split(/:(.*)/s), tables = s.rules.tables, changed = (price: number, actions: number): KernelState => { const c = kernelCopy(s); c.sides[0].cash -= price; c.sides[0].used += actions; return c; };
      if (kind === 'double') return risk > 0 ? [{ s: changed(risk, 0), share: 0.5 }, { s: changed(-risk, 0), share: 0.5 }] : []; // lost, then won
      if (kind === 'loan' || kind === 'pay') {
        const loan = (kind === 'loan' ? bank?.offers : bank?.owed)?.find(one => one.id === id);
        if (!loan) return [];
        const c = changed(kind === 'loan' ? -loan.amount : loan.now, 0), debt = kind === 'loan' ? atlasLoanCosts(s, loan) : -loan.owes; // a loan is weighed with all the interest it will cost
        c.sides[0].otherDebt += debt; c.sides[0].otherWorth -= debt;
        return [{ s: c, share: 1 }];
      }
      if (kind === 'gear') {
        const item = gear?.find(one => one.id === id);
        if (!item) return [];
        const c = changed(item.price, takes.gear), worn = [...owned, item.id];
        c.sides[0].mods = kernelReadMods({ ...me, equipment: worn }, 0, live, set, tables, c.sides[0].mods); c.sides[0].otherWorth += kernelBeside({ equipment: worn }).worth - kernelBeside({ equipment: owned }).worth;
        return [{ s: c, share: 1 }];
      }
      const one = kind === 'harm' ? harm?.find(x => x.id === id) : undefined;
      if (!one) return [];
      const c = changed(one.price, takes.harm); c.sides[1].mods = kernelReadMods({ ...other, debuffs: upsertDebuff(kernelList(other.debuffs) as Parameters<typeof upsertDebuff>[0], one.id, one.days) }, 1, live, set, tables, c.sides[1].mods);
      return one.chance >= 1 ? [{ s: c, share: 1 }] : [{ s: c, share: one.chance }, { s: changed(one.price, takes.harm), share: 1 - one.chance }];
    }
  };
}

/** Whether the bank takes a loan back before the match is over. */
const atlasLoanEnds = (s: KernelState, loan: AtlasLoan): boolean => loan.ends < s.rules.totalDays;
/** All that a loan will have cost at the end, if nobody pays it back earlier. */
const atlasLoanCosts = (s: KernelState, loan: AtlasLoan): number => (atlasLoanEnds(s, loan) ? loan.takes : loan.owes + loan.night * (s.rules.totalDays - s.day));
/** What a loan costs, and what becomes of it when nobody pays it back. */
export const atlasLoanTold = (s: KernelState, loan: AtlasLoan): string => `${atlasCash(loan.night)} interest a night. ${atlasLoanEnds(s, loan) ? `After day ${loan.ends} the bank takes ${atlasCash(loan.takes)} back.`
  : s.rules.goal === 'money' || s.rules.goal === 'netWorth' ? `The match ends before that: ${atlasCash(atlasLoanCosts(s, loan))} would count against you then.` : 'The match ends before the bank takes it back.'}`;

/** Why the button for this cannot be pressed now, or undefined. */
export function atlasExtraBlocked({ s, wait, extras }: Pick<AtlasExtraScene, 's' | 'wait' | 'extras'>, key: string): string | undefined {
  const [kind, id] = key.split(/:(.*)/s), side = s.sides[0], cash = Math.floor(side.cash), have = (price: number): string | undefined => (cash < price ? `That costs ${atlasCash(price)}; you have ${atlasCash(cash)}` : undefined);
  const acts = (takes: number): string | undefined => (s.rules.limited && kernelActionsLeft(s, 0) < takes ? 'No actions left today' : undefined);
  if (s.over) return 'The match is over';
  if (wait !== '') return wait;
  if (kind === 'double') return !extras?.risk ? 'Nothing to risk now' : cash < extras.risk ? `You need the ${atlasCash(extras.risk)} in hand` : undefined;
  if (kind === 'gear') { const item = extras?.gear?.find(one => one.id === id); return !item ? 'Not in this match' : item.own ? 'You own it already' : !EQUIPMENT_SHOP_REGIONS.includes(s.rules.tables.regions[side.region]) ? 'Sold in New South Wales and Victoria only' : acts(extras!.takes.gear) ?? have(item.price); }
  if (kind === 'loan') { const loan = extras?.bank?.offers.find(one => one.id === id); return !loan ? 'Not in this match' : side.level < loan.level ? `From level ${loan.level} on; you are level ${side.level}` : extras!.bank!.owed.length >= extras!.bank!.most ? `No more than ${atlasMany(extras!.bank!.most, 'loan')} at a time` : undefined; }
  if (kind === 'pay') { const loan = extras?.bank?.owed.find(one => one.id === id); return !loan ? 'It is paid back already' : have(Math.ceil(loan.now)); }
  const one = kind === 'harm' ? extras?.harm?.find(x => x.id === id) : undefined;
  return !one ? 'Not in this match' : one.left > 0 ? 'Works already' : acts(extras!.takes.harm) ?? have(one.price);
}
/** The buttons that the game carries out itself. */
export type AtlasExtraKind = 'gear' | 'harm' | 'double' | 'loan' | 'pay';
export const ATLAS_EXTRA_KEY = /^(double$|(gear|harm|loan|pay):)/;
/** The button for one of them, blocked with its reason when it cannot be pressed. */
export function atlasExtraMove(scene: Pick<AtlasExtraScene, 's' | 'wait' | 'extras'>, key: string, title: string, detail?: string, spoken?: string): AtlasMove {
  const blocked = atlasExtraBlocked(scene, key);
  return { key, title, ...(detail ? { detail } : {}), ...(blocked === undefined ? {} : { blocked }), ...(spoken ? { spoken } : {}) };
}

// ---- What it is worth ------------------------------------------------------------------------------------------------

export interface AtlasExtraWorth {
  /** Change of the win chance; null where the scores do not decide the match. */
  readonly chance: number | null;
  /** Change of the likely lead at the end (alone: of the own finish). */
  readonly end: number;
  /** The win chance on the screen after every outcome. */
  readonly each: readonly number[];
}
/** The one forecast of the match with it against the match without it: just what the screen shows before and after the press. */
export function atlasExtraWorth(scene: Pick<AtlasExtraScene, 's' | 'ahead' | 'foresee' | 'extras'>, key: string): AtlasExtraWorth | null {
  const outcomes = scene.extras?.after(scene.s, key) ?? [];
  return outcomes.length === 0 || scene.s.over ? null : atlasWorthOf(scene, outcomes);
}
/** The same for any change of the match: every outcome with its share. */
export function atlasWorthOf({ ahead, foresee }: Pick<AtlasExtraScene, 'ahead' | 'foresee'>, outcomes: readonly { readonly s: KernelState; readonly share: number }[]): AtlasExtraWorth {
  const each = outcomes.map(one => foresee(one.s)), mean = (of: (f: MindForecast) => number): number => outcomes.reduce((sum, one, i) => sum + one.share * of(each[i]), 0), last = (f: MindForecast): number => f.ahead[f.ahead.length - 1]?.[1] ?? f.now[0] - f.now[1];
  return { chance: ahead.chance === null ? null : mean(f => f.chance ?? 0) - ahead.chance, end: mean(last) - last(ahead), each: ahead.chance === null ? [] : each.map(f => f.chance ?? 0) };
}
/** In words: "win chance +3 points, likely lead +$900 at the end". */
export function atlasExtraTold(s: KernelState, { chance, end }: AtlasExtraWorth): string {
  const points = chance === null ? 0 : Math.round(chance * 100), rounded = Math.round(end / 50) * 50, money = s.rules.goal === 'money' || s.rules.goal === 'netWorth';
  const lead = money ? (rounded === 0 ? '' : `${chance === null ? 'likely finish' : 'likely lead'} ${atlasPlus(rounded)}`) : Math.abs(end) < 0.05 || /^\D*0(\.0)? /.test(atlasValue(s, end, true)) ? '' : `${chance === null ? 'likely finish' : 'likely lead'} ${atlasValue(s, end, true)}`;
  const win = chance === null ? '' : points === 0 ? 'win chance unchanged' : `win chance ${points > 0 ? '+' : '−\u2060'}${atlasMany(Math.abs(points), 'point')}`;
  return [win, lead].filter(text => text !== '').join(', ') || 'no difference to speak of';
}
/** More than the forecast can be wrong by: worth recommending. */
export const atlasExtraPays = (s: KernelState, { chance, end }: AtlasExtraWorth): boolean => (chance === null ? end > (s.rules.goal === 'money' || s.rules.goal === 'netWorth' ? 300 : 0.1) : chance > 0.005 || (chance > -0.003 && end > (s.rules.goal === 'money' || s.rules.goal === 'netWorth' ? 300 : 0.1)));

// ---- Where they stand on the Atlas -------------------------------------------------------------------------------------

export const ATLAS_ASK_GEAR = 'Which equipment is worth buying?', ATLAS_ASK_HARM = 'Which sabotage is worth its price?', ATLAS_ASK_LOAN = 'Which loan is worth taking?', ATLAS_ASK_BUSINESS = 'Which business is worth buying?';
/** The question that compares them, as a row with a button. */
const atlasCompareRow = (key: string, text: string, question: string): AtlasRow => ({ key, label: 'What is worth it?', text, move: { key: `ask:${question}`, title: 'Compare', spoken: question } });
const atlasTakes = (s: KernelState, actions: number): string => (!s.rules.limited ? '' : actions > 0 ? ` and takes ${atlasMany(actions, 'action')}` : ' and takes no action');

/** Equipment in the tab of a region that sells it, and sabotage where the player stands. */
export function atlasExtraGroups(scene: AtlasExtraScene, region: number): readonly AtlasRegionPanel['more'][number][] {
  const { s, extras, rival } = scene, here = s.sides[0].region === region, out: AtlasRegionPanel['more'][number][] = [];
  if (extras?.gear && EQUIPMENT_SHOP_REGIONS.includes(s.rules.tables.regions[region])) {
    const own = extras.gear.filter(one => one.own), idle = extras.gear.filter(one => !one.works && !one.own), useful = extras.gear.filter(one => one.works && !one.own).sort((a, b) => a.price - b.price), compare = atlasCompareRow('gear ask', 'All pieces compared by what they change in this match.', ATLAS_ASK_GEAR);
    const row = (one: AtlasGear): AtlasRow => ({ key: `gear ${one.id}`, label: one.name, text: `${one.does}.`, move: atlasExtraMove(scene, `gear:${one.id}`, atlasCash(one.price), undefined, `Buy ${one.name} for ${atlasCash(one.price)}`) });
    const more = [...useful.slice(4).map(row), ...(idle.length > 0 ? [{ key: 'gear idle', label: 'Without effect in this match', text: `${atlasList(idle.map(one => one.name))}.` }] : [])], yours = own.length > 0 ? ` You own ${atlasList(own.map(one => one.name))}.` : '';
    out.push(here ? { key: 'gear', title: 'Equipment', note: `Bought once, a piece works for the rest of the match${atlasTakes(s, extras.takes.gear).replace(' takes', ' its purchase takes')}.${yours}`, rows: useful.length > 0 ? [compare, ...useful.slice(0, 4).map(row)] : [], ...(more.length > 0 ? { rest: { title: 'The other pieces', rows: more } } : {}) }
      : { key: 'gear', title: 'Equipment', note: `Sold here, from about ${atlasCash(useful[0]?.price ?? 0)} on. You have to be here to buy it.${yours}`, rows: useful.length > 0 ? [compare] : [] });
  }
  if (extras?.harm && here && rival !== '') {
    const chance = extras.harm[0]?.chance ?? 1;
    out.push({
      key: 'harm', title: `Slow ${rival} down`, note: `Sabotage hits ${rival}’s next turn${atlasTakes(s, extras.takes.harm)}.${chance < 1 ? ` It works ${atlasPercent(chance)} of the time: ${rival}’s standing where it is protects it.` : ''}`,
      rows: [atlasCompareRow('harm ask', `What each of them would do to ${rival} now.`, ATLAS_ASK_HARM), ...extras.harm.map((one): AtlasRow => ({ key: `harm ${one.id}`, label: one.name, text: `${one.does}.${one.left > 0 ? ' It works now.' : ''}`, move: atlasExtraMove(scene, `harm:${one.id}`, atlasCash(one.price), undefined, `${one.name} for ${atlasCash(one.price)}`) }))]
    });
  }
  return out;
}

/** The bank, where the player stands: what runs, and what it lends. */
export function atlasBankGroup(scene: AtlasExtraScene): readonly AtlasRegionPanel['more'][number][] {
  const { s, extras } = scene, bank = extras?.bank;
  if (!bank) return [];
  const owed = bank.owed.map((loan): AtlasRow => ({ key: `pay ${loan.id}`, label: `${loan.name}, to pay back`, text: atlasLoanTold(s, loan), move: atlasExtraMove(scene, `pay:${loan.id}`, `Pay ${atlasCash(loan.now)}`, undefined, `Pay ${loan.name} back for ${atlasCash(loan.now)}`) }));
  return [{
    key: 'bank', title: 'The bank', note: `Its loans cost less than the ordinary one, but when their days are over it takes the money back by itself.${s.rules.limited ? ' They take no action.' : ''}${bank.credit === '' ? '' : ` ${bank.credit}`}`,
    rows: [atlasCompareRow('bank ask', 'What each loan would do for you now.', ATLAS_ASK_LOAN), ...owed, ...bank.offers.map((loan): AtlasRow => ({ key: `loan ${loan.id}`, label: `${loan.name}: ${atlasCash(loan.amount)}`, text: atlasLoanTold(s, loan), move: atlasExtraMove(scene, `loan:${loan.id}`, 'Borrow', undefined, `Borrow ${atlasCash(loan.amount)} from the bank`) }))]
  }];
}
/** When the adviser's move is to borrow: the bank lends for a fraction of the ordinary interest. */
export function atlasBankFirst(scene: AtlasExtraScene, best: KernelMove | null): readonly AtlasBlock[] {
  const open = best?.t === 'borrow' ? (scene.extras?.bank?.offers ?? []).filter(one => atlasExtraBlocked(scene, `loan:${one.id}`) === undefined) : [], loan = open[open.length - 1]; // the largest that can be had
  if (!loan) return [];
  return [{ kind: 'title', text: 'The bank is cheaper' }, { kind: 'text', text: `${loan.name}: ${atlasCash(loan.amount)}. ${atlasLoanTold(scene.s, loan)} The ordinary loan costs ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE)} a night.` }, { kind: 'moves', rows: [atlasExtraMove(scene, `loan:${loan.id}`, `Borrow ${atlasCash(loan.amount)}`, 'from the bank')] }];
}

/** The prize of the last win may be doubled or lost: what that does, and what the adviser thinks of it. */
export function atlasRiskIt(scene: AtlasExtraScene): readonly AtlasBlock[] {
  const { s, extras, ahead, that, aim } = scene, risk = extras?.risk ?? 0;
  if (risk <= 0 || that || s.over) return [];
  const worth = aim ? null : atlasExtraWorth(scene, 'double'), chance = worth?.chance ?? null, [lost, won] = worth?.each ?? [];
  const verdict = aim ? 'I would keep the money for your goals.' : chance === null || won === undefined || lost === undefined ? 'On average it brings nothing: I would leave it.'
    : `Your win chance: ${atlasChance(ahead.chance!)} now, ${atlasChance(won)} if it works, ${atlasChance(lost)} if not. ${chance > 0.005 ? 'Risk is what helps here: I would take it.' : chance < -0.005 ? 'I would leave it.' : 'On average that changes nothing.'}`;
  return [{ kind: 'title', text: 'Double or nothing' }, { kind: 'text', text: `One even draw for the ${atlasCash(risk)} you just won: the same again, or gone. ${verdict}` }, { kind: 'moves', rows: [atlasExtraMove(scene, 'double', `Risk ${atlasCash(risk)}`, '50%, no action', `Risk the ${atlasCash(risk)} you just won, at 50%`)] }];
}

/** What the rival did to the player, for the morning card. */
export const atlasSuffered = (extras: AtlasExtras | null | undefined, rival: string): readonly string[] => (extras?.suffered ?? []).map(one => `${rival || 'The rival'} used ${one.name} on you: ${one.does}`);
/** What the game says itself about a press on one of these buttons: the Atlas tells it in its own words. */
export const ATLAS_EXTRA_WORDS = /^(Double or Nothing (SUCCESS|FAILED)!|Sabotage used: |Sabotage attempt failed!|🤖 .+ (is affected by|used) |.+ is active on you\.$|(⚠️ )?Mercy rule: |(🏁 )?Final day! )/u;
/** What the press did: `went` = it worked (the draw was won). */
export function atlasExtraDone(extras: AtlasExtras, key: string, went: boolean, rival: string): string {
  const [kind, id] = key.split(/:(.*)/s), gear = extras.gear?.find(one => one.id === id), harm = extras.harm?.find(one => one.id === id), low = (text: string): string => text.replace(/^./, letter => letter.toLowerCase());
  if (kind === 'gear' && gear) return `${gear.name} is yours: ${low(gear.does)} from now on.`;
  const loan = (kind === 'loan' ? extras.bank?.offers : kind === 'pay' ? extras.bank?.owed : undefined)?.find(one => one.id === id);
  if (loan) return kind === 'loan' ? `${loan.name}: ${atlasPlus(loan.amount)} from the bank.` : `${loan.name} is paid back.`;
  if (kind === 'harm' && harm) return went ? `${harm.name} works on ${rival}: ${low(harm.does)}.` : `${harm.name} failed: the ${atlasCash(harm.price)} are gone.`;
  return '';
}
