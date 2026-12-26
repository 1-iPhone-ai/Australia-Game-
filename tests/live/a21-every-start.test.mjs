// Every kind of match starts from the setup with the answers that were given there: pressed as a player presses them, read from the match itself.
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
const { boot } = await import('../../tools/live/boot.mjs'), { agree, click, tidy, toMenu } = await import('./atlas.mjs');

const t = await boot({ clock: 'virtual', atlas: true }); after(() => t.unmount());
const NAMES = ['Tourist', 'Businessman', 'Explorer', 'Scientist'], at = selector => document.querySelector(selector), setup = () => at('[data-testid="atlas-setup"]');
/** Opens a question of the setup by its number, chooses an answer, and reads what stands there. */
const ask = async name => { const one = [...setup().querySelectorAll('[role=tab]')].find(tab => tidy(tab.textContent) === name); assert.ok(one, `the setup asks "${name}"`); await click(t, one, 10); };
const choose = async (key, value) => { const one = setup().querySelector(`[data-setting="${key}"] input[value="${value}"]`); assert.ok(one, `${key} can be ${value}`); await click(t, one, 10); assert.ok(setup().querySelector(`[data-setting="${key}"] input[value="${value}"]`).checked, `${key} is ${value}`); };
const write = async (key, text) => { const field = setup().querySelector(`[data-setting="${key}"] input[type=text]`); assert.ok(field, `${key} can be written`); t.m.flushSync(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field, text); field.dispatchEvent(new window.Event('input', { bubbles: true })); }); await t.settle(10); };
const begin = async () => { const words = tidy(setup().querySelector('.atlas-dock').textContent); await click(t, setup().querySelector('[data-move="start"]'), 60); await agree(t); assert.ok(await t.waitFor(() => t.L().gameState.gameMode === 'game', 20000), 'the match is on'); await t.settle(20); return words; };

test('each kind of match has the character, the rival, the strength and the number that were chosen', async () => {
  const KINDS = [
    { kind: 'rival', mode: 'ai', who: 3, rival: 1, level: 'expert', words: 'Scientist against the Businessman, expert' },
    { kind: 'rival', mode: 'ai', who: 1, rival: 2, level: 'hard', contested: true, words: 'Businessman against the Explorer, hard' },
    { kind: 'alone', mode: 'single', who: 2, words: 'Explorer on your own' },
    { kind: 'tour', mode: 'grand_tour', who: 0, rival: 3, level: 'easy', words: 'Tourist against the Scientist, easy' },
    { kind: 'scenario', mode: 'scenario', who: 3, scenario: 'v93_export_economy', words: 'Scientist in “' },
    { kind: 'partner', mode: 'team_human_ai_vs_ai_ai', who: 2, level: 'medium', words: 'Explorer with a partner, medium', older: true },
    { kind: 'watch', mode: 'team_ai_vs_ai', level: 'hard', words: 'Two teams, hard', older: true }
  ];
  let deal = 6100;
  for (const one of KINDS) {
    const name = `${one.kind}${one.contested ? ', contested' : ''}`; await toMenu(t); if (await t.waitFor(() => setup()?.querySelector('[data-move="drop"]') != null, 700)) { await click(t, setup().querySelector('[data-move="drop"]'), 20); await agree(t); await t.settle(20); assert.equal(setup().querySelector('[data-move="drop"]'), null, 'the match that was waiting is gone'); }
    await ask('Match'); await choose('kind', one.kind); if (one.kind === 'rival') await choose('contested', one.contested ? 'yes' : 'no');
    if (one.scenario) { await ask('Scenario'); await choose('scenario', one.scenario); }
    if (one.who !== undefined) { await ask('You'); await choose('who', one.who); }
    if (one.level) { await ask(one.kind === 'partner' || one.kind === 'watch' ? 'Strength' : 'Rival'); if (one.rival !== undefined) await choose('rival', one.rival); await choose('level', one.level); }
    await ask('Match'); if (!one.scenario) { const more = setup().querySelector('details.atlas-more'); if (!more.open) { await click(t, more.querySelector('summary'), 10); if (!more.open) { more.open = true; await t.settle(10); } } if (setup().querySelector('[data-setting="deal"]')) await write('deal', String(++deal)); }
    const numbered = !one.scenario && setup().querySelector('[data-setting="deal"] input')?.value === String(deal), words = await begin(), l = t.L(), s = l.gameState;
    assert.ok(words.includes(one.words), `${name}: beside the button stands "${words}"`); assert.equal(s.selectedMode, one.mode, name); if (one.kind !== 'watch') assert.equal(s.day, 1, name); // two AI teams are off at once
    if (one.who !== undefined) assert.equal(l.player.character.name, NAMES[one.who], `${name}: you`); if (one.rival !== undefined) assert.equal(l.aiPlayer.character.name, NAMES[one.rival], `${name}: the rival`); if (one.level) assert.equal(s.aiDifficulty, one.level, `${name}: the strength`);
    if (one.scenario) assert.equal(l.gameSettings.selectedScenarioId, one.scenario); else if (numbered) assert.equal(s.matchSeed, deal, `${name}: dealt from the number`);
    assert.equal(t.m.__all.isContestedMatch(s), one.contested === true, name); assert.equal(at('[data-testid="atlas"]') !== null, one.older !== true, `${name}: ${one.older ? 'on the older page' : 'on the map'}`); assert.ok(one.older || numbered || one.scenario, `${name} can be dealt from a number`);
  }
  assert.deepEqual(t.errors, []);
});

test('a surprise rival is never your own character, and the answers of one kind of match do not leak into the next', async () => {
  const met = new Set();
  for (let n = 0; n < 8; n++) {
    await toMenu(t); await ask('Match'); await choose('kind', 'rival'); await choose('contested', 'no'); await ask('You'); await choose('who', n % 4); await ask('Rival'); await choose('rival', ''); await choose('level', 'medium'); await begin();
    const { player, aiPlayer, gameState } = t.L(); assert.equal(player.character.name, NAMES[n % 4]); assert.notEqual(aiPlayer.character.name, player.character.name); assert.equal(gameState.selectedMode, 'ai'); assert.equal(t.L().kernelGame.aim(), null, 'no goals of a scenario or a tour'); met.add(aiPlayer.character.name);
  }
  assert.ok(met.size >= 2, `met ${[...met].join(', ')}`); assert.deepEqual(t.errors, []);
});

test('the setup stays until the first morning is thought through; pressing Start once more in that moment starts no second match', async () => {
  for (const contested of ['yes', 'no']) {
    await toMenu(t); if (await t.waitFor(() => setup()?.querySelector('[data-move="drop"]') != null, 700)) { await click(t, setup().querySelector('[data-move="drop"]'), 20); await agree(t); await t.settle(20); }
    await ask('Match'); await choose('kind', 'rival'); await choose('contested', contested); await ask('Rival'); await choose('level', 'medium');
    const press = () => { const start = setup()?.querySelector('[data-move="start"]'); assert.ok(start); t.m.flushSync(() => { start.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); }); };
    press(); if (t.L().confirmationDialog?.isOpen) t.m.flushSync(() => { t.L().handleConfirm(); }); // an autosaved match gives way
    assert.ok(await t.waitFor(() => t.L().gameState.gameMode === 'game', 2000), 'the match is on');
    assert.ok(setup() !== null && at('[data-testid="atlas"]') === null, 'the setup is still on the screen, and nothing else'); const { matchSeed } = t.L().gameState; press();
    assert.ok(await t.waitFor(() => at('[data-testid="atlas"]') !== null, 2000), 'then the map'); assert.equal(setup(), null, 'and the setup is gone'); await t.settle(40);
    assert.equal(t.L().confirmationDialog?.isOpen ?? false, false, 'no question'); assert.equal(t.L().gameState.matchSeed, matchSeed, 'one match'); assert.equal(t.L().gameState.day, 1); assert.equal(t.m.__all.isContestedMatch(t.L().gameState), contested === 'yes');
  }
  assert.deepEqual(t.errors, []);
});
