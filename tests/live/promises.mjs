// Presses buttons of every kind on the Atlas and holds what the screen promised against what really happened (plan, P10: the text of a button is what it does).
import { agree, atlas, click, replayAgrees, startOnAtlas, tidy } from './atlas.mjs';

export const money = text => { const m = /([−+-]?)\$([\d,]+)/.exec(text); return m ? (/[−-]/.test(m[1]) ? -1 : 1) * Number(m[2].replace(/,/g, '')) : null; };
const KINDS = new Set(['sell', 'work', 'borrow', 'cashout', 'extra', 'stake', 'shop', 'back', 'invest', 'buy', 'repay', 'craft', 'travel', 'try', 'decide', 'choose']), GAINS = new Set(['sell', 'work', 'cashout']), QUIET = new Set(['try', 'travel']);
const sum = text => Number(text.replace(/[^\d]/g, ''));
/** What the screen promises for a button: the possible changes of the cash, and what else must be true afterwards. Null when nothing on the screen says it. */
export function promise(button) {
  const key = button.dataset.move, [kind, , staked] = key.split(':'), root = atlas.root(); if (!KINDS.has(kind)) return null;
  // "Do it" beside the adviser's own sentence says nothing by itself: the button of the same move on the action bar does
  const own = tidy(button.textContent), alone = !button.closest('li') && !/\$|free|%/.test(own), named = alone ? [...root.querySelectorAll(`button[data-move="${key}"]`)].find(b => b !== button && !b.closest('li')) ?? button : button;
  const item = named.closest('li'), title = tidy(named.textContent), says = item ? tidy(item.querySelector('.atlas-soft, .atlas-site-text')?.textContent) : title, row = item ? tidy(item.textContent) : title, tell = (changes, more = {}) => ({ kind, key, row, changes, ...more });
  if (kind === 'try') { // "82% win $176, lose $200" in its region, "82% to win $176, $200 at stake" elsewhere; the action bar keeps the words of the concept, and the stake marked in the region counts
    const m = /(\d+)% (?:to )?win \$([\d,]*\d)(?: and (\d+) points?)?(?:, lose \$([\d,]*\d)|, \$([\d,]*\d) at stake)?/.exec(says); if (!m) return null; const risk = m[4] ?? m[5];
    if (risk === undefined && item && m[1] !== '100') return null; // a row that hides the stake
    return tell(m[1] === '100' && risk === undefined ? [sum(m[2])] : [sum(m[2]), -(risk === undefined ? Number(staked) : sum(risk))], { points: Number(m[3] ?? 0) });
  }
  const price = /\$[\d,]*\d/.exec(title)?.[0], first = /\$[\d,]*\d/.exec(says)?.[0], cost = (/free$/.test(title) || (!price && /^Free\b/.test(says))) ? 0 : price ?? first; // on the button, else the first sum of its row
  if (kind === 'travel') { const there = /^Travel here/.test(title) ? `${title} (${atlas.title()})` : row, fare = /(\$[\d,]+) fare/.exec(says)?.[1] ?? price; return fare === undefined && !/free trip/i.test(says) ? null : { ...tell([fare === undefined ? 0 : -sum(fare)]), row: there }; } // "here" is the region the tab speaks of
  if (kind === 'decide') { const m = item ? /(Receive|Pay) (\$[\d,]*\d)/i.exec(says) : /([+]?)(\$[\d,]*\d)/.exec(title); return tell([m === null ? 0 : (/receive|[+]/i.test(m[1]) ? 1 : -1) * sum(m[2])], { extra: /one more action today/i.test(says) }); }
  if (kind === 'choose') { const m = /^Costs (nothing|\$[\d,]*\d)/.exec(says); return m === null ? null : tell([m[1] === 'nothing' ? 0 : -sum(m[1])]); }
  if (kind === 'borrow') return tell([500]);
  if (kind === 'craft') return tell([0]);
  if (kind === 'repay') { const owed = price ?? /You owe (\$[\d,]+)/.exec(row)?.[1]; return owed === undefined ? null : tell([-sum(owed)]); } // the adviser's own button names the price, the row of the region tab says what is owed
  if (cost === undefined) return null;
  return tell([cost === 0 ? 0 : (GAINS.has(kind) ? 1 : -1) * sum(cost)], kind === 'back' ? { influence: Number(/(\d+) more influence/.exec(says)?.[1] ?? 0) } : {});
}
const near = (a, b) => Math.abs(a - b) <= 1; // the screen shows whole dollars
const PLACES = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'];
/** The question of the safety check, if a press has raised it: agreed to, so the move is made. */
const yes = async t => { for (let k = 0; k < 3; k++) { const button = document.querySelector('[data-testid="atlas-question"] [data-move="confirm"]'); if (!button) return; await click(t, button, 4); await agree(t); } };

/** Presses buttons of every kind for some days. `tabs` = also those of the Adviser and the Plan. */
export async function wander(t, { who, seed, days, settings, tabs = false, ...match }) {
  await startOnAtlas(t, { who, seed, settings, ...match });
  let state = seed;
  const roll = n => { state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; return (state >>> 0) % n; }, cash = {}, done = {}, wrong = [];
  while (t.L().gameState.day <= days && !t.over()) {
    cash[t.L().gameState.day] = [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
    for (let n = 0; n < 24 && t.myTurn(); n++) {
      const places = [...atlas.root().querySelectorAll('[data-place]')], here = t.L().player.currentRegion;
      if (atlas.root().querySelector('.atlas-brief')) await click(t, atlas.root().querySelector('.atlas-brief button'));
      await click(t, roll(4) === 0 ? places[roll(places.length)] : places.find(p => p.dataset.place === here), 3);
      if (tabs && roll(4) === 0) await click(t, atlas.root().querySelectorAll('[role=tab]')[1 + roll(2)], 3);
      atlas.root().querySelectorAll('.atlas-more').forEach(more => { more.open = true; });
      const byKind = new Map(); for (const b of atlas.moves()) { const kind = b.dataset.move.split(':')[0]; byKind.set(kind, [...(byKind.get(kind) ?? []), b]); }
      const craft = byKind.get('craft'), kinds = [...byKind.keys()];
      if (kinds.length === 0) { if (atlas.actions()?.[0] === 0) break; continue; }
      const list = craft ?? (done.shop ? null : byKind.get('shop')) ?? byKind.get(kinds[roll(kinds.length)]), button = list[roll(list.length)], said = promise(button);
      if (!said) { wrong.push(`${button.dataset.move}: the screen does not say what it does: ${tidy(button.closest('li')?.textContent ?? button.textContent)}`); break; }
      const before = t.L().playerRef.current, left = atlas.actions()[0], { points, influence: held } = t.L().kernelGame.look().sides[0], influence = held.reduce((x, y) => x + y, 0);
      await click(t, button, 4); await agree(t); await yes(t);
      const now = t.L().playerRef.current, change = now.money - before.money, result = atlas.text('.atlas-reveal'), told = `${result} ${atlas.text('.atlas-news')}`;
      done[said.kind] = (done[said.kind] || 0) + 1;
      if (!said.changes.some(c => near(c, change))) wrong.push(`${said.key}: promised ${said.changes.join(' or ')}, got ${change}. ${said.row}`);
      const there = said.kind === 'travel' ? t.g.ATLAS_REGION_NAMES[PLACES[Number(said.key.split(':')[1])]] : null;
      const ride = said.kind === 'decide' ? /you are in (.+?) at once/i.exec(said.row)?.[1] : undefined; if (ride !== undefined && t.g.ATLAS_REGION_NAMES[now.currentRegion] !== ride) wrong.push(`${said.key}: promised a ride to ${ride}, the player is in ${now.currentRegion}`);
      if (said.kind !== 'travel' && ride === undefined && now.currentRegion !== before.currentRegion) wrong.push(`${said.key}: the player stands somewhere else now, in ${now.currentRegion}`);
      if (said.kind === 'travel' && (now.currentRegion !== PLACES[Number(said.key.split(':')[1])] || !said.row.includes(there))) wrong.push(`${said.key}: the trip led to ${now.currentRegion}. ${said.row}`);
      if (said.kind === 'try' && !near(money(/(?:Won|Lost) [^$]*\$[\d,]+/.exec(result)?.[0].replace(/^Won/, '+').replace(/^Lost /, '-') ?? '') ?? NaN, change)) wrong.push(`${said.key}: the result says "${result}", the cash changed by ${change}`);
      const scored = t.L().kernelGame.look().sides[0].points - points;
      if (said.kind === 'try' && settings.winCondition === 'challenges' && scored !== (change > 0 ? said.points : 0)) wrong.push(`${said.key}: promised ${said.points} points, got ${scored}. ${said.row}`);
      if (!QUIET.has(said.kind) && told.trim() === '') wrong.push(`${said.key}: nothing on the screen says what happened`);
      const gained = t.L().kernelGame.look().sides[0].influence.reduce((x, y) => x + y, 0) - influence; if (said.influence && Math.abs(gained - said.influence) > 0.01) wrong.push(`${said.key}: promised ${said.influence} more influence, got ${gained}. ${said.row}`);
      if (atlas.actions()[0] > left && said.kind !== 'extra' && !said.extra) wrong.push(`${said.key}: more actions left than before`);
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
