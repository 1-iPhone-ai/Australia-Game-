// A Grand Tour and the scenarios on the Atlas: the two planners made for them reach their goals by moves the rules allow, the
// screens say how far it is, every question has an answer that fits such a match, and a region that asks for a decision is told
// with what each answer costs and brings.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { asking } from './asking.mjs';
import { position } from './scenes.mjs';
import { CHARACTERS, generator } from './sides.mjs';

const g = await game(), T = g.kernelTables(false), at = code => T.regions.indexOf(code), { texts, buttons, ask } = asking(g);
const ODD = /NaN|undefined|Infinity|\[object|null|  |\.\.|\$-/;

/** The match as a tour or a scenario has it: the scores do not decide it. */
const apart = (opts, aim) => { const x = position(g, { kind: 'balanced', ...opts }); x.s.rules.duel = false; return { ...x, heading: [], aim: aim(x), ahead: x.foresee(x.s) }; };
const RACE = { kind: 'tour', title: 'The Grand Tour', about: '', goals: [], tour: { stamps: [0, 0], all: 255, final: at('ACT'), again: false }, over: null };
const race = opts => apart(opts, x => g.atlasAimThen(RACE, x.s, x.past));
const SCENARIOS = g.PRESET_GAME_SCENARIOS;
const goalsOf = (one, s) => ({
  kind: 'scenario', title: one.title, about: one.description, tour: null, over: null,
  goals: one.objectives.map(goal => { const plain = { key: goal.id, name: goal.label, about: goal.description, type: goal.targetType, needs: goal.targetValue, extra: goal.isPrimary === false, region: goal.targetType === 'specific_region_controlled' ? T.regionOf[goal.targetRegionId ?? 'QLD'] : -1 }; return g.atlasGoalWith(s, plain, g.atlasGoalHas(s, plain) ?? 0); })
});
const story = (id, opts) => apart(opts, x => goalsOf(SCENARIOS.find(one => one.id === id), x.s));

test('the race planner brings every stamp and the final home, by moves the rules allow', () => {
  const days = [];
  for (let n = 0; n < 16; n++) {
    const rules = g.kernelRules({ version: g.V115_RULES_VERSION, duel: false, mercy: false, forecast: g.KERNEL_DAYS_AHEAD }), talents = Object.fromEntries(CHARACTERS.map(name => [name, g.kernelNewTalents(name, false)]));
    const s = g.kernelNewMatch(CHARACTERS[n % 4], CHARACTERS[(n + 1) % 4], rules, ['QLD', 'QLD'], talents), dice = g.kernelMatchDice(new g.GameplayRngRegistry(31000 + n)); g.kernelOpen(s, dice);
    const roll = generator(n); let missing = 255, won = 0, tries = 0;
    while (!s.over && !won) {
      s.turn = 0;
      for (let k = 0; k < 40 && !won; k++) {
        const move = g.mindStamps(s, 0, { missing, final: at('ACT') }); if (move === null) break;
        if (move === 'final') { assert.equal(missing, 0); assert.equal(s.sides[0].region, at('ACT')); assert.ok(g.kernelActionsLeft(s, 0) >= 1); tries++; s.sides[0].used++; const chance = g.mindFinalChance(s, 0); assert.ok(chance >= 0.1 && chance <= 0.85); if (roll() < chance) won = s.day; else s.sides[0].cash -= 50; continue; }
        assert.equal(g.kernelRefusal(s, 0, move), null, JSON.stringify(move));
        const out = g.kernelPlay(s, 0, move, dice); assert.ok(out.ok); if (move.t === 'challenge' && out.won) missing &= ~(1 << s.sides[0].region);
      }
      g.kernelNight(s, dice);
    }
    days.push(won || 99);
  }
  assert.ok(days.filter(day => day <= 14).length >= 14, `won on days ${days.join(', ')}`);
});

test('the goals planner takes what a scenario asks for and never stakes where offers decide', () => {
  const quests = [{ cash: 15000, lands: 3, day: 15 }, { worth: 12000, debt: true }, { lands: 4 }, { named: 1 << at('QLD') }].map(quest => ({ ...g.MIND_NO_QUEST, ...quest }));
  for (const [k, quest] of quests.entries()) for (const talks of [false, true]) for (let n = 0; n < 4; n++) {
    const rules = g.kernelRules({ version: g.V115_RULES_VERSION, duel: false, mercy: false, forecast: g.KERNEL_DAYS_AHEAD, ...(talks ? { talks: true } : {}) }), s = g.kernelNewMatch(CHARACTERS[n], CHARACTERS[(n + 1) % 4], rules, ['NSW', 'QLD'], Object.fromEntries(CHARACTERS.map(name => [name, g.kernelNewTalents(name, false)])));
    const dice = g.kernelMatchDice(new g.GameplayRngRegistry(32000 + 10 * k + n)); g.kernelOpen(s, dice); if (quest.debt) for (let i = 0; i < 2; i++) g.kernelPlay(s, 0, { t: 'borrow' }, dice);
    let met = 0, stakes = 0;
    while (!s.over && !met) {
      s.turn = 0;
      for (let i = 0; i < 40; i++) { const move = g.mindQuest(s, 0, quest); if (move === null) break; if (move.t === 'stake') stakes++; assert.equal(g.kernelRefusal(s, 0, move), null, `${JSON.stringify(move)} ${talks}`); assert.ok(g.kernelPlay(s, 0, move, dice).ok); }
      const held = T.regions.filter((_, r) => g.kernelHolder(s, r) === 0).length;
      if (s.sides[0].cash >= quest.cash && g.kernelWorth(s, 0) >= quest.worth && held >= quest.lands && (!quest.named || g.kernelHolder(s, at('QLD')) === 0) && (!quest.debt || s.sides[0].loans.length === 0) && s.day >= quest.day) met = s.day;
      g.kernelNight(s, dice);
    }
    if (talks) assert.equal(stakes, 0, 'no stake while regions change hands by agreement'); else assert.ok(met > 0 && met < 29, `quest ${k}, ${CHARACTERS[n]}: ${met}, cash ${s.sides[0].cash}, regions ${T.regions.filter((_, r) => g.kernelHolder(s, r) === 0)}, ${JSON.stringify(s.over)}`);
  }
});

test('in negotiation mode the rulebook refuses stakes and cash-outs; other matches do not carry the rule', () => {
  const settings = change => ({ ...g.DEFAULT_GAME_SETTINGS, allowCashOut: true, ...change }), state = change => ({ rulesVersion: g.V115_RULES_VERSION, selectedMode: 'ai', ...change });
  assert.equal('talks' in g.kernelReadRules(state({}), settings({})), false); assert.equal(g.kernelReadRules(state({}), settings({ negotiationMode: true })).talks, true);
  assert.equal('talks' in g.kernelReadRules(state({ rulesVersion: g.CONTESTED_RULES_VERSION, matchTerms: g.kernelNewTerms('Tourist', 'Scientist', g.CONTEST_AUSTRALIA) }), settings({ negotiationMode: true })), false, 'a contested match is decided on the map');
  const { s } = position(g, { kind: 'balanced', day: 5, n: 33 }); s.sides[0].cash = 5000; const here = s.sides[0].region, stake = { t: 'stake', region: here, amount: g.kernelStakeToTake(s, 0, here) };
  assert.equal(g.kernelRefusal(s, 0, stake), null); assert.ok(g.mindRegionLimit(s, 0, true) > 0);
  s.rules.talks = true;
  assert.equal(g.kernelRefusal(s, 0, stake), g.KERNEL_TALKS); assert.equal(g.kernelRefusal(s, 0, { t: 'cashout', region: here }), g.KERNEL_TALKS); assert.equal(g.mindRegionLimit(s, 0, true), 0);
});

test('the screens of a tour count stamps, name no win chance and lead to the final', () => {
  let finals = 0, seen = 0;
  for (let n = 0; n < 24; n++) {
    const x = race({ day: 1 + (n * 3) % 27, who: n % 4, foe: (n + 1) % 4, n: 700 + n, spent: n % 3 }), { s, aim } = x;
    if (s.over) continue; // the scores ended it, which they never do in a tour
    if (n % 6 === 5) { aim.tour.stamps[0] = 255; s.sides[0].region = at('ACT'); } // the last stamp is in
    const before = g.kernelPrint(s);
    const best = g.atlasAdvice({ s, stake: null, ahead: x.ahead, foresee: x.foresee, aim }), summary = g.atlasSummary(x), adviser = g.atlasAdviserView(x, best), plan = g.atlasPlanView(x, best), dock = g.atlasDockView(x, best), map = g.atlasMapView(x), region = g.atlasRegionView(x);
    seen++; assert.equal(g.kernelPrint(s), before); assert.match(summary.scores[0].text, /^\d stamps?$/); assert.doesNotMatch(JSON.stringify([summary, adviser]), /[Ww]in chance/);
    assert.equal(map.arrows.length, 0, 'no guesses at trips in a race'); assert.equal(map.regions.filter(r => r.star).length, 1); assert.equal(map.regions.find(r => r.star).id, 'ACT');
    for (const r of map.regions) assert.equal(r.holder === 'you', ((aim.tour.stamps[0] >> at(r.id)) & 1) === 1, `${r.id} is yours with its stamp`);
    const final = g.atlasFinalMove({ s, aim, rival: x.rival, wait: '' });
    if (best === null && final && !final.blocked) { finals++; assert.equal(s.sides[0].region, at('ACT')); assert.equal(adviser.move.key, 'final:50'); assert.match(final.detail, /^\d+% to win the Grand Tour$/); assert.equal(dock.best?.key ?? dock.move?.key ?? 'final:50', 'final:50'); }
    for (const line of [adviser.title, adviser.reason, plan.about ?? '', ...plan.steps.map(step => `${step.title} ${step.detail}`), region.note ?? '']) assert.doesNotMatch(line, ODD, line);
    assert.ok(plan.steps.length > 0, 'the way to the final is laid out');
  }
  assert.ok(seen >= 16, `${seen} positions`); assert.ok(finals >= 1, 'the final was offered at least once');
});

test('who wins a tour without a final: stamps, then the place, then what both are worth', () => {
  const { s } = race({ day: 9, n: 44 }), act = at('ACT'), count = (mine, theirs) => g.atlasTourCount(s, { stamps: [mine, theirs], final: act });
  assert.deepEqual(count(7, 3), { won: true, by: 'stamps' }); assert.deepEqual(count(1, 3), { won: false, by: 'stamps' });
  s.sides[0].region = act; s.sides[1].region = at('WA'); assert.deepEqual(count(3, 5), { won: true, by: 'place' });
  s.sides[1].region = act; s.sides[0].cash = 9000; s.sides[1].cash = 100; assert.equal(count(3, 5).by, 'worth'); assert.equal(count(3, 5).won, true);
  s.sides[0] = structuredClone(s.sides[1]); assert.deepEqual(count(3, 5), { won: true, by: 'tie' });
});

test('a scenario tells every goal with its progress, and the adviser works towards them', () => {
  for (const [i, one] of SCENARIOS.entries()) for (const day of [1, 8, 20]) {
    const x = story(one.id, { day, who: i % 4, foe: (i + 1) % 4, n: 800 + i, spent: day % 3 }), { s, aim } = x, best = g.atlasAdvice({ s, stake: null, ahead: x.ahead, foresee: x.foresee, aim }), summary = g.atlasSummary(x), plan = g.atlasPlanView(x, best), why = g.atlasAimAnswer(x, 'why');
    assert.equal(aim.goals.length, one.objectives.length); assert.match(summary.outlook.text, /^\d of \d$/); assert.equal(plan.goals.title, one.title);
    const rows = plan.goals.blocks.flatMap(b => b.rows ?? []); assert.equal(rows.length, aim.goals.length);
    for (const row of rows) { assert.match(row.text, /^[A-Z$0-9]/, `${one.id}: ${row.text}`); assert.doesNotMatch(row.text, ODD); }
    assert.ok(why && why.title.length > 8); if (best) assert.equal(g.kernelRefusal(s, 0, best), null, `${one.id}: ${JSON.stringify(best)}`);
  }
});

test('every question gets an answer that fits a tour or a scenario', () => {
  const scenes = [race({ day: 2, n: 51 }), race({ day: 6, who: 2, foe: 0, n: 52, spent: 2 }), race({ day: 12, who: 1, foe: 3, n: 53, wait: 'Scientist is playing' }), story('outback_siege', { day: 4, n: 54 }), story('v93_cash_crisis', { day: 3, who: 3, foe: 1, n: 55, loans: 2 }), story('renewable_energy_revolution', { day: 9, who: 1, foe: 2, n: 56 })];
  const full = race({ day: 9, who: 3, foe: 1, n: 57 }); full.aim = { ...full.aim, tour: { ...full.aim.tour, stamps: [255, 7] } }; full.s.sides[0].region = at('ACT'); scenes.push(full);
  let asked = 0;
  for (const scene of scenes) {
    const c = { s: scene.s, scene, bet: 0, best: null, alone: false, own: true, foe: scene.rival, offered: [], old: false };
    for (const [topic] of g.ASK_CARDS) {
      const text = g.askStandsFor(c, topic, g.ASK_NO_REQUEST); if (text === null) continue;
      const { said } = ask(scene, text); asked++;
      for (const line of texts(said)) assert.doesNotMatch(line, /your win chance (?:is|goes|stays)/i, `${topic}: ${line}`);
      for (const { key } of buttons(said)) assert.ok(!key.startsWith('final:') || scene.aim.tour, `${topic}: the final belongs to a tour`);
    }
  }
  assert.ok(asked > 900, `${asked} questions`);
});

// ---- Decisions that a region asks for ----------------------------------------------------------------------------------

const live = change => ({ gameMode: 'game', selectedMode: 'ai', rulesVersion: g.V115_RULES_VERSION, day: 6, regionalContracts: {}, challengeCompletions: [], ...change });
const opened = templateId => { const kind = g.DILEMMA_TEMPLATE_BY_ID[templateId], region = kind.regions[0], named = text => text.replaceAll('{region}', g.REGIONS[region]?.name ?? 'Australia'); return g.rebuildActiveDilemma({ id: `d ${templateId}`, templateId, regionId: region, openedDay: 6, expiresDay: 9, title: named(kind.title), prompt: named(kind.prompt) }); };

test('a decision that changes something stands in the Adviser tab with its costs, any other stays away', () => {
  const scene = position(g, { kind: 'balanced', day: 6, n: 61 }); let shown = 0, idle = 0;
  for (const { id } of g.DILEMMA_TEMPLATE_REGISTRY) for (const extra of [{}, { regionalStandingEnabled: true, publicStabilityEnabled: true, regionalContractsEnabled: true }]) {
    const settings = { ...g.DEFAULT_GAME_SETTINGS, ...extra }, state = live({ contentState: { activeDilemma: opened(id), resolved: [], offers: [] } }), desk = g.regionalDesk(state, settings);
    if (!desk.open) { idle++; for (const choice of state.contentState.activeDilemma.choices) assert.deepEqual(g.v111ChoiceLines(state, settings, state.contentState.activeDilemma, choice, 'player'), ['Your cash, goods, trips and odds stay as they are.'], `${id}: ${choice.label}`); continue; }
    shown++; scene.s.sides[0].cash = 1500;
    const x = { ...scene, regional: desk }, blocks = g.regionalBlocks(x), rows = blocks.find(b => b.kind === 'facts').rows; assert.equal(rows.length, desk.open.options.length);
    for (const b of blocks) for (const line of b.text !== undefined ? [b.text] : b.rows.flatMap(r => [r.label, r.text])) assert.doesNotMatch(line, /NaN|undefined|\{region\}|Australian Capital Territory|  |\.\./, `${id}: ${line}`);
    for (const [i, option] of desk.open.options.entries()) { assert.equal(rows[i].move.key, `choose:${option.key}`); assert.equal(rows[i].move.blocked !== undefined, option.price > 1500, `${id}: ${option.label}`); assert.doesNotMatch(g.regionalChosen(option, desk.open.region), ODD); }
    assert.ok(g.atlasAdviserView(x, null).today.length >= 3); const { said } = ask(x, 'what should i decide today'); assert.equal(buttons(said).length, desk.open.options.length, id);
    assert.deepEqual(g.regionalMorning(desk, 6).length, 1); assert.deepEqual(g.regionalMorning(desk, 7), []);
  }
  assert.ok(shown >= 12 && idle >= 1, `${shown} shown, ${idle} without any effect`);
});

test('contested matches, finished ones and matches without the world have no such decision; what an answer still brings is in the plan', () => {
  const content = { activeDilemma: opened('wa_diversify'), resolved: [], offers: [] };
  assert.equal(g.regionalDesk(live({ contentState: content, rulesVersion: g.CONTESTED_RULES_VERSION, matchTerms: g.kernelNewTerms('Tourist', 'Scientist', g.CONTEST_AUSTRALIA) }), g.DEFAULT_GAME_SETTINGS), null); assert.equal(g.regionalDesk(live({ contentState: content, gameMode: 'end' }), g.DEFAULT_GAME_SETTINGS), null); assert.equal(g.regionalDesk(live({ contentState: content }), { ...g.DEFAULT_GAME_SETTINGS, v93ContentEnabled: false }), null);
  const deal = { payDay: 14, back: 1800, perWin: 160, maxWins: 5, winsBefore: 0 }, one = { id: 'r1', templateId: 'wa_diversify', choiceId: 'diversify', regionId: 'WA', day: 6, deal };
  const desk = g.regionalDesk(live({ contentState: { activeDilemma: null, resolved: [one, { ...one, id: 'r2', deal: { ...deal, paid: 1960 } }], offers: [] } }), g.DEFAULT_GAME_SETTINGS); assert.equal(desk.owed.length, 1, 'what was paid is over');
  const x = { ...position(g, { kind: 'balanced', day: 6, n: 62 }), regional: desk }, plan = g.atlasPlanView(x, null); assert.match(JSON.stringify(plan.blocks), /\$1,800 on day 14, plus \$160 for each win in Western Australia until then: 0 of 5 so far/);
});
