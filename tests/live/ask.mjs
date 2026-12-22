/** Types a question into the game's own field on the Intelligence tab, presses Ask and returns the new answer. */
export async function ask(t, question) {
  if (!document.getElementById('v9-intel-input')) await t.press(/INTELLIGENCE$/i);
  const field = document.getElementById('v9-intel-input'), top = () => document.querySelector('#v9-intel-ask article'); // the newest is on top
  const old = top();
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field, question);
  t.m.flushSync(() => field.dispatchEvent(new window.Event('input', { bubbles: true })));
  await t.press(/^Ask$/, { scope: field.form });
  if (!await t.waitFor(() => top() && top() !== old && !/Thinking/.test(field.form.textContent))) throw new Error(`no answer to "${question}"`);
  await t.settle(20);
  const card = top(), text = card.textContent.replace(/\s+/g, ' ');
  if (!text.includes(question)) throw new Error(`the newest answer is not the one to "${question}": ${text.slice(0, 120)}`);
  return { card, text, buttons: t.buttons(/./, card).map(b => b.textContent.trim()) };
}
