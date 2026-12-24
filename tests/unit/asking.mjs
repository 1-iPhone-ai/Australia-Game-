// Asking the Atlas a question in a test: the answer, and what is true of every answer (used by the ask tests).
import assert from 'node:assert/strict';

/** `about(scene)` = the names and the advice a question needs, `texts` and `buttons` = what an answer shows, `ask(scene, text)` = the answer, checked. */
export function asking(g) {
  const about = scene => ({ names: g.askNamesIn(scene.s, scene.rival, () => scene), best: scene.s.over || scene.wait ? null : g.atlasAdvice({ s: scene.s, stake: null, ahead: scene.ahead, foresee: scene.foresee, aim: scene.aim ?? null }) });
  const texts = said => [said.title, ...said.next, ...said.blocks.flatMap(b => (b.text !== undefined ? [b.text] : b.rows.flatMap(r => (typeof r === 'string' ? [r] : [r.label, r.text, r.note, r.title, r.detail, r.move?.title, r.move?.detail])))).filter(x => x !== undefined)];
  const buttons = said => said.blocks.flatMap(b => (b.kind === 'moves' ? b.rows : b.kind === 'facts' ? b.rows.flatMap(r => (r.move ? [r.move] : [])) : []));
  const FREE = /^(day:|now|end-day|skip|new-match|menu:|find:|take-over|final:|choose:|ask:|gear:|harm:|loan:|pay:|double$|accept:|deliver:|fulfil:|agree:|deal:|decline:|settle:|withdraw:|pilot:|known:|go:)/;

  /** Asks, and checks what is true of every answer. */
  function ask(scene, text, last = null, offered = []) {
    const { s } = scene, { names: who, best } = about(scene), before = g.kernelPrint(s), dice = JSON.stringify(scene.registry.exportStreamStates()), r = g.askUnderstand(text, who, last), said = g.askAnswer(scene, r, best, offered);
    assert.equal(g.kernelPrint(s), before, `"${text}" changes nothing`); assert.equal(JSON.stringify(scene.registry.exportStreamStates()), dice, `"${text}" rolls no dice`);
    assert.deepEqual(g.askAnswer(scene, r, best, offered), said, `"${text}" is answered the same way twice`);
    for (const line of texts(said)) { assert.equal(typeof line, 'string', `"${text}": ${said.title}`); assert.doesNotMatch(line, /NaN|undefined|Infinity|\[object|null|  |emergency_loan|\.\.|\$-/, `"${text}": ${line}`); for (const [, day] of line.matchAll(/\bday (\d+)\b/g)) assert.ok(Number(day) < s.rules.totalDays, `"${text}" names a day that is never played: ${line}`); }
    assert.ok(said.title.length > 0 && said.title.length < 140, `"${text}": ${said.title}`); assert.ok(!said.next.includes(text), `"${text}" is offered again under its own answer`);
    for (const { key, blocked } of buttons(said)) {
      if (FREE.test(key)) continue;
      const moves = g.atlasMoves(s, key); assert.ok(moves, `"${text}": ${key} names a move`);
      if (blocked !== undefined || s.over) continue;
      const copy = g.kernelCopy(s), roll = new g.KernelFutureDice(5); for (const move of moves) { const out = g.kernelPlay(copy, 0, move, roll.roll); assert.ok(out.ok, `"${text}": ${key} cannot be played: ${out.why}`); }
    }
    return { r, said };
  }
  return { about, texts, buttons, ask, FREE };
}
