// <imports> written by `npm run imports`: do not edit this block
import { REGIONS } from '../data/regions-challenges-goods';
import { type ActiveDilemma, DILEMMA_TEMPLATE_BY_ID } from '../rules/scenarios-and-dilemmas';
import { V111_DEAL_DAYS, v111ChoiceCost, v111ChoiceLines, type V111Deal, v111DealWins, v111DilemmaDeal } from '../data/foundations-v111';
import { isContestedMatch } from '../data/foundations-v115';
import { type AtlasBlock, type AtlasRow } from '../../atlas/types';
import { ATLAS_REGION_NAMES } from '../../atlas/geo';
import { atlasRegionKnown } from '../../atlas/panels';
import { kernelNumber, kernelRecord } from '../../kernel/tables';
import { kernelList } from '../../kernel/state';
import { atlasCash, atlasMany } from './atlas-quotes';
import { type AtlasScene } from './atlas-view';
import { type AtlasAim, type AtlasGoal } from './atlas-aim';
// </imports>
// ============================================================================
// REGIONAL DECISIONS
// ============================================================================
// Now and then a region asks the player to decide something ("How should the port be built?"). The story, the options and what they
// bring come from the world systems of earlier versions, and so does carrying an answer out. This file turns the open decision and
// the money that earlier answers still bring into plain data and words for the Atlas. Contested matches have decisions of their own.
// ============================================================================

export interface RegionalOption {
  readonly key: string;
  readonly label: string;
  /** What it does in this match, in full. */
  readonly text: string;
  readonly price: number;
  /** How far it moves the player's standing in the region. */
  readonly standing: number;
  /** From how many wins in the region on it brings more than it costs; 0 = always, -1 = no cash comes back. */
  readonly pays: number;
}
export interface RegionalDecision { readonly id: string; readonly region: string; readonly title: string; readonly text: string; readonly since: number; readonly until: number; readonly options: readonly RegionalOption[] }
/** An earlier answer that still pays something back. */
export interface RegionalDebt { readonly key: string; readonly label: string; readonly region: string; readonly day: number; readonly back: number; readonly perWin: number; readonly most: number; readonly won: number }
/** `offers`: contracts that a region offers since this morning. */
export interface RegionalDesk { readonly open: RegionalDecision | null; readonly owed: readonly RegionalDebt[]; readonly offers: readonly string[] }

const regionalName = (code: string): string => (atlasRegionKnown(code) ? ATLAS_REGION_NAMES[code] : 'Australia');
/** The map's own names for the regions. */
export const regionalSays = (text: string): string => Object.keys(REGIONS).reduce((said, code) => (atlasRegionKnown(code) ? said.replaceAll(REGIONS[code].name, ATLAS_REGION_NAMES[code]) : said), text);

/** The decision that waits in this match and what earlier ones still bring, or null when this kind of match has none. */
export function regionalDesk(gameState: unknown, settings: unknown): RegionalDesk | null {
  const live = kernelRecord(gameState), set = kernelRecord(settings), content = kernelRecord(live.contentState), last = Math.max(1, kernelNumber(set.totalDays, 30) - 1);
  if (set.v93ContentEnabled === false || isContestedMatch(live) || live.gameMode !== 'game' || live.gameOver) return null;
  const waits = content.activeDilemma as ActiveDilemma | null | undefined, day = kernelNumber(live.day, 1);
  const options = (d: ActiveDilemma): RegionalOption[] => d.choices.map(choice => {
    const price = v111ChoiceCost(choice), deal = v111DilemmaDeal(live, set, d, choice, 'player'), standing = choice.effects.reduce((sum, effect) => sum + (effect.k === 'standing' ? effect.delta : 0), 0);
    return { key: choice.id, label: choice.label, price, standing, pays: !deal ? -1 : Math.max(0, Math.ceil((price - deal.back) / Math.max(1, deal.perWin))), text: regionalSays(v111ChoiceLines(live, set, d, choice, 'player').join(' ')) };
  });
  const owed = kernelList(content.resolved).map(kernelRecord).flatMap((one): RegionalDebt[] => {
    const deal = kernelRecord(one.deal), pay = kernelNumber(deal.payDay), region = String(one.regionId ?? '');
    if (one.deal === undefined || deal.paid !== undefined || pay <= day) return [];
    return [{
      key: String(one.id), region, day: pay, back: kernelNumber(deal.back), perWin: kernelNumber(deal.perWin), most: kernelNumber(deal.maxWins), won: v111DealWins(one.deal as V111Deal, region, live, 'player'),
      label: DILEMMA_TEMPLATE_BY_ID[String(one.templateId)]?.choices.find(choice => choice.id === one.choiceId)?.label ?? 'Your decision'
    }];
  });
  const contracts = kernelRecord(live.regionalContracts), offers = kernelList(content.offers).map(kernelRecord).filter(one => one.offeredDay === day).map(one => kernelRecord(contracts[String(one.contractId)])).filter(one => one.status === 'available');
  const open = waits && Array.isArray(waits.choices) && waits.choices.length > 0 ? { id: waits.id, region: waits.regionId, title: regionalSays(waits.title), text: regionalSays(waits.prompt), since: waits.openedDay, until: Math.min(last, waits.expiresDay), options: options(waits) } : null;
  // A question whose answers all leave the match as it is asks for nothing: it stays off the screen.
  const matters = open !== null && open.options.some(option => option.price > 0 || !/^Your cash, goods, trips and odds stay as they are\.$/.test(option.text));
  return { open: matters ? open : null, owed, offers: offers.map(one => `${regionalSays(String(one.title ?? 'A contract'))}, pays ${atlasCash(kernelNumber(kernelRecord(one.rewards).money))}`) };
}

/** What an option costs and does, with the standing a goal of this match asks for. */
export function regionalTells(option: RegionalOption, region: string, goal: { readonly name: string; readonly has: number; readonly needs: number } | null = null): string {
  const free = option.price <= 0, from = option.pays > 0 ? ` So it pays from ${atlasMany(option.pays, 'win')} there on.` : '';
  const standing = goal && option.standing !== 0 ? ` ${/standing/i.test(option.text) ? '' : `Your standing in ${regionalName(region)}: ${option.standing > 0 ? '+' : '−'}${Math.abs(option.standing)}. `}“${goal.name}” asks for ${goal.needs}.` : '';
  return `${free ? 'Costs nothing.' : /^This is a gift/.test(option.text) ? '' : `Costs ${atlasCash(option.price)}.`} ${option.text}${from}${standing}`.trim();
}
/** What is said once an option was chosen. */
export function regionalChosen(option: RegionalOption, region: string): string {
  const standing = option.standing !== 0 && /standing/i.test(option.text) ? ` Your standing in ${regionalName(region)}: ${option.standing > 0 ? '+' : '−'}${Math.abs(option.standing)}.` : '';
  return `You chose “${option.label}”${option.price > 0 ? ` for ${atlasCash(option.price)}` : ''}.${standing}${option.pays >= 0 ? ' What it brings back is in the Plan tab.' : ''}${/contract offer/.test(option.text) ? ' The contract offer is in the menu.' : ''}`;
}
const regionalGoal = (aim: AtlasAim | null | undefined): AtlasGoal | null => aim?.goals.find(goal => /standing/i.test(goal.type) && !goal.done) ?? null;

/** The rows of the open decision, each with its button. */
export function regionalRows({ s, wait, aim }: Pick<AtlasScene, 's' | 'wait' | 'aim'>, open: RegionalDecision): readonly AtlasRow[] {
  const cash = Math.floor(s.sides[0].cash);
  return open.options.map(option => ({
    key: `choose:${option.key}`, label: option.label, text: regionalTells(option, open.region, regionalGoal(aim)),
    move: { key: `choose:${option.key}`, title: 'Choose', spoken: `Choose: ${option.label}`, ...(wait !== '' ? { blocked: `${wait}.` } : option.price > cash ? { blocked: `That costs ${atlasCash(option.price)}; you have ${atlasCash(cash)}.` } : {}) }
  }));
}
/** The open decision in the Adviser tab. */
export function regionalBlocks(scene: AtlasScene): readonly AtlasBlock[] {
  const open = scene.regional?.open;
  if (!open || scene.s.over || scene.that) return [];
  return [
    { kind: 'title', text: `${regionalName(open.region)} asks: ${open.title}` },
    { kind: 'text', text: `${open.text} ${open.until <= scene.s.day ? 'Today is the last day to answer.' : `There is time until day ${open.until}.`} Without an answer nothing changes.` },
    { kind: 'facts', rows: regionalRows(scene, open) }
  ];
}
/** What earlier answers still bring, in the Plan tab. */
export function regionalOwed(scene: AtlasScene): readonly AtlasBlock[] {
  const owed = scene.regional?.owed ?? [];
  if (owed.length === 0 || scene.s.over || scene.that) return [];
  return [
    { kind: 'title', text: 'Your decisions pay back' },
    { kind: 'facts', rows: owed.map(one => ({ key: one.key, label: one.label, text: `${atlasCash(one.back)} on day ${one.day}, plus ${atlasCash(one.perWin)} for each win in ${regionalName(one.region)} until then: ${one.won} of ${one.most} so far` })) },
    { kind: 'text', text: 'The outlook does not count this money.' }
  ];
}
/** The lines of the morning card on the day a region asks or offers something. */
export const regionalMorning = (desk: RegionalDesk | null, day: number): readonly string[] => [...(desk?.open?.since === day ? [`${regionalName(desk.open.region)} asks you to decide: ${desk.open.title.replace(/[.!]$/, '')} (Adviser tab)`] : []), ...(desk?.offers ?? []).map(offer => `New contract offer: ${offer} (menu)`)];

/** The answer to "What should I decide?". */
export function regionalAdvice(scene: AtlasScene): { readonly title: string; readonly text: string } | null {
  const open = scene.regional?.open, goal = regionalGoal(scene.aim), cash = Math.floor(scene.s.sides[0].cash);
  if (!open) return null;
  const best = [...open.options].sort((a, b) => b.standing - a.standing)[0], back = open.options.filter(option => option.pays >= 0).sort((a, b) => a.pays - b.pays || a.price - b.price), region = regionalName(open.region);
  if (scene.aim?.tour) return { title: 'Keep your money for the way.', text: `Stamps decide this race, and a decision pays back only on day ${Math.min(scene.s.day + V111_DEAL_DAYS, scene.s.rules.totalDays - 1)}.` };
  if (goal && best.standing > 0) return { title: `“${best.label}”: it brings most standing, and “${goal.name}” asks for ${goal.needs}.`, text: `Standing fades by 2 a night, so take it when the other goals are close. ${best.price > cash ? `It costs ${atlasCash(best.price)}; you have ${atlasCash(cash)}.` : ''}`.trim() };
  if (back.length === 0) return { title: 'Keep your money: no answer brings cash back.', text: 'Without an answer nothing changes.' };
  return { title: `“${back[0].label}” pays from ${atlasMany(Math.max(1, back[0].pays), 'win')} in ${region} on.`, text: `Only decide for it when you want to win sites in ${region} in the next days, and when ${atlasCash(back[0].price)} less in hand does not make your stakes smaller. Otherwise keep the money.` };
}
