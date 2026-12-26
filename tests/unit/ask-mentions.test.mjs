// What a question mentions on the way (ask-mentions.ts): one line for each such thing the answer is silent about, with the numbers of the match, and never a second time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const g = await game(), T = g.kernelTables(false), { ask } = asking(g), cash = g.atlasCash, tidy = text => text.replace(/\u2060/g, '');
const classic = position(g, { kind: 'apart', day: 9, who: 0, foe: 3, n: 421, level: 'medium' }), contested = position(g, { kind: 'meeting', day: 12, who: 1, foe: 2, n: 422, level: 'hard' }), scientist = position(g, { kind: 'apart', day: 5, who: 3, foe: 1, n: 423 });
const table = scene => ({ scene, s: scene.s, bet: g.atlasStakes(scene.s, scene.stake).bet, best: null, alone: false, own: false, foe: scene.rival, offered: [], old: false });
/** The lines for a sentence when the answer has said nothing at all. */
const lines = (scene, words, unsure = false, told = []) => new Map(g.askMentions(table(scene), { ...g.ASK_NO_REQUEST, words: words.toLowerCase().replace(/[^a-z0-9$ ]/g, '') }, told, unsure).map(row => [row.label, tidy(row.text)]));

test('each line holds what the match says', () => {
  const { s } = contested, [mine, its] = g.kernelLandPay(s), holds = seat => T.regions.filter((_, r) => g.kernelHolder(s, r) === seat).length;
  assert.ok(lines(contested, 'before the star moves').get('Star region').startsWith(`${g.atlasRegionName(s, s.star)} until day 14: ${cash(g.kernelIncome(s, s.star))} a night, for `));
  assert.equal(lines(contested, 'what about tonight').get('Tonight'), `the map pays you ${cash(mine)} and Explorer ${cash(its)}, as it stands`);
  assert.match(lines(contested, 'my regions').get('Regions'), new RegExp(`^you hold ${holds(0) || 'none'}.*; Explorer ${holds(1) || 'none'}`)); assert.equal(lines(classic, 'my regions').get('Regions'), 'holding one brings nothing in this match');
  assert.equal(lines(contested, 'when the season ends').get('Season'), `autumn until day 14; on day 15 ${g.askTurns(s, 15)}`);
  assert.ok(lines(classic, 'one more action').get('Extra actions').startsWith(`the next one costs ${cash(g.kernelExtraPrice(classic.s, 0))}, and `)); assert.equal(lines(classic, 'a loan').get('Loans'), 'you have none; one brings $500 at once and takes $125 every night until it is paid back');
  const owing = position(g, { kind: 'apart', day: 9, who: 0, foe: 3, n: 21, loans: 1, spent: 0 }); assert.equal(lines(owing, 'my loan').get('Loans'), `you owe ${cash(g.kernelDebt(owing.s.sides[0]))}, and that takes $125 every night until it is paid back`);
  assert.match(lines(scientist, 'my ability').get('Calculate Odds'), /^once a day a certain win at a site of difficulty 2 or less; (ready|used up) today$/); assert.match(lines(classic, 'my talent').get('Tourist Luck'), /^once a day a second try at once after a loss; (ready|used up) today$/);
  const { values } = classic.past, day = classic.s.day, moved = seat => g.atlasPlus(values[day - 1][seat] - values[day - 2][seat]); assert.equal(lines(classic, 'since yesterday').get('Since yesterday morning'), `you ${tidy(moved(0))}, Scientist ${tidy(moved(1))}`);
  assert.equal(lines(classic, 'am i broke').get('Out of money'), 'a side below $50 for 3 nights in a row loses the match'); assert.equal(lines(classic, 'the next decision').size, 0, 'no such thing by these rules'); assert.equal(lines(classic, 'when the star moves').size, 0);
});

test('nothing is said twice, three lines at most, and common words only where the question is unclear', () => {
  const every = 'the star the loan the decision the weather tomorrow the season my bag the level an event tonight'; assert.equal(lines(contested, every).size, 3);
  const told = [{ kind: 'text', text: 'A loan costs $125 of interest a night.' }]; assert.equal(lines(classic, 'the loan', false, told).size, 0); assert.equal(lines(classic, 'the loan', false, [{ kind: 'loan', key: 'borrow', text: 'Nothing.' }]).size, 1, 'names of parts are no text');
  assert.equal(lines(classic, 'will he win').size, 0); const open = lines(classic, 'will he win', true); assert.ok(open.has('Scientist') && open.has('Win chance')); assert.equal(open.get('Win chance'), `${g.atlasChance(classic.ahead.chance)}, as things stand`);
});

test('the lines come at the end of an answer, under one head with the places that were named', () => {
  let seen = 0;
  for (const [scene, question] of [[classic, 'should i go to perth before the season ends or take a loan'], [contested, 'is it smart to back victoria before the star moves'], [classic, 'sell my stuff or wait, i might borrow some money tomorrow'], [contested, 'can i win kakadu before the next decision']]) {
    const { said } = ask(scene, question), heads = said.blocks.flatMap((b, i) => (b.kind === 'title' && /^What (else )?you named$/.test(b.text) ? [i] : [])); assert.ok(heads.length <= 1, question); if (heads.length === 0) continue; seen++;
    const { rows } = said.blocks[heads[0] + 1]; assert.ok(rows.length >= 1 && rows.length <= 5); assert.equal(said.blocks[heads[0]].text, rows.length === 1 ? 'What you named' : 'What else you named'); assert.equal(new Set(rows.map(row => row.label)).size, rows.length);
  }
  assert.ok(seen >= 1);
});
