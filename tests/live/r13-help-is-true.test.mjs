// Repair 13: help, tips and feature cards that promised what the game does not do (a seasonal weather forecast, career experience, a rival
// whose details are hidden). Every sentence is held against the running game, so a rule that changes later fails here as well.
//   GAME_FILE="<game .tsx>" node --test tests/live/r13-help-is-true.test.mjs
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { currentGameFile } from '../../tools/current-file.mjs';
import { boot } from '../../tools/live/boot.mjs';

const FILE = process.env.GAME_FILE || currentGameFile();
const t = await boot({ file: FILE }); const { g } = t;
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const entry = id => g.MECHANICS_DIRECTORY_ENTRIES.find(e => e.id === id).body;
const card = id => g.V114_CARDS.find(c => c.id === id).sentence;
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
async function start(settings = {}) {
  if (t.L().gameState.gameMode !== 'menu') { await t.act(l => l.handleReturnToMenu()); await t.settle(15); }
  await t.start({ seed: 4242, experience: 'full', settings }); await t.settle(12);
}

test('nothing promises a weather forecast', () => {
  assert.equal(readFileSync(FILE, 'utf8').split('seasonal weather forecasts').length - 1, 0, 'times the game promises "seasonal weather forecasts"');
});

test('numbers in the texts are the numbers in the game', () => {
  const written = g.EXPANDED_CHALLENGES.length, offshore = Object.keys(g.EXTERNAL_TERRITORIES).length;
  assert.match(card('more_challenges'), new RegExp(`\\b${written}\\b`));
  assert.match(g.SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === 'expandedChallengeContentEnabled').description, new RegExp(`\\b${written}\\b`));
  assert.match(card('external_territories'), new RegExp(`\\b${WORDS[offshore]}\\b`));
  const text = g.SETTINGS_HUB_FIELD_META.externalTerritoriesEnabled.description;
  assert.match(text, new RegExp(`\\b${offshore}\\b`)); assert.match(text, /Lord Howe Island/, 'the list names every place');
});

test('what the money goal counts', () => {
  assert.equal(g.soloMoneyMetricValue({ money: 1000, loans: [{ amount: 625 }] }, false), 375, 'a loan still owed is taken off');
  const text = g.WIN_METRIC_PROFILES.money.description;
  assert.doesNotMatch(text, /raw cash only/); assert.match(text, /loans/);
  assert.match(entry('win'), /most challenge points/, 'the fourth goal is named as well');
});

test('what a won challenge pays, and that it comes back every season', async () => {
  assert.equal(g.v101ChallengePayoutFactor(0.5), 1); assert.ok(Math.abs(g.v101ChallengePayoutFactor(0.85) - 0.5) < 0.05, 'about half at 85% odds');
  await start(); let won = null;
  for (let day = 1; day <= 6 && !won; day++) {
    for (const c of t.challenges()) { if (!t.myTurn() || won) break; await t.act(l => l.takeChallenge(c, 50), 12); if (t.L().player.completedThisSeason.includes(c.name)) won = c.name; }
    if (!won) await t.endDay();
  }
  assert.ok(won, 'one challenge was won');
  while (t.L().gameState.day < 8) assert.ok(await t.endDay(), 'the day ends');
  assert.ok(!t.L().player.completedThisSeason.includes(won), 'a new season opens it again');
  assert.match(entry('challenges'), /less when the odds favour you.*50%.*half at 85%/); assert.match(entry('challenges'), /once per season/); assert.doesNotMatch(entry('challenges'), /once per match/);
});

test('what buying on the market costs', () => {
  const list = g.getResourceMarketPrice('Wine'), quote = g.v101QuoteMarketPurchase({ resource: 'Wine', region: 'NSW', quantity: 3, listPrice: list, tariffRate: 0.1, pressureUnits: 0 });
  assert.ok(quote.first > list && quote.last > quote.first, 'dearer than the list price, and dearer with every unit');
  assert.doesNotMatch(entry('resources'), /costs the base price/); assert.match(entry('resources'), /tariff/); assert.match(entry('resources'), /for every unit/);
});

test('Save / Load is where the help says it is', async () => {
  await start();
  assert.ok(t.buttons(/Save \/ Load/).length > 0, 'it stands on the PLAY screen with the More menu closed');
  await t.press(/More/, { scope: document.querySelector('#v9-all-actions-bar').nextElementSibling });
  const menu = [...document.querySelectorAll('div')].find(d => d.textContent.trim() === 'More · Build & Compete').parentElement;
  assert.equal(t.buttons(/Save \/ Load/, menu).length, 0, 'the More menu has no Save / Load');
  for (const text of [entry('saving'), ...g.v101HowToPlayLines({ autosaveOn: true }), ...g.v101HowToPlayLines({ autosaveOn: false })]) assert.doesNotMatch(text, /More menu/);
});

test('the cards of switches that change nothing say so', async () => {
  // career: a whole season with the switch on adds nothing to the career
  await start({ careerProgressionEnabled: true, achievementsEnabled: true, aiRivalryEnabled: true, fogOfWarEnabled: true, campaignModeEnabled: true, campaignEngineEnabled: true });
  const career = () => JSON.stringify(t.L().gameState.careerProfile ?? null), before = career();
  // campaign: everything the first chapter asks for is there, and still it is the first chapter
  await t.act(l => l.dispatchPlayer({ type: 'UPDATE_MONEY', payload: 60000 }), 8);
  await t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { visitedRegions: ['NSW', 'VIC', 'QLD', 'SA'] } }), 8);
  for (const c of t.challenges().slice(0, 2)) await t.act(l => l.takeChallenge(c, 50), 12);
  await t.endDay(); await t.endDay();
  assert.equal(career(), before, 'nothing was added to the career'); assert.equal(t.L().gameState.campaignState?.chapterIndex ?? 0, 0, 'the campaign stays in chapter one');
  const cash = t.L().aiPlayer.money.toLocaleString('en-AU'); assert.ok(t.text().includes(`$${cash}`), 'the rival\'s cash is on the PLAY screen with fog of war on');
  assert.doesNotMatch(card('career'), /You earn experience/); assert.match(card('career'), /nothing you do in a match adds/);
  assert.doesNotMatch(card('campaign_mode'), /five-chapter/); assert.match(card('campaign_mode'), /first chapter/);
  assert.doesNotMatch(card('fog_of_war'), /^Hides/); assert.match(card('fog_of_war'), /PLAY screen hides nothing/);
  assert.match(card('ai_rivalry'), /Nothing in a match uses this switch/);
});

test('Adaptive AI: a one-on-one rival plays the same moves with it on and with it off', async () => {
  const moves = async on => {
    await start({ careerProgressionEnabled: false, achievementsEnabled: false, aiRivalryEnabled: false, fogOfWarEnabled: false, campaignModeEnabled: false, campaignEngineEnabled: false, adaptiveAiEnabled: on });
    const from = t.messages.length; await t.act(l => l.dispatchPlayer({ type: 'UPDATE_MONEY', payload: 25000 }), 8);
    for (let d = 0; d < 6; d++) await t.endDay();
    return t.messages.slice(from).filter(m => m.type === 'ai').map(m => m.text);
  };
  const off = await moves(false), on = await moves(true);
  assert.ok(off.length > 10); assert.deepEqual(on, off);
  assert.match(card('adaptive_ai'), /In Team Mode/); assert.match(card('ai_memory'), /In Team Mode/);
  assert.ok(g.AI_MOOD_STATES.confident.tauntChance > g.AI_MOOD_STATES.desperate.tauntChance, 'it talks most when it is ahead'); assert.doesNotMatch(card('rival_taunts'), /catch up/);
});

test('sabotage is not said to backfire', () => assert.doesNotMatch(g.FIRST_RUN_EXPLANATIONS.sabotage, /backfire/));

test('the settings say whom the catch-up help is for, and call the game by its own name', async () => {
  await start({ adaptiveAiEnabled: true });
  const behind = { money: 1000, inventory: [], loans: [] }, ahead = { money: 9000, inventory: [], loans: [] }, help = { adaptiveAiRubberBanding: true };
  assert.deepEqual([g.v99HumanSellHandicap({ selectedMode: 'ai' }, behind, ahead, help).isUnderdog, g.v99HumanSellHandicap({ selectedMode: 'ai' }, ahead, behind, help).leaderTax], [true, true], 'the player who is behind is helped as well');
  const said = [], look = async (tab, ...phrases) => { await t.act(l => l.updateUiState({ showSettings: true, settingsActiveTab: tab }), 15); const page = t.text(); said.push(...phrases.filter(p => page.includes(p))); };
  await look('aiTeams', 'Rubber-Banding', 'AI gets stat boosts', 'learns and adapts to your playstyle', 'Whoever is behind gets help'); await look('home', 'Antigravity');
  await t.act(l => l.updateUiState({ showSettings: false }), 8); assert.deepEqual(said, ['Rubber-Banding', 'Whoever is behind gets help']);
});
