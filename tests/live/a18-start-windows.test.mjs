// The start page's own windows: a kept match is dealt again exactly, "New match" keeps the chosen rival, and the campaign leads from chapter to chapter.
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
process.env.LIVE_EXTRA = 'setupDesk';
const { boot } = await import('../../tools/live/boot.mjs'), { agree, click, tidy, toMenu } = await import('./atlas.mjs');

const t = await boot({ clock: 'virtual', atlas: true }); after(() => t.unmount());
const at = selector => document.querySelector(selector), win = name => at(`[data-testid="atlas-${name}"]`), said = name => tidy(win(name)?.textContent), row = key => at(`.atlas-menu-card [data-move="menu:${key}"]`), press = (name, key) => { const button = win(name).querySelector(`[data-move="${key}"]`); assert.ok(button, `${name} has ${key}: ${said(name)}`); return click(t, button, 40); };
const menu = async key => { await click(t, at('.atlas-setup .atlas-menu'), 20); assert.ok(row(key), `the menu has ${key}`); const text = tidy(row(key).textContent); await click(t, row(key), 40); return text; };
const running = () => t.waitFor(() => t.L().gameState.gameMode === 'game' && t.myTurn(), 20000), dealt = () => { const l = t.L(); return { seed: l.gameState.matchSeed, you: l.player.character.name, rival: l.aiPlayer.character.name, level: l.gameState.aiDifficulty, rules: l.gameState.rulesVersion, prices: l.gameState.resourcePrices, weather: l.gameState.weather, mode: l.gameState.selectedMode }; };
const toTheEnd = async () => { for (let n = 0; n < 6 && !t.over(); n++) assert.ok(await t.endDay(60000), 'the day ends'); assert.ok(t.over(), 'the match is over'); await t.settle(60); };

test('a match started at the setup is kept, dealt again exactly, and a new one keeps the chosen rival', async () => {
  await toMenu(t); await t.act(l => l.setGameSettings(prev => ({ ...prev, matchJournalEnabled: true, rivalryCampaignEnabled: true, totalDays: 4 })), 40);
  assert.match(await menu('past'), /^Past matches/); assert.match(said('past-matches'), /Finish a match and its result stands here/); assert.match(said('past-matches'), /Match of the day/); await click(t, win('past-matches').querySelector('[aria-label^="Close"]'), 20); assert.equal(win('past-matches'), null);
  await t.act(l => l.setupDesk.change({ who: 2, rival: 3, level: 'easy', deal: '4242' }), 20); await click(t, at('.atlas-setup [data-move="start"]'), 60); await agree(t); assert.ok(await running());
  const first = dealt(); assert.equal(first.seed, 4242); assert.equal(first.you, 'Explorer'); assert.equal(first.rival, 'Scientist'); assert.equal(first.level, 'easy'); await toTheEnd();
  const again = at('.atlas [data-move="new-match"]'); assert.equal(tidy(again.textContent), 'New match'); await click(t, again, 60); await agree(t); assert.ok(await running()); assert.equal(dealt().rival, 'Scientist', '"New match" keeps the rival that was chosen'); assert.notEqual(dealt().seed, 4242);
  await toMenu(t); await menu('past'); const text = said('past-matches'); assert.match(text, /Against the Scientist, easy, as the Explorer\. 3 days\. Today\. Match number 4242\./); assert.match(text, /^Past matches.*1 (win|loss)/); await press('past-matches', 'again:1'); await agree(t); assert.ok(await running());
  assert.equal(win('past-matches'), null); assert.deepEqual(dealt(), first, 'the same match once more'); assert.deepEqual(t.errors, []);
});

test('the campaign goes from chapter to chapter, on the map and back', async () => {
  await toMenu(t); assert.match(await menu('campaign'), /^Campaign ?8 matches in a row$/); await press('campaign', 'campaign:new'); assert.match(said('campaign'), /Chapter 1 of 8Chapter 1 is ready\./); assert.equal(document.activeElement.getAttribute('data-move'), 'campaign:go', 'the keyboard is at the next step'); await press('campaign', 'campaign:go'); await agree(t); assert.ok(await running());
  assert.equal(win('campaign'), null); const { mode, rules, level } = dealt(); assert.deepEqual([mode, rules, level], ['ai', t.m.__all.V120_RULES_VERSION, 'medium']); await toTheEnd();
  const on = at('.atlas [data-move="new-match"]'); assert.equal(tidy(on.textContent), 'On with the campaign'); assert.match(tidy(on.closest('.atlas-sheet, .atlas-pad, .atlas-panel')?.textContent), /Chapter 1 of 8 of your campaign\. The result is kept\./); await click(t, on, 60);
  assert.ok(at('.atlas-setup')); assert.match(said('campaign'), /Chapter 1: (won|lost), \$[\d,]+ to \$[\d,]+\./); await press('campaign', 'campaign:go'); assert.match(said('campaign'), /Chapter 2 of 8Chapter 2 is ready\./); assert.ok(win('campaign').querySelector('[data-move="campaign:go"]'));
  await press('campaign', 'campaign:new'); assert.match(tidy(at('[data-testid="atlas-question"]').textContent), /This replaces the one that has come to chapter 2 of 8, with its results\./); await click(t, at('[data-testid="atlas-question"] [data-move="cancel"]'), 20); assert.match(said('campaign'), /Chapter 2 of 8/);
  await click(t, win('campaign').querySelector('[aria-label^="Close"]'), 20); assert.equal(document.querySelectorAll('[role=dialog],[role=alertdialog]').length, 0); assert.equal(at('[data-testid="game-notices"] p')?.textContent ?? '', '', 'no loose message is left over');
  await menu('past'); assert.match(said('past-matches'), /a chapter of the campaign, medium/); await press('past-matches', 'clear'); await agree(t); await t.settle(20); assert.match(said('past-matches'), /Finish a match and its result stands here/); assert.deepEqual(t.errors, []);
});
