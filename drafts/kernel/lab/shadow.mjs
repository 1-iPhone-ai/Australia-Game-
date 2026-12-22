// Shadow test: a real match is played on the mounted game under V11.1 rules; the kernel works out every human move and
// every night from the state before it, with the same dice, and must land on exactly the same state.
//   node shadow.mjs <character 0-3> <difficulty> <seed,seed,…> [settings json]
process.env.LIVE_EXTRA = 'confirmationDialog handleConfirm closeConfirmation getQuickActions failedChallengeData retryFailedChallenge activeSpecialAbility';
const { boot } = await import('/home/user/Australia-Game-/tools/live/boot.mjs');
const say = console.log.bind(console);
const [who = '0', difficulty = 'medium', seeds = '11', extra = '{}'] = process.argv.slice(2);
const FILE = process.env.GAME || '/tmp/claude-0/s/489084604948/scratchpad/kernel/joined.tsx';
const count = { moves: {}, nights: 0, compared: 0, wrong: 0, matches: 0, endings: {} }, wrong = [];
const t = await boot({ file: FILE, clock: 'virtual' });
const g = t.g, reg = g.globalRngRegistry;
const cloneDice = saved => { const r = new g.GameplayRngRegistry(1); r.masterSeed = reg.masterSeed; r.importStreamStates(saved); return r; };
const source = l => ({ gameState: l.gameState, player: l.player, ai: l.aiPlayer, settings: l.gameSettings, retry: l.failedChallengeData ? { name: l.failedChallengeData.challenge.name, stake: Number(l.failedChallengeData.wager) } : null });
const read = l => g.kernelRead(source(l));
const flat = s => ({ day: s.day, season: s.season, weather: s.weather, trend: s.trend, prices: s.prices.join(), sold: s.sold.join(), bought: s.bought.join(), events: s.events.map(e => `${e.id}:${e.left}`).join(), stakes: s.stakes.join(), over: s.over ? s.over.reason + s.over.winner : null,
  ...Object.fromEntries(s.sides.flatMap((p, i) => ['cash', 'region', 'level', 'xp', 'perks', 'used', 'granted', 'bought', 'tired', 'streak', 'held', 'points', 'visited', 'abilityLeft', 'freeTryUsed', 'brokeNights', 'aheadNights', 'fundWait'].map(k => [`${i}.${k}`, p[k]]).concat([[`${i}.stats`, p.stats.join()], [`${i}.goods`, p.goods.join()], [`${i}.wins`, p.wins.join()], [`${i}.closed`, p.closed.join()], [`${i}.loans`, JSON.stringify(p.loans)], [`${i}.retry`, JSON.stringify(p.retry)]]))) });
const STREAMS = ['Combat', 'Mining', 'Crafting', 'Mastery', 'Markets', 'RandomEvents', 'Replay'];
function compare(kernel, live, what, dice, skip = []) {
  const a = flat(kernel), b = flat(live); count.compared++;
  const diff = Object.keys(a).filter(k => !skip.includes(k) && !Object.is(a[k], b[k]) && a[k] !== b[k] && !(typeof a[k] === 'number' && Math.abs(a[k] - b[k]) < 1e-12));
  if (dice) for (const s of STREAMS) if (dice.streams[s].drawCount !== reg.streams[s].drawCount && !skip.includes(`dice.${s}`)) diff.push(`dice.${s} ${dice.streams[s].drawCount}/${reg.streams[s].drawCount}`);
  if (diff.length) { count.wrong++; if (wrong.length < 14) wrong.push(`${what}: ${diff.slice(0, 7).map(k => `${k} kernel ${JSON.stringify(a[k])?.slice(0, 90)} live ${JSON.stringify(b[k])?.slice(0, 90)}`).join('; ')}`); }
}
// The night: the last render of the old day and the dice as they stood then.
let last = null, onNight = null;
const next = globalThis.__onLive;
globalThis.__onLive = l => { next(l); if (last && l.gameState.gameMode === 'game' && l.gameState.day === last.l.gameState.day + 1 && onNight) onNight(last, l); else if (last && l.gameState.gameMode !== 'game' && last.l.gameState.gameMode === 'game' && l.gameState.day === last.l.gameState.day + 1 && onNight) onNight(last, l); last = { l, dice: reg.exportStreamStates() }; };
onNight = (before, now) => {
  const s = read(before.l), dice = cloneDice(before.dice); count.nights++;
  // The live match empties these when the human ends the turn or as the day turns; the kernel does the same in kernelEndTurn and kernelNight.
  g.kernelNight(s, g.kernelMatchDice(dice));
  const live = read(now); if (now.gameState.gameMode !== 'game') { const w = now.gameState.gameResult?.winner ?? now.gameState.winner; live.over = s.over ? { ...s.over, winner: w === 'ai' || w === 'rose' ? 1 : w ? 0 : s.over.winner } : { reason: String(now.gameState.gameResult?.reason ?? 'ended'), winner: -1 }; count.endings[s.over?.reason ?? 'not by the kernel'] = (count.endings[s.over?.reason ?? 'not by the kernel'] ?? 0) + 1; }
  // A match that ends early (five times ahead, or out of money) shows the cash from before its last night in V11.1; the kernel counts that night. Only the result is compared then.
  if (now.gameState.gameMode !== 'game' && s.over && s.over.reason !== 'days') { compare({ ...live, over: s.over }, live, `end on day ${now.gameState.day}`, dice); return; }
  compare(s, live, `night to day ${now.gameState.day}`, dice, ['0.retry']);
};
async function move(m, press, note = '') {
  const l = t.L(), before = read(l), saved = reg.exportStreamStates();
  const quote = g.kernelRefusal(before, 0, m);
  const from = t.messages.length;
  await t.act(press);
  for (let k = 0; k < 3 && t.L().confirmationDialog?.isOpen; k++) await t.act(x => x.handleConfirm());
  const dice = cloneDice(saved), after = read(t.L());
  const name = m.t + (m.retry ? ' (second chance)' : m.ability ? ' (ability)' : '') + (quote ? ' refused' : '');
  count.moves[name] = (count.moves[name] ?? 0) + 1;
  // In a V11.1 match the Efficiency Expert helps the human only when buying, crafting and staking, and a free attempt is used up only by a win.
  const own = g.kernelMatchDice(dice), roll = (r, seat) => (r === 'free' && !['buy', 'craft', 'stake'].includes(m.t) ? 1 : own(r, seat));
  const extra = { t: 'extra', actions: Math.max(1, g.kernelMoveActions(before, 0, m) - g.kernelActionsLeft(before, 0)) };
  if (t.L().player.overridesUsedToday > l.player.overridesUsedToday) { g.kernelPlay(before, 0, extra, roll); count.moves.extra = (count.moves.extra ?? 0) + 1; }
  // V11.1 checks the cash from before the extra action was paid, and its second question (a risky challenge) closes with the first: both are left out here and corrected with the shared rulebook.
  if (before.sides[0].bought > read(l).sides[0].bought && ((m.t === 'challenge' && m.stake > before.sides[0].cash) || (m.t === 'travel' && g.kernelFare(before, 0, m.to) > before.sides[0].cash) || dice.streams.Combat.drawCount === reg.streams.Combat.drawCount && m.t === 'challenge')) { count.moves['left out'] = (count.moves['left out'] ?? 0) + 1; return null; }
  const out = g.kernelPlay(before, 0, m, roll), skip = [];
  if (m.t === 'challenge' && out.free === 'free-try' && !out.won) skip.push('0.freeTryUsed');
  compare(before, after, `day ${before.day} ${JSON.stringify(m)} ${note} ${out.ok ? '' : `(refused: ${out.why})`} «${t.messages.slice(from).map(x => x.text).join(' | ').slice(0, 160)}»`, dice, skip);
  return out;
}
for (const seed of seeds.split(',').map(Number)) {
  last = null; let v = seed * 7919 + 13; const rnd = () => { v = (v + 0x6D2B79F5) | 0; let x = Math.imul(v ^ (v >>> 15), 1 | v); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  if (t.L().gameState.gameMode !== 'menu') { await t.act(l => l.handleReturnToMenu()); for (let k = 0; k < 3 && t.L().confirmationDialog?.isOpen; k++) await t.act(x => x.handleConfirm()); await t.settle(20); }
  await t.act(l => l.updateUiState({ selectedCharacter: Number(who) }));
  await t.start({ seed, difficulty, experience: 'explorer', settings: JSON.parse(extra) });
  count.matches++;
  if (t.L().player.character.name !== g.CHARACTERS[Number(who)].name) say('character is', t.L().player.character.name);
  const T = g.kernelTables(false);
  while (!t.over()) {
    for (let step = 0; step < 9 && !t.over() && t.myTurn(); step++) {
      const l = t.L(), s = read(l), me = s.sides[0], r = rnd(), left = g.kernelActionsLeft(s, 0);
      if (left === 0 && rnd() > 0.25) break;
      const bag = me.goods.map((n, i) => [n, i]).filter(([n]) => n > 0), open = T.sitesIn[me.region].filter(k => !me.closed[k]);
      const stake = Math.max(50, Math.min(Math.floor(me.cash * (0.1 + rnd() * 0.4) / 10) * 10, 900));
      if (me.retry && rnd() < 0.7) { const m = { t: 'challenge', site: me.retry.site, stake: me.retry.stake, retry: true }; if (g.kernelRefusal(s, 0, m) === null) { await move(m, x => x.retryFailedChallenge()); continue; } }
      if (r < 0.42 && open.length && me.cash >= 60) {
        const site = open[Math.floor(rnd() * open.length)], ability = (me.who.tourist || me.who.scientist) && me.abilityLeft > 0 && rnd() < 0.3;
        if (ability) await t.act(x => x.activateSpecialAbility());
        const active = Boolean(t.L().activeSpecialAbility);
        await move({ t: 'challenge', site, stake, ...(active ? { ability: true } : {}) }, x => x.takeChallenge(t.challenges(T.regions[me.region]).find(c => c.name === T.sites[site].name), stake));
      } else if (r < 0.66) { const to = Math.floor(rnd() * 8); if (to !== me.region && g.kernelFare(s, 0, to) <= me.cash) await move({ t: 'travel', to }, x => x.travelToRegion(T.regions[to], { confirmed: true })); }
      else if (r < 0.76 && bag.length) { const [n, good] = bag[Math.floor(rnd() * bag.length)], units = rnd() < 0.5 ? n : 1, price = g.v99ResourceReferencePrice(T.goods[good], l.gameState.resourcePrices); await move({ t: 'sell', good, units }, x => x.sellResource(T.goods[good], price, { confirmed: true, quantity: units })); }
      else if (r < 0.84 && me.cash > 500) { const good = Math.floor(rnd() * T.priced), units = 1 + Math.floor(rnd() * 3); const m = { t: 'buy', good, units }; if (!g.kernelRefusal(s, 0, m)?.startsWith('That costs')) await move(m, x => x.buyResourceFromMarket(T.goods[good], units, 'player', { consumeAction: true })); }
      else if (r < 0.92) { const can = T.recipes.findIndex((_, i) => g.kernelRefusal(s, 0, { t: 'craft', recipe: i })?.startsWith('Needs') !== true && !(g.kernelRefusal(s, 0, { t: 'craft', recipe: i }) ?? '').includes('room')); if (can >= 0) await move({ t: 'craft', recipe: can }, x => x.craftItem(T.recipes[can].id)); }
      else if (r < 0.95 && me.cash > 1200) { const amount = Math.max(g.kernelStakeToTake(s, 0, me.region), 200); if (amount < me.cash) await move({ t: 'stake', region: me.region, amount }, x => x.depositInRegion(T.regions[me.region], 'player', amount, { consumeAction: true })); }
      else if (r < 0.975 && me.loans.length < 2) await move({ t: 'borrow' }, x => x.getQuickActions.find(a => a.id === 'emergency_loan').action());
      else if (me.loans.length) { const order = me.loans.map((x, i) => [x.amount, i]).sort((a, b) => a[0] - b[0]), m = { t: 'repay', loan: order[0][1] }; if (g.kernelRefusal(s, 0, m) === null) await move(m, x => x.getQuickActions.find(a => a.id === 'repay_emergency_loan').action()); }
    }
    if (t.over()) break;
    if (!await t.endDay(60000)) { say('stuck on day', t.L().gameState.day); break; }
  }
}
say(JSON.stringify({ who: g.CHARACTERS[Number(who)].name, difficulty, seeds, ...count }));
wrong.forEach(x => say('  ✗', x.slice(0, 900)));
if (t.errors.length) say('page errors', t.errors.length, t.errors[0].slice(0, 300));
process.exit(count.wrong ? 1 : 0);
