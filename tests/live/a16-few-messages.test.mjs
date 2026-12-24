// How much a player is told unasked (master plan, P15: at most eight messages on an ordinary day; V11.0 sent 24 to 25). Counted over
// whole matches played on the Atlas: the lines of the morning card, the lines that leave by themselves, and the game's loose messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agree, startOnAtlas, tidy } from './atlas.mjs';
import { inPage, openPage, playPage } from './page.mjs';

const pages = {
  'a Classic match': async t => {
    const { days, loose } = await count(t, { who: 1, seed: 81, difficulty: 'Medium' }), ordinary = days.filter(day => !day.special), most = Math.max(...ordinary.map(day => day.n)), mean = ordinary.reduce((sum, day) => sum + day.n, 0) / ordinary.length;
    assert.ok(days.length >= 20, `${days.length} days`); assert.ok(mean <= 5, `${mean.toFixed(1)} a day`); assert.ok(most <= 8, `${most} on one day`); assert.deepEqual(loose, []);
    return `${days.length} days, ${mean.toFixed(1)} messages on an ordinary day, at most ${most}`;
  },
  'a contested match': async t => {
    const { days, loose } = await count(t, { who: 2, seed: 79, difficulty: 'Hard', settings: { contestedRules: true } }), ordinary = days.filter(day => !day.special), mean = ordinary.reduce((sum, day) => sum + day.n, 0) / ordinary.length;
    assert.ok(days.length === 29, `${days.length} days`); assert.ok(mean <= 8, `${mean.toFixed(1)} a day`); assert.deepEqual(loose, []);
    return `${days.length} days, ${mean.toFixed(1)} messages on an ordinary day, at most ${Math.max(...ordinary.map(day => day.n))}`;
  },
  'every optional rule on': async t => {
    const { days } = await count(t, { who: 3, seed: 80, difficulty: 'Expert', experience: 'full', settings: { investmentsEnabled: true, equipmentShopEnabled: true, sabotageEnabled: true, doubleOrNothingEnabled: true, advancedLoansEnabled: true, regionalContractsEnabled: true, negotiationMode: true } }), ordinary = days.filter(day => !day.special), mean = ordinary.reduce((sum, day) => sum + day.n, 0) / ordinary.length;
    assert.ok(days.length >= 20, `${days.length} days`); assert.ok(mean <= 8, `${mean.toFixed(1)} a day`);
    return `${days.length} days, ${mean.toFixed(1)} messages on an ordinary day, at most ${Math.max(...ordinary.map(day => day.n))}`;
  }
};

/** Plays a whole match by the adviser and writes down what appears on the screen, once each day. `special` = the season turns, or the last day. */
async function count(t, match) {
  const days = new Map(), seen = new Set(), loose = []; let line = '';
  await startOnAtlas(t, match);
  const once = (day, text) => { const key = `${day}|${text}`; if (text === '' || seen.has(key)) return false; seen.add(key); days.set(day, (days.get(day) ?? 0) + 1); return true; };
  const look = () => {
    const { day } = t.L().gameState;
    for (const row of document.querySelectorAll('.atlas-lane .atlas-notice span')) if (once(day, tidy(row.textContent))) loose.push(tidy(row.textContent));
    for (const row of document.querySelectorAll('.atlas-brief li')) once(day, tidy(row.textContent));
    const own = [...document.querySelectorAll('.atlas-notice')].find(one => !one.closest('.atlas-lane')), told = own ? tidy(own.textContent) : '';
    if (told !== '' && told !== line) days.set(day, (days.get(day) ?? 0) + 1);
    line = told;
  };
  const watch = new window.MutationObserver(look); watch.observe(document.body, { childList: true, subtree: true, characterData: true });
  for (let turn = 0; turn < 900 && !t.over(); turn++) {
    const best = t.L().kernelGame.advice();
    if (best) { await t.act(l => l.kernelGame.press(best, true, 'you'), 20); await agree(t); } else assert.ok(await t.endDay() || t.over(), 'the day ends');
    look();
  }
  watch.disconnect(); assert.deepEqual(t.errors, []); const last = Math.max(...days.keys());
  return { days: [...days].map(([day, n]) => ({ day, n, special: day % 7 === 1 || day === last })), loose };
}

if (inPage) await playPage(pages);
else for (const name of Object.keys(pages)) test(`${name}: few messages a day`, { timeout: 400000 }, async t => { const { result, errors } = await openPage(import.meta.url, name, { atlas: true, clock: 'virtual' }); assert.deepEqual(errors, []); t.diagnostic(result); });
