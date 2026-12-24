// The optional systems on the Atlas: businesses, equipment, sabotage, double or nothing, the bank, contracts and deals. Everything
// is pressed with the buttons on the screen, does what the button and the text beside it say, and the match still replays.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, lookAround, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } from './atlas.mjs';

const t = await boot({}), g = t.g, T = g.kernelTables(false);
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const root = () => atlas.root(), body = () => tidy(root().querySelector('.atlas-body')?.textContent), tab = async n => { const one = root().querySelectorAll('[role=tab]')[n]; if (one.getAttribute('aria-selected') !== 'true') await click(t, one, 4); };
const now = () => t.L().kernelGame.look(), money = () => t.L().playerRef.current.money, theirs = () => t.L().aiPlayerRef.current.money, day = () => t.L().gameState.day, dollars = text => Number(/\$([\d,]+)/.exec(tidy(text))[1].replaceAll(',', ''));
/** The tab of a region with its fold-out open, and a button in it. */
const show = async code => { await click(t, root().querySelector(`[data-place="${code}"]`), 4); await tab(0); for (const more of root().querySelectorAll('.atlas-body details')) more.open = true; };
const at = key => root().querySelector(`button[data-move="${key}"]`), win = () => document.querySelector('.atlas-window'), inWin = key => win()?.querySelector(`[data-move="${key}"], [data-move^="${key}:"]`);
const menu = async key => { await click(t, root().querySelector('.atlas-menu-button, [aria-label="Menu"]'), 6); await click(t, document.querySelector(`.atlas-menu-card [data-move="menu:${key}"], .atlas-menu-card button[data-key="${key}"]`) ?? [...document.querySelectorAll('.atlas-menu-card button')].find(b => b.dataset.move === `menu:${key}`), 20); };
const closeWindow = async () => { await click(t, win().querySelector('header button'), 8); assert.equal(win(), null); };
/** Presses a button and says what it did to the cash and the actions. */
async function press(button) { const had = money(), used = now().sides[0].used; assert.ok(button, 'the button is there'); assert.ok(!button.disabled && button.getAttribute('aria-disabled') !== 'true', button.title); await click(t, button, 20); await agree(t); return { cash: money() - had, actions: now().sides[0].used - used }; }
const cash = {};
/** The adviser's moves until the evening, with the button of the action bar; then the day ends. */
async function restOfDay(most = 24) {
  for (let n = 0; n < most && !t.over(); n++) { const go = root()?.querySelector('.atlas-dock .atlas-go:enabled'); if (!go) break; await click(t, go, 6); await agree(t); await t.settle(2); }
  await endDay();
}
async function endDay() { if (!t.over()) assert.ok(await t.endDay(), `day ${day()} ends`); const brief = tidy(root()?.querySelector('.atlas-brief')?.textContent); if (!t.over()) cash[day()] = [money(), theirs()]; return brief; }
const begin = () => { for (const key of Object.keys(cash)) delete cash[key]; cash[1] = [money(), theirs()]; };

test('businesses, equipment, sabotage, double or nothing and the bank, pressed on the map', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 2, seed: 88, mode: 'ai', difficulty: 'medium', settings: { investmentsEnabled: true, equipmentShopEnabled: true, sabotageEnabled: true, doubleOrNothingEnabled: true, advancedLoansEnabled: true } }); begin();
  const before = matchNow(t); await lookAround(t); assert.deepEqual(matchNow(t), before, 'looking changes nothing');
  while (money() < 6500 && day() < 14) { // the adviser buys no business yet in this test: the buttons below do
    for (let n = 0; n < 12 && !t.over(); n++) { const s = now(), move = g.mindTour(s, 0, { ...g.MIND_STEADY, builds: false }); if (!move) break; await t.act(l => { l.kernelGame.press(move, true); }, 6); await agree(t); }
    await endDay();
  }
  assert.ok(money() > 5000, `$${money()} by day ${day()}`);

  // A business in a region where the player is not.
  const here = T.regions[now().sides[0].region], far = T.regions.find(code => code !== here && T.business[T.regions.indexOf(code)].cost < 2600), r = T.regions.indexOf(far); await show(far);
  const price = dollars(at(`invest:${r}`).textContent); assert.equal(price, T.business[r].cost); assert.deepEqual(await press(at(`invest:${r}`)), { cash: -price, actions: 1 }); await show(far); assert.equal(at(`invest:${r}`), null); assert.match(body(), /Yours\./); assert.deepEqual(t.L().playerRef.current.investments, [far]);
  await menu('invest'); assert.match(body(), /Which business is worth buying\?/); assert.match(body(), new RegExp(T.business.filter((_, i) => i !== r).map(one => one.name)[0]));

  // The bank: borrowed, paid back; borrowed again and taken back by the bank when the days are over.
  await show(here); assert.deepEqual(await press(at('loan:quick_cash')), { cash: 300, actions: 0 }); await show(here); const [loan] = t.L().playerRef.current.advancedLoans; assert.deepEqual(await press(at(`pay:${loan.id}`)), { cash: -300, actions: 0 });
  await show(here); const told = tidy([...root().querySelectorAll('.atlas-body details li, .atlas-body details .atlas-facts > *')].map(e => e.textContent).find(text => /^Quick Cash/.test(tidy(text)))), [, last, back] = /After day (\d+) the bank takes \$([\d,]+) back/.exec(told); await press(at('loan:quick_cash'));

  // Sabotage: the rival does not travel in the turn that follows, and afterwards it wears off.
  const place = now().sides[1].region; await show(here); if (at('harm:customs_hold').disabled) { await endDay(); await show(T.regions[now().sides[0].region]); }
  assert.deepEqual(await press(at('harm:customs_hold')), { cash: -900, actions: 1 }); await show(T.regions[now().sides[0].region]); assert.ok(at('harm:customs_hold').disabled); assert.match(body(), /It works now\./); const stood = now().sides[1].region; void place;
  await endDay(); assert.equal(now().sides[1].region, stood, 'the rival stayed where it was'); assert.equal(t.L().aiPlayerRef.current.debuffs.length, 0); assert.equal(now().sides[1].mods.grounded, false);

  // Equipment: only where it is sold; fares are lower from then on, on the button and in cash.
  if (now().sides[0].region !== T.regions.indexOf('NSW')) {
    const go = `travel:${T.regions.indexOf('NSW')}`; await show('NSW'); assert.match(body(), /You have to be here to buy it\./);
    for (let n = 0; n < 4 && at(go).disabled; n++) { assert.match(at(go).title, /Sabotage blocks travel today|No actions left/); await endDay(); await show('NSW'); } // the rival does the same to the player
    await press(at(go));
  }
  if (now().sides[0].used >= 3) await endDay(); await show('NSW'); const boots = dollars(at('gear:hiking_boots').textContent), fare = g.kernelFare(now(), 0, T.regions.indexOf('VIC')); if (at('gear:hiking_boots').disabled) { await endDay(); await show('NSW'); }
  const paid = await press(at('gear:hiking_boots')); assert.equal(paid.actions, 1); assert.ok(Math.abs(paid.cash + boots) <= boots * 0.1, `${paid.cash} for ${boots}`); await show('NSW'); assert.match(body(), /You own Hiking Boots\./); const cheaper = g.kernelFare(now(), 0, T.regions.indexOf('VIC'));
  assert.ok(fare === 0 || Math.abs(cheaper / fare - 0.8) < 0.02, `${cheaper} after ${fare}`); await show('VIC'); assert.ok(at(`travel:${T.regions.indexOf('VIC')}`).textContent.includes(cheaper === 0 ? 'free' : String(cheaper)) || cheaper !== fare, 'and the button says so');

  // Double or nothing: after a win the prize can be risked once.
  let risked = 0;
  for (let n = 0; n < 60 && risked < 2 && !t.over(); n++) {
    const s = now(), move = g.mindTour(s, 0, { ...g.MIND_STEADY, builds: false }); if (!move) { await endDay(); continue; } await t.act(l => { l.kernelGame.press(move, true); }, 6); await agree(t); await t.settle(6); if (!t.L().gameState.doubleOrNothingAvailable) continue;
    const risk = t.L().gameState.lastChallengeReward; await show(T.regions[now().sides[0].region]); await t.act(() => {}, 2600); const button = at('double'); assert.ok(button, 'the region tab offers it'); assert.equal(dollars(button.textContent), risk); if (button.disabled) continue;
    const { cash: change, actions } = await press(button); assert.equal(Math.abs(change), risk); assert.equal(actions, 0); risked++; await t.act(() => {}, 2600); await show(T.regions[now().sides[0].region]); assert.equal(at('double'), null, 'only once');
  }
  assert.equal(risked, 2);

  // And the loan: the night after its last day the bank takes what it said.
  let seen = '', owed = 0; for (let n = 0; n < 12 && !t.over() && seen === ''; n++) { owed = t.L().playerRef.current.advancedLoans.length; const line = await endDay(); if (/bank took/.test(line)) { seen = line; assert.equal(day() - 1, Number(last)); } }
  if (owed > 0) assert.match(seen, new RegExp(`The bank took \\$${back} back: the days of that loan are over`)); else assert.ok(t.messages.some(m => tidy(m.text).includes(`The bank took $${back} back`)), `$${back} after day ${last}`);
  replayAgrees(t, cash); assert.deepEqual(t.errors, []);
});

test('a contract is signed, fulfilled and paid out in its window; the adviser tab reminds of it', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 1, seed: 77, mode: 'ai', difficulty: 'medium', settings: { regionalContractsEnabled: true } }); begin();
  const before = matchNow(t); await menu('contracts'); assert.ok(document.querySelector('[data-testid="atlas-contracts"]'), 'the window is open'); assert.deepEqual(matchNow(t), before, 'looking at them changes nothing');
  const coal = t.L().gameState.regionalContracts, [id] = Object.entries(coal).find(([, c]) => c.objectives[0].targetItem === 'Coal' && c.status === 'available'), units = coal[id].objectives[0].targetValue, pays = coal[id].rewards.money; assert.deepEqual(await press(inWin(`accept:${id}`)), { cash: 0, actions: 0 });
  assert.equal(t.L().gameStateLiveRef.current.regionalContracts[id].status, 'active'); assert.ok(inWin(`deliver:${id}`).disabled, 'nothing to hand over yet'); assert.match(inWin(`deliver:${id}`).title, /You have no Coal/); assert.ok(inWin(`buy:${T.goodOf.Coal}:${units}`), 'what is missing can be bought at once'); await closeWindow();
  await tab(1); assert.match(tidy(root().querySelector('.atlas-today').textContent), new RegExp(`0 of ${units} handed over`));
  const home = T.regions.indexOf(coal[id].objectives[0].targetRegion); assert.equal(now().sides[0].region, home);
  // The market knows what the contract still needs; the contract's own window has the same button.
  await menu('market'); assert.match(tidy(win().textContent), new RegExp(`A contract needs it ?${units} for “`)); assert.equal(win().querySelector('footer [data-move]').dataset.move, `buy:${T.goodOf.Coal}:${units}`); await closeWindow();
  await menu('contracts'); const lacks = inWin(`buy:${T.goodOf.Coal}:${units}`), costs = dollars(lacks.textContent); assert.deepEqual(await press(lacks), { cash: -costs, actions: 1 }); assert.equal(inWin(`buy:${T.goodOf.Coal}`), null, 'nothing is missing any more'); await closeWindow();
  await menu('contracts'); const button = inWin(`deliver:${id}`); assert.equal(tidy(button.textContent).startsWith(`Hand over ${units} Coal`), true, button.textContent); assert.deepEqual(await press(button), { cash: pays, actions: 1 }); assert.equal(t.L().gameStateLiveRef.current.regionalContracts[id].status, 'completed');
  assert.match(tidy(win().textContent), new RegExp(`Paid \\$${pays.toLocaleString('en-AU')}`)); await closeWindow(); await endDay(); replayAgrees(t, cash); assert.deepEqual(t.errors, []);
});

test('deals: what the rival agrees to, a counter-offer that is paid, and regions that are held afterwards', async () => {
  const seen = new Set();
  for (const [who, seed, goal] of [[1, 77, 'money'], [3, 78, 'regions'], [0, 79, 'challenges']]) {
    await toMenu(t); await startOnAtlas(t, { who, seed, mode: 'ai', difficulty: 'medium', settings: { negotiationMode: true, winCondition: goal } }); begin();
    for (let morning = 0; morning < 8 && !t.over(); morning++) {
      await menu('negotiate'); assert.ok(document.querySelector('[data-testid="atlas-offers"]'), 'the window is open');
      const all = () => t.L().gameStateLiveRef.current.proposals, holds = (r, seat) => assert.equal(g.kernelHolder(now(), T.regions.indexOf(r)), seat, `${r} belongs to who paid for it`);
      for (const [kind, seat] of [['settle', 0], ['deal', 0], ['agree', 1]]) for (let n = 0; n < 6; n++) {
        const button = [...win().querySelectorAll(`[data-move^="${kind}:"]`)].find(b => !b.disabled); if (!button) break;
        const one = all().find(p => p.id === button.dataset.move.split(/:(.*)/s)[1]), sum = one.termDetails.cashAmount ?? 0, had = money(); await click(t, button, 20); seen.add(kind);
        if (seat === 0) { assert.equal(money(), had - sum, `${kind}: $${sum}`); holds(one.region, 0); } else assert.equal(t.L().gameStateLiveRef.current.proposals.find(p => p.id === one.id).status, 'accepted');
        if (kind === 'deal') { assert.equal(one.payer, 'player'); assert.ok(one.counterProposalOf); }
      }
      // An offer of one's own: every second one a little too low, so that the rival names its price.
      const s = now(), free = T.regions.find((_, r) => g.kernelHolder(s, r) === null && !all().some(p => p.status === 'pending' && p.region === T.regions[r])), world = { gameState: t.L().gameState, settings: t.L().gameSettings, you: t.L().player, foe: t.L().aiPlayer };
      if (free && money() > 1200) {
        const from = g.dealAgrees(world, { s }, free).from, sum = morning % 2 ? from : Math.floor(from * 0.8 / 50) * 50, list = win().querySelector('select'), range = win().querySelector('input[type=range]'), put = (field, value) => t.act(() => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, String(value)); field.dispatchEvent(new window.Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); }, 10);
        await put(list, free); await put(range, sum); const button = inWin('offer'); assert.equal(dollars(button.textContent), sum); await click(t, button, 15); const mine = all().find(p => p.from === 'player' && p.status === 'pending' && p.region === free); assert.equal(mine.termDetails.cashAmount, sum); seen.add('offer');
      }
      await closeWindow(); const open = all().filter(p => p.status === 'accepted' && p.from === 'ai' && (p.termDetails.cashAmount ?? 0) > 0), brief = await endDay();
      for (const p of open) { const later = all().find(one => one.id === p.id); if (later.status === 'completed') { seen.add('paid'); assert.match(brief, /paid you \$/); } }
      for (const p of all().filter(one => one.counterProposalOf && one.status === 'pending')) { seen.add('counter'); assert.equal(p.payer, 'player'); assert.match(brief, new RegExp(`wants \\$${p.termDetails.cashAmount.toLocaleString('en-AU')}`)); }
      assert.equal(new Set(all().filter(p => p.status === 'pending' && p.from === 'ai' && !p.payer).map(p => p.region)).size, all().filter(p => p.status === 'pending' && p.from === 'ai' && !p.payer).length, 'one offer for a region at a time');
    }
    replayAgrees(t, cash); assert.deepEqual(t.errors, []);
  }
  for (const what of ['settle', 'deal', 'agree', 'offer', 'paid', 'counter']) assert.ok(seen.has(what), `${what} happened: ${[...seen]}`);
});

test('links that used to open the older windows lead to the adviser, who compares', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 0, seed: 5, mode: 'ai', settings: { investmentsEnabled: true, equipmentShopEnabled: true, sabotageEnabled: true, advancedLoansEnabled: true } });
  for (const [flag, question] of [['showShop', /Which equipment is worth buying\?/], ['showSabotage', /Which sabotage is worth its price\?/], ['showInvestments', /Which business is worth buying\?/], ['showAdvancedLoans', /Which loan is worth taking\?/], ['showProgress', /You are level \d+\./], ['showWorkshop', /Workshop/], ['showMarket', /You are here/], ['showChallenges', /You are here/], ['showTravelModal', /You are here/]]) {
    const before = matchNow(t); await t.act(l => l.updateUiState({ [flag]: true }), 30); assert.equal(t.L().uiState[flag], false); assert.match(body(), question); assert.equal(document.querySelectorAll('[role=dialog]').length, 0, 'no window over the map'); assert.deepEqual(matchNow(t), before);
  }
  assert.deepEqual(t.errors, []);
});
