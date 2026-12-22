/** Chooses a control mode with the game's own buttons (every match starts in Manual). Labels: Manual, Advisor, Assistant, Rescue, Autonomous. */
export async function chooseControl(t, label) {
  const mode = new RegExp(`^\\S+ ${label}(You|Shared|Co-Pilot)`);
  if (!t.buttons(mode).length) await t.press('Change control');
  await t.press(mode);
  if (t.buttons(`Confirm ${label}`).length) await t.press(`Confirm ${label}`); // Rescue and Autonomous ask first
}
