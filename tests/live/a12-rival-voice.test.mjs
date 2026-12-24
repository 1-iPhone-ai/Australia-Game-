// The rival of V12.0 in the real game: what it says and where that is shown, what you can tell it, that a loaded match goes on with
// the same words, that it stays silent where it has nothing to announce, and that it cannot see what you look at.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agree, atlas, click, lookAround, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } from './atlas.mjs';
import { inPage, openPage, playPage } from './page.mjs';

const tabTo = (t, n) => click(t, atlas.root().querySelectorAll('[role=tab]')[n]);
const layerTo = (t, n) => click(t, atlas.root().querySelectorAll('[role=group][aria-label="Map shows"] button')[n]);
const cashNow = t => [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
const REMARK = /^(Tourist|Businessman|Explorer|Scientist): “.+”$/;
/** What stands on the screen of the rival's words. */
async function shown(t) {
  await tabTo(t, 1); const quote = atlas.text('.atlas-quote'), next = [...atlas.root().querySelectorAll('.atlas-questions button')].find(b => /do next/.test(b.textContent)); await click(t, next);
  const fact = label => { const at = [...atlas.root().querySelectorAll('.atlas-facts li')].find(x => tidy(x.querySelector('b')?.textContent) === label); return tidy(at?.querySelector('small')?.textContent); }, says = fact('It says'), did = fact('It did'), answer = atlas.text('.atlas-answer'); await click(t, next);
  await tabTo(t, 2); const fold = atlas.root().querySelector('details.atlas-more'), tells = [...atlas.root().querySelectorAll('button[data-move^="tell:"]')].map(b => tidy(b.textContent));
  await layerTo(t, 2); const claimed = [...atlas.root().querySelectorAll('[data-place]')].filter(p => /says it is after it/.test(p.getAttribute('aria-label') ?? '')).map(p => p.dataset.place); await layerTo(t, 0);
  return { quote, says, did, answer, fold: tidy(fold?.textContent), tells, claimed };
}
/** Plays the adviser's moves to the evening and ends the day. */
async function day(t) {
  for (let n = 0; n < 30; n++) { const s = t.L().kernelGame.look(); if (s.over || s.turn !== 0) break; const move = t.L().kernelGame.advice(); if (!move) break; await t.act(l => { l.kernelGame.press(move); }); await agree(t); }
  const now = t.L().gameState.day; await t.act(l => l.handleEndTurn({ skipConfirm: true })); assert.ok(await t.waitFor(() => t.over() || t.L().gameState.day > now, 60000), `day ${now} ends`); await t.settle(20);
}
const words = t => JSON.parse(JSON.stringify(t.L().kernelGame.words()));
const remarks = t => t.messages.filter(m => REMARK.test(m.text)).map(m => ({ day: m.day, text: m.text, type: m.type }));

const pages = {
  /** Ten days of a contested match: everything it says is on the screen, and what you tell it is an entry in the journal and nothing else. */
  async voice(t, { who, seed, difficulty, days }) {
    const cash = {}, seen = []; let told = null, loaded = null;
    await toMenu(t); await startOnAtlas(t, { who, seed, mode: 'ai', difficulty, settings: { contestedRules: true, winCondition: 'money' } });
    const opening = atlas.text('.atlas-news'), first = remarks(t);
    while (!t.over() && t.L().gameState.day <= days) {
      const now = t.L().gameState.day; cash[now] = cashNow(t); const before = matchNow(t), view = await shown(t);
      if (now === 2) { await lookAround(t); }
      assert.deepEqual(matchNow(t), before, `day ${now}: looking at it changes nothing`);
      const today = words(t).said.filter(x => x.day === now); seen.push({ now, ...view, said: today.map(x => t.g.atlasRemark(t.L().kernelGame.look(), x)), regions: t.g.atlasClaimed(words(t).claim).map(r => t.g.kernelTables(true).regions[r]) });
      if (now === 3) {
        const entries = t.L().kernelGame.journal().entries.length, had = [cashNow(t), t.draws(), atlas.actions()];
        await tabTo(t, 2); const button = atlas.root().querySelector('button[data-move^="tell:"]'), to = Number(button.dataset.move.slice(5)); await click(t, button);
        const journal = t.L().kernelGame.journal().entries; told = { to, more: journal.length - entries, entry: journal.at(-1), same: JSON.stringify(had) === JSON.stringify([cashNow(t), t.draws(), atlas.actions()]), fold: (await shown(t)).fold, words: words(t).told };
      }
      if (now === 6) {
        const have = words(t), save = JSON.parse(JSON.stringify(t.L().buildSaveData('words'))); await t.act(l => l.applyLoadedState(t.g.validateSaveDataCore(save)), 30); await t.settle(20);
        loaded = { same: JSON.stringify(words(t)) === JSON.stringify(have), quote: (await shown(t)).quote, was: view.quote };
      }
      await day(t);
    }
    // looking back at a day of the past quotes nobody
    await tabTo(t, 2); await click(t, atlas.root().querySelector('button[data-move^="day:"]')); await tabTo(t, 1); const past = [atlas.title(), atlas.text('.atlas-quote')]; await click(t, atlas.button('now'));
    delete cash[t.L().gameState.day]; replayAgrees(t, cash);
    return { opening, first, seen, told, loaded, past, remarks: remarks(t), words: words(t), stamp: t.L().gameState.rulesVersion };
  },
  /** A rival that has nothing to announce. */
  async silent(t, { who, seed, difficulty, contested }) {
    await toMenu(t); await startOnAtlas(t, { who, seed, mode: 'ai', difficulty, settings: { contestedRules: contested, winCondition: 'money' } });
    const views = []; for (let k = 0; k < 9 && !t.over(); k++) { views.push(await shown(t)); await day(t); }
    return { views: views.map(({ quote, says, did, fold, tells, claimed }) => [quote, says, did, fold, tells.length, claimed.length]), remarks: remarks(t), stamp: t.L().gameState.rulesVersion };
  },
  /** The rival's moves of some days, with or without the player looking at everything, asking and trying things out. */
  async moves(t, { who, seed, difficulty, contested, look }) {
    await toMenu(t); await startOnAtlas(t, { who, seed, mode: 'ai', difficulty, settings: { contestedRules: contested, winCondition: 'money' } });
    for (let k = 0; k < 4 && !t.over(); k++) { if (look) { await lookAround(t); await t.act(l => l.kernelGame.outlook()); } await day(t); }
    return t.L().kernelGame.journal().entries.filter(e => e[0] === 'm' && e[2] === 1).map(e => e[3]);
  }
};

if (inPage) await playPage(pages);
else test('what the rival says and hears', { concurrency: 3 }, async all => {
  const one = (name, run) => all.test(name, run), page = (name, given) => openPage(import.meta.url, name, { given });
  await Promise.all([
    one('it announces what it is after, the screen keeps what it says and what it did apart, and your word is one entry in the journal', async () => {
      const { result: r, errors } = await page('voice', { who: 1, seed: 7401, difficulty: 'expert', days: 10 }); assert.deepEqual(errors, []); assert.equal(r.stamp, 1210);
      assert.equal(r.first.length, 1, 'one sentence at the start'); assert.ok(r.opening.includes(r.first[0].text), `the opening shows it: ${r.opening}`);
      for (const { now, quote, says, did, answer, claimed, regions, said, tells, fold } of r.seen) {
        if (said.length > 0) assert.ok(quote.includes(said[0]), `day ${now}: ${quote}`); else assert.equal(quote, '', `day ${now}`);
        assert.match(says, /^“.+”$/, `day ${now}: it says`); assert.match(did, now === 1 || said.some(x => says.includes(x)) ? /^Nothing yet: it has just said so\.$|since day/ : /^(\d+ of \d+ moves? .+|Nothing yet) since day \d+\.$/, `day ${now}: it did`); assert.match(answer, /What \w+ says may be a bluff\./); assert.deepEqual([...claimed].sort(), [...regions].sort(), `day ${now}: the map marks the regions it named`);
        assert.equal(tells.length, 7, `day ${now}: seven regions to tell`); assert.match(fold, /^Tell \w+ where you go next/);
      }
      assert.deepEqual([r.told.more, r.told.entry, r.told.same], [1, ['s', 0, r.told.to], true], 'one entry, no action, no cash, no dice'); assert.match(r.told.fold, /You said .+ on day 3\./); assert.deepEqual(r.told.words.at(-1), { region: r.told.to, day: 3, kept: null });
      assert.deepEqual([r.loaded.same, r.loaded.quote], [true, r.loaded.was], 'the same words after loading'); assert.match(r.past[0], /^Day \d+, as it was\.$/); assert.equal(r.past[1], '', 'nobody is quoted while you look back');
      assert.equal(r.remarks.length, r.words.said.length, 'every remark went to the messages once'); assert.ok(r.words.said.length >= 2, 'a new season, a new announcement');
    }),
    one('Easy has nothing to announce, and in a Classic match nobody has', async () => {
      for (const [difficulty, contested, stamp] of [['easy', true, 1210], ['expert', false, 1160]]) {
        const { result: r, errors } = await page('silent', { who: 2, seed: 7402, difficulty, contested }); assert.deepEqual(errors, []); assert.equal(r.stamp, stamp);
        assert.deepEqual(r.remarks, []); for (const view of r.views) assert.deepEqual(view, ['', '', '', '', 0, 0], difficulty);
      }
    }),
    one('it cannot see what you look at: the same moves, whether you open everything first or not', async () => {
      for (const contested of [true, false]) {
        const given = { who: 3, seed: 7403, difficulty: 'expert', contested }, [plain, curious] = await Promise.all([page('moves', { ...given, look: false }), page('moves', { ...given, look: true })]);
        assert.deepEqual([...plain.errors, ...curious.errors], []); assert.ok(plain.result.length >= 10); assert.deepEqual(curious.result, plain.result);
      }
    })
  ]);
});
