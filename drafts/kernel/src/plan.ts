// The planner. For every move worth considering it plays the rest of the match on averages (outlook.ts) and keeps the
// one with the best chance of winning. Everything is judged by the same question, so a trip, a stake, one more action or
// a day's work can be compared, and the answer comes with its reason: what this move leads to, and what the others would.

export interface MindOption {
  readonly move: KernelMove;
  /** Chance of winning after it, and the lead it is heading for. */
  readonly win: number;
  readonly lead: number;
  readonly end: number;
}

/** The moves worth a thought right now: every challenge here (at a few stakes), every trip, one more action, crafting, work. */
export function mindCandidates(s: KernelState, seat: KernelSeat, style: MindStyle = MIND_STEADY): KernelMove[] {
  const t = s.rules.tables, side = s.sides[seat], out: KernelMove[] = [];
  const offer = (move: KernelMove): void => { if (kernelRefusal(s, seat, move) === null) out.push(move); };
  for (const site of t.sitesIn[side.region]) {
    if (side.closed[site] >= 0.85) continue;
    const shown = kernelChance(s, seat, site), usual = mindStake(s, seat, site, shown, style), most = Math.floor(Math.min(side.cash, kernelStakeLimit(s, seat, site)) / 10) * 10;
    const sure = side.abilityLeft >= 1 && t.sites[site].difficulty <= side.who.talents.sure;
    if (sure) { offer({ t: 'challenge', site, stake: most, ability: true }); continue; }
    const seen = new Set<number>();
    for (const stake of [usual, Math.floor(usual * 0.5 / 10) * 10, most]) if (stake >= MINIMUM_WAGER && !seen.has(stake)) { seen.add(stake); offer({ t: 'challenge', site, stake }); }
  }
  for (let to = 0; to < t.regions.length; to++) if (to !== side.region) offer({ t: 'travel', to });
  if (kernelActionsLeft(s, seat) < 1) offer({ t: 'extra' });
  for (let recipe = 0; recipe < t.recipes.length; recipe++) offer({ t: 'craft', recipe });
  offer({ t: 'work' });
  return out;
}

/** Chance of winning for a side, from a projection. */
export function mindChance(p: MindProjection, seat: KernelSeat, wide = 1): number {
  const lead = p.end[0] - p.end[1], x = lead / (p.spread * wide + 1);
  return mindNormal(seat === 0 ? x : -x);
}

/** Every move worth considering, best first. `none` = ending the turn now. */
export function mindRank(s: KernelState, seat: KernelSeat, styles: readonly [MindStyle, MindStyle] = [MIND_STEADY, MIND_STEADY]): { options: MindOption[]; none: MindOption } {
  const judge = (move: KernelMove | null): MindOption => {
    const c = kernelCopy(s), spread: KernelSpread = { v: [0, 0] };
    if (move) kernelExpect(c, seat, move, spread); else c.sides[seat].used = 99;
    const p = mindProject(c, styles, seat), wide: MindProjection = { ...p, spread: Math.sqrt(p.spread * p.spread + spread.v[seat]) };
    return { move: move ?? { t: 'work' }, win: mindChance(wide, seat), lead: seat === 0 ? p.end[0] - p.end[1] : p.end[1] - p.end[0], end: p.end[seat] };
  };
  const options = mindCandidates(s, seat, styles[seat]).map(judge).sort((a, b) => b.win - a.win || b.lead - a.lead);
  return { options, none: judge(null) };
}

/** The planner's move, or null to end the turn. Goods are sold first: that is free. */
export function mindPlan(s: KernelState, seat: KernelSeat, styles: readonly [MindStyle, MindStyle] = [MIND_STEADY, MIND_STEADY]): KernelMove | null {
  const side = s.sides[seat];
  if (kernelActionsLeft(s, seat) < 1 && side.bought >= s.rules.extraMax) { const quick = mindForage(s, seat, styles[seat]); return quick; }
  const { options, none } = mindRank(s, seat, styles);
  const best = options[0];
  if (best && (best.win > none.win + 1e-9 || (best.win >= none.win - 1e-9 && best.lead > none.lead + 1))) return best.move;
  const quick = mindForage(s, seat, styles[seat]);
  return quick && quick.t === 'sell' ? quick : null;
}
