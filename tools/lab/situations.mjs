// The situations somebody wrote down for the safety check (tools/lab/guard-cases.md says how), as positions of real matches.
// Used by tools/lab/guard.mjs and tests/unit/guard.test.mjs. `g` = the game's functions, `rules` and `talents` = the lab's.
export function guardSituations({ g, rules: rulesOf, talents: talentsOf }) {
  const SETS = { classic: 'balanced', contested: 'australia' }, PEOPLE = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];

  /** The match a situation speaks of. */
  function situation(c) {
    const contest = c.rules === 'contested', rules = rulesOf({ set: SETS[c.rules ?? 'classic'], goal: c.goal ?? 'money' }), talents = talentsOf(rules), who = c.who ?? 'Tourist', foe = PEOPLE[(PEOPLE.indexOf(who) + 1) % 4];
    const s = g.kernelNewMatch(who, foe, rules, ['QLD', 'NSW'], talents), t = rules.tables, side = s.sides[0], at = code => { const r = t.regions.indexOf(code); if (r < 0) throw new Error(`no region ${code}`); return r; }, good = name => { const k = t.goodOf[name]; if (k === undefined) throw new Error(`no good ${name}`); return k; };
    const dice = () => 0.5; dice.at = () => 0.5; g.kernelOpen(s, dice);
    s.day = c.day ?? 10; s.season = g.kernelSeasonOn(s.day); s.chapter = g.kernelChapterOn(s.rules, s.day); s.weather = c.weather ? t.weathers.indexOf(c.weather) : 0; s.asked = undefined;
    side.region = at(c.region ?? 'NSW'); side.cash = c.cash; side.level = c.level ?? Math.min(10, 1 + Math.round(s.day / 3)); side.brokeNights = c.brokeNights ?? 0;
    s.sides[1].region = at(c.rivalAt ?? (c.region === 'QLD' ? 'VIC' : 'QLD')); s.sides[1].cash = c.rivalCash ?? c.cash; s.sides[1].level = side.level;
    for (const [name, units] of Object.entries(c.goods ?? {})) { side.goods[good(name)] += units; side.held += units; }
    for (let k = 0; k < (c.loans ?? 0); k++) side.loans = [...side.loans, { id: `loan ${k}`, amount: 500, accrued: c.loansNew ? 0 : 125 }];
    side.used = Math.max(0, rules.actions[0] - (c.actionsLeft ?? rules.actions[0]));
    for (const code of c.closed ?? []) for (const k of t.sitesIn[at(code)]) side.closed[k] = 1;
    for (const code of c.regions ?? []) if (contest) side.influence[at(code)] = 4; else s.stakes[at(code)] = 400;
    for (const code of c.rivalRegions ?? []) if (contest) s.sides[1].influence[at(code)] = 4; else s.stakes[t.regions.length + at(code)] = 400;
    for (const code of c.businesses ?? []) if (contest) { s.owners[at(code)] = 0; s.levels[at(code)] = 1; } else side.assets = (side.assets ?? 0) | (1 << at(code));
    if (c.businessesOnSale && !contest) s.rules = { ...s.rules, assets: s.rules.assets ?? [1, 1] };
    if (c.move.giveUpRegion && !contest) s.rules = { ...s.rules, cashOut: true };
    return s;
  }
  /** The move of a situation in the game's own terms; null = the end of the day. The site is one that has exactly the odds that were asked for. */
  function moved(s, move) {
    const t = s.rules.tables, side = s.sides[0], at = code => t.regions.indexOf(code), [kind] = Object.keys(move), v = move[kind];
    switch (kind) {
      case 'endDay': return null;
      case 'try': {
        const site = t.sitesIn[side.region].find(k => !side.closed[k]) ?? t.sitesIn[side.region][0], ability = [0, 1, 2, 3].find(k => { const was = g.kernelChance(s, 0, site); side.stats[k] += 1; const is = g.kernelChance(s, 0, site); side.stats[k] -= 1; return is !== was; }) ?? 0;
        let low = -20, high = 40; const at0 = side.stats[ability];
        for (let k = 0; k < 40; k++) { side.stats[ability] = (low + high) / 2; if (g.kernelChance(s, 0, site) < v.chance) low = side.stats[ability]; else high = side.stats[ability]; }
        if (Math.abs(g.kernelChance(s, 0, site) - v.chance) > 0.011) { side.stats[ability] = at0; throw new Error(`no odds of ${v.chance}: ${g.kernelChance(s, 0, site)}`); }
        return [{ t: 'challenge', site, stake: v.stake }];
      }
      case 'travel': return [{ t: 'travel', to: at(v) }];
      case 'sell': return v === 'all' ? g.atlasSales(s) : Object.entries(v).map(([name, units]) => ({ t: 'sell', good: t.goodOf[name], units }));
      case 'buy': return Object.entries(v).map(([name, units]) => ({ t: 'buy', good: t.goodOf[name], units }));
      case 'work': return [{ t: 'work' }];
      case 'borrow': return [{ t: 'borrow' }];
      case 'repay': return [{ t: 'repay', loan: 0 }];
      case 'extraAction': return [{ t: 'extra' }];
      case 'stakeOnRegion': return [{ t: 'stake', region: side.region, amount: v }];
      case 'giveUpRegion': return [{ t: 'cashout', region: at(v) }];
      case 'backRegion': return [{ t: 'back', region: side.region }];
      case 'buyBusiness': return [{ t: 'invest', region: at(v) }];
      default: throw new Error(`no move ${kind}`);
    }
  }
  function promised(s, list = []) {
    const t = s.rules.tables;
    return list.map(p => (p.goods ? { kind: 'goods', title: p.title ?? 'A contract', good: t.goodOf[p.goods], units: p.units } : p.stayIn ? { kind: 'stay', title: p.title ?? 'A contract', region: t.regions.indexOf(p.stayIn), nights: p.nights, left: p.nightsLeft } : p.payFor ? { kind: 'pay', title: '', region: t.regions.indexOf(p.payFor), amount: p.amount, until: p.lastDay } : { kind: 'due', title: p.title ?? 'A contract', key: 'deliver:x', button: 'Finish it now' }));
  }
  /** What the check says: the level, the reason, and the question with its safer move. */
  function judged(c) {
    const s = situation(c), moves = moved(s, c.move), promises = promised(s, c.promises), refused = moves === null ? null : moves.length === 0 ? 'nothing to do' : g.kernelRefusal(s, 0, moves[0]);
    if (refused !== null) return { level: 'refused', why: refused, says: '', safer: '' };
    const more = g.guardMore(s, null, promises), found = moves === null ? g.mindGuardEvening(s, more) : g.mindGuard(s, moves, more), worst = found[0];
    const best = worst ? g.atlasBest(s, g.atlasStakes(s, null).bet) : null, safer = worst ? g.guardSafer(s, worst, moves ?? [], best) : null, says = worst ? g.guardSays(s, worst) : null;
    return { level: worst?.level ?? 'silent', why: worst?.why ?? '', says: says ? `${says.title}. ${says.text}` : '', safer: safer?.title ?? '' };
  }

  /** Whether a situation came out as it was expected, and whether at least "a question or no question" was right. */
  function compared(c) {
    let said; try { said = judged(c); } catch (error) { said = { level: 'refused', why: error.message.split('\n')[0], says: '', safer: '' }; }
    const wants = [c.expect].flat(), good = wants.includes(said.level);
    return { said, wants, good, split: (said.level !== 'refused' && wants.includes('ask') === (said.level === 'ask')) || (wants.length > 1 && good) };
  }
  return { situation, moved, promised, judged, compared };
}
