// Every message is true, Full mode, with projects, contracts and expeditions switched on.
// The four r20 files together play more than 1,000 actions. They print what they played, so the record can name the numbers.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
process.env.LIVE_EXTRA = 'confirmationDialog handleConfirm closeConfirmation getQuickActions';
const { boot } = await import('../../tools/live/boot.mjs');
const { playAndAudit, report } = await import('./thousand.mjs');

const t = await boot({ file: process.env.GAME_FILE, clock: 'virtual' });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

test('no message disagrees with its result: Full', async () => {
  const out = await playAndAudit(t, { mode: 'full', actions: 340, seed: 3, settings: { investmentsEnabled: true, equipmentShopEnabled: true, stateInfrastructureEnabled: true, regionalContractsEnabled: true, expeditionsRelicsEnabled: true, regionalStandingEnabled: true } });
  report(t, 'full', out);
  assert.ok(out.actions >= 340, `${out.actions} actions were played`);
  for (const kind of ['challenge', 'trip', 'sale', 'purchase', 'craft', 'region stake', 'loan', 'investment', 'equipment', 'decision', 'project', 'contract', 'expedition']) assert.ok(out.kinds[kind] >= 2, `${kind} was played`);
  assert.ok(out.rival >= 70, `${out.rival} messages of the rival were checked`); // 28 nights with three moves; since V11.3 it sells all units of a good at once, in one message
  assert.deepEqual([...new Set(out.unknown)], [], 'texts with an amount that the check does not know yet: add them to auditor.mjs');
  assert.equal(out.wrong.length, 0, `${out.wrong.length} messages disagree with what happened, first: ${out.wrong.slice(0, 3).join('\n')}`);
  assert.deepEqual(t.errors, []);
});
