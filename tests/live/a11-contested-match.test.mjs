// "Contested Australia" in the real game: it is chosen at the setup, both sides play by its rules to the last day, a save in the middle of a day goes on
// as if nothing had happened, the Co-Pilot plays the adviser's moves, and nothing of the older systems gets into the match.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agree, atlas, click, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } from './atlas.mjs';
import { inPage, openPage, playPage } from './page.mjs';

const RULES = { contestedRules: true, winCondition: 'money', allowCashOut: false, dynamicWagerEnabled: false };
const cashNow = t => [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
/** The moves in the journal: how often each side made which kind. */
const kindsOf = entries => { const kinds = {}; for (const e of entries) if (e[0] === 'm') { const key = `${e[2] === 0 ? 'you' : 'rival'} ${e[3].t}`; kinds[key] = (kinds[key] ?? 0) + 1; } return kinds; };
/** Plays the adviser's moves until the evening. `each` = what to do before a move. */
async function playDay(t, each = async () => {}) {
  for (let n = 0; n < 40; n++) {
    const s = t.L().kernelGame.look(); if (s.over || s.turn !== 0) return;
    const move = t.L().kernelGame.advice(); if (!move) return;
    await each(s, move, n);
    const had = t.L().kernelGame.journal()?.entries.length ?? 0;
    await t.act(l => { l.kernelGame.press(move); }); await agree(t);
    assert.ok((t.L().kernelGame.journal()?.entries.length ?? 0) > had, `day ${s.day}: the adviser's ${move.t} was carried out`);
  }
}
const endDay = async t => { const day = t.L().gameState.day; await t.act(l => l.handleEndTurn({ skipConfirm: true })); assert.ok(await t.waitFor(() => t.over() || t.L().gameState.day > day, 60000), `day ${day} ends`); };

const pages = {
  /** From the main menu with the player's own presses. */
  async setup(t) {
    await toMenu(t); await t.press(/AI Opponent Mode/);
    const card = id => document.querySelector(`[data-testid="rules-${id}"]`), chosen = () => ['classic', 'contested'].filter(id => card(id)?.getAttribute('aria-pressed') === 'true');
    const before = chosen(); await click(t, card('contested')); const after = chosen(), text = tidy(card('contested').textContent);
    await t.press(/^\S*\s*Medium/, { scope: document.querySelector('[data-testid="rules-chooser"]').parentElement }); await agree(t); assert.ok(await t.waitFor(() => t.L().gameState.gameMode === 'game')); await t.settle(20);
    const g = t.L().gameState, first = { before, after, text, stamp: g.rulesVersion, contest: g.matchTerms?.contest?.name, days: g.matchBoard?.skies?.length, star: typeof g.matchBoard?.star, atlas: atlas.root() !== null, standing: tidy(document.querySelector('.atlas-tug')?.parentElement?.textContent) };
    await toMenu(t); await t.press(/AI Opponent Mode/); await click(t, card('classic')); await t.press(/^\S*\s*Medium/, { scope: document.querySelector('[data-testid="rules-chooser"]').parentElement }); await agree(t); assert.ok(await t.waitFor(() => t.L().gameState.gameMode === 'game')); await t.settle(20);
    const h = t.L().gameState; return { first, second: { stamp: h.rulesVersion, contest: h.matchTerms?.contest ?? null } };
  },
  /** The same on the start page with the map, as a new player finds it: the first match, back to the start page, one press on the rules, Start. */
  async start(t) {
    await toMenu(t); const page = () => document.querySelector('[data-testid="atlas-setup"]'), rule = text => [...page().querySelectorAll('[data-setting="contested"] label')].find(label => tidy(label.textContent).startsWith(text)), chosen = () => tidy(page().querySelector('[data-setting="contested"] input:checked')?.closest('label')?.textContent);
    assert.ok(page(), 'the start page'); if (!rule('Contested')) await click(t, [...page().querySelectorAll('[role=tab]')].find(tab => tidy(tab.textContent) === 'Rival'));
    const before = chosen(); await click(t, rule('Contested').querySelector('input') ?? rule('Contested')); const after = chosen();
    await click(t, page().querySelector('[data-move=start]')); await agree(t); assert.ok(await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.L().gameState.day === 1 && t.L().gameState.rulesVersion === 1210)); await t.settle(20);
    return { before, after, stamp: t.L().gameState.rulesVersion, atlas: atlas.root() !== null, standing: tidy(document.querySelector('.atlas-tug')?.parentElement?.textContent), lesson: atlas.root().querySelector('.atlas-lesson') !== null };
  },
  /** A whole match. `reload` = the day on which the match is saved and loaded after the second move. */
  async whole(t, { who, seed, difficulty, reload = 0, investments = false }) {
    const cash = {}, decided = [[], []], talk = []; let old = null;
    await toMenu(t); await startOnAtlas(t, { who, seed, mode: 'ai', difficulty, settings: { ...RULES, investmentsEnabled: investments, v93ContentEnabled: true, matchJournalEnabled: true } });
    while (!t.over()) {
      const { day } = t.L().gameState; cash[day] = cashNow(t); let loaded = false;
      if (t.L().kernelGame.look().asked?.day === day) { await click(t, document.querySelectorAll('[role=tab]')[1]); talk.push([day, atlas.text('.atlas-today')]); }
      if (investments && day === 6) { const from = t.messages.length, had = cashNow(t); await t.act(l => l.buyInvestment('QLD')); old = { same: JSON.stringify(cashNow(t)) === JSON.stringify(had), said: t.messages.slice(from).map(m => m.text) }; }
      await playDay(t, async (s, move, n) => {
        if (move.t === 'decide') decided[0].push(day);
        if (day !== reload || n !== 2 || loaded) return;
        loaded = true; const before = matchNow(t), save = JSON.parse(JSON.stringify(t.L().buildSaveData('contested')));
        await t.act(l => l.applyLoadedState(t.g.validateSaveDataCore(save)), 30); await t.settle(20);
        assert.deepEqual(matchNow(t), before, 'a loaded match is the match that was saved, with its dice');
        assert.ok(atlas.root(), 'and it is on the Atlas');
      });
      await endDay(t);
    }
    const entries = replayAgrees(t, cash); for (const e of entries) if (e[0] === 'm' && e[2] === 1 && e[3].t === 'decide') decided[1].push(1);
    const s = t.L().kernelGame.look(), g = t.L().gameState;
    const now = matchNow(t).state, end = tidy(atlas.text('.atlas-body')).slice(0, 400), filed = t.g.readMatchJournal(window.localStorage).entries.at(-1);
    // the same seed once more, from the full results: by the same rules
    if (!atlas.button('results')) await click(t, atlas.button('menu:results') ?? atlas.root().querySelector('[data-move="results"]')); else await click(t, atlas.button('results'));
    await t.press(/Play this seed again/); await agree(t); assert.ok(await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.L().gameState.day === 1)); await t.settle(20);
    const next = { stamp: t.L().gameState.rulesVersion, seed: t.g.readMatchSeed(t.L().gameState), chosen: t.L().gameSettings.contestedRules };
    return { now, filed: [filed?.rules, filed?.seed], next, kinds: kindsOf(entries), decided, talk, days: s.day, reason: s.over?.reason, won: s.over?.winner, end, old, content: { dilemma: g.contentState?.activeDilemma ?? null, crises: g.contentState?.crises?.length ?? 0, events: (g.activeEvents ?? []).filter(e => String(e.id).startsWith('v93')).length } };
  },
  /** A match for regions: the rulebook, the Atlas, the full results and the journal must name the same winner and the same score. */
  async regions(t, { who, seed, difficulty, totalDays }) {
    await toMenu(t); await startOnAtlas(t, { who, seed, mode: 'ai', difficulty, settings: { ...RULES, winCondition: 'regions', totalDays, matchJournalEnabled: true, mercyRuleEnabled: true } });
    let most = 0, lead = 0;
    while (!t.over()) { await playDay(t); await endDay(t); const s = t.L().kernelGame.look(), [you, foe] = [0, 1].map(seat => t.g.kernelGoalValue(s, seat, 'regions')); lead = you >= 5 && you >= foe + 4 ? lead + 1 : 0; most = Math.max(most, lead); }
    const s = t.L().kernelGame.look(), score = [0, 1].map(seat => t.g.kernelGoalValue(s, seat, 'regions')), summary = tidy(atlas.scores()), shown = tidy(atlas.text('.atlas-body')).slice(0, 300);
    const filed = t.g.readMatchJournal(window.localStorage).entries.at(-1);
    return { most, reason: s.over?.reason, won: s.over?.winner, days: s.day, score, summary, shown, filed: [filed?.outcome, filed?.winMetric, filed?.playerScore, filed?.rivalScore, filed?.rules], said: t.messages.filter(m => /Mercy rule/i.test(m.text)).map(m => m.text) };
  },
  /** The Co-Pilot to the end of the match, with the widest limits its window offers. */
  async copilot(t, { who, seed, difficulty }) {
    const cash = {}; await toMenu(t); await startOnAtlas(t, { who, seed, mode: 'ai', difficulty, settings: RULES });
    const stop = t.L().kernelGame.watch(news => { if (news.kind === 'night') cash[news.after.day] = news.after.sides.map(side => side.cash); });
    // the way a player goes: Menu, Co-Pilot, its limits, Hand over
    await click(t, atlas.root().querySelector('.atlas-menu-button, [aria-label="Menu"]') ?? [...atlas.root().querySelectorAll('button')].find(b => tidy(b.textContent) === 'Menu')); await click(t, atlas.button('menu:copilot'));
    for (const [row, label] of [['days', 'To the end'], ['stake', 'No limit'], ['extra', '3'], ['floor', 'Never'], ['chance', 'Never']]) { const button = [...document.querySelectorAll(`.atlas-window [data-setting="${row}"] button`)].find(b => tidy(b.textContent) === label); assert.ok(button, `${row}: ${label}`); await click(t, button, 5); }
    await click(t, document.querySelector('.atlas-window [data-setting="land"] input[role=switch]'), 5); await click(t, document.querySelector('.atlas-window footer [data-move="go"]'), 5);
    const { pilot } = t.L().atlasDesk; assert.ok(pilot.run, 'it plays');
    assert.ok(await t.waitFor(() => t.over() || !pilot.run, 240000), `the Co-Pilot is stuck on day ${t.L().gameState.day}`); stop();
    const back = t.over() ? null : pilot.told.run.over; // it never had a reason to come back
    const entries = replayAgrees(t, cash), s = t.L().kernelGame.look(), g = t.g, odd = [];
    // every one of its moves is what the adviser recommends in the same position
    const journal = t.L().gameStateLiveRef.current.journal, habits = new g.MindHabits(), past = new g.KernelChronicle(habits); let shown = null, seen = 0, had = '';
    g.kernelReplay(journal, step => {
      if (step.entry?.[0] === 'm' && step.entry[2] === 0 && step.entry[1] === 'copilot' && shown) { seen++; if (g.atlasKey(step.entry[3]) !== shown) odd.push(`day ${step.state.day}: ${g.atlasKey(step.entry[3])} instead of ${shown} for ${had}`); }
      past.follow({ ...journal, entries: journal.entries.slice(0, journal.entries.indexOf(step.entry) + 1) });
      const x = step.state; if (x.over || x.turn !== 0) { shown = null; return; }
      const foresee = (state, style, anew) => { if (!past.first) habits.begins(x); return g.mindForecast(state, g.mindLevel(difficulty), habits, style, anew); }, move = g.atlasAdvice({ s: x, stake: null, ahead: foresee(x), foresee }); const cost = move ? g.kernelMoveCost(x, 0, move) : 0; shown = move ? g.atlasKey(move) : null; had = `${Math.round(cost)} of ${Math.round(x.sides[0].cash)}`;
    }, new g.GameplayRngRegistry(journal.seed));
    return { kinds: kindsOf(entries), odd, seen, back, days: s.day, won: s.over?.winner, by: [...new Set(entries.filter(e => e[0] === 'm' && e[2] === 0).map(e => e[1]))] };
  }
};

if (inPage) await playPage(pages);
else test('contested matches in the real game', { concurrency: 3 }, async all => {
  const one = (name, run) => all.test(name, run), page = (name, given, atlas = false) => openPage(import.meta.url, name, { given, atlas });
  await Promise.all([
    one('both sets of rules stand side by side at the setup, Classic chosen, and the choice counts', async () => {
      const { result: { first, second }, errors } = await page('setup'); assert.deepEqual(errors, []);
      assert.deepEqual([first.before, first.after], [['classic'], ['contested']]); assert.match(first.text, /Played on the Atlas/);
      assert.deepEqual([first.stamp, first.contest, first.days, first.star, first.atlas], [1210, 'australia', 3, 'string', true]); assert.match(first.standing, /influence/i);
      assert.deepEqual(second, { stamp: 1160, contest: null });
    }),
    one('the start page with the map offers both, too', async () => {
      const { result, errors } = await page('start', {}, true); assert.deepEqual(errors, []);
      assert.match(result.before, /^Classic/); assert.match(result.after, /^Contested Australia/); assert.deepEqual([result.stamp, result.atlas, result.lesson], [1210, true, false]); assert.match(result.standing, /influence/i);
    }),
    one('a whole match: both sides hold regions, buy and decide, and a save in the middle of a day changes nothing', async () => {
      const given = { who: 1, seed: 7301, difficulty: 'hard' }, [plain, saved] = await Promise.all([page('whole', { ...given, investments: true }), page('whole', { ...given, investments: true, reload: 11 })]);
      assert.deepEqual([...plain.errors, ...saved.errors], []); const { result } = plain;
      assert.deepEqual(saved.result.now, result.now, 'the same end'); assert.equal(result.reason, 'days', 'no early end'); assert.equal(result.days, 30);
      for (const kind of ['challenge', 'travel', 'back', 'decide', 'sell']) for (const side of ['you', 'rival']) assert.ok(result.kinds[`${side} ${kind}`] > 0, `${side} ${kind}: ${JSON.stringify(result.kinds)}`);
      assert.equal(result.talk.length, 4, 'a decision every season'); for (const [day, text] of result.talk) assert.match(text, /^Decision today: .*Choose.*Choose/, `day ${day}`);
      assert.deepEqual(result.content, { dilemma: null, crises: 0, events: 0 }, 'nothing of the older content');
      assert.deepEqual(result.filed, [1210, 7301], 'the journal knows the rules'); assert.deepEqual(result.next, { stamp: 1210, seed: 7301, chosen: true }, 'the same seed again, by the same rules');
      assert.ok(result.old.same); assert.match(result.old.said.join(' '), /businesses belong to the map/, 'the old window sells no business here');
    }),
    one('a match for regions: every screen counts them as the rulebook does, and a runaway lead does not end it early', async () => {
      const { result, errors } = await page('regions', { who: 0, seed: 7303, difficulty: 'easy', totalDays: 22 }); assert.deepEqual(errors, []);
      assert.ok(result.most >= 5, `far ahead for ${result.most} nights in a row`); assert.deepEqual([result.reason, result.days, result.said], ['days', 22, []], 'it goes on to the last day all the same');
      assert.deepEqual(result.filed, [result.won === 0 ? 'win' : 'loss', 'regions', ...result.score, 1210], 'the results and the journal'); assert.ok(result.score[0] > 0);
      assert.match(result.shown, result.won === 0 ? /You (won|win)/i : /won/i);
    }),
    one('the Co-Pilot plays the adviser\'s moves to the last day', async () => {
      const { result, errors } = await page('copilot', { who: 2, seed: 7302, difficulty: 'medium' }); assert.deepEqual(errors, []);
      assert.equal(result.back, null, JSON.stringify(result.back)); assert.equal(result.days, 30); assert.deepEqual(result.by, ['copilot']); assert.deepEqual(result.odd.slice(0, 5), []); assert.ok(result.seen > 80, `${result.seen}`);
      for (const kind of ['back', 'decide', 'challenge']) assert.ok(result.kinds[`you ${kind}`] > 0, `${kind}: ${JSON.stringify(result.kinds)}`);
    })
  ]);
});
