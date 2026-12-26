// What of a forecast is news (src/mind/news.ts): a move the plan had counted on leaves the chance as it was, how an attempt ends counts at
// once, and what is shown for a move beforehand is what the screen shows after it. In the evening the chance is as true as in the morning.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { generator, lab, mean, PEOPLE } from '../../tools/lab/match.mjs';
import { newRules, position } from './scenes.mjs';

const g = await game(), GOALS = ['money', 'netWorth', 'challenges', 'regions'], KINDS = ['apart', 'meeting'];
const near = (a, b, what, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} and ${b}`), lead = ({ end }) => end[0] - end[1];
const same = (a, b, what) => { near(a.chance, b.chance, `${what}, the chance`); [0, 1].forEach(k => near(a.end[k], b.end[k], `${what}, the finish`, 1e-6)); };
/** The next move of the plan the forecast goes by. */
const next = (scene, s = scene.s) => g.mindToday(g.kernelCopy(s), g.MIND_STEADY, g.mindFoe(s, scene.level)).next;
/** Positions on different days, after 0 to 2 moves of the player on that day: 32 of every kind of match. */
function* scenes(kinds = KINDS, goals = GOALS, days = [2, 9, 16, 24], n = 1) { for (const kind of kinds) for (const goal of goals) for (const [i, day] of days.entries()) for (let k = 0; k < n; k++) { const scene = position(g, { kind, goal, day, n: 40 + 7 * i + k, who: (i + k) % 4, foe: (i + k + 1 + k % 3) % 4, spent: (i + k) % 3, adviser: k % 2 === 0 }); if (!scene.s.over) yield { scene, kind, goal, day, text: `${kind} ${goal} day ${day} (${k})` }; } }

test('a planned move that is sure changes neither the chance nor the likely finish', t => {
  const kinds = {}; let checked = 0;
  for (const { scene, text } of scenes(KINDS, GOALS, [2, 9, 16, 24], 2)) {
    let before = scene.ahead;
    for (let k = 0; k < 6; k++) {
      const move = next(scene); if (!move) break;
      const after = scene.play(move);
      if (move.t !== 'challenge' && move.t !== 'decide') { // the answers to a regional decision are weighed against each other as they stand
        same(after, before, `${text}, ${move.t}`); checked++; kinds[move.t] = (kinds[move.t] ?? 0) + 1;
      }
      before = after;
    }
  }
  t.diagnostic(`${checked} moves: ${Object.entries(kinds).map(([kind, n]) => `${kind} ${n}`).join(', ')}`);
  assert.ok(checked > 80 && Object.keys(kinds).length >= 4);
});

test('an attempt that was planned: a win never makes it worse, a loss never better, and by the odds the finish stays as it was', () => {
  let checked = 0;
  for (const { scene, text } of scenes(KINDS, GOALS, [2, 9, 16, 24], 2)) for (let k = 0; k < 4; k++) {
    const { s } = scene, move = next(scene); if (!move) break;
    if (move.t === 'challenge') {
      const [p] = g.atlasOdds(s, move), before = scene.foresee(s), won = scene.foresee(g.mindIf(s, move, true)), lost = p < 1 ? scene.foresee(g.mindIf(s, move, false)) : null;
      assert.ok(lead(won) >= lead(before) - 1e-6, `${text}: a win`); checked++;
      if (lost) { assert.ok(lead(lost) <= lead(before) + 1e-6, `${text}: a loss`); assert.ok(won.chance >= lost.chance - 1e-9); if (s.rules.goal !== 'regions') near(p * lead(won) + (1 - p) * lead(lost), lead(before), `${text}: by the odds`, 1e-3 * Math.max(1, Math.abs(lead(before)))); }
      if (!lost) same(won, before, `${text}: a sure win`);
    }
    scene.play(move);
  }
  assert.ok(checked > 60, `${checked}`);
});

test('what is shown for a move beforehand is what the screen shows after it, planned or not', () => {
  let checked = 0, other = 0; const rnd = generator(77);
  for (const { scene, text } of scenes(KINDS, GOALS, [3, 11, 19, 27], 2)) for (let k = 0; k < 4; k++) {
    const { s } = scene, here = s.sides[0].region, planned = next(scene); if (s.over) break;
    // the plan's move, or something of the player's own: another site, work, a trip
    const own = [...s.rules.tables.sitesIn[here].filter(site => !s.sides[0].closed[site]).map(site => ({ t: 'challenge', site, stake: 60 })), { t: 'work' }, { t: 'travel', to: Math.floor(rnd() * 8) }].filter(move => g.kernelRefusal(s, 0, move) === null);
    const move = k % 2 === 0 && planned ? planned : own[Math.floor(rnd() * own.length)]; if (!move) break;
    const told = [true, false].map(works => { const x = g.mindIf(s, move, works); return x && { print: g.kernelPrint(x), said: scene.foresee(x) }; }), mean = scene.foresee(g.mindOnAverage(s, move)), after = scene.play(move), is = told.find(x => x && x.print === g.kernelPrint(s));
    if (is) { same(is.said, after, `${text}, ${JSON.stringify(move)}`); checked++; if (move !== planned) other++; }
    if (!['challenge', 'travel', 'craft'].includes(move.t)) same(mean, after, `${text}, ${JSON.stringify(move)} on average`);
  }
  assert.ok(checked > 120 && other > 50, `${checked}, ${other}`);
});

test('the numbers are the same after loading as in play, in the middle of a day, and the evening of yesterday is told as it was seen', () => {
  let loaded = 0, evenings = 0;
  for (const { scene, text, kind, goal } of scenes(KINDS, GOALS, [4, 13, 22], 1)) {
    for (let k = 0; k < 5; k++) { const move = next(scene); if (!move) break; scene.play(move); }
    const { s, level } = scene, fresh = () => { const habits = new g.MindHabits(); new g.KernelChronicle(habits).follow(scene.journal()); return habits; };
    assert.deepEqual(g.mindForecast(s, level, fresh()), scene.foresee(s), text); loaded++;
    // the evening: the player has ended the day, the rival has played; then the night
    const c = g.kernelCopy(s), { entries } = scene.journal(), dice = () => 0.4; g.kernelEndTurn(c, 0); entries.push(['e', 0]); c.turn = 1;
    const seen = scene.journal(), habits = new g.MindHabits(); new g.KernelChronicle(habits).follow({ ...seen, entries });
    g.kernelEndTurn(c, 1); entries.push(['e', 1]); const evening = g.kernelCopy(c); new g.KernelChronicle(habits).follow({ ...seen, entries }); const shown = g.mindForecast(evening, level, habits);
    g.kernelNight(c, dice); entries.push(g.kernelNightEntry(c)); if (c.over) continue;
    new g.KernelChronicle(habits).follow({ ...seen, entries }); assert.deepEqual(g.mindForecast(evening, level, habits.yesterday), shown, `${text}: last evening`); evenings++;
    assert.equal(kind === 'meeting' || goal !== '', true);
  }
  assert.ok(loaded >= 20 && evenings >= 16, `${loaded}, ${evenings}`);
  const habits = new g.MindHabits(); new g.KernelChronicle(habits).follow(position(g, { day: 1, spent: 1, kind: 'meeting' }).journal()); assert.equal(habits.yesterday, null, 'on the first day there is no yesterday');
});

test('watched day by day: every chance is the same after loading, and the next morning says about last evening what stood on the screen', () => {
  let evenings = 0, loads = 0;
  for (const [i, [kind, goal]] of [['meeting', 'money'], ['meeting', 'regions'], ['meeting', 'challenges'], ['apart', 'money'], ['apart', 'challenges'], ['apart', 'regions']].entries()) {
    const { rules, talents } = newRules(g, kind, { goal }), registry = new g.GameplayRngRegistry(700 + i), dice = g.kernelMatchDice(registry), slips = generator(i), s = g.kernelNewMatch(PEOPLE[i % 4], PEOPLE[(i + 1) % 4], rules, ['QLD', 'NSW'], talents); g.kernelOpen(s, dice);
    const start = g.kernelJournal(s, registry), entries = [], habits = new g.MindHabits(), watched = new g.KernelChronicle(habits), notes = new g.MindNotes('medium'), text = `${kind} ${goal}`; notes.start(s); habits.begins(s);
    const journal = () => ({ ...start, entries: [...entries] }), look = who => g.mindForecast(s, 'medium', who), read = () => { const again = new g.MindHabits(); new g.KernelChronicle(again).follow(journal()); return again; };
    const make = (seat, move) => { const out = g.kernelPlay(s, seat, move, dice); if (out.ok) { entries.push(['m', seat ? 'rival' : 'hand', seat, move]); notes.read({ state: s, outcome: out, entry: entries.at(-1) }); watched.follow(journal()); } return out.ok; };
    const loaded = when => { if (entries.length === 0) return; assert.deepEqual(look(read()), look(habits), `${text}, day ${s.day}, ${when}`); loads++; };
    while (!s.over && s.day < 12) {
      s.turn = 0; look(habits); loaded('in the morning');
      for (let k = 0; k < 14; k++) { const move = s.day % 3 === 2 && k % 2 ? g.mindForage(s, 0) : g.atlasBest(s, g.atlasStakes(s, null).bet); if (!move || !make(0, move)) break; look(habits); } // on some days not as the adviser says
      const evening = g.kernelCopy(s), shown = look(habits); loaded('in the evening'); g.kernelEndTurn(s, 0); entries.push(['e', 0]); s.turn = 1; watched.follow(journal()); loaded('while the rival plays');
      for (let k = 0; k < 14; k++) { const move = g.mindRivalMove(s, 1, 'medium', notes, slips); if (!move || !make(1, move)) break; } g.kernelEndTurn(s, 1); entries.push(['e', 1]);
      const night = g.kernelNight(s, dice); entries.push(g.kernelNightEntry(s)); notes.read({ state: s, night, entry: entries.at(-1) }); watched.follow(journal()); if (s.over) break;
      for (const who of [habits, read()]) assert.deepEqual(g.mindForecast(evening, 'medium', who.yesterday), shown, `${text}: day ${s.day} about the evening before`); evenings++;
    }
  }
  assert.ok(evenings >= 50 && loads >= 150, `${evenings}, ${loads}`);
});

test('what comes from outside the plan counts at once: money found, an action given', () => {
  for (const { scene, text, goal } of scenes(KINDS, ['money', 'challenges'], [9, 16], 2)) {
    const { s, level } = scene, habits = new g.MindHabits(), begin = s2 => { const journal = scene.journal(); new g.KernelChronicle(habits).follow(journal); return s2; };
    begin(s); const before = g.mindForecast(s, level, habits), rich = g.kernelCopy(s); rich.sides[0].cash += 2000; rich.sides[0].granted += 1; if (goal === 'challenges') rich.sides[0].points += 3;
    habits.read({ entry: ['o', {}], state: rich }); const after = g.mindForecast(rich, level, habits); assert.ok(lead(after) > lead(before) && after.chance >= before.chance, text);
    const move = g.mindToday(g.kernelCopy(rich), g.MIND_STEADY, g.mindFoe(rich, level)).next; if (!move || move.t === 'challenge') continue; // and the plan goes on from there
    const c = g.mindIf(rich, move, true); habits.read({ entry: ['m', 'hand', 0, move], state: c, outcome: { ok: true, seat: 0, move } }); same(g.mindForecast(c, level, habits), after, `${text}: the next planned move`);
  }
});

test('on the last day nothing is held back; only on a contested map a region that was just won still has the other side\'s answer before it', () => {
  let plain = 0, held = 0;
  for (const kind of KINDS) for (const goal of GOALS) for (let n = 0; n < 5; n++) {
    const scene = position(g, { kind, goal, day: 29, n: 60 + n, who: n % 4, spent: 0, adviser: true }), { s, level } = scene; if (s.over || s.day !== 29) continue;
    for (let k = 0; k < 8; k++) { const move = next(scene); if (!move) break; scene.play(move); if (s.over) break; }
    if (s.over) continue;
    const habits = new g.MindHabits(); new g.KernelChronicle(habits).follow(scene.journal()); const raw = g.mindForecast(s, level, habits.still()), said = scene.foresee(s); // somebody who only knows the morning leaves nothing out
    if (kind === 'meeting' && goal === 'regions') { if (Math.abs(lead(raw) - lead(said)) > 1e-6 || Math.abs(raw.chance - said.chance) > 1e-6) held++; } else { assert.deepEqual(said, raw, `${kind} ${goal}`); plain++; }
  }
  assert.ok(plain >= 15 && held >= 2, `${plain}, ${held}`);
});

test('in a match for regions the evening is told no better than the next morning', async t => {
  const { rules, player, play } = await lab();
  for (const [kind, set] of [['apart', 'balanced'], ['meeting', 'australia']]) {
    const steps = [];
    for (let i = 0; i < 12; i++) {
      const seed = 540000 + i, level = ['easy', 'medium', 'hard', 'expert'][i % 4], habits = new g.MindHabits(), mine = player(`adviser:${level}`, { seed, habits }), told = s => g.mindForecast(s, level, habits).chance; let begun = false, dusk = null;
      play({ seed, who: [PEOPLE[i % 4], PEOPLE[(i + 1 + i % 3) % 4]], rules: rules({ set, goal: 'regions', mercy: set === 'balanced' }), players: [s => { if (!begun) { begun = true; habits.start(s); } return mine(s, 0); }, player(`rival:${level}`, { seed })], watch: {
        move: (s, seat, move, out) => { if (out.ok) habits.read({ entry: ['m'], state: s, outcome: out }); },
        end: (s, seat) => { if (seat === 0 && !s.over && s.day >= 8) dusk = told(s); habits.read({ entry: ['e', seat], state: s }); },
        night: (s, night) => { habits.read({ entry: ['n'], state: s, night }); if (!s.over && dusk !== null) steps.push(told(s) - dusk); dusk = null; } } });
    }
    const by = 100 * mean(steps); t.diagnostic(`${kind}: ${steps.length} nights from day 8 on, the chance changes by ${by.toFixed(2)} points on average`);
    assert.ok(steps.length > 60 && Math.abs(by) < 2, `${kind}: ${by} points over ${steps.length} nights`);
  }
});
