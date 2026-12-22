// What happened, in sentences. They are written from the outcome the rulebook returns, never worked out a second time,
// so a message cannot name another amount than the one that was paid.

export interface KernelNote {
  readonly text: string;
  /** What it is about; the screen chooses colour, sound and place by it. */
  readonly kind: 'win' | 'loss' | 'money' | 'trip' | 'find' | 'market' | 'level' | 'info' | 'warning' | 'rival';
  /** Worth interrupting for (the rest goes to the history and the log). */
  readonly loud?: boolean;
}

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
  switch (move.t) {
    case 'challenge': {
      const site = t.sites[move.site];
      if (out.won) {
        say(`${site.name} completed! Won ${cash}`, `completed ${site.name} and won ${cash}!`, 'win');
        const times = Math.min(4, out.times ?? 0), streak = out.streak ?? 0;
        if (times >= 2) say(`${KERNEL_MASTERY_NAMES[times]}! ${site.name} pays ${Math.round(RULE_MASTERY_PAY[times] * 100)}% more for this run.`, `reached ${KERNEL_MASTERY_NAMES[times]} tier for ${site.name}`, 'win');
        const share = kernelHas(was, PERK_LUCKY) ? Math.min(0.5, was.streak * 0.1) : RULE_STREAK_PAY[Math.min(10, streak)];
        if (share > 0 && rival === null) say(`${streak} wins in a row: +${Math.round(share * 100)}% on this win.`, '', 'win');
      } else say(`${site.name} failed. Lost ${cash}`, `failed ${site.name} and lost ${cash}`, 'loss');
      if (out.spare) say(out.won ? 'The underdog\'s second roll won it.' : 'The underdog\'s second roll did not help.', 'used an underdog reroll', 'info');
      if (!out.won && side.retry && rival === null) say(`${side.who.ability}: you may try ${site.name} once more, with better odds.`, '', 'info', true);
      break;
    }
    case 'travel':
      say(`Traveled to ${kernelRegionName(t, move.to)} for ${cash}`, `traveled to ${kernelRegionName(t, move.to)} for ${cash}`, 'trip');
      if (out.gained && out.gained.length > 0) say(`Found ${kernelGoods(t, out.gained)}!`, `found ${kernelGoods(t, out.gained)}`, 'find');
      if (out.left && out.left.length > 0) say(`Inventory full (${KERNEL_SPACE}/${KERNEL_SPACE}): ${kernelGoods(t, out.left)} stayed behind.`, `could not carry ${kernelGoods(t, out.left)}`, 'warning');
      break;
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
      break;
    }
    case 'cashout': say(`Cashed out of ${kernelRegionName(t, move.region)} for ${cash}.`, `cashed out of ${kernelRegionName(t, move.region)} for ${cash}.`, 'money'); break;
    case 'back': {
      const name = kernelRegionName(t, move.region), had = kernelHolder(before, move.region);
      say(`Backed ${name} for ${cash}.`, `backed ${name} for ${cash}.`, 'info');
      if (out.holder === out.seat && had !== out.seat) say(`You now hold ${name}!`, `now holds ${name}!`, 'win', true);
      break;
    }
    case 'invest': {
      const step = after.levels[move.region], name = t.business[move.region].name;
      say(`${step > 1 ? `Expanded ${name} to step ${step}` : `Bought ${name}`} for ${cash}.`, `${step > 1 ? `expanded ${name} to step ${step}` : `bought ${name}`} for ${cash}.`, 'money');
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

const KERNEL_TRENDS: Readonly<Record<string, string>> = { stable: 'prices are steady', rising: 'prices are rising', falling: 'prices are falling', volatile: 'prices are jumping' };

/** The sentences about a night, for the player: the new day, what came in and went out without a press, and what to watch. */
export function kernelNightStory(before: KernelState, after: KernelState, night: KernelNight, rival: string): KernelNote[] {
  const t = after.rules.tables, notes: KernelNote[] = [], [mine, theirs] = night.sides;
  const say = (text: string, kind: KernelNote['kind'], loud?: boolean): void => { notes.push({ text, kind, ...(loud ? { loud } : {}) }); };
  say(`Day ${night.day} begins. ${t.weathers[night.weather]}; ${KERNEL_TRENDS[night.trend] ?? 'prices moved'}.`, 'info', true);
  if (night.season !== undefined) say(`${t.seasons[night.season]} begins: every challenge is open again.`, 'info', true);
  if (after.chapter !== before.chapter && after.rules.contest) say(`${after.star >= 0 ? `${kernelRegionName(t, after.star)} is the star region now. ` : ''}Half of all influence has faded.`, 'info', true);
  if (night.event) say(`Event: ${String(night.event.source.name ?? night.event.id)} in ${night.event.region >= 0 ? kernelRegionName(t, night.event.region) : 'Australia'}!`, 'info', true);
  if (mine.income > 0) say(`Overnight income: +${fmtMoney(mine.income)}.`, 'money');
  if (mine.interest > 0) say(`Loan interest: -${fmtMoney(mine.interest)}.`, 'warning', true);
  if (mine.forced > 0) say(`Funds critically low: goods were sold overnight for ${fmtMoney(mine.forced)}, a quarter below their price.`, 'warning', true);
  if (theirs.income > 0) say(`🤖 ${rival} earned ${fmtMoney(theirs.income)} overnight.`, 'rival');
  if (theirs.borrowed > 0) say(`🤖 ${rival} took an emergency loan (${fmtMoney(theirs.borrowed)}).`, 'rival');
  if (theirs.forced > 0) say(`🤖 ${rival} liquidated inventory for ${fmtMoney(theirs.forced)} to stay afloat.`, 'rival');
  if (!night.ending) {
    if (mine.brokeNights > 0) say(`Below ${fmtMoney(BANKRUPTCY_THRESHOLD)} for ${mine.brokeNights === 1 ? 'one night' : `${mine.brokeNights} nights`}. ${BANKRUPTCY_STREAK_DAYS - mine.brokeNights === 1 ? 'One more ends the match' : `${BANKRUPTCY_STREAK_DAYS} in a row end the match`}: work, sell or borrow.`, 'warning', true);
    if (theirs.brokeNights > 0 && after.rules.duel) say(`🤖 ${rival} is out of money${BANKRUPTCY_STREAK_DAYS - theirs.brokeNights === 1 ? ' and has one day left' : ''}.`, 'rival');
  }
  return notes;
}
