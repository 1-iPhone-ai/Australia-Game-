// The Co-Pilot on the map: days, a region, the money or the steps of a plan are handed over with limits. It keeps to them, hands back when it
// was told to, stops where the player would be asked, and the player can take over at any moment. What it knows of the player can be erased.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
process.env.LIVE_EXTRA = 'setupDesk navigateToSettings';
const { boot, TIMER_SCALE } = await import('../../tools/live/boot.mjs'), { agree, atlas, click, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } = await import('./atlas.mjs');

const t = await boot({ clock: 'virtual' }), g = t.g;
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const at = (selector, within = document) => within.querySelector(selector), all = selector => [...document.querySelectorAll(selector)], now = () => t.L().kernelGame.look(), money = () => t.L().playerRef.current.money, theirs = () => t.L().aiPlayerRef.current.money, day = () => t.L().gameState.day;
const pilot = () => t.L().atlasDesk.pilot, mine = () => t.L().kernelGame.past().moves.filter(m => m.out.seat === 0), answer = () => tidy(at('.atlas-answer')?.textContent), body = () => tidy(at('.atlas-body')?.textContent), win = () => at('.atlas-window'), regions = () => now().rules.tables.regions;
const change = payload => t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload }), 30);
/** Presses without waiting: what follows can then be watched. */
const start = element => { assert.ok(element, 'there is something to press'); assert.ok(!element.disabled, `${tidy(element.textContent)} can be pressed`); t.m.flushSync(() => element.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }))); };
/** Lets the game's own clock run in steps of a tenth of a second (the test's clock counts in scaled time). */
const wait = ms => t.sleep(ms * TIMER_SCALE), until = async (done, limit = 400000, seen = () => {}, step = 100) => { for (let n = 0; n < limit / step; n++) { seen(); if (done()) return true; await wait(step); } return done(); };
const cash = {}, note = () => { if (!t.over() && t.myTurn() && !cash[day()]) cash[day()] = [money(), theirs()]; };
const begin = async ({ settings = {}, fresh = true, ...more } = {}) => { if (fresh) g.knownForget(); await toMenu(t); for (const key of Object.keys(cash)) delete cash[key]; await startOnAtlas(t, { who: 0, seed: 77, mode: 'ai', difficulty: 'medium', ...more, settings: { rivalTurnPace: 'normal', contestedRules: false, ...settings } }); await agree(t); note(); };
const tab = n => click(t, all('.atlas-tabs [role=tab]')[n], 20);
const form = async () => { await tab(1); await click(t, all('.atlas-questions button').find(b => tidy(b.textContent) === 'Play for me'), 20); assert.ok(at('[data-move="pilot:go"]'), 'the short form is open'); };
const choose = (label, value) => click(t, [...all('.atlas-answer [role=group]').find(x => x.getAttribute('aria-label') === label).querySelectorAll('button')].find(b => tidy(b.textContent) === value), 20);
const menu = async key => { await click(t, at('.atlas-strip .atlas-menu'), 20); await click(t, at(`.atlas-menu-card [data-move="menu:${key}"]`), 20); await t.waitFor(() => win() !== null, 2000); assert.ok(win(), key); };
const type = (field, value, event) => { const proto = field.tagName === 'SELECT' ? window.HTMLSelectElement : window.HTMLInputElement; Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(field, String(value)); field.dispatchEvent(new window.Event(event, { bubbles: true })); };
/** One row of the Co-Pilot's window, changed with its own control. */
const set = async (key, value) => {
  const row = at(`[data-setting="${key}"]`, win()); assert.ok(row, `the window has ${key}: ${tidy(win().textContent).slice(0, 300)}`); const pick = at(`input[type=radio][value="${value}"]`, row), field = at('select, input[type=range]', row), box = at('input[role=switch]', row);
  if (pick) await click(t, pick, 20); else if (box) { if (box.checked !== value) await click(t, box, 20); } else if (field) await t.act(() => { type(field, value, field.tagName === 'SELECT' ? 'change' : 'input'); }, 20); else { const button = [...row.querySelectorAll('button')].find(b => tidy(b.textContent) === String(value)); assert.ok(button, `${key} offers ${value}: ${tidy(row.textContent)}`); await click(t, button, 20); }
};
const foot = key => at(`footer [data-move="${key}"]`, win());
/** Everything a hand-over may not do, whatever it is about. */
const within = (run, from) => { const own = mine().slice(from); assert.ok(own.every(m => m.by === 'copilot'), 'every move is told as its own'); for (const { out } of own) if (out.move.t === 'challenge') assert.ok(out.move.stake <= run.mandate.stake, `$${out.move.stake} of $${run.mandate.stake}`); for (const d of new Set(own.map(m => m.day))) assert.ok(own.filter(m => m.day === d && m.out.move.t === 'extra').length <= run.mandate.actions, `extra actions on day ${d}`); assert.ok(own.every(m => m.out.move.t !== 'borrow' || run.mandate.borrow), 'loans only when allowed'); return own; };

test('two days handed over: the limits hold, nothing else can be pressed, everything is told, and the match replays', async () => {
  await begin(); await t.act(l => l.atlasDesk.agree({ chance: 0, floor: 0 })); await form(); const before = matchNow(t); // the early stops have a test of their own
  await choose('Play for', '3 days'); await choose('Play for', '2 days'); await choose('Stake at most', '$200'); assert.deepEqual(matchNow(t), before, 'choosing limits changes nothing');
  assert.match(answer(), /It plays what the Adviser would do, beginning with “/); const first = /beginning with “(.+?)”/.exec(answer())[1]; assert.match(answer(), /with \$200 at stake/);
  start(at('[data-move="pilot:go"]')); assert.ok(pilot().run); assert.match(body(), /^Playing for you, day 1\./); assert.deepEqual(all('.atlas-dock button').map(b => b.dataset.move), ['take-over'], 'the day is not the player\'s to end'); assert.equal(atlas.moves().length, 0, 'no move can be pressed');
  assert.ok(await until(() => mine().length === 1, 20000)); assert.equal(now().rules.tables.sites[mine()[0].out.move.site].name, first, 'the first move is the one that was named'); let shown = 0;
  assert.ok(await until(() => !pilot().run, 200000, () => { note(); if (/^Playing for you/.test(body())) shown++; }), 'it hands back'); assert.ok(shown > 5, 'it can be watched');
  const { run } = pilot().told; assert.deepEqual([run.over.why, run.over.day, day()], ['time', 3, 3]); const own = within(run, 0); assert.ok(own.length >= 6, `${own.length} moves in two days`); assert.match(answer(), /^Handed back on day 3, as agreed\./); assert.match(answer(), /Hand over again/);
  assert.ok(!at('.atlas-dock [data-move="end-day"]').disabled); assert.ok(atlas.moves().length > 0, 'the player plays on'); note(); replayAgrees(t, cash); assert.deepEqual(t.errors, []);
});

test('what it would do first: every purchase has a line and a price of its own, and a second try stands beside its first', async () => {
  let dear = 0, tries = 0;
  for (const [seed, who] of [[85, 0], [86, 3], [87, 1]]) {
    await begin({ seed, who, settings: { contestedRules: true } }); await change({ money: 30000 }); const before = matchNow(t); await menu('copilot'); await set('extra', '2'); assert.deepEqual(matchNow(t), before, 'looking changes nothing');
    const lines = all('.atlas-window .atlas-facts > *').map(row => tidy(row.textContent)); start(foot('go')); const { mandate } = pilot().run, rows = pilot().preview(mandate, 40), more = rows.filter(row => row.label === 'Buy one more action');
    assert.equal(new Set(rows.map(row => row.key)).size, rows.length); assert.ok(lines.length === 0 || rows.slice(0, 5).every(row => lines.some(line => line.includes(row.label))), lines.join(' | '));
    if (more.length === 2) { dear++; const [a, b] = more.map(row => Number(/\$([\d,]+)/.exec(row.text)[1].replace(',', ''))); assert.ok(b > a, `${a} and then ${b}`); } assert.ok(more.length <= 2); tries += rows.filter(row => /once more if it fails\.$/.test(row.text)).length;
    const sites = rows.filter(row => /at stake/.test(row.text)).map(row => row.label); assert.equal(new Set(sites).size, sites.length, 'a site is named once'); start(at('.atlas-body [data-move="take-over"]')); assert.deepEqual(t.errors, []);
  }
  assert.ok(dear >= 2, `${dear} days with two purchases`); assert.ok(tries >= 1, `${tries} second tries`);
});

test('the player takes over at any moment: with the button, with the space bar, and by asking', async () => {
  for (const how of ['button', 'space', 'question']) {
    await begin({ seed: 78 }); await form(); await choose('Play for', '3 days'); start(at('[data-move="pilot:go"]')); assert.ok(await until(() => mine().length >= 2, 30000)); let made = mine().length;
    if (how === 'button') start(at('.atlas-body [data-move="take-over"]'));
    else if (how === 'space') t.m.flushSync(() => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })));
    else { t.m.flushSync(() => t.L().atlasDesk.ask('Give me back control')); await wait(200); made = mine().length; start(at('.atlas-answer [data-move="take-over"]')); }
    assert.equal(pilot().run, null, how); assert.equal(pilot().told.run.over.why, 'you'); const was = matchNow(t); await wait(20000); assert.deepEqual(matchNow(t), was, 'nothing more happens by itself'); assert.equal(mine().length, made, how); assert.equal(day(), 1); assert.equal(win(), null, 'and no question about the end of the day');
    await tab(0); assert.ok(atlas.moves().length > 0); assert.deepEqual(t.errors, []);
  }
});

test('the steps of the plan: made as approved, and one that no longer holds is not replaced by another', async () => {
  const steps = async () => { await begin({ seed: 79, who: 3 }); await tab(2); const { planned } = t.L().atlasDesk; assert.ok(planned.length >= 2, `${planned.length} steps today`); const rows = all('.atlas-steps li').filter(x => tidy(x.textContent).startsWith(`Day ${day()}`)).length; assert.equal(tidy(at('[data-move="pilot:steps"]').textContent), `Play today’s ${rows} steps`, 'the button counts what stands there'); start(at('[data-move="pilot:steps"]')); return planned; };
  const plan = await steps(); assert.ok(await until(() => !pilot().run, 60000, note)); assert.equal(pilot().told.run.over.why, 'done'); assert.match(answer(), /^The steps of your plan are made\./); assert.equal(day(), 1, 'the day is still the player\'s');
  const made = mine().map(m => m.out.move); for (const [n, step] of plan.entries()) { const got = made[n]; assert.equal(got.t, step.move.t, step.title); if (step.move.t === 'challenge') assert.deepEqual([got.site, got.stake], [step.move.site, step.move.stake]); if (step.move.t === 'travel') assert.equal(got.to, step.move.to); }
  const again = await steps(); assert.deepEqual(again.map(s => s.title), plan.map(s => s.title)); assert.ok(await until(() => mine().length === 1, 20000)); t.m.flushSync(() => t.L().dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 0, inventory: [] } })); assert.ok(await until(() => !pilot().run, 20000));
  const { over } = pilot().told.run; assert.ok(['stuck', 'guard'].includes(over.why), over.why); assert.equal(mine().length, 1, 'nothing else was done instead'); assert.match(answer(), over.why === 'stuck' ? /^Stopped before “/ : /^Handed back before a risk/); assert.equal(day(), 1); assert.deepEqual(t.errors, []);
});

test('it stops: at the agreed cash, when the chance falls, and before a risk that is the player\'s to take', async () => {
  const fly = async (more, limits = async () => {}) => { await begin(more); await menu('copilot'); await limits(); start(foot('go')); assert.equal(win(), null); assert.ok(pilot().run); assert.ok(await until(() => mine().length >= 1, 30000)); };
  await fly({ seed: 80 }); const floor = pilot().run.mandate.stops.cash; assert.ok(floor > 0); t.m.flushSync(() => t.L().dispatchPlayer({ type: 'MERGE_STATE', payload: { money: floor - 1 } })); let made = mine().length; assert.ok(await until(() => !pilot().run, 20000)); assert.equal(pilot().told.run.over.why, 'cash'); assert.equal(mine().length, made); assert.match(answer(), /^Handed back early: your cash fell below \$/);
  await fly({ seed: 80 }); t.m.flushSync(() => t.L().setAiPlayer(prev => ({ ...prev, money: 60000 }))); assert.ok(await until(() => !pilot().run, 60000)); assert.equal(pilot().told.run.over.why, 'chance'); assert.match(answer(), /^Handed back early: your win chance fell by 10 points\./);
  await begin({ seed: 80 }); await menu('copilot'); await set('floor', 'Never'); await set('chance', 'Never'); await set('extra', 'None'); start(foot('go')); assert.ok(await until(() => now().sides[0].used === 3, 60000)); made = mine().length; // the evening would end the match now
  t.m.flushSync(() => { t.L().dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 20, inventory: [] } }); t.L().dispatchGameState({ type: 'UPDATE_GAME_STATE', payload: { bankruptcyTracker: { ...(t.L().gameState.bankruptcyTracker ?? {}), player: 2 } } }); });
  assert.ok(await until(() => !pilot().run, 20000)); assert.equal(pilot().told.run.over.why, 'guard'); assert.equal(day(), 1); assert.equal(mine().length, made); assert.ok(!t.over(), 'it does not end the match for the player'); assert.match(answer(), /^Handed back before a risk that is yours to take\. ./); assert.deepEqual(t.errors, []);
});

test('a region with a budget: it goes for it first, spends no more than agreed, and says how it ended', async () => {
  await begin({ seed: 82, who: 1, settings: { contestedRules: true } }); await menu('copilot'); await set('task', 'region'); const options = [...at('[data-setting="region"] select', win()).options].map(o => Number(o.value)); assert.ok(options.length >= 4); const target = options.find(r => r !== now().sides[0].region);
  await set('region', target); await set('budget', 1200); await set('days', '3 days'); const told = tidy(win().textContent); assert.match(told, /What it would do first/); assert.match(told, new RegExp(`Fly to ${g.atlasRegionName(now(), target).replace(/[()]/g, '.')}|Go to ${g.atlasRegionName(now(), target).replace(/[()]/g, '.')}|${g.atlasRegionName(now(), target).replace(/[()]/g, '.')}`));
  start(foot('go')); const { mandate } = pilot().run; assert.deepEqual([mandate.task, mandate.region], ['region', target]); assert.ok(mandate.budget <= 1200); let least = 0; assert.ok(await until(() => !pilot().run, 200000, () => { note(); least = Math.min(least, mine().reduce((n, m) => n + m.out.cash, 0)); }));
  const { run } = pilot().told, own = within(run, 0); assert.ok(-least <= mandate.budget, `spent $${-least} of $${mandate.budget}`); assert.equal(own.find(m => m.out.move.t === 'travel')?.out.move.to, target, 'there first'); assert.ok(['done', 'time', 'stuck', 'chance', 'cash', 'guard', 'land'].includes(run.over.why)); if (run.over.why === 'done') assert.equal(g.kernelHolder(now(), target), 0); note(); replayAgrees(t, cash); assert.deepEqual(t.errors, []);
});

test('the standing order: it begins in the evening, sells, repays and works, rests while days are handed over, and a new match begins without it', async () => {
  await begin({ seed: 83, who: 2 }); await t.act(l => l.atlasDesk.ask('Can you manage my economy while I focus elsewhere?'), 20); const give = all('.atlas-answer [data-move^="pilot:"]').find(b => /money|order/i.test(b.dataset.move + b.textContent)); assert.ok(give, answer()); await click(t, give, 40); assert.ok(pilot().told.order, 'the order is given'); assert.equal(pilot().run, null, 'the player plays'); assert.equal(mine().length, 0, 'and nothing happens yet');
  const goods = { ...t.L().playerRef.current }; await change({ inventory: ['Wheat', 'Wheat', 'Opals'], loans: [{ id: 'a', amount: 500, accrued: 125 }], money: 2500 }); note(); cash[1] = undefined; await t.endDay(200000); assert.equal(day(), 2); assert.ok(goods);
  const moves = mine().filter(m => m.day === 1); assert.ok(moves.length > 0 && moves.every(m => m.by === 'copilot')); const kinds = moves.map(m => m.out.move.t); assert.ok(kinds.includes('sell') && kinds.includes('repay'), kinds.join(' ')); assert.ok(kinds.filter(k => k === 'work').length <= pilot().told.order.spare || kinds.filter(k => k === 'work').length <= 3); assert.equal(t.L().playerRef.current.inventory.length, 0); assert.equal(t.L().playerRef.current.loans.length, 0);
  assert.match(tidy(at('.atlas-brief')?.textContent), /Co-Pilot/, 'the morning card tells it'); await t.act(l => l.atlasDesk.ask('Stop looking after my money'), 20); const off = at('.atlas-answer [data-move="pilot:order-off"]'); assert.ok(off, answer()); await click(t, off, 20); assert.equal(pilot().told.order, null);
  await t.act(l => l.atlasDesk.ask('Can you manage my economy while I focus elsewhere?'), 20); await click(t, all('.atlas-answer [data-move^="pilot:"]').find(b => /money|order/i.test(b.dataset.move + b.textContent)), 40); assert.ok(pilot().told.order); await begin({ seed: 84 }); assert.equal(pilot().told.order, null, 'a new match inherits nothing'); assert.equal(pilot().told.run, null); assert.deepEqual(t.errors, []);
});

test('to the end of the match: it plays every day, and what it learned is kept once, shown and erased', async () => {
  await begin({ seed: 85, who: 1, settings: { rivalTurnPace: 'instant' } }); await menu('copilot'); await set('days', 'To the end'); await set('floor', 'Never'); await set('chance', 'Never'); await set('extra', 'None'); await set('stake', '$350'); start(foot('go')); const { mandate } = pilot().run;
  assert.ok(await until(() => t.over() || !pilot().run, 1000000, note, 20)); const { run } = pilot().told; if (!t.over()) assert.ok(['guard'].includes(run.over.why), run.over.why); const own = within({ mandate }, 0); assert.ok(own.length > 40, `${own.length} moves`); replayAgrees(t, cash); while (!t.over()) { assert.ok(await t.endDay(200000)); await agree(t); }
  await t.settle(60); const record = g.knownRead(); assert.equal(record.known?.matches, 1, 'learned from this match'); assert.equal(record.limits.stake ?? null, null, 'a stake belongs to its match'); assert.equal(record.limits.extra, 0, 'the limits are kept'); assert.equal(record.known.handed > 0, true); await tab(1); await tab(2); await t.settle(60); assert.equal(g.knownRead().known.matches, 1, 'and only once');
  await begin({ seed: 86, who: 1, fresh: false }); await menu('copilot'); const row = at('[data-setting="extra"]', win()); assert.equal(tidy([...row.querySelectorAll('button')].find(b => b.getAttribute('aria-pressed') === 'true')?.textContent), 'None', 'the next hand-over begins with them'); await click(t, at('header button', win()), 20);
  await t.act(l => l.navigateToSettings('home', undefined, { fieldKey: 'moveCheck' }), 40); await t.waitFor(() => at('[data-testid="atlas-settings"]') !== null, 2000); const forget = at('[data-setting="forget-me"] button'); assert.ok(forget); assert.match(tidy(at('[data-setting="forget-me"]').textContent), /From one finished match: You hardly ever ask\. You hand over \d+ days a match\./, 'nothing is claimed about stakes that the Co-Pilot chose'); await click(t, forget, 40); assert.equal(g.knownRead().known, null); assert.match(tidy(at('[data-setting="forget-me"]').textContent), /Nothing yet/); assert.deepEqual(t.errors, []);
});

/** The player's own next move. What the world did over night stands in the journal from then on. */
const onward = async () => { if (t.over()) return; const go = at('.atlas-dock .atlas-go:enabled'); if (go) { await click(t, go, 20); await agree(t); } };
test('in a Grand Tour and in a scenario it plays for the goal there, and leaves the final to the player', async () => {
  await begin({ seed: 87, who: 2, mode: 'grand_tour' }); await form(); await choose('Play for', '3 days'); start(at('[data-move="pilot:go"]')); assert.ok(await until(() => !pilot().run, 300000, note)); let { run } = pilot().told; assert.ok(['time', 'final', 'guard', 'over', 'cash'].includes(run.over.why), run.over.why); within(run, 0); assert.ok(mine().some(m => m.out.move.t === 'travel'), 'it travels for stamps'); await onward(); replayAgrees(t, cash);
  await begin({ seed: 88, who: 1, scenario: 'mining_tycoon' }); await form(); await choose('Play for', '3 days'); start(at('[data-move="pilot:go"]')); assert.ok(await until(() => !pilot().run, 300000, note)); ({ run } = pilot().told); assert.ok(['time', 'guard', 'over', 'cash', 'chance'].includes(run.over.why), run.over.why); within(run, 0); await onward(); replayAgrees(t, cash); assert.deepEqual(t.errors, []);
});
