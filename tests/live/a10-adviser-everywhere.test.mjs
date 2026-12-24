// One adviser: the play card of the old page, the Co-Pilot's windows and the Atlas recommend the same move at every step, and pressing it does exactly that.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, tidy, toMenu } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const card = () => document.querySelector('[data-testid="v9-recommended"]');
const named = () => tidy(card()?.querySelector('.text-lg')?.textContent).replace(/^[^\p{L}]+/u, '');
const journal = () => t.L().gameStateLiveRef.current.journal?.entries ?? [];
const press = async element => { assert.ok(element && !element.disabled, 'the button can be pressed'); await t.act(() => element.click(), 8); await agree(t); };
/** The adviser's move as the Atlas would name it, with the moves behind it. */
function advice() {
  const g = t.g, s = t.L().kernelGame.look(), best = g.atlasBest(s, g.atlasStakes(s, null).bet); if (!best) return { s, title: 'End Turn', moves: [] };
  const { key, title } = g.atlasMoveOf(s, best, ''); return { s, key, title, moves: g.atlasMoves(s, key) };
}
const topWindow = () => [...document.querySelectorAll('.fixed.inset-0')].find(e => /Co-Pilot/.test(e.querySelector('h2')?.textContent || ''));

test('the card names the adviser\'s move at every step of a match, and its button plays that move', async () => {
  await toMenu(t); await t.act(l => l.updateUiState({ selectedCharacter: 2 })); await t.start({ seed: 611, experience: 'full', settings: { totalDays: 13, atlasPlayScreen: false } });
  const kinds = {}, different = []; let steps = 0, windows = 0;
  for (; steps < 200 && !t.over(); steps++) {
    await t.waitFor(() => t.over() || t.myTurn(), 4000); await t.settle(12); if (t.over()) break;
    const want = advice(), before = journal().length, day = t.L().gameState.day;
    if (named() !== want.title && !(want.moves.length === 0 && /^(End Turn|Finish)/.test(named()))) different.push(`day ${day}: the card says "${named()}", the adviser "${want.title}"`);
    if (steps % 9 === 4) for (const flag of ['showCoPilotModal', 'showCoPilotRecommendationsModal']) {
      await t.act(l => l.updateUiState({ [flag]: true }), 8);
      const first = topWindow()?.querySelector('[data-testid="v111-advice-move"]'); assert.ok(first, 'the window lists moves'); windows++;
      if (!tidy(first.textContent).includes(want.title)) different.push(`day ${day}: ${flag} says "${tidy(first.textContent).slice(0, 80)}", the adviser "${want.title}"`);
      await t.act(l => l.updateUiState({ [flag]: false }), 4);
    }
    await press(card().querySelector('[data-testid="v9-rec-do"]'));
    if (want.moves.length === 0) { await t.waitFor(() => t.over() || t.L().gameState.day > day, 4000); assert.ok(t.over() || t.L().gameState.day > day, `day ${day} ended`); continue; }
    const played = journal().slice(before).filter(e => e[0] === 'm' && e[2] === 0).map(e => e[3]);
    assert.deepEqual(JSON.parse(JSON.stringify(played)).map(m => ({ ...m, spare: undefined })), JSON.parse(JSON.stringify(want.moves)).map(m => ({ ...m, spare: undefined })), `day ${day}: "${want.title}" was played as named`);
    kinds[want.moves[0].t] = (kinds[want.moves[0].t] ?? 0) + 1;
  }
  assert.ok(t.over(), 'the match was played to its end'); assert.deepEqual(different, [], `${different.length} of ${steps} steps`);
  assert.ok(kinds.challenge > 12 && kinds.travel > 2 && kinds.sell > 1 && windows >= 6, JSON.stringify({ kinds, windows, steps })); assert.deepEqual(t.errors, []);
});

test('"Why?", "Show alternatives" and "What if?" give reasons, not points', async () => {
  await toMenu(t); await t.act(l => l.updateUiState({ selectedCharacter: 3 })); await t.start({ seed: 612, experience: 'full', settings: { atlasPlayScreen: false } }); await t.settle(20);
  const candidate = () => t.L().v9ActionSetView.recommended, said = async button => { const old = t.L().v9IntelFeed.at(-1)?.id; await t.act(l => { l.handleV9Button(button); }, 8); await t.waitFor(() => t.L().v9IntelFeed.at(-1)?.id !== old, 2000); return t.L().v9IntelFeed.at(-1); };
  const points = /\bscores?\b|outranks|relevance|\bAP\b.*\bvs\b/i, whole = a => tidy([a.title, ...a.lines, ...a.evidence.map(e => `${e.source} ${e.detail}`)].join(' '));
  const chance = t.g.atlasChance(t.L().kernelGame.outlook().chance), why = await said({ id: 'x', label: 'Why?', kind: 'why', candidateId: candidate().id });
  assert.ok(whole(why).includes(chance), `the reason names the chance to win (${chance}): ${whole(why)}`); assert.match(whole(why), /Next best: /); assert.doesNotMatch(whole(why), points);
  await t.act(l => l.setExperienceLayer('play')); const other = t.L().v9ActionSetView.useful[0], about = await said({ id: 'x', label: 'Why?', kind: 'why', candidateId: other.id });
  assert.match(whole(about), /The adviser would rather: /); assert.doesNotMatch(whole(about), points);
  const more = await said({ id: 'x', label: 'Show Alternatives', kind: 'alternatives', candidateId: candidate().id }); assert.doesNotMatch(whole(more), points);
  await t.act(l => l.setExperienceLayer('play')); await t.settle(20); const old = t.L().v9IntelFeed.at(-1)?.id; await press(card().querySelector('[data-testid="v9-rec-whatif"]')); await t.waitFor(() => t.L().v9IntelFeed.at(-1)?.id !== old, 2000);
  const trial = t.L().v9IntelFeed.at(-1); assert.match(whole(trial), /win chance|certain to win/i, whole(trial)); assert.deepEqual(trial.sourceSystems, ['Rules', 'Match record', 'Forecast']);
  assert.doesNotMatch(tidy(document.body.textContent.replace(/<style.*?<\/style>/gs, '')), /\d+% Confidence/); assert.deepEqual(t.errors, []);
});

test('the adviser lends only to somebody who is nearly broke, and a loan is paid back as soon as twice its price is there', async () => {
  const l = () => t.L(); await toMenu(t); await t.act(x => x.updateUiState({ selectedCharacter: 1 })); await t.start({ seed: 613, settings: { atlasPlayScreen: false } });
  await t.act(x => x.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 40 } })); await t.settle(12); assert.equal(named(), 'Borrow $500'); assert.match(tidy(card().textContent), /Cash is \$40\..*\$125 a day interest until repaid \(uses no action\)/); // the older page explains it with its own warning
  await press(card().querySelector('[data-testid="v9-rec-do"]')); await agree(t); assert.equal(l().player.loans.length, 1); assert.equal(l().player.money, 540); assert.doesNotMatch(named(), /loan|borrow/i);
  await t.act(x => x.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 1000 } })); await t.settle(12); assert.doesNotMatch(named(), /loan|borrow/i);
  await t.act(x => x.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 1300 } })); await t.settle(12); assert.equal(named(), 'Repay the loan'); assert.match(tidy(card().textContent), /\$125 every night/);
  await press(card().querySelector('[data-testid="v9-rec-do"]')); assert.equal(l().player.loans.length, 0); assert.equal(l().player.money, 675); assert.doesNotMatch(named(), /loan|borrow/i);
});

test('a card that is out of date plays nothing', async () => {
  const old = t.L().v9ActionSetView.recommended.execution.candidate, before = journal().length; assert.equal(old.actionType, 'challenge');
  await t.act(x => x.dispatchPlayer({ type: 'MERGE_STATE', payload: { stats: { ...x.player.stats, strength: x.player.stats.strength + 3, charisma: x.player.stats.charisma + 3, intelligence: x.player.stats.intelligence + 3, luck: x.player.stats.luck + 3 } } })); await t.settle(8);
  const from = t.messages.length; await t.act(x => { x.executeIntentRecommendation(old); }, 8); await agree(t);
  assert.equal(journal().length, before); assert.match(t.messages.slice(from).map(m => m.text).join(' '), /changed a moment ago/);
});

test('a goal or a strategy of your own, older rules and team matches keep their own advice; a tour has the race planner', async () => {
  const l = () => t.L(), own = () => (l().intentRecCandidates ?? []).length >= 0 && l().intentLayerComputed.contextualRanked.some(r => r.candidate.rulebook);
  assert.equal(own(), true);
  await t.act(x => x.dispatchGameState({ type: 'UPDATE_GAME_STATE', payload: { playerTrackedObjective: { id: 'grow_cash', title: 'Grow cash', source: 'player', setAt: 1 } } })); await t.settle(12); assert.equal(own(), false, 'a goal set by hand');
  await t.act(x => x.dispatchGameState({ type: 'UPDATE_GAME_STATE', payload: { playerTrackedObjective: null } })); await t.settle(12); assert.equal(own(), true);
  for (const [mode, more, planned] of [['ai', { rules: 1110 }, false], ['grand_tour', {}, true], ['team_human_ai_vs_ai_ai', {}, false]]) {
    globalThis.__newestRules = more.rules; await toMenu(t); await t.start({ mode, seed: 614, settings: { atlasPlayScreen: false } }); await t.settle(20); globalThis.__newestRules = undefined;
    assert.equal(own(), planned, `${mode} ${more.rules ?? ''}`); if (planned) { const s = l().kernelGame.look(), best = l().kernelGame.advice(); assert.equal(named(), t.g.atlasMoveOf(s, best, '').title, 'the card names the race planner\'s move'); }
  }
  assert.deepEqual(t.errors, []);
});
