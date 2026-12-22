// Repair 9: the teammate action the player approves is the one that runs, a rejected one stays rejected that day, and one that cannot run any more is explained instead of swapped.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';

process.env.LIVE_EXTRA = `${process.env.LIVE_EXTRA || ''} updateActorState`; // stands for "something else took the teammate's cash" while the question is open
const { boot } = await import('../../tools/live/boot.mjs');
const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const mate = () => t.L().actorsById.ally_ai;
const myTurn = () => (t.L().gameState.currentActorId ?? 'player') === 'player' && !t.L().gameState.isAiThinking;
const row = name => [...document.querySelectorAll('div.flex.justify-between')].find(d => d.firstElementChild?.textContent === name);
const field = name => row(name)?.lastElementChild.textContent.trim() || null;
const copyOf = a => ({ money: a.money, region: a.currentRegion, goods: [...(a.inventory || [])].sort().join(', '), used: a.actionsUsedThisTurn || 0 });

async function startTeamMatch(seed) {
  if (!t.over()) await t.act(l => l.handleReturnToMenu());
  await t.start({ mode: 'team_human_ai_vs_ai_ai', seed, experience: 'full', settings: { teamCompetitiveAiEnabled: true, aiActionApprovalEnabled: true, aiActionApprovalMode: 'approve_every_action' } });
  await t.waitFor(myTurn); await t.settle(10);
}
/** Ends the player's own turn, then hands every question of that day to `answer`, which presses the buttons. */
async function questionsOfTheDay(answer) {
  const day = t.L().gameState.day, dayIsOver = () => t.over() || (t.L().gameState.day > day && myTurn());
  t.m.flushSync(() => t.L().handleEndTurn({ skipConfirm: true }));
  for (;;) {
    assert.ok(await t.waitFor(() => field('Action:') || dayIsOver()), `day ${day} goes on`);
    await t.settle(10);
    if (!field('Action:')) return;
    const asked = { day, action: field('Action:'), before: copyOf(mate()) }, from = t.messages.length;
    await answer(asked);
    await t.waitFor(() => field('Action:') || dayIsOver()); await t.settle(10);
    asked.after = copyOf(mate());
    asked.news = t.messages.slice(from).map(m => m.text).filter(x => x.includes('Ally'));
    await asked.check?.();
  }
}
/** Types a number into the edit box of the question. */
async function type(label, value) {
  const input = row(label)?.querySelector('input'); assert.ok(input, `the question has the box "${label}"`);
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, String(value));
  t.m.flushSync(() => input.dispatchEvent(new window.Event('input', { bubbles: true }))); await t.settle(6);
}
/** True when the news or the teammate's own state show the action that was named. */
function wasDone({ action, before, after: now, news }) {
  const thing = action.replace(/^(Attempt|Sell|Craft|Travel to) /, '');
  if (action.startsWith('Travel to')) return t.g.REGIONS[now.region]?.name === thing;
  if (action.startsWith('Buy materials')) return now.money < before.money && now.goods !== before.goods;
  return news.some(x => x.includes(thing));
}

test('every approved action is the one that runs', async () => {
  await startTeamMatch(4242);
  const wrong = []; let approved = 0;
  while (!t.over() && t.L().gameState.day < 7) await questionsOfTheDay(async q => {
    approved++; await t.press(/^Approve$/);
    q.check = () => { if (!wasDone(q)) wrong.push({ day: q.day, approved: q.action, happened: q.news.slice(0, 2) }); };
  });
  assert.ok(approved >= 12, `enough was approved (${approved})`);
  assert.deepEqual(wrong, [], `${wrong.length} of ${approved} approvals ran something else`);
});

test('a rejected proposal is not made again on the same day', async () => {
  await startTeamMatch(4242);
  const again = []; let rejected = 0;
  while (!t.over() && t.L().gameState.day < 5) {
    const no = new Set(); let n = 0;
    await questionsOfTheDay(async q => {
      if (no.has(q.action)) again.push(`day ${q.day}: ${q.action}`);
      if (++n % 3) { await t.press(/^Approve$/); return; }
      rejected++; no.add(q.action); await t.press(/^Reject$/);
    });
  }
  assert.ok(rejected >= 3, `enough was rejected (${rejected})`);
  assert.deepEqual(again, [], 'rejected and asked again');
});

test('an approved action that cannot run any more is explained, nothing runs in its place, and the player is asked again', async () => {
  await startTeamMatch(4242);
  let tried = 0, askedAgain = 0, waiting = null;
  while (!t.over() && t.L().gameState.day < 5) await questionsOfTheDay(async q => {
    if (waiting) { askedAgain++; assert.notEqual(q.action, waiting); waiting = null; }
    if (!q.action.startsWith('Attempt') || tried > 2) { await t.press(/^Approve$/); return; }
    tried++;
    await t.act(l => l.updateActorState('ally_ai', a => ({ ...a, money: 60 })));
    q.before = copyOf(mate()); await t.press(/^Approve$/); waiting = q.action;
    q.check = () => {
      assert.ok(q.news.some(x => /could not do what you approved/.test(x) && /needs \$\d+ and only \$60 is left/.test(x)), `it says why (${JSON.stringify(q.news.slice(0, 3))})`);
      assert.deepEqual({ ...q.after, used: 0 }, { ...q.before, used: 0 }, 'nothing else was done');
      if (!field('Action:')) waiting = null; // no other proposal was left: the teammate's turn ended
    };
  });
  assert.ok(tried >= 1 && askedAgain >= 1, `it happened ${tried} times, and ${askedAgain} times another question followed`);
});

test('a lowered wager is the wager, and "pay at most" is a limit', async () => {
  await startTeamMatch(4242);
  let wagers = 0, limits = 0;
  while (!t.over() && t.L().gameState.day < 4) await questionsOfTheDay(async q => {
    if (q.action.startsWith('Attempt')) {
      wagers++; await type('Edit wager to:', 70); await t.press(/^Approve Lower Wager$/);
      q.check = () => assert.ok(wasDone(q) && (q.after.money === q.before.money - 70 || q.news.some(x => /won \$/.test(x))), `${q.action} for $70: ${JSON.stringify(q.news)}`);
    } else if (q.action.startsWith('Buy materials') && !limits) {
      limits++;
      const price = Number(field('Cost:').replace(/\D/g, '')); assert.ok(price > 0, 'the question shows what the purchase costs');
      await type('Pay at most:', price - 1); await t.press(/^Edit & Approve$/);
      q.check = () => { assert.equal(q.after.goods, q.before.goods, 'nothing was bought above the limit'); assert.ok(q.news.some(x => /costs \$\d+ now and you allowed \$\d+/.test(x)), JSON.stringify(q.news)); };
    } else await t.press(/^Approve$/);
  });
  assert.ok(wagers >= 2 && limits === 1, `${wagers} wagers and ${limits} limit`);
});

test('a save made while a question is open asks it again, and not the one that was rejected', async () => {
  await startTeamMatch(4242);
  t.m.flushSync(() => t.L().handleEndTurn({ skipConfirm: true }));
  const question = async () => { await t.waitFor(() => field('Action:') || myTurn(), 8000); await t.settle(10); return field('Action:'); };
  while (!(await question()).startsWith('Attempt')) await t.press(/^Approve$/);
  const rejected = await question(); await t.press(/^Reject$/);
  const open = await question(), before = copyOf(mate());
  const save = JSON.parse(JSON.stringify(t.L().buildSaveData('a question is open')));
  await t.act(l => l.applyLoadedState(save, {}));
  assert.equal(await question(), open, 'the open question is asked again'); assert.notEqual(open, rejected);
  assert.deepEqual(copyOf(mate()), before, 'nothing ran in the meantime');
  await t.press(/^Approve$/); await t.waitFor(myTurn, 8000);
  assert.equal(t.L().gameState.day, 2, 'the match goes on');
  assert.deepEqual(t.errors, []);
});
