// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD } from '../game/data/regions-challenges-goods';
import { fmtMoney } from '../game/data/foundations-v99';
import { RULE_MASTERY_PAY, RULE_STREAK_PAY } from './arithmetic';
import { type KernelTables } from './tables';
import { type KernelState, PERK_LUCKY } from './state';
import { kernelAsked, kernelDecision, kernelDecisionText, kernelDeedWords } from './decisions';
import { KERNEL_SPACE, kernelHas, kernelHolder, type KernelOutcome, kernelRegionName } from './play';
import { kernelFadingShare, type KernelNight } from './night';
// </imports>
// What happened, in sentences. They are written from the outcome the rulebook returns, never worked out a second time,
// so a message cannot name another amount than the one that was paid.

export interface KernelNote {
  readonly text: string;
  /** What it is about; the screen chooses colour, sound and place by it. */
  readonly kind: 'win' | 'loss' | 'money' | 'trip' | 'find' | 'market' | 'level' | 'info' | 'warning' | 'rival';
  /** Worth interrupting for (the rest goes to the history and the log). */
  readonly loud?: boolean;
  /** Changes what can be done today: it stands first on the morning's card. */
  readonly first?: boolean;
  /** Who made the move for the player; the Co-Pilot's messages follow the player's settings for it. */
  readonly by?: 'copilot';
}

export const kernelCapital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const kernelAnd = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
/** "2 × Coral and Sugar" */
const kernelGoods = (t: KernelTables, goods: readonly number[]): string => {
  const count = new Map<number, number>();
  for (const good of goods) count.set(good, (count.get(good) ?? 0) + 1);
  return kernelAnd([...count].map(([good, n]) => (n > 1 ? `${n} × ${t.goods[good]}` : t.goods[good])));
};
const KERNEL_MASTERY_NAMES: readonly string[] = ['', '', 'Mastered', 'Expert', 'Legendary'];

/** The sentences about one move. The first one names what was done and the money; `rival` = the rival's name, when it was the rival's move. */
export function kernelStory(before: KernelState, after: KernelState, out: KernelOutcome, rival: string | null = null): KernelNote[] {
  const t = after.rules.tables, side = after.sides[out.seat], was = before.sides[out.seat], move = out.move, notes: KernelNote[] = [];
  const who = rival === null ? '' : `🤖 ${rival} `;
  const say = (mine: string, theirs: string, kind: KernelNote['kind'], loud?: boolean): void => { notes.push({ text: rival === null ? mine : who + theirs, kind: rival === null ? kind : 'rival', ...(loud && rival === null ? { loud } : {}) }); };
  if (!out.ok) return rival === null && out.why ? [{ text: out.why, kind: 'warning', loud: true }] : [];
  const cash = fmtMoney(Math.abs(out.cash));
  // Under the contested rules a won site and a backed region both bring influence, and with it the region may change hands.
  const grip = (region: number): void => {
    const name = kernelRegionName(t, region), had = kernelHolder(before, region);
    if (out.took) say(`You now hold ${name}!`, `now holds ${name}!`, 'win', true);
    if (rival !== null && had === 0 && out.holder !== 0) notes.push({ text: `You no longer hold ${name}.`, kind: 'warning', loud: true });
  };
  switch (move.t) {
    case 'challenge': {
      const site = t.sites[move.site];
      if (out.won) {
        // Why it paid more than the list says.
        const more: string[] = [], times = Math.min(4, out.times ?? 0), streak = out.streak ?? 0;
        if (times >= 2) more.push(`${KERNEL_MASTERY_NAMES[times]} +${Math.round(RULE_MASTERY_PAY[times] * 100)}%`);
        const share = kernelHas(was, PERK_LUCKY) ? Math.min(0.5, was.streak * 0.1) : RULE_STREAK_PAY[Math.min(10, streak)];
        if (share > 0) more.push(`${streak} wins in a row +${Math.round(share * 100)}%`);
        say(`${site.name} completed! Won ${cash}${more.length > 0 ? ` (${more.join(', ')})` : ''}`, `completed ${site.name} and won ${cash}!`, 'win');
        if (out.holder !== undefined) grip(site.region);
      } else say(`${site.name} failed. Lost ${cash}`, `failed ${site.name} and lost ${cash}`, 'loss');
      if (!out.won && side.retry && rival === null) say(`${side.who.ability}: you may try ${site.name} once more, ${side.who.talents.second > 0 ? 'with better odds' : 'at the same odds and without an action'}.`, '', 'info', true);
      break;
    }
    case 'travel': {
      const found = out.gained && out.gained.length > 0 ? kernelGoods(t, out.gained) : '', left = out.left && out.left.length > 0 ? kernelGoods(t, out.left) : '';
      const full = left ? `Inventory full (${KERNEL_SPACE}/${KERNEL_SPACE}): ${left} stayed behind.` : '';
      say(`Traveled to ${kernelRegionName(t, move.to)} for ${cash}${found ? `. Found ${found}!` : '.'}${full ? ` ${full}` : ''}`, `traveled to ${kernelRegionName(t, move.to)} for ${cash}${found ? ` and found ${found}` : ''}${left ? ` (inventory full, couldn't collect ${left})` : ''}`, full ? 'warning' : 'trip');
      break;
    }
    case 'sell': { const units = `${move.units > 1 ? `${move.units} × ` : ''}${t.goods[move.good]}`; say(`Sold ${units} for ${cash}`, `sold ${units} for ${cash}`, 'money'); break; }
    case 'buy': say(`Bought ${move.units}x ${t.goods[move.good]} for ${cash}.`, `bought ${move.units}x ${t.goods[move.good]} for ${cash}.`, 'market'); break;
    case 'work': say(`Worked for ${cash}.`, `worked for ${cash}.`, 'money'); break;
    case 'craft': {
      const recipe = t.recipes[move.recipe], back = out.gained?.slice(1) ?? [];
      if (out.won) say(`Successfully crafted ${t.goods[recipe.output]}!${back.length > 0 ? ` Got ${kernelGoods(t, back)} back.` : ''}`, `crafted ${t.goods[recipe.output]}`, 'win');
      else say('Crafting failed! Materials were lost.', `failed to craft ${t.goods[recipe.output]}`, 'loss');
      break;
    }
    case 'stake': {
      const name = kernelRegionName(t, move.region), had = kernelHolder(before, move.region);
      say(`You deposited ${cash} in ${name}.`, `deposited ${cash} in ${name}.`, 'info');
      if (out.holder === out.seat && had !== out.seat) say(`You now control ${name}!`, `now controls ${name}!`, 'win', true);
      if (rival !== null && had === 0 && out.holder === 1) notes.push({ text: `You lost control of ${name}.`, kind: 'warning', loud: true });
      break;
    }
    case 'cashout': say(`Cashed out of ${kernelRegionName(t, move.region)} for ${cash}.`, `cashed out of ${kernelRegionName(t, move.region)} for ${cash}.`, 'money'); break;
    case 'back': {
      const name = kernelRegionName(t, move.region);
      say(out.cash === 0 ? `Backed ${name}.` : `Backed ${name} for ${cash}.`, out.cash === 0 ? `backed ${name}.` : `backed ${name} for ${cash}.`, 'info');
      grip(move.region);
      break;
    }
    case 'invest': {
      const step = after.levels[move.region] ?? 1, name = after.rules.contest ? t.business[move.region].name : `${t.business[move.region].name} in ${kernelRegionName(t, move.region)}`;
      say(`${step > 1 ? `Expanded ${name} to step ${step}` : `Bought ${name}`} for ${cash}.`, `${step > 1 ? `expanded ${name} to step ${step}` : `bought ${name}`} for ${cash}.`, 'money');
      break;
    }
    case 'decide': {
      const asked = before.asked!, option = kernelDecision(asked).options[move.option], name = (r: number): string => kernelRegionName(t, r), title = kernelDecision(asked).title;
      const said = `${title}: ${kernelDecisionText(option.label, asked, name)}. ${kernelCapital(kernelDeedWords(before, out.seat, option.deed, asked, name).join('; '))}.`;
      say(said, `decided. ${said}`, 'info', true);
      for (const region of new Set([asked.region, asked.other])) if (region >= 0) {
        const had = kernelHolder(before, region), has = kernelHolder(after, region);
        if (had === has) continue;
        if (has === out.seat) say(`You now hold ${name(region)}!`, `now holds ${name(region)}!`, 'win', true);
        if (rival !== null && had === 0) notes.push({ text: `You no longer hold ${name(region)}.`, kind: 'warning', loud: true });
        if (rival === null && had === 0 && has !== 0) say(`You no longer hold ${name(region)}.`, '', 'info', true);
      }
      break;
    }
    case 'borrow': say(`Took emergency loan for ${cash}. Interest 25%/day.`, `took an emergency loan (${cash}).`, 'money'); break;
    case 'repay': say(`Repaid an emergency loan (${cash}).`, `repaid a loan (${cash}).`, 'money'); break;
    case 'extra': say(`Paid ${cash} for one more action today.`, `paid ${cash} for one more action.`, 'warning'); break;
  }
  if ((out.levels ?? 0) > 0) say(`Level ${side.level}! Every ability +${out.levels}.`, `reached level ${side.level}.`, 'level', true);
  for (const name of out.masteries ?? []) say(`Mastery Unlocked: ${name}!`, `unlocked mastery: ${name}!`, 'level', true);
  if (out.free === 'free-try') say('⚔️ Master of Challenges! Free challenge attempt!', '', 'info');
  else if (out.free === 'expert' && rival === null) say('Efficiency Expert: this move used no action.', '', 'info');
  else if (out.free === 'tourism' && rival === null) say('Tourist bonus: No action cost for tourism crafting!', '', 'info');
  else if (out.free === 'stride' && rival === null) say('First trip of the day: no action used.', '', 'info');
  return notes.filter(note => note.text !== who);
}

/** One move, one message: what it brought first, then the rest (a level, a free action, a region taken). Warnings and the rival's lines stay messages of their own. */
export function kernelOneMessage(notes: readonly KernelNote[]): KernelNote[] {
  const out: KernelNote[] = [];
  for (const note of notes) {
    const first = out[0];
    if (!first || first.kind === 'rival' || note.kind === 'rival' || note.kind === 'warning') { out.push(note); continue; }
    out[0] = { ...first, text: `${first.text}${/[.!?]$/.test(first.text) ? '' : '.'} ${note.text}`, kind: first.kind === 'info' ? note.kind : first.kind, ...(first.loud || note.loud ? { loud: true } : {}) };
  }
  return out;
}

const KERNEL_TRENDS: Readonly<Record<string, string>> = { stable: 'prices are steady', rising: 'prices are rising', falling: 'prices are falling', volatile: 'prices are jumping' };

/** The sentences about a night, for the player: the new day, what came in and went out without a press, and what to watch. */
export function kernelNightStory(before: KernelState, after: KernelState, night: KernelNight, rival: string): KernelNote[] {
  const t = after.rules.tables, notes: KernelNote[] = [], [mine, theirs] = night.sides;
  const say = (text: string, kind: KernelNote['kind'], loud?: boolean, first?: boolean): void => { notes.push({ text, kind, ...(loud ? { loud } : {}), ...(first ? { first } : {}) }); };
  say(`Day ${night.day} begins. ${t.weathers[night.weather]}; ${KERNEL_TRENDS[night.trend] ?? 'prices moved'}.`, 'info', true);
  if (night.season !== undefined) say(`${t.seasons[night.season]} begins: every challenge is open again.`, 'info', true, true);
  if (after.chapter !== before.chapter && after.rules.contest) {
    const { lead, keep } = after.rules.contest, star = after.star >= 0 ? `${kernelRegionName(t, after.star)} is the star region now and pays double.` : '', faded = lead > 0 && keep < 1 ? `${kernelCapital(kernelFadingShare(keep))} of all influence has faded.` : '';
    if (star + faded !== '') say([star, faded].filter(Boolean).join(' '), 'info', true, true);
  }
  const asked = kernelAsked(after);
  if (asked) say(`Decision today: ${kernelDecision(asked).title}. ${kernelDecisionText(kernelDecision(asked).story, asked, r => kernelRegionName(t, r))}`, 'info', true, true);
  if (night.event) say(`Event: ${String(night.event.source.name ?? night.event.id)} in ${night.event.region >= 0 ? kernelRegionName(t, night.event.region) : 'Australia'}!`, 'info', true);
  if (mine.income > 0) say(`Overnight income: +${fmtMoney(mine.income)}.`, 'money');
  if (mine.interest > 0) say(`Loan interest: -${fmtMoney(mine.interest)}.`, 'warning', true);
  if (night.bank && night.bank[0] > 0) say(`The bank took ${fmtMoney(Math.round(night.bank[0]))} back: the days of that loan are over.`, 'warning', true);
  if (mine.forced > 0) say(`Funds critically low: goods were sold overnight for ${fmtMoney(mine.forced)}, a quarter below their price.`, 'warning', true);
  if (theirs.income > 0) say(`🤖 ${rival} earned ${fmtMoney(theirs.income)} overnight.`, 'rival');
  if (night.bank && night.bank[1] > 0) say(`🤖 The bank took ${fmtMoney(Math.round(night.bank[1]))} back from ${rival}.`, 'rival');
  if (theirs.borrowed > 0) say(`🤖 ${rival} took an emergency loan (${fmtMoney(theirs.borrowed)}).`, 'rival');
  if (theirs.forced > 0) say(`🤖 ${rival} liquidated inventory for ${fmtMoney(theirs.forced)} to stay afloat.`, 'rival');
  if (!night.ending) {
    if (mine.brokeNights > 0) say(`Below ${fmtMoney(BANKRUPTCY_THRESHOLD)} for ${mine.brokeNights === 1 ? 'one night' : `${mine.brokeNights} nights`}. ${BANKRUPTCY_STREAK_DAYS - mine.brokeNights === 1 ? 'One more ends the match' : `${BANKRUPTCY_STREAK_DAYS} in a row end the match`}: work, sell or borrow.`, 'warning', true, true);
    if (theirs.brokeNights > 0 && after.rules.duel) say(`🤖 ${rival} is out of money${BANKRUPTCY_STREAK_DAYS - theirs.brokeNights === 1 ? ' and has one day left' : ''}.`, 'rival');
  }
  return notes;
}
