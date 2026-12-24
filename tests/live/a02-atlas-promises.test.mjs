// The Atlas: every button does exactly what it shows, the result says what really happened, and the journal replays the match.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, replayAgrees, startOnAtlas, tidy } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const money = text => { const m = /([−+-]?)\$([\d,]+)/.exec(text); return m ? (/[−-]/.test(m[1]) ? -1 : 1) * Number(m[2].replace(/,/g, '')) : null; };
/** What the screen promises for a button: the possible changes of the cash, and what else must be true afterwards. */
function promise(button) {
  const key = button.dataset.move, [kind] = key.split(':'), title = tidy(button.textContent), row = tidy(button.closest('li')?.textContent ?? title);
  if (kind === 'try') { const m = /(\d+)% win \$([\d,]+)(?: and (\d+) points?)?, lose \$([\d,]+)/.exec(row) ?? /(\d+)% to win \$([\d,]+)(?: and (\d+) points?)?/.exec(row); if (!m) return null; const stake = Number(key.split(':')[2]); return { kind, key, row, points: Number(m[3] ?? 0), changes: [Number(m[2].replace(/,/g, '')), -stake] }; }
  if (kind === 'travel') { const text = `${title} ${atlas.text('.atlas-sign p')}`, fare = money(text); return { kind, key, row: text, changes: [fare === null ? 0 : -Math.abs(fare)] }; }
  const price = money(title); // the button itself names the price
  if (kind === 'sell' || kind === 'work' || kind === 'borrow' || kind === 'cashout') return { kind, key, row, changes: [kind === 'borrow' ? 500 : price] };
  if (kind === 'extra' || kind === 'stake' || kind === 'shop') return { kind, key, row, changes: [-Math.abs(price)] };
  if (kind === 'repay') return { kind, key, row, changes: [-(price ?? money(/You owe (\$[\d,]+)/.exec(row)?.[1] ?? ''))] }; // the adviser's own button names the price, the row of the region tab says what is owed
  if (kind === 'craft') return { kind, key, row, changes: [0] };
  return null;
}
const near = (a, b) => Math.abs(a - b) <= 1; // the screen shows whole dollars

/** Presses buttons of every kind for some days. */
async function wander({ who, seed, days, settings }) {
  await startOnAtlas(t, { who, seed, settings });
  let state = seed;
  const roll = n => { state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; return (state >>> 0) % n; }, cash = {}, done = {}, wrong = [];
  while (t.L().gameState.day <= days && !t.over()) {
    cash[t.L().gameState.day] = [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
    for (let n = 0; n < 24 && t.myTurn(); n++) {
      const places = [...atlas.root().querySelectorAll('[data-place]')], here = t.L().player.currentRegion;
      if (atlas.root().querySelector('.atlas-brief')) await click(t, atlas.root().querySelector('.atlas-brief button'));
      await click(t, roll(4) === 0 ? places[roll(places.length)] : places.find(p => p.dataset.place === here), 3);
      atlas.root().querySelectorAll('.atlas-more').forEach(more => { more.open = true; });
      const byKind = new Map(); for (const b of atlas.moves()) { const kind = b.dataset.move.split(':')[0]; byKind.set(kind, [...(byKind.get(kind) ?? []), b]); }
      const craft = byKind.get('craft'), kinds = [...byKind.keys()];
      if (kinds.length === 0) { if (atlas.actions()?.[0] === 0) break; continue; }
      const list = craft ?? (done.shop ? null : byKind.get('shop')) ?? byKind.get(kinds[roll(kinds.length)]), button = list[roll(list.length)], said = promise(button);
      if (!said) { wrong.push(`${button.dataset.move}: the screen does not say what it does: ${tidy(button.closest('li')?.textContent ?? button.textContent)}`); break; }
      const before = t.L().playerRef.current, left = atlas.actions()[0], points = t.L().kernelGame.look().sides[0].points;
      await click(t, button, 4); await agree(t);
      const now = t.L().playerRef.current, change = now.money - before.money, result = atlas.text('.atlas-reveal'), told = `${result} ${atlas.text('.atlas-news')}`;
      done[said.kind] = (done[said.kind] || 0) + 1;
      if (!said.changes.some(c => near(c, change))) wrong.push(`${said.key}: promised ${said.changes.join(' or ')}, got ${change}. ${said.row}`);
      if (said.kind === 'try' && !near(money(/(?:Won|Lost) [^$]*\$[\d,]+/.exec(result)?.[0].replace(/^Won/, '+').replace(/^Lost /, '-') ?? '') ?? NaN, change)) wrong.push(`${said.key}: the result says "${result}", the cash changed by ${change}`);
      const scored = t.L().kernelGame.look().sides[0].points - points;
      if (said.kind === 'try' && settings.winCondition === 'challenges' && scored !== (change > 0 ? said.points : 0)) wrong.push(`${said.key}: promised ${said.points} points, got ${scored}. ${said.row}`);
      if (said.kind !== 'try' && said.kind !== 'travel' && told.trim() === '') wrong.push(`${said.key}: nothing on the screen says what happened`);
      if (atlas.actions()[0] > left && said.kind !== 'extra') wrong.push(`${said.key}: more actions left than before`);
      const cashShown = () => money(atlas.text('.atlas-score span')) ?? atlas.scores()[0]; // beside the name whenever the score is something else (loans, another goal)
      if (atlas.root().querySelector('.atlas-reveal')) { // the summary does not give the result away while its card is still telling it
        if (!near(cashShown(), before.money)) wrong.push(`${said.key}: the summary already shows ${cashShown()} while the result is being told; it was ${before.money}`);
        await click(t, atlas.root().querySelector('.atlas-reveal'));
      }
      if (!near(cashShown(), now.money)) wrong.push(`${said.key}: the summary shows ${cashShown()}, the cash is ${now.money}`);
    }
    if (!await t.endDay()) { wrong.push(`the match is stuck on day ${t.L().gameState.day}`); break; }
  }
  return { done, wrong, entries: replayAgrees(t, cash) };
}

const total = {};
for (const [who, name, settings] of [
  [0, 'Tourist', { winCondition: 'money', allowCashOut: false, dynamicWagerEnabled: false }], [1, 'Businessman', { winCondition: 'regions', allowCashOut: true, dynamicWagerEnabled: false }],
  [2, 'Explorer', { winCondition: 'challenges', allowCashOut: true, dynamicWagerEnabled: false }], [3, 'Scientist', { winCondition: 'netWorth', allowCashOut: true, dynamicWagerEnabled: true }]
]) {
  test(`${name}: every pressed button does what it shows, and the replay agrees every day`, async () => {
    const { done, wrong } = await wander({ who, seed: 1100 + who * 13, days: 9, settings });
    for (const [kind, n] of Object.entries(done)) total[kind] = (total[kind] || 0) + n;
    assert.deepEqual(wrong, []);
    assert.deepEqual(t.errors, []);
  });
}
test('and every kind of button was among them', () => {
  t.log(`pressed: ${JSON.stringify(total)}`);
  for (const kind of ['try', 'travel', 'sell', 'shop', 'craft', 'work', 'extra', 'stake', 'cashout', 'borrow', 'repay']) assert.ok(total[kind] >= 2, `${kind}: ${total[kind] ?? 0}`);
});
