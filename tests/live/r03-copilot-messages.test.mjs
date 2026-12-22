// Repair 3: the Co-Pilot's own moves are shown, and a loss is reported as a loss.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { isCopilotMove, readCopilot } from './auditor.mjs';
import { chooseControl } from './control.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

/** The change in cash one message claims ("+$718", "-$500", "for $90"), in the words of an older or of a newer match. */
const claimed = text => { const unknown = [], c = readCopilot([text], t.g.REGIONS, unknown); assert.deepEqual(unknown, [], 'a message with an amount that auditor.mjs does not know'); return c.money; };

test('every Co-Pilot move is shown, and the amounts add up to the change in the player\'s cash', async () => {
  let losses = 0, wins = 0, days = 0; const wrong = [], hidden = [];
  for (const seed of [4242, 4243, 4244]) {
    await t.start({ seed, experience: 'full' });
    await chooseControl(t, 'Autonomous');
    const book = {}, from = t.messages.length, next = globalThis.__onLive, first = t.L().gameState.day; // what the player's cash did while it was the player's turn, day by day
    globalThis.__onLive = l => {
      next(l); const p = l.player, day = l.gameState.day; if (!p || l.gameState.currentTurn !== 'player' || l.gameState.gameMode !== 'game') return;
      const told = t.messages.slice(from).some(m => m.day === day && isCopilotMove(m.text)); // a sale uses no action, and a day can begin with one
      const b = book[day] ||= { start: p.money }; if (!p.actionsUsedThisTurn && !told && !b.acted) b.start = p.money; else b.acted = true;
      b.end = p.money; b.used = p.actionsUsedThisTurn || 0;
    };
    const shown = new Set(), watch = new MutationObserver(() => document.querySelectorAll('[data-testid="notification-toast"]').forEach(e => shown.add(e.textContent)));
    watch.observe(document.body, { childList: true, subtree: true });
    await t.press(/Start Co-Pilot/);
    await t.waitFor(() => t.over() || t.L().gameState.day >= first + 8, 40000);
    watch.disconnect(); globalThis.__onLive = next;
    const said = t.messages.slice(from).filter(m => isCopilotMove(m.text)), lane = [...shown].join(' ');
    for (const [day, b] of Object.entries(book)) {
      if (!b.acted || Number(day) >= first + 8) continue; // a day that was cut off by the end of the test is not judged
      days++; const mine = said.filter(m => m.day === Number(day)), sum = mine.reduce((n, m) => n + claimed(m.text), 0);
      if (sum !== b.end - b.start || mine.length < b.used) wrong.push(`seed ${seed} day ${day}: cash ${b.end - b.start}, messages ${sum}: ${mine.map(m => m.text).join(' / ')}`);
    }
    for (const m of said) { if (/lost/i.test(m.text)) losses++; if (/won|earned/i.test(m.text)) wins++; if (!lane.includes(m.text)) hidden.push(m.text); }
    await t.act(l => l.handleTakeControl());
  }
  assert.ok(days >= 15 && wins >= 5, `enough was played (${days} days, ${wins} wins, ${losses} losses)`);
  assert.equal(wrong.length, 0, `${wrong.length} of ${days} days disagree, first: ${wrong.slice(0, 3).join('\n')}`);
  assert.equal(hidden.length, 0, `${hidden.length} messages never reached the screen, first: ${hidden[0]}`);
  assert.ok(losses >= 3, `losses are reported as losses (${losses})`);
});

test('the filter hides only what the player switched off', () => {
  assert.equal(t.g.createDefaultNotificationSettings().typeFilters.copilot, true);
  assert.ok(t.g.NOTIFICATION_TYPES_ALL.includes('copilot'));
});
