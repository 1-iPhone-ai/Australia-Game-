// Plays whole matches with random but legal presses of every kind and holds every message against the result (see auditor.mjs).
import { disagreements, goodsIn, headline, isCopilotMove, read, readCopilot, rivalWatch, snap } from './auditor.mjs';
import { chooseControl } from './control.mjs';

const dice = seed => { let v = seed * 7919 + 13; return () => { v = (v + 0x6D2B79F5) | 0; let x = Math.imul(v ^ (v >>> 15), 1 | v); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

/** Runs matches until `actions` presses were made. Returns the counts, the disagreements and the texts nobody has classified. */
export async function playAndAudit(t, { mode, actions, seed = 1, settings = {}, difficulty = 'medium' }) {
  const g = t.g, regions = Object.keys(g.REGIONS), rnd = dice(seed), out = { actions: 0, kinds: {}, silent: 0, matches: 0, rival: 0, wrong: [], unknown: [] };
  const L = () => t.L(), P = () => L().player, G = () => L().gameState, look = () => snap(P(), g.REGIONS);
  const pick = list => list[Math.floor(rnd() * list.length)];
  const agree = async () => { for (let k = 0; k < 4 && L().confirmationDialog?.isOpen; k++) await t.act(l => l.handleConfirm()); };
  const watch = rivalWatch(t);
  async function press(kind, fn) {
    const before = look(), from = t.messages.length;
    await t.act(fn); await agree();
    const said = t.messages.slice(from).map(m => m.text).filter(x => !x.startsWith('🤖')), c = read(said, out.unknown), diff = disagreements(before, look(), c);
    out.actions++; out.kinds[kind] = (out.kinds[kind] || 0) + 1; if (!c.spoken && !said.length) out.silent++;
    if (diff.length) out.wrong.push(`${mode} day ${G().day} ${kind}: ${diff.join('; ')} «${said.join(' | ').slice(0, 300)}»`);
  }
  for (let match = 0; out.actions < actions; match++) {
    await t.start({ seed: seed * 1000 + match, difficulty, experience: mode, settings: { playerActionsPerDay: match ? 3 : 12, ...settings } }); // a first match with long days, so that the check needs fewer nights
    out.matches++;
    for (let night = 0; night < 28 && !t.over() && out.actions < actions; night++) {
      if (P().money < 900) await t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 2500 } })); // the check needs a player who can still act
      for (let step = 0; step < 18 && !t.over() && t.myTurn(); step++) {
        const p = P(), s = L().gameSettings, left = s.playerActionsPerDay - p.actionsUsedThisTurn, r = rnd(), d = G().contentState?.activeDilemma;
        if (left <= 0 && rnd() > 0.3) break;
        const open = t.challenges(p.currentRegion), goods = [...new Set(p.inventory)];
        const stake = Math.max(50, Math.min(500, Math.floor(p.money * (0.1 + rnd() * 0.4) / 10) * 10));
        if (d && rnd() < 0.5) { const c = pick(d.choices); await press('decision', l => l.chooseContentDilemma(c.id)); continue; }
        if (L().failedChallengeData && rnd() < 0.6) { await press('second try', l => l.retryFailedChallenge()); continue; }
        if (r < 0.34 && open.length) { const c = pick(open); await press('challenge', l => l.takeChallenge(c, stake)); }
        else if (r < 0.52) { const to = pick(regions.filter(x => x !== p.currentRegion)); await press('trip', l => l.travelToRegion(to)); }
        else if (r < 0.64 && goods.length) { const good = pick(goods), quantity = rnd() < 0.5 ? p.inventory.filter(x => x === good).length : 1; await press('sale', l => l.sellResource(good, g.v99ResourceReferencePrice(good, G().resourcePrices), { quantity })); }
        else if (r < 0.71) { const good = pick(Object.keys(G().resourcePrices)); await press('purchase', l => l.buyResourceFromMarket('human', good, 1 + Math.floor(rnd() * 3))); }
        else if (r < 0.77) {
          const recipe = pick(g.CRAFTING_RECIPES), need = Object.entries(recipe.inputs).flatMap(([k, n]) => Array.from({ length: n }, () => k));
          if (!L().canCraftRecipe(recipe, p.inventory)) await t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { inventory: [...p.inventory, ...need].slice(-45) } }));
          const before = look(), from = t.messages.length; await t.act(l => l.craftItem(recipe)); await agree();
          const said = t.messages.slice(from).map(m => m.text), after = look(), c = read(said.filter(x => !/^(Crafted|Successfully crafted|Crafting failed)/.test(x)), out.unknown), main = said.map(headline).find(x => /^(Crafted|Successfully crafted|Crafting failed)/.test(x));
          if (main) { for (const k of need) c.goods[k] = (c.goods[k] || 0) - 1; if (!main.startsWith('Crafting failed')) c.goods[recipe.output] = (c.goods[recipe.output] || 0) + 1; const back = /[Gg]ot (.+) back\.$/.exec(main); for (const g of back ? goodsIn(back[1]) : []) c.goods[g] = (c.goods[g] || 0) + 1; }
          const diff = disagreements(before, after, c); out.actions++; out.kinds.craft = (out.kinds.craft || 0) + 1;
          if (diff.length) out.wrong.push(`${mode} day ${G().day} craft ${recipe.name}: ${diff.join('; ')} «${said.join(' | ').slice(0, 300)}»`);
        }
        else if (r < 0.82) await press('region stake', l => l.handlePlayerRegionDeposit ? l.depositInRegion('player', p.currentRegion, 300) : undefined);
        else if (r < 0.86) { const quick = Array.isArray(L().getQuickActions) ? L().getQuickActions : [], x = quick.find(q => q.id === (rnd() < 0.5 ? 'emergency_loan' : 'repay_emergency_loan')); if (x && !x.disabled) await press('loan', () => x.action()); }
        else if (r < 0.9 && s.investmentsEnabled) await press('investment', l => l.buyInvestment(p.currentRegion));
        else if (r < 0.93 && s.equipmentShopEnabled) { const item = pick(Object.keys(g.EQUIPMENT_ITEMS ?? g.EQUIPMENT_SHOP ?? { hiking_boots: 1 })); await press('equipment', l => l.buyEquipment(item)); }
        else if (r < 0.97 && G().infrastructureProjects && s.stateInfrastructureEnabled) { const q = pick(Object.values(G().infrastructureProjects)); if (rnd() < 0.5) await t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 60000 } })); await press('project', l => l.handleFundInfrastructure(q.id, 50000)); }
        else if (s.regionalContractsEnabled && r < 0.985) { const list = Object.values(G().regionalContracts ?? {}), c = pick(list); if (c) await press('contract', l => (c.status === 'available' ? l.handleAcceptContract(c.id) : l.handleDeliverContract(c.id))); }
        else if (s.expeditionsRelicsEnabled) {
          const mine = Object.values(G().activeExpeditions ?? {}).find(e => ['preparing', 'in_transit', 'exploring', 'fork_pending'].includes(e.status));
          if (!mine) { const target = pick(Object.keys(G().expeditionTargets ?? g.getBuiltinExpeditionTargets())); await press('expedition', l => l.handleLaunchExpedition(target, 'balanced')); }
          else if (mine.status === 'fork_pending') { const c = pick(mine.pendingBeat.choices); await press('expedition', l => l.handleResolveExpeditionBeatChoice(mine.id, c.id)); }
          else await press('expedition', l => l.handleResolveExpeditionNode(mine.id));
        }
      }
      if (t.over()) break;
      const from = t.messages.length, name = L().aiPlayer?.name;
      watch.check([], name, out.unknown);
      await t.endDay();
      const heard = watch.check(t.messages.slice(from).map(m => m.text), name, out.unknown);
      out.rival += heard.claims; out.wrong.push(...heard.wrong.map(w => `${mode} day ${G().day} rival: ${w}`));
    }
  }
  watch.stop();
  return out;
}

/** Lets the Co-Pilot play whole matches and holds what it says about each day against what that day did to the player. */
export async function watchCopilot(t, { mode = 'full', actions, seed = 1, settings = {} }) {
  const g = t.g, out = { actions: 0, kinds: {}, matches: 0, rival: 0, days: 0, wrong: [], unknown: [] };
  for (let match = 0; out.actions < actions && match < 12; match++) {
    await t.act(l => l.updateUiState({ selectedCharacter: match % 4 }));
    await t.start({ seed: seed * 1000 + match, experience: mode, settings }); out.matches++;
    await chooseControl(t, 'Autonomous');
    const book = {}, from = t.messages.length, next = globalThis.__onLive;
    globalThis.__onLive = l => { // the player's state while it is the player's turn, day by day
      next(l); if (!l.player || l.gameState.currentTurn !== 'player' || l.gameState.gameMode !== 'game') return;
      const day = l.gameState.day, told = t.messages.slice(from).some(m => m.day === day && isCopilotMove(m.text)); // a sale uses no action, and a day can begin with one
      const b = book[day] ||= {}, now = snap(l.player, g.REGIONS); if (!now.used && !told && !b.acted) b.start = now; else b.acted = true; b.end = now;
    };
    await t.press(/Start Co-Pilot/);
    const enough = () => t.messages.slice(from).filter(m => isCopilotMove(m.text)).length;
    await t.waitFor(() => t.over() || out.actions + enough() >= actions + 3, 90000);
    globalThis.__onLive = next;
    const lastDay = t.L().gameState.day, said = t.messages.slice(from);
    for (const [day, b] of Object.entries(book)) {
      if (!b.acted || Number(day) >= lastDay) continue; // a day cut off by the end of the check is not judged
      const c = readCopilot(said.filter(m => m.day === Number(day)).map(m => m.text), g.REGIONS, out.unknown), diff = disagreements(b.start, b.end, c);
      out.days++; out.actions += c.moves; if (c.moves < b.end.used) diff.push(`${b.end.used} actions used, ${c.moves} told`);
      if (diff.length) out.wrong.push(`${mode} Co-Pilot match ${match} day ${day}: ${diff.join('; ')} «${said.filter(m => m.day === Number(day)).map(m => m.text).join(' | ').slice(0, 500)}»`);
    }
    if (!t.over()) await t.act(l => l.handleTakeControl());
  }
  out.kinds['Co-Pilot'] = out.actions;
  return out;
}

export function report(t, mode, out) {
  t.log(`${mode}: ${out.actions} actions in ${out.matches} matches (${Object.entries(out.kinds).map(([k, n]) => `${k} ${n}`).join(', ')}), ${out.rival} rival messages checked, ${out.wrong.length} disagreements, ${new Set(out.unknown).size} texts not classified`);
}
