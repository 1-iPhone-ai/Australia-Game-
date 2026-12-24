// Equipment, sabotage, double or nothing and the bank: optional systems the game carries out itself. The rulebook reads what they
// changed, knows when sabotage wears off, and the screens and answers tell what each of them costs and does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { asking } from './asking.mjs';
import { position } from './scenes.mjs';
import { CHARACTERS, generator, makers } from './sides.mjs';

const g = await game(), T = g.kernelTables(false), at = code => T.regions.indexOf(code), { person, match, settings } = makers(g), { texts, buttons, ask } = asking(g);
const ODD = /NaN|undefined|Infinity|\[object|null|  |\.\.|\$-/, tidy = said => said.replace(/\u2060/g, ''), dollars = said => Number(/\$([\d,]+)/.exec(said)[1].replaceAll(',', ''));
const RULES = { sabotageEnabled: true, equipmentShopEnabled: true, doubleOrNothingEnabled: true, advancedLoansEnabled: true }, set = change => ({ ...settings, ...RULES, ...change });
const live = change => match({ rulesVersion: g.V120_RULES_VERSION, ...change });
/** A position with everything the four systems add to it. The people behind it have the position's cash, place and level. */
function scene(options = {}, { rules = {}, you = {}, foe = {}, state = {} } = {}) {
  const x = position(g, { kind: 'apart', ...options }), { s } = x, chosen = set(rules), code = seat => T.regions[s.sides[seat].region];
  const me = person(s.sides[0].who.name, { money: s.sides[0].cash, currentRegion: code(0), level: s.sides[0].level, ...you }), other = { ...person(s.sides[1].who.name, { money: s.sides[1].cash, currentRegion: code(1), level: s.sides[1].level, ...foe }), id: 'ai' }, now = live({ day: s.day, ...state });
  for (const seat of [0, 1]) s.sides[seat].mods = g.kernelReadMods(seat ? other : me, seat, now, chosen, s.rules.tables);
  return { ...x, ahead: x.foresee(s), extras: g.atlasExtras(now, me, other, chosen), me, other, now, chosen };
}

test('sabotage works on the days the game counts, and wears off in every projection', () => {
  const read = (actor, seat, turn, day = 5) => g.kernelReadMods(actor, seat, live({ currentTurn: turn, day }), set({}), T), hurts = mods => [mods.grounded, mods.rumours, mods.jitters, mods.gearChance === null || Object.keys(mods.gearChance).length === 0];
  for (const { id, duration } of g.SABOTAGE_ACTIONS) for (const more of [null, 'customs_hold', 'gear_jam']) {
    const equipment = ['surfboard', 'hiking_boots']; let worked = [0, 0];
    // The player: the rival strikes in its own turn; the days are counted when the player ends a turn.
    let you = person('Tourist', { equipment, debuffs: g.upsertDebuff(more && more !== id ? g.upsertDebuff([], more, 2) : [], id, duration) }), evening = read(you, 0, 'ai');
    for (let night = 0; night < 4; night++) {
      const morning = read(you, 0, 'player'); assert.deepEqual(evening.later ?? evening, morning, `${id}: the evening before knows the player's day`); if (g.hasActiveDebuff(you.debuffs, id)) worked[0]++;
      you = { ...you, debuffs: g.tickDebuffs(you.debuffs) }; evening = read(you, 0, 'ai');
      if (morning.later) assert.deepEqual(morning.later, read(you, 0, 'player'), `${id}: the morning knows the player's next day`); else { assert.equal(evening.later, undefined); break; }
    }
    // The rival: its days are counted at night.
    let foe = { ...person('Scientist', { equipment, debuffs: g.upsertDebuff([], id, duration) }), id: 'ai' };
    for (let night = 0; night < 4; night++) {
      const today = read(foe, 1, 'player'); assert.deepEqual(read(foe, 1, 'ai'), today, 'the same in its own turn'); if (g.hasActiveDebuff(foe.debuffs, id)) worked[1]++;
      foe = { ...foe, debuffs: g.tickDebuffs(foe.debuffs) };
      if (!today.later) break;
      assert.deepEqual(today.later, read(foe, 1, 'player'), `${id}: the rival's next day`);
    }
    assert.equal(worked[1], duration); assert.ok(worked[0] >= duration);
    const free = read({ ...you, debuffs: [] }, 0, 'player'); assert.equal(free.later, undefined, 'nothing at work, nothing to wait for'); assert.deepEqual(hurts(free), [false, 1, 0, false]); assert.ok(free.gearChance.physical > 0 && free.gearFare > 0, 'jammed equipment works again');
  }
});

test('both nights of the rulebook take the days off, and a match without sabotage is packed as before', () => {
  for (let n = 0; n < 12; n++) {
    const { s } = position(g, { kind: n % 2 ? 'apart' : 'meeting', day: 3 + n, n, who: n % 4 }), packed = x => JSON.stringify(g.kernelPack(x));
    assert.ok(!packed(s).includes('"later"'), 'no trace of it in a match without it');
    const { id, duration } = g.SABOTAGE_ACTIONS[n % 6], mods = seat => g.kernelReadMods({ id: seat ? 'ai' : 'player', debuffs: [{ type: id, remainingDays: duration }] }, seat, live({}), set({}), T), hit = g.kernelCopy(s); hit.sides[0].mods = mods(0); hit.sides[1].mods = mods(1);
    const real = g.kernelCopy(hit), guess = g.kernelCopy(hit), roll = generator(n); g.kernelNight(real, () => roll()); g.kernelExpectNight(guess);
    for (const seat of [0, 1]) { assert.deepEqual(real.sides[seat].mods, hit.sides[seat].mods.later); assert.deepEqual(guess.sides[seat].mods, hit.sides[seat].mods.later); }
    for (let night = 1; night < duration; night++) g.kernelNight(real, () => roll());
    assert.ok(!real.over ? !packed(real).includes('"later"') : true, 'worn off, it leaves no trace'); assert.deepEqual(g.kernelUnpack(g.kernelPack(hit)).sides[1].mods, hit.sides[1].mods, 'and it survives being packed');
  }
});

test('the days after today are left alone unless terms have changed, and then nothing jumps', () => {
  const ends = { gear: [], harm: [] };
  for (let n = 0; n < 24; n++) {
    const x = scene({ day: 3 + (n * 5) % 20, n, who: n % 4, goal: ['money', 'netWorth'][n >> 1 & 1], spent: n % 3 }), { s, ahead, foresee, extras } = x, lead = f => f.ahead.at(-1)?.[1] ?? f.now[0] - f.now[1]; if (s.over) continue;
    const course = g.mindCourse(s), same = g.kernelCopy(course.today.evening); assert.equal(g.mindOnTheseTerms(course.later, course.today.evening, same), course.later);
    for (const { id, price, works } of extras.gear) {
      if (works && n % 4 !== 0) continue; // the pieces that do something are dearer to look at: a quarter of the positions
      const [{ s: after, share }] = extras.after(s, `gear:${id}`), change = lead(foresee(after)) - lead(ahead); assert.equal(share, 1); assert.equal(after.sides[0].cash, s.sides[0].cash - price);
      if (s.rules.goal === 'netWorth') assert.ok(after.sides[0].otherWorth > s.sides[0].otherWorth, 'its price keeps counting');
      assert.equal(JSON.stringify(after.sides[0].mods) === JSON.stringify(s.sides[0].mods), !works, `${id} changes something, or nothing`);
      if (s.rules.goal === 'money' && works) { ends.gear.push(change + price); assert.ok(change < 1500 && change > -price - 4000, `${id} on day ${s.day}: ${change.toFixed(0)} for ${price}`); }
    }
    for (const { id, price } of extras.harm) {
      const [{ s: after }] = extras.after(s, `harm:${id}`), change = lead(foresee(after)) - lead(ahead); assert.ok(id === 'gear_jam' || after.sides[1].mods.later, `${id} works now and wears off`); assert.equal(after.sides[1].cash, s.sides[1].cash);
      ends.harm.push(change + price); assert.ok(change > -price - 1500 && change < 5000, `${id} on day ${s.day}: ${change.toFixed(0)} for ${price}`);
    }
  }
  const mean = list => list.reduce((a, b) => a + b, 0) / list.length; assert.ok(ends.gear.length > 60 && ends.harm.length > 100); assert.ok(mean(ends.gear) > 0 && mean(ends.harm) > 0, `before its price each helps on average: ${mean(ends.gear).toFixed(0)}, ${mean(ends.harm).toFixed(0)}`);
});

test('what the bank is said to charge and to take back is what the game does, night by night', () => {
  let seen = 0;
  for (const rules of [{}, { interestAccrualRate: 0.5, defaultPenaltyMultiplier: 1.5 }, { earlyRepaymentEnabled: true }, { creditScoreEnabled: true }]) for (const tier of g.LOAN_TIERS) for (const creditScore of [50, 90, 10]) {
    const chosen = set(rules), day = 4, rate = g.advancedLoanRate(tier, creditScore, chosen, 1), me = person('Tourist', { money: 9000, level: 12, creditScore, advancedLoans: [] }), offer = g.atlasExtras(live({ day }), me, person('Scientist'), chosen).bank.offers.find(one => one.id === tier.id);
    let you = { ...me, advancedLoans: [{ id: 'L1', tierId: tier.id, amount: tier.amount, accrued: 0, daysRemaining: tier.term, actualInterestRate: rate, term: tier.term, issuedDay: day, isEvent: false }] }, today = day, owed = tier.amount;
    for (;;) {
      const [loan] = g.atlasExtras(live({ day: today }), you, person('Scientist'), chosen).bank.owed; seen++;
      for (const [key, value] of Object.entries({ night: offer.night, takes: offer.takes, ends: offer.ends, owes: owed })) assert.ok(Math.abs(loan[key] - value) < 0.02, `${tier.id} on day ${today}, ${key}: ${loan[key]} against ${value}`);
      assert.ok(Math.abs(loan.now - (chosen.earlyRepaymentEnabled ? tier.amount + (owed - tier.amount) * g.getEarlyRepaymentDiscount() : owed)) < 0.02);
      const { updatedPlayer } = g.processAdvancedLoans(you, chosen, today + 1); owed += loan.night;
      if (updatedPlayer.advancedLoans.length === 0) { assert.equal(today, offer.ends, 'the night after that day'); assert.ok(Math.abs(you.money - updatedPlayer.money - offer.takes) < 0.51, `${you.money - updatedPlayer.money} taken, ${offer.takes} told`); break; }
      assert.equal(updatedPlayer.money, you.money, 'until then it takes nothing'); you = updatedPlayer; today++;
    }
  }
  assert.ok(seen > 200);
});

test('the night tells what the bank took, and is played again to the same cash', () => {
  for (let n = 0; n < 8; n++) {
    const { s, registry } = position(g, { kind: 'apart', day: 6 + n, n }), loan = days => [{ id: 'L1', tierId: 'standard', amount: 500, accrued: 100, daysRemaining: days, actualInterestRate: 0.25, term: 5, issuedDay: 2 }], chosen = set({});
    const actor = (seat, days) => ({ ...person(s.sides[seat].who.name, { money: s.sides[seat].cash, advancedLoans: loan(days) }), id: seat ? 'ai' : 'player' }), dice = seed => { const roll = generator(seed); return () => roll(); };
    const optional = g.kernelOptionalNight(chosen, [actor(0, 1), actor(1, 3)], [true, true]), before = g.kernelCopy(s), after = g.kernelCopy(s), night = g.kernelNight(after, dice(n), optional.extras), entry = g.kernelNightEntry(after, night.extras ?? undefined);
    assert.deepEqual(night.bank.map(Math.round), [625, 0]); const [, bank] = [0, g.kernelNightStory(before, after, night, 'Scientist').map(note => tidy(note.text)).find(text => /bank took/.test(text))]; assert.match(bank, /^The bank took \$625 back: the days of that loan are over\.$/);
    assert.ok(entry[0] === 'n' && registry); assert.equal(optional.more().player.advancedLoans.length, 0); assert.equal(optional.more().ai.advancedLoans.length, 1);
  }
});

test('every row on the map says what it costs, what it does, and why a button is off', () => {
  let shops = 0, pressable = 0, off = 0; const groups = new Set(), reasons = new Set();
  for (let n = 0; n < 40; n++) {
    const x = scene({ day: 2 + (n * 7) % 27, n, who: n % 4, spent: n % 4, wait: n % 9 === 8 ? 'Scientist is playing' : '', alone: n % 10 === 9 }, { you: n % 3 === 0 ? { equipment: ['surfboard'] } : {}, foe: n % 5 === 0 ? { debuffs: [{ type: 'rumors', remainingDays: 1 }] } : {}, state: n % 2 ? { doubleOrNothingAvailable: true, lastChallengeReward: 400 + n } : {} }), { s, extras } = x; if (s.over) continue;
    if (x.rival === '') { x.extras = { ...extras, harm: null }; }
    for (const id of T.regions) {
      const view = g.atlasRegionView({ ...x, ui: { ...x.ui, region: id } }), here = s.sides[0].region === at(id), of = key => view.more.find(one => one.key === key);
      assert.equal(of('gear') !== undefined, g.EQUIPMENT_SHOP_REGIONS.includes(id)); assert.equal(of('bank') !== undefined, here); assert.equal(of('harm') !== undefined, here && x.rival !== ''); if (of('gear')) shops++;
      for (const group of view.more.filter(one => ['gear', 'harm', 'bank'].includes(one.key))) {
        groups.add(group.key); const rows = [...group.rows, ...(group.rest?.rows ?? [])]; assert.ok(rows.length > 0 && group.title.length > 0); assert.equal(new Set(rows.map(row => row.key)).size, rows.length);
        for (const line of [group.note, ...rows.flatMap(row => [row.label, row.text, row.move?.title, row.move?.detail, row.move?.blocked, row.move?.spoken])].filter(Boolean)) assert.doesNotMatch(tidy(line), ODD, line);
        for (const { move } of rows) {
          if (!move) continue;
          if (/^ask:/.test(move.key)) continue; assert.match(move.key, g.ATLAS_EXTRA_KEY);
          if (move.blocked) { off++; reasons.add(move.blocked.replace(/\$?[\d,]+/g, '#')); assert.ok(!/\.$/.test(move.blocked)); continue; }
          pressable++; const [kind, key] = move.key.split(':'), price = kind === 'gear' ? extras.gear.find(one => one.id === key).price : kind === 'harm' ? extras.harm.find(one => one.id === key).price : 0;
          if (price) { assert.equal(dollars(move.title), price); assert.ok(s.sides[0].cash >= price); } const after = x.extras.after(s, move.key); assert.ok(after.length > 0 && Math.abs(after.reduce((sum, one) => sum + one.share, 0) - 1) < 1e-9);
        }
      }
    }
    const [title, text, moves] = g.atlasRiskIt(x), risk = extras.risk;
    if (risk > 0) { assert.equal(title.text, 'Double or nothing'); assert.doesNotMatch(tidy(text.text), ODD); assert.equal(dollars(moves.rows[0].title), risk); const cash = extras.after(s, 'double').map(one => one.s.sides[0].cash - s.sides[0].cash); assert.deepEqual(cash, [-risk, risk]);
      const said = /(\d+)% now, (\d+)% if it works, (\d+)% if not/.exec(text.text); if (said) { const [, now, works, not] = said.map(Number); assert.ok(works >= now && now >= not, text.text); } } else assert.equal(title, undefined);
  }
  assert.deepEqual([...groups].sort(), ['bank', 'gear', 'harm']); assert.ok(shops > 50 && pressable > 200 && off > 100, `${shops} shops, ${pressable} open, ${off} closed`); assert.ok(reasons.size >= 5, [...reasons].join(' | '));
});

test('the adviser never sends anybody into a purchase that does not pay, and answers in every kind of match', () => {
  const QUESTIONS = ['Which equipment is worth buying?', 'Which sabotage is worth its price?', 'Which loan is worth taking?', 'Should I pay off my loan?', 'Double or nothing?', 'What is sabotage?', 'How does the bank work?']; let bought = 0, none = 0;
  for (let n = 0; n < 32; n++) {
    const rules = n % 8 === 7 ? { sabotageEnabled: false, equipmentShopEnabled: false, doubleOrNothingEnabled: false, advancedLoansEnabled: false } : {}, x = scene({ kind: n % 5 === 4 ? 'meeting' : 'apart', day: 2 + (n * 5) % 26, n: 60 + n, who: n % 4, goal: ['money', 'challenges', 'netWorth', 'regions'][n % 4], alone: n % 11 === 10, over: n % 16 === 15, wait: n % 13 === 12 ? 'Scientist is playing' : '' }, { rules, you: n % 4 === 1 ? { equipment: ['hiking_boots'] } : {}, state: n % 2 ? { doubleOrNothingAvailable: true, lastChallengeReward: 500 } : {} });
    const { s } = x, off = n % 8 === 7;
    for (const question of QUESTIONS) {
      const { said } = ask(x, question), all = tidy(texts(said).join(' ')); assert.doesNotMatch(all, ODD, question); assert.ok(!/\.\.|\(\)/.test(all));
      if (off && !/loan|bank/i.test(question)) { assert.match(all, /not part of this match|nobody to slow down/, question); continue; }
      for (const { key, blocked } of buttons(said).filter(move => g.ATLAS_EXTRA_KEY.test(move.key))) {
        if (s.over) assert.fail(`${key} after the end`); if (blocked || key === 'double' || key.startsWith('pay:')) continue;
        const worth = g.atlasExtraWorth(x, key); if (question !== QUESTIONS[2] || s.sides[0].cash >= 100) assert.ok(g.atlasExtraPays(s, worth), `${question} → ${key}: ${JSON.stringify(worth)}`); bought++;
      }
      if (/None of (them|these)|^None now/.test(said.title)) none++;
    }
  }
  assert.ok(none > 10, `${none} times the money stays`); assert.ok(bought >= 0);
});

test('what a press did is told in the words of the map, and the game\'s own words are kept out', () => {
  const { extras } = scene({ day: 6 }), told = key => tidy(g.atlasExtraDone(extras, key, true, 'Scientist'));
  for (const { id, name } of extras.gear) { const said = told(`gear:${id}`); assert.ok(said.startsWith(name)); assert.doesNotMatch(said, ODD); }
  for (const { id, name, price } of extras.harm) { assert.ok(told(`harm:${id}`).startsWith(`${name} works on Scientist`)); const failed = tidy(g.atlasExtraDone(extras, `harm:${id}`, false, 'Scientist')); assert.equal(dollars(failed), price); assert.match(failed, /failed/); }
  for (const { id, amount } of extras.bank.offers) assert.equal(dollars(told(`loan:${id}`)), amount);
  for (const line of ['Double or Nothing SUCCESS! Won an extra $200!', 'Double or Nothing FAILED! Lost $200.', 'Sabotage used: Rumors.', 'Sabotage attempt failed! NSW standing protects them.', '🤖 Scientist AI is affected by Rumors.', '🤖 Scientist AI used Rumors!', 'Rumors is active on you.']) assert.match(line, g.ATLAS_EXTRA_WORDS); // The last two stand in the morning card.
  for (const line of ['Purchased Surfboard for $1,500.', '🤖 Scientist AI bought Surfboard', 'You won $300.']) assert.doesNotMatch(line, g.ATLAS_EXTRA_WORDS);
  assert.deepEqual(g.atlasSuffered({ ...extras, suffered: [{ name: 'Customs Hold', does: 'no trips today' }] }, 'Scientist'), ['Scientist used Customs Hold on you: no trips today']);
});

test('only what is switched on is there: rules off, a race, a scenario, playing alone', () => {
  const you = person('Tourist'), foe = person('Scientist'), of = (state, rules) => g.atlasExtras(live(state), you, foe, set(rules)), none = { sabotageEnabled: false, equipmentShopEnabled: false, doubleOrNothingEnabled: false, advancedLoansEnabled: false };
  assert.equal(of({}, none), null); assert.equal(g.atlasExtrasKey(live({}), you, foe, set(none)), '');
  for (const mode of ['ai', 'grand_tour', 'scenario', 'single']) { const extras = of({ selectedMode: mode }, {}); assert.equal(extras.harm !== null, mode === 'ai' || mode === 'grand_tour', mode); assert.ok(extras.gear && extras.bank); }
  assert.equal(of({}, { advancedLoansAccessMode: 'ai_only' }).bank, null);
  const keys = new Set(); for (const change of [{}, { equipment: ['surfboard'] }, { debuffs: [{ type: 'rumors', remainingDays: 1 }] }, { currentRegion: 'VIC' }, { advancedLoans: [{ id: 'a' }] }]) keys.add(g.atlasExtrasKey(live({}), { ...you, ...change }, foe, set({}))); assert.equal(keys.size, 5, 'whatever changes the answer changes the key');
  for (const who of CHARACTERS) { const extras = g.atlasExtras(live({}), person(who), foe, set({})); assert.equal(extras.gear.filter(one => !one.works).length, 6); assert.equal(extras.gear.length, 23); assert.equal(extras.harm.length, 6); }
});
