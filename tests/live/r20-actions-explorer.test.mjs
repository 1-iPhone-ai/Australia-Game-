// Every message is true, Explorer mode: random presses of every kind, each held against the state before and after.
// The four r20 files together play more than 1,000 actions. They print what they played, so the record can name the numbers.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
process.env.LIVE_EXTRA = 'confirmationDialog handleConfirm closeConfirmation getQuickActions';
const { boot } = await import('../../tools/live/boot.mjs');
const { playAndAudit, report } = await import('./thousand.mjs');

const t = await boot({ file: process.env.GAME_FILE, clock: 'virtual' });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

test('no message disagrees with its result: Explorer', async () => {
  const out = await playAndAudit(t, { mode: 'explorer', actions: 340, seed: 1 });
  report(t, 'explorer', out);
  assert.ok(out.actions >= 340, `${out.actions} actions were played`);
  for (const kind of ['challenge', 'trip', 'sale', 'purchase', 'craft', 'region stake', 'loan', 'second try']) assert.ok(out.kinds[kind] >= 2, `${kind} was played`);
  assert.ok(out.rival >= 60, `${out.rival} messages of the rival were checked`); // the long days of the first match leave room for fewer nights than in the other files
  assert.deepEqual([...new Set(out.unknown)], [], 'texts with an amount that the check does not know yet: add them to auditor.mjs');
  assert.equal(out.wrong.length, 0, `${out.wrong.length} messages disagree with what happened, first: ${out.wrong.slice(0, 3).join('\n')}`);
  assert.deepEqual(t.errors, []);
});
