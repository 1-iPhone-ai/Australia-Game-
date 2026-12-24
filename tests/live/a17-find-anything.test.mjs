// "Find anything" on the map, with the keyboard: it leads to places, keeps the match as it is, opens no older window over the map, and gives the keyboard back.
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
process.env.LIVE_EXTRA = 'v110Find v110FindContext';
const { boot } = await import('../../tools/live/boot.mjs'), { matchNow, startOnAtlas, tidy, toMenu } = await import('./atlas.mjs');

const t = await boot({ clock: 'virtual', atlas: true }); after(() => t.unmount());
const field = () => document.querySelector('[data-testid="atlas-find"] input'), rows = () => [...document.querySelectorAll('[data-spot]')], ui = () => t.L().atlasDesk.read().ui, windows = () => [...document.querySelectorAll('[role=dialog],[role=alertdialog]')];
const key = async (name, more = {}, on = document.activeElement) => { t.m.flushSync(() => on.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }))); await t.settle(20); };
const type = async words => { t.m.flushSync(() => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field(), words); field().dispatchEvent(new window.Event('input', { bubbles: true })); }); await t.settle(5); };
const find = async words => { if (!field()) await key('k', { ctrlKey: true }, window); assert.ok(field(), `the search opens for "${words}"`); await type(words); };
const go = async words => { await find(words); const to = rows()[0]?.getAttribute('data-spot'); await key('Enter'); assert.equal(field(), null, `"${words}" closes the search`); await t.settle(30); return to; };
const shut = async () => { for (let n = 0; n < 3 && windows().length > 0; n++) await key('Escape', {}, document.activeElement === document.body ? windows()[0] : document.activeElement); assert.equal(windows().length, 0, windows()[0]?.getAttribute('data-testid')); };
const focused = name => document.activeElement?.closest(`[data-group="${name}"]`) !== null;

test('the search leads to places on the map and changes nothing', async () => {
  await startOnAtlas(t, { who: 1, seed: 90, mode: 'ai' }); const before = matchNow(t), messages = t.messages.length, menu = document.querySelector('.atlas-strip .atlas-menu');
  menu.focus(); await find(''); assert.equal(document.activeElement, field()); assert.ok(rows().length >= 10); assert.match(tidy(document.querySelector('[data-testid="atlas-find"] [role=status]').textContent), /places\. Type to search\./);
  await key('ArrowDown'); await key('ArrowDown'); assert.equal(rows()[2].getAttribute('aria-selected'), 'true'); assert.equal(field().getAttribute('aria-activedescendant'), rows()[2].id); await key('ArrowUp'); assert.equal(rows()[1].getAttribute('aria-selected'), 'true');
  await key('Escape'); assert.equal(field(), null); assert.equal(document.activeElement, menu, 'the keyboard is back where it was');
  assert.match(await go('uluru'), /^go:NT:/); assert.equal(ui().region, 'NT'); assert.equal(ui().tab, 'region'); assert.match(tidy(document.activeElement.textContent), /^Visit Uluru/);
  await go('tasmania'); assert.equal(ui().region, 'TAS'); assert.ok(focused('region'));
  await go('opals'); assert.equal(ui().tab, 'adviser'); assert.ok(focused('answer')); assert.match(tidy(document.activeElement.textContent), /Opals/);
  await go('strategy planner'); assert.equal(ui().tab, 'plan'); assert.ok(focused('tab plan')); await go('best odds'); assert.equal(ui().layer, 'odds'); assert.ok(focused('layer')); await go('who holds it'); assert.equal(ui().layer, 'hold');
  await go('workshop'); assert.equal(ui().tab, 'region'); assert.equal(ui().region, t.L().player.currentRegion);
  await go('text size'); assert.ok(document.querySelector('[data-testid="atlas-settings"]')); assert.ok(document.activeElement.closest('[data-setting="accessibilitySettings.textScaleMultiplier"]')); await shut();
  await go('game length'); assert.equal(document.activeElement.getAttribute('data-setting'), 'totalDays', 'a rule that is fixed while the match runs is still shown'); await shut();
  await find('crisis management'); const off = rows().findIndex(row => row.getAttribute('aria-disabled') === 'true'); assert.ok(off >= 0); assert.match(tidy(rows()[off].textContent), /old play page/); for (let n = 0; n < off; n++) await key('ArrowDown'); await key('Enter'); assert.ok(field(), 'what only the old page has does not open'); await key('Escape');
  assert.deepEqual(matchNow(t), before); assert.equal(t.messages.length, messages, 'nothing is announced'); assert.deepEqual(t.errors, []);
});

test('no result opens an older window over the map, except those that stand on their own', async () => {
  const g = t.m.__all, index = g.v110FindIndex(), stands = /replay studio|settings and experience|preset|import/i, seen = [];
  const names = [...new Set(index.filter(entry => entry.kind === 'screen').map(entry => entry.title.replace(/[^\p{L}\p{N} ]+/gu, ' ').trim()))]; assert.ok(names.length > 80);
  for (const name of names) {
    await find(name); const top = rows()[0]; if (!top || top.getAttribute('aria-disabled') === 'true' || /^(old:(setting|section|action)|menu:(old-page|leave)|end-day)/.test(top.getAttribute('data-spot'))) { await key('Escape'); continue; }
    const spot = top.getAttribute('data-spot'); await key('Enter'); await t.settle(20); seen.push(spot);
    for (const one of windows()) assert.ok(one.closest('.atlas-over, .atlas') || stands.test(`${one.getAttribute('aria-label')} ${one.textContent.slice(0, 200)}`), `"${name}" (${spot}) opens ${one.getAttribute('data-testid') ?? one.getAttribute('aria-label')}`);
    await t.act(l => l.updateUiState({ showSettings: false, showNotifications: false, showSaveLoadModal: false, showHelp: false, showResourceMarket: false, showReplayViewer: false }), 10); await shut();
  }
  assert.ok(new Set(seen).size > 20, `${new Set(seen).size} places`); assert.deepEqual(t.errors, []);
});

test('on the start page it finds kinds of match, scenarios and windows', async () => {
  await toMenu(t); await t.settle(30); assert.ok(document.querySelector('.atlas-setup')); const chosen = name => document.activeElement.matches(`[data-setting="${name}"] input:checked`) && tidy(document.activeElement.closest('label').textContent);
  assert.equal(await go('grand tour'), 'kind:tour'); assert.match(chosen('kind'), /^Grand Tour/); assert.equal(await go('outback siege'), 'scenario:outback_siege'); assert.match(chosen('scenario'), /^Outback Siege/); assert.equal(await go('scientist'), 'who:3'); assert.match(chosen('who'), /^Scientist/);
  assert.equal(await go('load'), 'page:load'); assert.ok(document.querySelector('[data-testid="atlas-saves"]')); await shut(); await go('contested'); assert.ok(document.activeElement.closest('[data-setting="contestedRules"]')); await shut(); assert.deepEqual(t.errors, []);
});
