// Repair 1: both Co-Pilot windows recommend the Play card's own moves, and their buttons do exactly the move that is named.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { chooseControl } from './control.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const WINDOWS = [
  { open: /View Recommendations/, go: /Execute Move|Do It|^Open|Sell|Take|Travel|End Turn/, flag: 'showCoPilotRecommendationsModal' },
  { open: /Ask Co-Pilot/, go: /Apply This Move|Do It|^Open|Sell|Take|Travel|End Turn/, flag: 'showCoPilotModal' },
];
const topWindow = () => [...document.querySelectorAll('.fixed.inset-0')].find(e => /Co-Pilot/.test(e.querySelector('h2')?.textContent || ''));
const plain = s => String(s || '').replace(/\s+/g, ' ').trim();

/** What really happened between two looks at the player, as the words a truthful card has to contain. */
function happened(before, now, challengeNames, news) {
  const words = [];
  if (now.currentRegion !== before.currentRegion) words.push([now.currentRegion, t.g.REGIONS[now.currentRegion]?.name]);
  const sold = [...new Set(before.inventory)].find(x => before.inventory.filter(y => y === x).length > (now.inventory || []).filter(y => y === x).length);
  if (sold && now.money > before.money) words.push([sold, 'Sell everything']);
  const tried = challengeNames.find(n => news.some(m => m.includes(n)));
  if (tried && now.currentRegion === before.currentRegion) words.push([tried]);
  return words;
}

test('a Co-Pilot window does the move it names', async () => {
  await t.start({ seed: 4242, experience: 'full' });
  await chooseControl(t, 'Advisor');
  const wrong = [], invented = new Set(); let moves = 0;
  for (let k = 0; k < 40 && !t.over() && moves < 24; k++) {
    const L = t.L();
    if (t.g.getRemainingActionPoints(L.player, L.gameSettings) <= 0 && !(L.player.inventory || []).length) { await t.endDay(); continue; }
    const w = WINDOWS[moves % 2];
    if (!t.buttons(w.open).length) await t.act(l => l.setExperienceLayer('intelligence'));
    await t.press(w.open);
    const win = topWindow(); assert.ok(win, 'the window is open');
    for (const m of plain(win.textContent).matchAll(/\d+% Confidence/g)) invented.add(m[0]);
    const button = t.buttons(w.go, win).find(b => !b.disabled && !/^(✕|Close|📊|💡|⚙️)/u.test(plain(b.textContent)));
    if (!button) { await t.act(l => l.updateUiState({ [w.flag]: false })); await t.endDay(); continue; }
    const says = plain(button.closest('.rounded-xl').textContent), before = { ...L.player, inventory: [...(L.player.inventory || [])] }, day = L.gameState.day;
    const names = t.challenges().map(c => c.name), from = t.messages.length;
    t.m.flushSync(() => button.click()); await t.settle(20);
    const news = t.messages.slice(from).map(m => m.text);
    moves++;
    if (t.L().gameState.day === day) for (const any of happened(before, t.L().player, names, news)) if (!any.some(word => word && says.includes(word))) wrong.push({ says: says.slice(0, 140), did: any[0], news: news.slice(0, 2) });
    await t.act(l => l.updateUiState({ [w.flag]: false }));
    if (!t.myTurn()) await t.waitFor(() => t.over() || t.myTurn());
  }
  assert.ok(moves >= 12, `enough moves were made through the windows (${moves})`);
  assert.deepEqual(wrong, [], `${wrong.length} of ${moves} presses did something the window did not name`);
  assert.deepEqual([...invented], [], 'no invented confidence figures');
  assert.deepEqual(t.errors, []);
});

test('both windows and the Play card name the same first move', async () => {
  await t.act(l => l.setExperienceLayer('intelligence'));
  for (const w of WINDOWS) {
    if (!t.buttons(w.open).length || t.over()) continue;
    await t.press(w.open);
    const card = t.L().v9Cohesion?.recommended?.label;
    if (card) assert.ok(plain(topWindow().textContent).includes(plain(card)), `the window shows the card's move "${card}"`);
    await t.act(l => l.updateUiState({ [w.flag]: false }));
  }
});
