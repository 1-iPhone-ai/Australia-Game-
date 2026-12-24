// The windows of the new look as data: their words, their buttons and the log of a match.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { generator } from './sides.mjs';
import { position } from './scenes.mjs';

const g = await game(), ODD = /NaN|undefined|Infinity|\[object|null|  |\$-|, ,|, \.|\p{Extended_Pictographic}/u, tidy = said => String(said).replace(/\u2060/g, '');
const said = page => page.parts.flatMap(part => [part.title, ...(part.blocks ?? []).flatMap(b => (b.text !== undefined ? [b.text] : (b.rows ?? []).flatMap(r => (typeof r === 'string' ? [r] : Array.isArray(r) ? r : [r.label, r.text, r.title, r.spoken])))), ...(part.fields ?? []).flatMap(f => [f.label, f.text, f.title])]).concat(page.title, page.actions.map(a => a.title)).filter(text => text !== undefined && text !== '').map(tidy);
const clean = (page, why) => { for (const line of said(page)) assert.doesNotMatch(line, ODD, `${why}: ${line}`); assert.ok(page.title !== ''); assert.equal(new Set(page.actions.map(a => a.key)).size, page.actions.length, why); };

test('leaving a match is told as the map counts, for every state of the autosave', () => {
  for (const coverage of ['none', 'exact', 'turn', 'older']) for (const unsavedProgress of [true, false]) for (const rivalTurn of [true, false]) for (const campaignChapter of [null, 3]) {
    const prompt = g.describeLeaveMatchWithRecovery(g.describeLeaveMatch({ day: 6, totalDays: 30, unsavedProgress, rivalTurn, firstRunActive: false, campaignChapter }), coverage, 5), page = g.pageOfLeaving(prompt, 6, 29), why = `${coverage} ${unsavedProgress} ${rivalTurn} ${campaignChapter}`;
    clean(page, why); assert.deepEqual(page.actions.map(a => a.key), ['save', 'leave', 'stay']); assert.match(said(page)[0], /^This is day 6 of 29\. Leaving goes back to the start page\.$/, why);
    assert.doesNotMatch(said(page).join(' '), /main menu|Resume match|Continue Campaign/i, `${why}: only names that stand on the new start page`);
  }
  assert.match(said(g.pageOfLeaving({ title: 'x', lines: ['y'], saveLabel: 'a', leaveLabel: 'b', stayLabel: 'c' }, 30, 29))[0], /day 29 of 29/, 'the match is over: no thirtieth day');
});

test('the question before a day ends names what is left, and the last day finishes the match', () => {
  assert.deepEqual(g.endOfDayWords({ actions: 1, goods: 0, last: false }), { title: 'End the day?', message: 'You have 1 action left. Actions do not carry over to tomorrow.', confirmText: 'End day' });
  assert.deepEqual(g.endOfDayWords({ actions: 2, goods: 1, last: true }), { title: 'Finish the match?', message: 'This is the last day. You have 2 actions left and 1 good to sell.', confirmText: 'Finish the match' });
  const page = g.pageOfQuestion({ type: 'endDay', title: '🌙 End the day?', message: 'You have 1 action left.\nSure?', confirmText: '✅ End day' }, { quiet: false, facts: [], warning: '⚠️ The rival may take Tasmania.' }); clean(page, 'question');
  assert.equal(page.actions.filter(a => a.first).length, 1, 'the keyboard starts on one of the two'); assert.equal(page.parts[1].alert, true); assert.equal(page.parts[0].fields[0].on, false); assert.equal(g.pageOfQuestion({ type: null, title: 'a', message: 'b', confirmText: 'c' }, { quiet: null, facts: [], warning: '' }).parts[0].fields, undefined);
});

test('a message is told without its picture, routine lines are left out, and the older names are turned into the map\'s', () => {
  for (const [text, told] of [['🤖 Explorer AI\'s turn begins', ''], ['Your turn ended', ''], ['🤖 Scientist AI ended their turn (3 actions)', ''], ['Press ? for keyboard shortcuts', ''], ['Proposal terms settled: $400.', ''], ['⚔️ AI Battle started! Difficulty: Hard', 'The match begins. The rival\'s strength: Hard'], ['Businessman AI completed a proposal and gained Tasmania.', 'A deal is settled: Tasmania now belongs to Businessman.'], ['🏆 Won "Visit Uluru" for $300.', 'Won "Visit Uluru" for $300.']]) assert.equal(g.pageMessage(text), told, text);
  assert.equal(g.gameWords('👨‍👩‍👧 Tourist AI and 🇦🇺 Scientist AI'), 'Tourist and 🇦🇺 Scientist'.replace('🇦🇺 ', '🇦🇺 '));
});

test('the help has three tabs, names only keys that do something, and shows every release', () => {
  for (const find of [true, false]) for (const deals of [true, false]) for (const open of ['how', 'keys', 'news']) {
    const page = g.pageOfHelp({ open, lines: g.pageHowItGoes({ goal: 'money', rival: true, actions: 3, lead: 2, autosave: true }), find, deals, rules: true, releases: g.V120_RELEASES }); clean(page, open); assert.equal(page.tabs.open, open);
    if (open === 'keys') { const keys = page.parts[0].blocks[0].rows.map(([key]) => key); assert.equal(keys.includes('Ctrl K'), find); assert.equal(keys.includes('N'), deals); assert.equal(new Set(keys).size, keys.length); }
    if (open === 'news') { assert.equal(page.parts.length, g.V120_RELEASES.length); assert.equal(page.parts.filter(part => !part.fold).length, 1, 'the newest one is open'); }
  }
  const known = new Set(Object.keys(g.KEYBOARD_SHORTCUTS)); for (const [key] of g.pageKeys(true, true)) if (/^[A-Z?]$/.test(key)) assert.ok(known.has(key.toLowerCase()), `${key} is a shortcut of the game`);
  for (const goal of ['money', 'netWorth', 'regions', 'challenges']) for (const rival of [true, false]) for (const actions of [null, 1, 3]) for (const lead of [null, 2]) for (const line of g.pageHowItGoes({ goal, rival, actions, lead, autosave: rival })) assert.doesNotMatch(line, ODD, line);
});

test('saving and loading: only what makes sense is offered, and a file is told before it replaces anything', () => {
  const page = change => g.pageOfSaves({ running: true, over: false, name: '', hint: 'Day 3, Player', waits: false, problem: '', autosave: { text: 'Kept on day 3.', turnOn: false }, replay: { has: false, note: '' }, ...change }), keys = p => p.parts.flatMap(part => (part.fields ?? []).map(field => field.key));
  for (const change of [{}, { running: false }, { problem: '⚠️ That file is no save.' }, { waits: true }, { autosave: null }, { autosave: { text: 'Autosave is off.', turnOn: true } }, { replay: { has: true, note: 'Recording is off.' } }]) clean(page(change), JSON.stringify(change));
  assert.ok(keys(page({})).includes('save')); assert.ok(!keys(page({ running: false })).includes('save'), 'nothing to save on the start page'); assert.ok(keys(page({ autosave: { text: 'x', turnOn: true } })).includes('autosave')); assert.ok(!keys(page({})).includes('autosave')); assert.ok(keys(page({ replay: { has: true, note: '' } })).includes('replay-export'));
  assert.equal(page({ problem: 'Bad file.' }).parts.find(part => part.key === 'load').alert, true);
});

test('the log of a match: every day in its place, every deed with its region, and the same after it was kept as text', () => {
  let regions = 0, nights = 0;
  for (let n = 0; n < 6; n++) {
    const x = position(g, { kind: n % 2 ? 'meeting' : 'apart', day: 9, who: n % 4, foe: (n + 1) % 4, n: 40 + n, over: false }), { s } = x, journal = x.journal();
    const days = g.dayLogOf(journal, s.sides[1].who.name), again = g.dayLogOf(JSON.parse(JSON.stringify(journal)), s.sides[1].who.name); assert.deepEqual(again, days);
    assert.deepEqual(days.map(one => one.day), Array.from({ length: days.length }, (_, i) => days[0].day - i), 'the newest first, no day missing');
    for (const one of days) { nights += one.night.length; for (const line of [...one.lines.map(it => it.text), ...one.night, one.sky]) assert.doesNotMatch(tidy(line), ODD, line); regions += one.lines.filter(line => line.region !== null).length; }
    const page = g.pageOfDays(days, [{ day: 1, message: 'The match begins.' }, { day: 2, message: 'Your turn ended' }], 'log', r => s.rules.tables.regions[r]); clean(page, 'log'); assert.equal(page.parts.length, days.length); assert.equal(page.parts.filter(part => !part.fold).length, Math.min(2, days.length));
    for (const row of page.parts.flatMap(part => part.blocks.flatMap(b => b.rows ?? []))) if (row.key) assert.match(row.spoken, /^Show (ACT|NSW|NT|QLD|SA|TAS|VIC|WA) on the map$/);
    const messages = g.pageOfDays(days, [{ day: 1, message: 'The match begins.' }, { day: 2, message: 'Your turn ended' }], 'messages', String); assert.equal(messages.parts.length, 1, 'a day with nothing but routine is left out'); assert.equal(messages.actions[0].key, 'clear');
  }
  assert.ok(regions > 20 && nights > 5, `${regions} deeds with a place, ${nights} lines of the night`);
  const none = g.pageOfDays(null, [], 'log', String); assert.equal(none.tabs, undefined); assert.match(said(none)[0], /No messages yet/); assert.equal(typeof generator(1)(), 'number');
});
