// Asking the Atlas a question in a test: the answer, and what is true of every answer (used by the ask tests).
import assert from 'node:assert/strict';

/** `about(scene)` = the names and the advice a question needs, `texts` and `buttons` = what an answer shows, `ask(scene, text)` = the answer, checked, and in how many goes it came (thoughts.ts). */
export function asking(g) {
  const about = scene => ({ names: g.askNamesIn(scene.s, scene.rival, () => scene), best: scene.s.over || scene.wait ? null : g.atlasAdvice({ s: scene.s, stake: null, ahead: scene.ahead, foresee: scene.foresee, aim: scene.aim ?? null }) });
  const texts = said => [said.title, ...said.next, ...said.blocks.flatMap(b => (b.text !== undefined ? [b.text] : b.rows.flatMap(r => (typeof r === 'string' ? [r] : [r.label, r.text, r.note, r.title, r.detail, r.move?.title, r.move?.detail])))).filter(x => x !== undefined)];
  const buttons = said => said.blocks.flatMap(b => (b.kind === 'moves' ? b.rows : b.kind === 'facts' ? b.rows.flatMap(r => (r.move ? [r.move] : [])) : []));
  const FREE = /^(day:|now|end-day|skip|new-match|menu:|find:|take-over|final:|choose:|ask:|gear:|harm:|loan:|pay:|double$|accept:|deliver:|fulfil:|agree:|deal:|decline:|settle:|withdraw:|pilot:|known:|go:)/;

  /** The answer as the screen works it out, a little at a time. On this clock every forecast and every plan has a go of its own. */
  function inGoes(scene, answer) {
    let at = 0, goes = 0, came = null; const thoughts = new g.Thoughts(scene.foresee, () => (at += 1000)), own = { ...scene, foresee: thoughts.foresee, long: thoughts.long };
    while (came === null) { came = thoughts.go(() => answer(own)); assert.ok(++goes < 100, 'every go gets further than the one before'); }
    return { again: came.said, goes };
  }
  /** Asks, and checks what is true of every answer. */
  function ask(scene, text, last = null, offered = []) {
    const { s } = scene, { names: who, best } = about(scene), before = g.kernelPrint(s), dice = JSON.stringify(scene.registry.exportStreamStates()), r = g.askUnderstand(text, who, last), said = g.askAnswer(scene, r, best, offered);
    assert.equal(g.kernelPrint(s), before, `"${text}" changes nothing`); assert.equal(JSON.stringify(scene.registry.exportStreamStates()), dice, `"${text}" rolls no dice`);
    const { again, goes } = inGoes(scene, own => g.askAnswer(own, r, best, offered)); assert.deepEqual(again, said, `"${text}" is answered the same way in one go and in ${goes}`);
    for (const line of texts(said)) { assert.equal(typeof line, 'string', `"${text}": ${said.title}`); assert.doesNotMatch(line, /NaN|undefined|Infinity|\[object|null|  |emergency_loan|\.\.|\$-/, `"${text}": ${line}`); for (const [, day] of line.matchAll(/\bday (\d+)\b/g)) assert.ok(Number(day) < s.rules.totalDays, `"${text}" names a day that is never played: ${line}`); }
    assert.ok(said.title.length > 0 && said.title.length < 140, `"${text}": ${said.title}`); assert.ok(!said.next.includes(text), `"${text}" is offered again under its own answer`);
    for (const { key, blocked } of buttons(said)) {
      if (FREE.test(key)) continue;
      const moves = g.atlasMoves(s, key); assert.ok(moves, `"${text}": ${key} names a move`);
      if (blocked !== undefined || s.over) continue;
      const copy = g.kernelCopy(s), roll = new g.KernelFutureDice(5); for (const move of moves) { const out = g.kernelPlay(copy, 0, move, roll.roll); assert.ok(out.ok, `"${text}": ${key} cannot be played: ${out.why}`); }
    }
    return { r, said, goes };
  }
  return { about, texts, buttons, ask, FREE };
}
