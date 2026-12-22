// Row 6: "Victoria could change hands on the rival's next turn" was wrong 208 times out of 214: it only asked whether the rival had the cash.
// The rival takes a region only when the match goal is regions, it stands there and it keeps its $600. Every adviser must say what then happens.
//   GAME_FILE="<game .tsx>" node --test tests/live/r06-region-alarm.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ask } from './ask.mjs';
process.env.LIVE_EXTRA = 'updateActorState';
const { boot } = await import('../../tools/live/boot.mjs');
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const t = await boot({ file: process.env.GAME_FILE }), g = t.g;
const holder = code => g.getRegionControlSnapshot(t.L().gameState.regionDeposits[code] || {}).controllerId;
const WILL = 'Will the rival take Victoria?', WORRY = 'What are you worried about?', PROBLEM = "What's my biggest problem?";
let turn = 400;
/** The player holds Victoria for $700 (the rival needs $701); the rivals stand where the test says, with that cash. */
async function scene({ goal, at, cash = 6000, mode = 'ai', settings = {}, older = false }) {
  if (!t.over()) await t.act(l => l.handleReturnToMenu());
  await t.start({ mode, seed: 4242, settings: { winCondition: goal, totalDays: 40, fogOfWarEnabled: false, ...settings } }); // settings stay from match to match
  const team = mode !== 'ai', rivals = team ? t.L().teamsById.team_opponent.actorIds : ['ai'], spots = [].concat(at);
  await t.act(l => {
    l.dispatchGameState({ type: 'LOAD_STATE', payload: { regionDeposits: { VIC: { [team ? 'team_player' : 'player']: 700 } }, day: 5, turnCounter: (turn += 2), ...(older ? { rulesVersion: 1010 } : {}) } });
    rivals.forEach((id, i) => l.updateActorState(id, p => ({ ...p, currentRegion: spots[i], money: cash })));
    l.updateActorState('player', p => ({ ...p, money: 5000 }));
  }, 60);
  return rivals.map(id => t.L().actorsById[id].name);
}
/** What the PLAY tab warns about (Ask leaves the Intelligence tab open, so it is opened first). */
const playScreen = async () => { await t.press(/PLAY$/); await t.settle(20); assert.ok(/Current focus/.test(t.text()), 'the PLAY tab is open'); return (t.text().match(/could change hands on [^.]*/) || [null])[0]; };
const defends = a => a.buttons.filter(b => /^defend /i.test(b));

test('money goal: the rival stands there with the cash, and nobody raises an alarm, because it does not come', async () => {
  await scene({ goal: 'money', at: 'VIC' });
  assert.equal(await playScreen(), null, 'the PLAY screen');
  const will = await ask(t, WILL); assert.match(will.text, /Victoria is not at risk: rivals do not go after it in this match/); assert.deepEqual(defends(will), []);
  assert.match((await ask(t, WORRY)).text, /No active threats/);
  const problem = await ask(t, PROBLEM); assert.ok(!/Victoria/.test(problem.text.replace(PROBLEM, '')), problem.text.slice(0, 400));
  await t.endDay(); assert.equal(holder('VIC'), 'player', 'and indeed the rival left it alone');
});

test('money goal: a strategy to protect the region is not held up by that alarm', async () => {
  await scene({ goal: 'money', at: 'VIC' });
  const a = await ask(t, 'My strategy is to protect Victoria and then reach 9000 dollars'); await t.press(/^Activate Strategy/, { scope: a.card }); await t.settle(40);
  const status = (await ask(t, 'Am I on track?')).text;
  assert.match(status, /VIC: held and stable/); assert.match(status, /Current phase 2 of 2: Reach \$9,000/); assert.ok(!/Reinforce VIC/.test(status), status.slice(0, 500));
});

test('regions goal: the rival stands there with the cash: every adviser warns, and it comes', async () => {
  await scene({ goal: 'regions', at: 'VIC' });
  const says = /Victoria could change hands on Scientist AI's next turn: Scientist AI is there with \$6,000 and needs \$701 to take it/;
  assert.match(String(await playScreen()), /could change hands on Scientist AI's next turn/);
  const will = await ask(t, WILL); assert.match(will.text, says); assert.equal(defends(will).length, 1, 'and the answer offers the defence');
  assert.match((await ask(t, PROBLEM)).text, says);
  assert.match((await ask(t, WORRY)).text, /Victoria could change hands on Scientist AI's next turn\. Evidence: Scientist AI is in Victoria with \$6,000/);
  await t.endDay(); assert.equal(holder('VIC'), 'ai', 'and indeed the rival took it');
});

test('regions goal: a rival in another state has to travel first: that is said, without an alarm', async () => {
  await scene({ goal: 'regions', at: 'WA' });
  assert.equal(await playScreen(), null, 'the PLAY screen');
  const will = await ask(t, WILL); assert.match(will.text, /Victoria is unlikely to change hands next turn: Scientist AI is in Western Australia, so it has to travel first/); assert.deepEqual(defends(will), []);
  assert.ok(!/Main problem ?Victoria/.test((await ask(t, PROBLEM)).text));
  await t.endDay(); assert.equal(holder('VIC'), 'player', 'and indeed Victoria is still held');
});

test('regions goal: a rival that could pay but would fall below its $600 has to earn first', async () => {
  await scene({ goal: 'regions', at: 'VIC', cash: 900 });
  assert.equal(await playScreen(), null, 'the PLAY screen');
  assert.match((await ask(t, WILL)).text, /Victoria could change hands soon: Scientist AI is there with \$900, enough for the \$701 it costs, but it keeps \$600 back and has to earn first/);
});

test('fog of war: what is hidden is called unknown, not guessed and not given away', async () => {
  await scene({ goal: 'regions', at: 'VIC', cash: 6123, settings: { fogOfWarEnabled: true } });
  const will = await ask(t, WILL);
  assert.match(will.text, /It is unknown whether Victoria could change hands next turn: Scientist AI's cash and position are hidden, and taking it costs \$701/);
  assert.ok(!/6,123/.test(will.text)); assert.deepEqual(defends(will), []); assert.equal(await playScreen(), null, 'the PLAY screen');
  await scene({ goal: 'money', at: 'VIC', cash: 6123, settings: { fogOfWarEnabled: true } });
  assert.match((await ask(t, WILL)).text, /Victoria is not at risk/, 'the goal of the match is no secret');
});

test('team match: the rival that stands there is the one named; two rivals elsewhere are no alarm; a money goal is none either', async () => {
  const mode = 'team_human_ai_vs_ai_ai';
  const [, second] = await scene({ mode, goal: 'regions', at: ['WA', 'VIC'] });
  assert.match(String(await playScreen()), new RegExp(`on ${second}'s next turn`)); assert.match((await ask(t, WILL)).text, new RegExp(`${second} is there with \\$6,000 and needs \\$701`));
  await t.press(/LAB$/i); await t.settle(40); assert.match(t.text(), new RegExp(`Threats: VIC could change hands on ${second}'s next turn`), 'Team Intelligence says the same');
  await scene({ mode, goal: 'regions', at: ['WA', 'NSW'] });
  assert.equal(await playScreen(), null, 'the PLAY screen'); assert.match((await ask(t, WILL)).text, /has to travel first/);
  await scene({ mode, goal: 'money', at: ['VIC', 'VIC'] });
  assert.equal(await playScreen(), null, 'the PLAY screen'); assert.match((await ask(t, WILL)).text, /not at risk/);
  await t.press(/LAB$/i); await t.settle(40); assert.match(t.text(), /Threats: none(?! •)/);
});

test('a match from before 11.1: the words are right, and what the advice steers stays as it was', async () => {
  const steering = () => { const h = t.L().gameState.backgroundAI.coPilotHandoffPackage; return { moves: h.recommendedSequence.map(m => m.actionType), region: h.focusRegion, phase: t.L().gameState.gi3Strategy.active.phaseIndex }; };
  const plan = async older => { await scene({ goal: 'money', at: 'VIC', older }); assert.equal(await playScreen(), null, 'the PLAY screen'); assert.match((await ask(t, WILL)).text, /not at risk/); const a = await ask(t, 'My strategy is to protect Victoria and then reach 9000 dollars'); await t.press(/^Activate Strategy/, { scope: a.card }); await t.settle(40); };
  await plan(true);
  assert.equal(steering().phase, 0, 'an older match keeps its phase');
  await plan(false); assert.equal(steering().phase, 1, 'a new match moves on to earning');
  assert.deepEqual(t.errors, []);
});
