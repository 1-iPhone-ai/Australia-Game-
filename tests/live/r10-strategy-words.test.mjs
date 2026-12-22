// Row 10: "hold Queensland and avoid Tasmania" was stored as "control Queensland and control Tasmania": the reader knew no word for leaving a region
// out, so every region that was named became a target. Each sentence here is typed into the game's own field and the stored strategy is read back.
//   GAME_FILE="<game .tsx>" node --test tests/live/r10-strategy-words.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ask } from './ask.mjs';
process.env.LIVE_EXTRA = 'updateActorState giContextRef';
const { boot } = await import('../../tools/live/boot.mjs');
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const t = await boot({ file: process.env.GAME_FILE });
const active = () => t.L().gameState.gi3Strategy?.active;
/** The stored goals in order, and after "|" the regions left out. */
const stored = () => {
  const c = active(); if (!c) return 'nothing';
  const goals = c.goals.filter(x => x.status !== 'removed').map(x => (x.type === 'reach_cash' ? `$${x.amount}` : `${x.type.replace('_region', '')} ${x.regionId || x.count}`));
  return [goals.join(', '), [...(c.constraints.deprioritizedRegions || [])].sort().join(' ')].filter(Boolean).join(' | ');
};
let turn = 500, fresh;
/** The player holds Queensland and New South Wales, has no strategy and has said nothing yet; the rival is far away and poor, so no region is in danger. */
async function scene({ older = false } = {}) {
  if (!t.over()) await t.act(l => l.handleReturnToMenu());
  await t.start({ seed: 4242, settings: { winCondition: 'regions', totalDays: 40 } });
  await t.act(l => {
    l.dispatchGameState({ type: 'LOAD_STATE', payload: { regionDeposits: { QLD: { player: 700 }, NSW: { player: 700 } }, day: 5, turnCounter: (turn += 2), ...(older ? { rulesVersion: 1010 } : {}) } });
    l.updateActorState('ai', p => ({ ...p, currentRegion: 'WA', money: 100 }));
  }, 40);
  fresh = JSON.stringify(t.L().giContextRef.current);
}
async function forget() {
  t.L().giContextRef.current = { ...JSON.parse(fresh), exchanges: t.L().giContextRef.current.exchanges };
  await t.act(l => l.dispatchGameState({ type: 'LOAD_STATE', payload: { gi3Strategy: undefined } }));
}
/** Types the sentence, presses the button under the preview if there is one, and returns the answer. */
async function say(sentence) {
  const a = await ask(t, sentence), button = a.buttons.find(b => /^(Activate Strategy|Apply Changes)$/.test(b));
  if (button) { await t.press(button, { scope: a.card }); await t.settle(10); }
  return a;
}

const SENTENCES = [
  // avoid, and the other ways to say it
  ['hold Queensland and avoid Tasmania', 'protect QLD | TAS'],
  ['hold QLD and avoid TAS', 'protect QLD | TAS'],
  ['avoid Tasmania and hold Queensland', 'protect QLD | TAS'],
  ['keep Queensland and stay out of Tasmania', 'protect QLD | TAS'],
  ['defend Queensland, stay away from Tasmania', 'protect QLD | TAS'],
  ['hold Queensland, steer clear of Tasmania', 'protect QLD | TAS'],
  ['keep out of Tasmania and hold Queensland', 'protect QLD | TAS'],
  ["hold Queensland but don't go to Tasmania", 'protect QLD | TAS'],
  ['never go to Tasmania, just hold Queensland', 'protect QLD | TAS'],
  ['protect Queensland and forget Tasmania', 'protect QLD | TAS'],
  ['protect Queensland and drop Tasmania', 'protect QLD | TAS'],
  ['defend Queensland and ignore Tasmania', 'protect QLD | TAS'],
  ['skip Tasmania and take Victoria', 'control VIC | TAS'],
  ['protect Queensland, leave Tasmania alone', 'protect QLD | TAS'],
  ['hold Queensland, no Tasmania', 'protect QLD | TAS'],
  // several regions, cities, short names
  ['hold Queensland and New South Wales and avoid Tasmania and Victoria', 'protect QLD, protect NSW | TAS VIC'],
  ['avoid Tasmania and Victoria, hold Queensland', 'protect QLD | TAS VIC'],
  ['hold Queensland, avoid Tasmania, Victoria and South Australia', 'protect QLD | SA TAS VIC'],
  ['keep my regions safe and avoid Tasmania', 'protect QLD, protect NSW | TAS'],
  ['hold Brisbane and avoid Hobart', 'protect QLD | TAS'],
  ['hold Sydney and stay out of Melbourne', 'protect NSW | VIC'],
  ['take Victoria and SA, avoid WA', 'control VIC, control SA | WA'],
  ['hold qld and avoid nt', 'protect QLD | NT'],
  // not X but Y, only X, instead of
  ['take Victoria, not Tasmania', 'control VIC | TAS'],
  ['go for Victoria but not Tasmania', 'control VIC | TAS'],
  ['my plan is not Tasmania but Victoria', 'control VIC | TAS'],
  ['my plan is to hold only Queensland', 'protect QLD'],
  ["let's focus only on Victoria", 'control VIC'],
  ['my strategy is to take Victoria instead of Tasmania', 'control VIC | TAS'],
  ['I want to take Victoria rather than Tasmania', 'control VIC | TAS'],
  // then, after, before
  ['hold Queensland, then take Victoria', 'protect QLD, control VIC'],
  ['take Victoria after South Australia', 'control SA, control VIC'],
  ['take South Australia before Victoria', 'control SA, control VIC'],
  ['before Victoria, take South Australia', 'control SA, control VIC'],
  ['after South Australia, take Victoria', 'control SA, control VIC'],
  ['take Victoria first, then South Australia, but avoid Tasmania', 'control VIC, control SA | TAS'],
  // an avoid turned round, and one that is not about a region
  ["hold Queensland, don't avoid Tasmania", 'protect QLD'],
  ['hold Queensland and avoid losing New South Wales', 'protect QLD, protect NSW'],
  ["don't lose Queensland, avoid Tasmania", 'protect QLD | TAS'],
  ['my plan is to hold Queensland and avoid debt', 'protect QLD'],
  ['avoid loans, hold Queensland, then take Victoria', 'protect QLD, control VIC'],
  ['hold Queensland, avoid Tasmania and reach $9000', 'protect QLD, $9000 | TAS'],
  ['avoid Tasmania because the rival is there, and take Victoria', 'control VIC | TAS'],
  ['my plan is to avoid Tasmania and Victoria until I hold South Australia', 'control SA | TAS VIC'],
];

test(`${SENTENCES.length} sentences typed into the real field are stored as they were said`, async () => {
  await scene();
  const wrong = [];
  for (const [sentence, want] of SENTENCES) { await forget(); await say(sentence); if (stored() !== want) wrong.push(`${sentence} -> ${stored()} (said: ${want})`); }
  t.log(`${SENTENCES.length - wrong.length} of ${SENTENCES.length} sentences stored as said`);
  assert.deepEqual(wrong, []);
});

test('the strategy is shown back as it is stored, and it goes on for as long as the region is held', async () => {
  await scene();
  const preview = await say('hold Queensland and avoid Tasmania');
  assert.match(preview.text, /Mission: Protect Queensland\..*1\. Protect Queensland \(primary\)\..*Leaving alone: Tasmania\./); assert.ok(!/Expand into Tasmania/.test(preview.text), preview.text);
  const panel = () => t.text('[data-testid="gi3-command-center"]');
  assert.match(panel(), /Protect Queensland, leaving Tasmania alone\./);
  assert.match((await ask(t, 'What is my plan?')).text, /Current phase 1 of 1: Protect Queensland/);
  const status = [active().status];
  for (let day = 0; day < 2; day++) { await t.act(l => l.updateActorState('ai', p => ({ ...p, currentRegion: 'WA', money: 100 }))); await t.endDay(); status.push(active().status); }
  assert.deepEqual(status, ['active', 'active', 'active'], 'holding a region has no finish line');
  assert.equal(stored(), 'protect QLD | TAS'); assert.match(panel(), /Hold Queensland/); assert.ok(!/Tasmania(?! alone)/.test(panel()), panel());
  await scene({ older: true }); await say('my plan is to protect Queensland');
  await t.settle(30); assert.equal(active().status, 'achieved', 'a match from before 11.1 keeps its rule: its phase gives the teammates their orders');
});

test('an active strategy is changed by what is said, and a question changes nothing', async () => {
  await scene();
  const plan = 'my plan is to protect Queensland, then take Victoria, then take South Australia';
  for (const [sentence, want] of [
    ['avoid Victoria', 'protect QLD, control SA | VIC'], ['forget Victoria', 'protect QLD, control SA | VIC'], ["don't go to Victoria", 'protect QLD, control SA | VIC'],
    ['stop protecting Queensland', 'control VIC, control SA | QLD'], ['actually only Victoria', 'control VIC'], ['actually take Tasmania instead of Victoria', 'protect QLD, control TAS, control SA | VIC'],
    ['Will the rival take Queensland?', 'protect QLD, control VIC, control SA'], ['What does Victoria need?', 'protect QLD, control VIC, control SA'],
  ]) { await forget(); await say(plan); await say(sentence); assert.equal(stored(), want, sentence); }
  await forget(); await say('hold Queensland and avoid Tasmania'); assert.equal(stored(), 'protect QLD | TAS');
  assert.match((await say("don't avoid Tasmania anymore")).text, /Tasmania is no longer left alone/); assert.equal(stored(), 'protect QLD');
});

test('only leaving a region out is no strategy yet: the game says what is missing, with an example it understands', async () => {
  await scene();
  const a = await say('avoid Tasmania');
  const example = /Leaving Tasmania alone needs a goal beside it\. Try something like “([^”]+)”/.exec(a.text);
  assert.ok(example, a.text); assert.equal(stored(), 'nothing');
  await say(example[1]); assert.equal(stored(), '$15000 | TAS');
});

test('the Modify button under a preview is answered', async () => {
  await scene();
  const a = await ask(t, 'my plan is to protect Queensland, then take Victoria');
  const top = () => document.querySelector('#v9-intel-ask article'), before = top();
  await t.press(/^Modify$/, { scope: a.card }); await t.waitFor(() => top() !== before && !/Thinking/.test(t.text('#v9-intel-ask')), 5000); await t.settle(20);
  const answer = top().textContent.replace(/\s+/g, ' ');
  assert.ok(!/cannot answer that from this drawer/.test(answer), answer); assert.match(answer, /Just tell me what to change, for example/);
});
