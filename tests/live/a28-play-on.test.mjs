// The end of a match: on which day it turned, what the player's own way cost, and playing on from a morning that was kept. Played on with the same moves it is the same match.
process.env.LIVE_EXTRA = 'mornings';
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as later } from 'node:timers/promises';
const { boot } = await import('../../tools/live/boot.mjs');
const { fingerprint } = await import('../../tools/live/golden.mjs');
const { agree, atlas, click, replayAgrees, startOnAtlas, tidy, toMenu } = await import('./atlas.mjs');

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const QUIET = { rivalTurnPace: 'instant', moveCheck: 'off', contestedRules: false, matchJournalEnabled: true, totalDays: 12 };
const past = () => JSON.parse(localStorage.getItem('aussie-adventure.v99.match-journal') ?? '{"entries":[]}').entries;
const day = () => t.L().gameState.day, kept = () => t.L().mornings.days();
/** The same state whatever way led to it: without the records that loading has always written anew (a26). */
const ANEW = 'autoModeRuntime commandCenterState firstRun matchShape opponentDialogue activeTimelineId approvalRevisionCountMap expeditionTargets rejectedProposalSignatures whatIfTimelines worldReaction backgroundAI publicFinance matchBoard challengeCompletions contentState playedOn'.split(' ');
const print = () => { const { core, keys } = fingerprint(t); return { core, keys: Object.fromEntries(Object.entries(keys).filter(([key]) => !ANEW.includes(key.replace('match.', '')))) }; };

/** Plays until the match is over: `how` = 'adviser' (its button), 'other' (three actions of wages a day). Returns every morning's fingerprint and cash. */
async function playOut(how, last = 99) {
  const mornings = {}, cash = {};
  while (!t.over() && day() < last) {
    await t.settle(20); mornings[day()] = print(); cash[day()] = [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
    for (let n = 0; n < (how === 'adviser' ? 14 : 3); n++) { const move = how === 'adviser' ? t.L().kernelGame.advice() : { t: 'work' }; if (!move) break; await t.act(l => { l.kernelGame.press(move, true); }); await agree(t); }
    assert.ok(await t.endDay(60000), `day ${day()} ends`); await agree(t);
  }
  await t.settle(200); return { mornings, cash, end: print(), scores: atlas.scores() };
}
const differs = (a, b) => [...Object.keys({ ...a.core, ...b.core }).filter(key => JSON.stringify(a.core[key]) !== JSON.stringify(b.core[key])), ...Object.keys({ ...a.keys, ...b.keys }).filter(key => a.keys[key] !== b.keys[key])];
/** Unpacking a morning takes its own time, whatever the test's clock says. */
const until = async done => { for (let k = 0; k < 150 && !done(); k++) { await later(20); await t.settle(20); } assert.ok(done(), 'in time'); await t.settle(60); };
const question = label => [...atlas.root().querySelectorAll('.atlas-questions button')].find(button => tidy(button.textContent) === label);

for (const contested of [false, true]) test(`${contested ? 'Contested' : 'Classic'}: a finished match is played on from an earlier morning`, async () => {
  await toMenu(t); await startOnAtlas(t, { who: contested ? 1 : 2, seed: 4300 + Number(contested), mode: 'ai', settings: { ...QUIET, contestedRules: contested } }); await agree(t);
  const first = await playOut('adviser', 5);
  // While it runs, looking back offers nothing of the kind, and every morning is kept already.
  await t.act(l => l.atlasDesk.back(3)); assert.equal(atlas.root().querySelector('[data-move^="play-on"]'), null); await t.act(l => l.atlasDesk.back(null));
  const rest = await playOut('adviser'), whole = { ...first.mornings, ...rest.mornings }, days = Object.keys(whole).map(Number); assert.ok(t.over()); assert.equal(days.length, 11);
  assert.deepEqual(await kept(), days, 'every morning was kept');
  replayAgrees(t, { ...first.cash, ...rest.cash });
  // The end view: the day it turned, the button, and the bars of the reasons, which still add up to the gap.
  const reason = atlas.text('.atlas-body'), on = atlas.root().querySelector('.atlas-body [data-move^="play-on"]');
  assert.match(reason, /It turned on day \d+: your chance to win was \d+%|It was decided on the last day|never really behind|the favourite from the first morning/); assert.match(tidy(on.textContent), /^Play on from day \d+$/); assert.equal(on.disabled, false);
  const bars = [...atlas.root().querySelectorAll('.atlas-answer .atlas-bars li b')].map(b => (tidy(b.textContent).startsWith('−') ? -1 : 1) * Number(b.textContent.replace(/[^\d]/g, ''))), [you, foe] = rest.scores; assert.equal(bars.reduce((a, b) => a + b, 0), you - foe);
  await click(t, question('What could I have done better?')); assert.match(atlas.text('.atlas-answer'), /Nothing, by the adviser’s own measure\. ?All of your \d+ decisions were what the adviser would have done/);
  const before = past(); assert.ok(before.some(entry => entry.daysPlayed === 11 && entry.playedOn === undefined), 'this one counts');

  // From day 7 once more, with the same moves: the same mornings, the same end.
  await t.act(l => l.atlasDesk.back(7)); const here = atlas.button('play-on:7'); assert.equal(here.getAttribute('aria-label'), 'Play the same match on from the morning of day 7');
  await click(t, here); await until(() => t.L().gameState.gameMode === 'game');
  assert.equal(day(), 7); assert.match(atlas.text('.atlas-day'), /^Day 7/); assert.equal(t.L().gameState.playedOn, 7); assert.deepEqual(differs(print(), whole[7]), [], 'the morning of day 7, exactly');
  assert.ok(t.messages.some(said => said.text === 'Back on the morning of day 7. From here on everything is open again.'), 'and it says so');
  const again = await playOut('adviser'); assert.ok(t.over());
  for (const d of days.filter(d => d > 7)) assert.deepEqual(differs(again.mornings[d], whole[d]), [], `the morning of day ${d}`);
  assert.deepEqual(differs(again.end, rest.end), [], 'and the end'); assert.deepEqual(again.scores, rest.scores);
  assert.match(atlas.text('.atlas-body'), /You played on from day 7, so this match counts in no record\./);

  // And from day 9 another way: from there on it is another match, and its journal holds all of it.
  assert.deepEqual(await kept(), days);
  await t.act(l => l.atlasDesk.back(9)); await click(t, atlas.button('play-on:9')); await until(() => t.L().gameState.gameMode === 'game'); assert.equal(day(), 9);
  const other = await playOut('other'); assert.ok(t.over()); assert.notDeepEqual(other.scores, rest.scores, 'another line'); replayAgrees(t, other.cash);
  const old = new Set(before.map(entry => entry.id)), list = past().filter(entry => !old.has(entry.id)); assert.deepEqual(list.map(entry => entry.playedOn).sort((a, b) => a - b), [7, 9], 'the list of past matches says from which day on');
  assert.deepEqual(t.errors, []);
});

test('what the Co-Pilot plays at the quickest pace is kept as well, and nothing is kept when autosave is off', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 0, seed: 4310, mode: 'ai', settings: QUIET }); await agree(t);
  // It hands back when the chance falls too far: then it is asked again.
  for (let k = 0; k < 400 && day() < 6 && !t.over(); k++) { if (t.myTurn() && t.L().gameState.delegation?.run?.over !== null) await t.act(l => l.atlasDesk.press('pilot:play:4', l.kernelGame.look())); await t.settle(20); await later(2); }
  assert.ok(day() >= 6, `the Co-Pilot has played until day ${day()}`); await t.act(l => { l.atlasDesk.release(); }); await until(() => t.myTurn());
  const mornings = await kept(); for (let d = 1; d < day(); d++) assert.ok(mornings.includes(d), `day ${d} of ${mornings}`);
  await t.act(l => l.setGameSettings(s => ({ ...s, matchRecoveryEnabled: false }))); await t.settle(60); assert.deepEqual(await kept(), [], 'switched off: they are gone');
  await playOut('adviser'); assert.ok(t.over()); assert.deepEqual(await kept(), []); assert.equal(atlas.root().querySelector('[data-move^="play-on"]'), null, 'no button without a morning');
  assert.match(atlas.text('.atlas-body'), /won the match/); assert.deepEqual(t.errors, []);
});
