// Regional contracts and deals with the rival, as pages of the Atlas: what they say is what the game does with a press, and the
// price from which the rival agrees comes from the numbers it decides with.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { asking } from './asking.mjs';
import { position } from './scenes.mjs';
import { CHARACTERS, makers } from './sides.mjs';

const g = await game(), T = g.kernelTables(false), at = code => T.regions.indexOf(code), { person, match, settings } = makers(g), { texts, buttons, ask } = asking(g);
const ODD = /NaN|undefined|Infinity|\[object|null|  |\.\.|\$-/, tidy = said => said.replace(/\u2060/g, ''), money = said => Number(/\$([\d,]+)/.exec(said)[1].replaceAll(',', '')), set = change => ({ ...settings, regionalContractsEnabled: true, negotiationMode: true, ...change });
const lines = page => page.parts.flatMap(part => [part.title, ...(part.blocks ?? []).flatMap(b => (b.text !== undefined ? [b.text] : b.rows.flatMap(r => [r.label, r.text, r.title, r.detail, r.blocked, r.spoken]))), ...(part.fields ?? []).flatMap(f => [f.label, f.text, ...(f.options ?? []).map(o => o.label)])]).filter(x => x !== undefined && x !== '');
const presses = page => page.parts.flatMap(part => (part.blocks ?? []).flatMap(b => (b.kind === 'moves' ? b.rows : [])));

/** A position with contracts and deals around it: the people have its cash, place and goods. */
function scene(options = {}, { rules = {}, you = {}, foe = {}, state = {}, contracts = null, proposals = [] } = {}) {
  const x = position(g, { kind: 'apart', ...options }), { s } = x, chosen = set(rules), side = seat => ({ money: s.sides[seat].cash, currentRegion: T.regions[s.sides[seat].region], level: s.sides[seat].level, inventory: T.goods.flatMap((name, i) => Array(Math.floor(s.sides[seat].goods[i])).fill(name)) });
  const me = person(s.sides[0].who.name, { ...side(0), ...you }), other = { ...person(s.sides[1].who.name, { ...side(1), ...foe }), id: 'ai' };
  const now = match({ rulesVersion: g.V120_RULES_VERSION, day: s.day, turnCounter: 2 * (s.day - 1), regionalContracts: contracts ?? g.getBuiltinRegionalContracts(), proposals, negotiationLogs: [], ...state });
  return { ...x, deals: { gameState: now, settings: chosen, you: me, foe: other }, me, other, now, chosen };
}

// ---- Deals -----------------------------------------------------------------------------------------------------------

test('from which price the rival agrees: the numbers of V11.0, now in one place', () => {
  const base = { money: 0.8, netWorth: 0.7, regions: 0.68, challenges: 0.55 }, style = { aggressive: -0.1, defensive: 0.12, economic: 0.08, balanced: 0 };
  for (const [goal, profile] of Object.entries(g.WIN_METRIC_PROFILES)) for (const [name, more] of Object.entries(style)) for (const lacks of [false, true]) for (const holds of [false, true]) {
    const bonus = profile.negotiation.needsRegionAcceptBonus, said = g.dealThreshold(goal, name, lacks, holds); assert.ok(Math.abs(said - (profile.negotiation.acceptThreshold + more - (lacks ? bonus : 0) + (holds ? 0.16 : 0))) < 1e-9, `${goal} ${name}`);
  }
  assert.equal(new Set(Object.values(g.WIN_METRIC_PROFILES).map(one => one.negotiation.acceptThreshold)).size > 1, true); assert.ok(Object.values(base).includes(g.WIN_METRIC_PROFILES.money.negotiation.acceptThreshold));
  assert.deepEqual(['challenge-focused', 'exploration-focused', 'money-focused', 'other'].map(g.dealStyle), ['aggressive', 'defensive', 'economic', 'balanced']);
  for (const code of T.regions) assert.ok(g.dealRegionValue(code) > 600 && g.dealRegionValue(code) < 2000, code);
});

test('who pays, which matches have the repaired deals, and which offers would bring nothing', () => {
  assert.equal(g.proposalPayer({ from: 'player' }), 'player'); assert.equal(g.proposalPayer({ from: 'ai' }), 'ai'); assert.equal(g.proposalPayer({ from: 'ai', payer: 'player' }), 'player', 'a counter-offer that asks for more');
  for (const [rulesVersion, selectedMode, yes] of [[1110, 'ai', false], [1130, 'ai', false], [1150, 'ai', false], [1160, 'ai', true], [1150, 'scenario', true], [1150, 'grand_tour', false]]) assert.equal(g.dealsRepaired({ rulesVersion, selectedMode }), yes, `${rulesVersion} ${selectedMode}`);
  const list = [{ from: 'ai', status: 'pending', region: 'SA' }, { from: 'ai', status: 'accepted', region: 'WA' }, { from: 'ai', status: 'completed', region: 'NT' }, { from: 'player', status: 'pending', region: 'VIC' }, { from: 'ai', payer: 'player', status: 'pending', region: 'ACT' }];
  assert.deepEqual([...g.dealAsked(list, 'ai')], ['SA', 'WA']); assert.deepEqual([...g.dealAsked(list, 'player')], ['VIC', 'ACT']);
});

test('after a deal the payment has changed hands and the side that paid holds the region', () => {
  for (let n = 0; n < 24; n++) {
    const { s } = position(g, { kind: 'apart', day: 4 + n % 9, n, who: n % 4, goal: n % 2 ? 'regions' : 'money' }), before = g.kernelPrint(s), region = T.regions[n % 8], from = n % 2 ? 'ai' : 'player', payer = n % 3 === 0 && from === 'ai' ? 'player' : from, seat = payer === 'ai' ? 1 : 0;
    const good = T.goods.findIndex((_, i) => s.sides[seat].goods[i] >= 1), resources = good >= 0 ? { [T.goods[good]]: 1 } : {}, after = g.dealAfter(s, { region, from, ...(payer === from ? {} : { payer }), termDetails: { cashAmount: 300, resources } });
    assert.equal(g.kernelPrint(s), before, 'looking changes nothing'); assert.equal(g.kernelHolder(after, n % 8), seat);
    assert.equal(after.sides[seat].cash, s.sides[seat].cash - 300); assert.equal(after.sides[1 - seat].cash, s.sides[1 - seat].cash + 300);
    const held = x => x.sides.reduce((sum, side) => sum + side.held, 0); assert.equal(held(after), held(s)); if (good >= 0) assert.equal(after.sides[1 - seat].goods[good], s.sides[1 - seat].goods[good] + 1);
    for (let r = 0; r < 8; r++) if (r !== n % 8) assert.equal(g.kernelHolder(after, r), g.kernelHolder(s, r));
  }
  assert.equal(g.dealAfter(position(g, { kind: 'apart' }).s, { region: 'XX', from: 'ai', termDetails: { cashAmount: 5 } }), null);
});

test('an offer says until when it can be answered: as long as the game keeps it open', () => {
  for (const turns of [1, 2, 3, 5]) for (let created = 1; created < 40; created++) {
    const day = Math.floor(created / 2) + 1 + (created % 2), x = scene({ day: 5 }, { rules: { negotiationOptions: { ...settings.negotiationOptions, proposalExpirationTurns: turns } } }), s = { ...x.s, day };
    // The game counts turns: two a day, and at the end of each it throws out offers that are `turns` old or older.
    const open = d => { for (let t = created; t <= 2 * (d - 2) + 1; t++) if (t - created >= turns) return false; return true; }; let last = day; while (open(last + 1)) last++;
    const deals = { ...x.deals, gameState: { ...x.now, proposals: [{ id: 'p', from: 'ai', to: 'player', region: 'SA', status: 'pending', termType: 'cash', termDetails: { cashAmount: 300 }, createdTurn: created }] } }, [offer] = g.dealOffers(deals, { ...x, s });
    if (!open(day)) continue; const said = /until (you end the day|the end of day (\d+))/.exec(offer.text); assert.ok(said, offer.text); assert.equal(said[2] ? Number(said[2]) : day, Math.min(last, s.rules.totalDays - 1), `made in turn ${created}, kept ${turns}`);
  }
});

test('the window tells every kind of offer, and its buttons do what they say', () => {
  const seen = new Set();
  for (let n = 0; n < 32; n++) {
    const goal = ['money', 'regions', 'challenges', 'netWorth'][n % 4], proposal = (id, more) => ({ id, from: 'ai', to: 'player', region: T.regions[(n + id.length) % 8], status: 'pending', termType: 'cash', termDetails: { cashAmount: 400 }, createdTurn: 2 * (4 + n % 10) - 1, timestamp: 1, ...more });
    const proposals = [proposal('a', {}), proposal('bb', { termDetails: { cashAmount: 0, resources: { Coal: 2, Wool: 1 } } }), proposal('ccc', { termDetails: { challengeNames: ['Snorkel the Great Barrier Reef'] } }), proposal('dddd', { payer: 'player', termDetails: { cashAmount: 900 }, counterProposalOf: 'e' }), proposal('e', { from: 'player', to: 'ai', status: 'declined', termDetails: { cashAmount: 500 } }), proposal('f', { from: 'player', to: 'ai' }), proposal('g', { from: 'player', to: 'ai', status: 'accepted', termDetails: { cashAmount: 700 } }), proposal('h', { status: 'accepted' }), proposal('i', { status: 'completed' }), proposal('j', { from: 'player', to: 'ai', status: 'cancelled' })].slice(0, n % 11);
    const x = scene({ day: 5 + n % 10, n, who: n % 4, goal, wait: n % 13 === 12 ? 'Scientist is playing' : '', over: n % 16 === 15 }, { proposals }), draft = { region: T.regions[n % 8], cash: n % 3 ? null : 100 + 50 * n }, page = g.pageOfOffers(x.deals, x, draft), said = lines(page), { s } = x;
    for (const line of said) assert.doesNotMatch(tidy(line), ODD, line);
    const offers = g.dealOffers(x.deals, x), order = ['waits', 'agreed', 'sent', 'past']; assert.equal(offers.length, proposals.length); assert.deepEqual(offers.map(one => order.indexOf(one.state)), offers.map(one => order.indexOf(one.state)).sort((a, b) => a - b));
    const moves = presses(page); assert.equal(new Set(moves.map(move => move.key)).size, moves.length);
    for (const move of moves) {
      if (move.key === 'offer') { seen.add('offer'); if (!move.blocked) { assert.equal(money(move.title) <= s.sides[0].cash, true); assert.notEqual(g.kernelHolder(s, n % 8), 0); } continue; }
      assert.match(move.key, g.DEAL_KEY); const [kind, id] = move.key.split(':'), one = proposals.find(p => p.id === id); seen.add(kind); assert.ok(one); if (move.blocked) assert.ok(!/\.$/.test(move.blocked)); else assert.ok(!s.over && x.wait === '');
      if (kind === 'deal' || kind === 'settle') { assert.equal(g.proposalPayer(one), 'player'); assert.equal(money(move.title), one.termDetails.cashAmount); assert.equal(Boolean(move.blocked), Boolean(s.over) || x.wait !== '' || s.sides[0].cash < one.termDetails.cashAmount); }
      if (kind === 'agree') assert.equal(g.proposalPayer(one), 'ai'); if (kind === 'withdraw') assert.equal(one.from, 'player');
    }
    const counts = g.dealAgrees(x.deals, x, draft.region), theirs = T.regions.filter((_, r) => g.kernelHolder(s, r) === 1).length, share = g.dealThreshold('money', g.dealStyle(x.other.character.aiStrategy), theirs < g.REGION_CONTROL_MAJORITY, g.kernelHolder(s, n % 8) === 1);
    assert.equal(counts.worth, g.dealRegionValue(draft.region)); assert.ok(counts.from >= counts.worth * share && counts.from < counts.worth * share + 50, 'the first full fifty that is enough');
    if (goal === 'regions') assert.ok(said.some(line => /you would hold \d region/.test(line)) || offers.every(one => one.state !== 'waits'), said.join(' | '));
  }
  for (const kind of ['agree', 'deal', 'decline', 'settle', 'withdraw', 'offer']) assert.ok(seen.has(kind), kind);
});

// ---- Contracts --------------------------------------------------------------------------------------------------------

/** All contracts a match can have: the built-in ones and every template in every region it is offered in. */
const offered = day => Object.fromEntries([...Object.values(g.getBuiltinRegionalContracts()), ...g.CONTRACT_TEMPLATE_REGISTRY.flatMap(t => (t.regions?.length ? t.regions : T.regions).map(region => g.instantiateContractTemplate(t, region, day)))].map(c => [c.id, c]));

test('every contract is told in full sentences, and its buttons are open exactly when the game lets them be pressed', () => {
  let open = 0, closed = 0, running = 0, purchases = 0; const kinds = new Set();
  for (let n = 0; n < 16; n++) {
    const day = 2 + n % 9, rich = n % 2 === 0, x = scene({ day, n, who: n % 4, goal: ['money', 'netWorth', 'challenges'][n % 3], spent: n % 4 }, { contracts: offered(day), rules: n % 5 === 4 ? { regionalStandingEnabled: true, equipmentShopEnabled: true } : {} });
    if (rich) { x.s.sides[0].cash = 80000; x.me.money = 80000; }
    const accepted = Object.values(x.now.regionalContracts).filter((_, i) => i % 4 === n % 4).map(c => [c.id, { ...c, status: 'active', assignedActorId: 'player', acceptedAtTurn: day }]); Object.assign(x.now.regionalContracts, Object.fromEntries(accepted));
    const list = g.dealContracts(x.deals, x), page = g.pageOfContracts(list, ''), order = ['running', 'open', 'closed', 'past']; assert.deepEqual(list.map(c => order.indexOf(c.state)), list.map(c => order.indexOf(c.state)).sort((a, b) => a - b));
    for (const line of lines(page)) assert.doesNotMatch(tidy(line), ODD, line);
    for (const c of list) {
      const raw = x.now.regionalContracts[c.id]; kinds.add(raw.objectives[0].type); assert.ok(c.title && c.asks && c.pays); assert.equal(money(c.pays), raw.rewards.money);
      if (c.state === 'running') running++; else if (c.state === 'open') open++; else closed++;
      assert.ok(c.until <= x.s.rules.totalDays - 1 && c.until >= x.s.day, `${c.title}: ${c.until}`);
      for (const move of c.moves) {
        // What a delivery still lacks can be bought on the spot: as many as are missing, at the price the button names, open exactly when the market sells them.
        if (move.key.startsWith('buy:')) {
          const [, good, units] = move.key.split(':').map(Number), goal = raw.objectives.find(one => one.type === 'deliver_resource' && !one.completed), named = T.goodOf[goal.targetItem], held = named === undefined ? x.s.sides[0].goods.slice(0, T.priced).reduce((sum, n) => sum + Math.floor(n), 0) : Math.floor(x.s.sides[0].goods[named]);
          assert.equal(c.state, 'running'); if (named !== undefined) assert.equal(good, named); assert.ok(units >= 1 && units <= Math.max(1, goal.targetValue - goal.currentProgress - held), `${move.key}: ${goal.targetValue} asked, ${held} in hand`);
          const buyer = g.kernelCopy(x.s), cash = buyer.sides[0].cash, out = g.kernelPlay(buyer, 0, { t: 'buy', good, units }, () => 0.5); assert.equal(move.blocked === undefined, out.ok && x.wait === '', `${move.key}: ${move.blocked} | ${out.why}`); if (out.ok) assert.equal(cash - buyer.sides[0].cash, money(move.title), move.title);
          purchases++; continue;
        }
        const [button, id] = move.key.split(/:(.*)/s); assert.equal(id, c.id); const why = g.v111WorldBlocker(button, { contractId: id }, x.now, x.me, x.chosen), none = g.kernelActionsLeft(x.s, 0) < g.getActionPointCost(button === 'accept' ? 'contract_accept' : 'contract_objective', x.chosen, false);
        assert.equal(move.blocked !== undefined, Boolean(why) || none, `${move.key}: ${move.blocked} | ${why}`); if (move.blocked) { assert.doesNotMatch(move.blocked.replace('Canberra (ACT)', 'Canberra'), /\b(NSW|VIC|QLD|TAS|WA|SA|NT|ACT)\b/, move.blocked); assert.ok(!/\.$/.test(move.blocked)); }
      }
      if (c.good) assert.ok(c.gain > 0 && c.state === 'open');
    }
  }
  assert.ok(open > 40 && closed > 40 && running > 40, `${open} open, ${closed} closed, ${running} running`); assert.ok(purchases > 8, `${purchases} purchases`); assert.deepEqual([...kinds].sort(), ['build_infrastructure', 'deliver_resource', 'invest_capital', 'maintain_presence']);
});

test('what a contract is said to bring is what it brings when it is played at once', () => {
  let tried = 0;
  for (let n = 0; n < 24; n++) for (const kind of ['invest_capital', 'deliver_resource']) {
    const day = 3 + n % 6, x = scene({ day, n, who: n % 4, spent: 0 }, { contracts: offered(day) }), all = Object.values(x.now.regionalContracts).filter(c => c.objectives[0].type === kind && (kind === 'invest_capital' ? c.rewards.money < 20000 : c.objectives[0].targetItem && c.objectives[0].targetValue < 20)), raw = all[n % all.length]; if (!raw) continue;
    const s = x.s, home = at(raw.objectives[0].targetRegion); s.sides[0].region = home; s.sides[0].cash = 60000; s.sides[0].goods.fill(0); s.sides[0].held = 0; s.sides[0].used = 0; Object.assign(x.me, { money: 60000, currentRegion: T.regions[home], inventory: [], actionsUsedThisTurn: 0 }); x.now.regionalContracts = { [raw.id]: raw };
    const [c] = g.dealContracts(x.deals, x), told = /([+−])\$([\d,]+) for you once|costs you \$([\d,]+) more/.exec(tidy(c.worth)); assert.ok(told, c.worth); const said = told[3] ? -money(`$${told[3]}`) : money(`$${told[2]}`);
    // Now for real: accept, buy the goods where they are needed, deliver.
    let world = x.now, me = x.me, cash = 60000; const press = (button, ap) => { const out = g.v111RunWorldButton(button, { contractId: raw.id }, world, me, x.other, x.chosen, ap); assert.ok(out.ok, out.text); world = { ...world, ...out.world }; me = { ...me, ...out.player }; return out.text; };
    press('accept', 0);
    if (kind === 'deliver_resource') { const good = T.goodOf[raw.objectives[0].targetItem], buy = g.kernelPlay(s, 0, { t: 'buy', good, units: raw.objectives[0].targetValue }, () => 0.5); if (!buy.ok) continue; cash = s.sides[0].cash; me = { ...me, money: cash, inventory: Array(raw.objectives[0].targetValue).fill(raw.objectives[0].targetItem) }; }
    const text = press('deliver', 1); assert.match(text, g.DEAL_ANSWERS); tried++; assert.ok(Math.abs(me.money - 60000 - said) <= Math.max(3, Math.abs(said) * 0.02), `${raw.title}: ${me.money - 60000} brought, ${said} told`);
    const after = g.dealContracts({ ...x.deals, gameState: world, you: me }, x); assert.equal(after[0].state, 'past'); assert.equal(money(after[0].next), raw.rewards.money);
  }
  assert.ok(tried > 20, `${tried} tried`);
});

test('the adviser tab, the morning card and the answers tell the same deals', () => {
  let waits = 0, runs = 0;
  for (let n = 0; n < 32; n++) {
    const day = 3 + n % 12, contracts = offered(day), names = Object.keys(contracts), over = n % 16 === 15;
    if (n % 3 === 0) Object.assign(contracts[names[n % names.length]], { status: 'active', assignedActorId: 'player', acceptedAtTurn: day - 1 });
    const proposals = n % 2 ? [{ id: 'p', from: 'ai', to: 'player', region: 'SA', status: 'pending', termType: 'cash', termDetails: { cashAmount: 450 }, createdTurn: 2 * day - 3 }] : [], rules = n % 8 === 6 ? { regionalContractsEnabled: false, negotiationMode: false } : {}, off = n % 8 === 6 && n % 3 !== 0, kind = n % 8 === 5 ? 'meeting' : 'apart';
    const logs = proposals.length ? [{ turn: day - 1, eventType: 'proposal_sent', proposalId: 'p', from: 'ai', to: 'player', region: 'SA', details: 'AI sent proposal for South Australia.' }] : [], x = scene({ kind, day, n, who: n % 4, over }, { contracts, proposals, rules, state: { negotiationLogs: logs, ...(kind === 'meeting' ? { rulesVersion: g.V120_CONTESTED_RULES_VERSION, matchTerms: g.kernelNewTerms('Tourist', 'Scientist', g.CONTEST_AUSTRALIA) } : {}) } });
    const today = g.dealToday(x), said = today.flatMap(b => (b.text !== undefined ? [b.text] : b.rows.flatMap(r => [r.label, r.text, r.move?.title]))).filter(Boolean); for (const line of said) assert.doesNotMatch(tidy(line), ODD, line);
    if (kind === 'meeting') { assert.equal(today.length, 0, 'a contested match has neither'); assert.equal(g.dealsKey(x.deals), ''); }
    if (!over && kind === 'apart' && proposals.length && !off) { waits++; assert.ok(said.some(line => /South Australia/.test(line)), said.join(' | ')); assert.ok(g.dealMorning(x.deals, x.s, x.rival).some(line => /\$450 for South Australia/.test(line)), JSON.stringify(g.dealMorning(x.deals, x.s, x.rival))); }
    for (const question of ['Which contract is worth it?', 'What are contracts?', 'Can I make a deal with the rival?', 'How do contracts work?']) {
      const { said: answer } = ask(x, question), all = tidy(texts(answer).join(' ')); assert.doesNotMatch(all, ODD, `${question}: ${all}`);
      for (const { key } of buttons(answer)) if (kind === 'apart' && !over && !(/deal/.test(question) ? rules.negotiationMode === false : off)) assert.match(key, /^(menu:(contracts|negotiate)|(accept|deliver|fulfil|buy):)/, `${question} → ${key}`); else assert.doesNotMatch(key, /^menu:(contracts|negotiate)/, 'a window that this match does not have'); if (/contract/i.test(question) && kind === 'apart' && !off && !over) { runs++; assert.ok(buttons(answer).length > 0); }
    }
  }
  assert.ok(waits >= 8 && runs > 30, `${waits} offers, ${runs} answers`); assert.equal(CHARACTERS.length, 4);
});
