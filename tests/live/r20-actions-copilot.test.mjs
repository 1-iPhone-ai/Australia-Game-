// Every message is true when the Co-Pilot plays: what it says about a day is what that day did to the player.
// The four r20 files together play more than 1,000 actions. They print what they played, so the record can name the numbers.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
process.env.LIVE_EXTRA = 'confirmationDialog handleConfirm closeConfirmation getQuickActions';
const { boot } = await import('../../tools/live/boot.mjs');
const { watchCopilot, report } = await import('./thousand.mjs');

const t = await boot({ file: process.env.GAME_FILE, clock: 'virtual' });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

test('no message disagrees with its result: the Co-Pilot in control', async () => {
  const out = await watchCopilot(t, { actions: 110, seed: 1 });
  report(t, 'copilot', out);
  assert.ok(out.actions >= 110, `${out.actions} actions were played`);
  assert.ok(out.days >= 25, `${out.days} days were judged`);
  assert.deepEqual([...new Set(out.unknown)], [], 'texts with an amount that the check does not know yet: add them to auditor.mjs');
  assert.equal(out.wrong.length, 0, `${out.wrong.length} messages disagree with what happened, first: ${out.wrong.slice(0, 3).join('\n')}`);
  assert.deepEqual(t.errors, []);
});
