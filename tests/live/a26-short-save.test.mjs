// A save holds facts only. What was left out of it is there again when the match is opened, and the match goes on as if it had never been closed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from '../../tools/live/golden.mjs';
import { agree, click, startOnAtlas, toMenu } from './atlas.mjs';
import { inPage, openPage, playPage } from './page.mjs';

const SUMMARIES = ['economicGeographyState', 'stateCapacityState', 'publicFinanceState', 'householdEconomyState'];
const seen = t => { const { gameState } = t.L(); return { print: fingerprint(t), summaries: Object.fromEntries(SUMMARIES.map(key => [key, JSON.stringify(gameState[key]) ?? ''])), world: ['events', 'intents', 'deferred', 'windows', 'history', 'patterns'].map(list => `${list} ${JSON.stringify(gameState.worldReaction?.[list])}`) }; };
const morning = async (t, days) => {
  for (let n = 0; n < days; n++) {
    for (let k = 0; k < 3; k++) { const best = t.L().kernelGame.advice(); if (!best) break; await t.act(l => { l.kernelGame.press(best, true); }); }
    assert.ok(await t.endDay(60000)); await agree(t);
  }
  await t.settle(30); return seen(t);
};
const pages = {
  async played(t, { experience, contested }) {
    await toMenu(t); await startOnAtlas(t, { who: 1, seed: 4242, mode: 'ai', experience, settings: { rivalTurnPace: 'instant', moveCheck: 'off', contestedRules: contested } }); await agree(t);
    const shut = await morning(t, 6), slots = ['a', 'b'].map(k => localStorage.getItem(`aussie-adventure.v99.recovery.${k}`)).filter(Boolean);
    return { shut, slots: slots.map(text => text.length), kept: Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])), later: await morning(t, 2) };
  },
  async again(t) {
    await click(t, document.querySelector('[data-testid="atlas-setup"] [data-move=resume]')); await t.waitFor(() => t.L().gameState.gameMode === 'game'); await t.settle(30);
    return { open: seen(t), later: await morning(t, 2) };
  }
};
const differ = (a, b, known) => Object.keys({ ...a.print.keys, ...b.print.keys }).filter(key => a.print.keys[key] !== b.print.keys[key] && !known.includes(key.replace('match.', '')));
/** What loading has always written anew (V11.5 as well): records of the screen, of tools and of times, and the empty lists a save brings along. */
const ANEW = 'autoModeRuntime commandCenterState firstRun matchShape opponentDialogue activeTimelineId approvalRevisionCountMap expeditionTargets rejectedProposalSignatures whatIfTimelines worldReaction backgroundAI'.split(' ');

if (inPage) await playPage(pages);
else test('a match opened from its short save', { concurrency: 2 }, async all => {
  await Promise.all([{ experience: 'full' }, { experience: 'explorer' }, { experience: 'full', contested: true }].map(given => all.test(JSON.stringify(given), async () => {
    const { result: { shut, kept, later } } = await openPage(import.meta.url, 'played', { given, atlas: true }), { result: again, errors } = await openPage(import.meta.url, 'again', { storage: kept, atlas: true });
    assert.deepEqual(errors, []);
    assert.deepEqual(differ(shut, again.open, [...ANEW, 'publicFinance', 'matchBoard']), [], 'opened: only the short number of the finance inputs'); // and the board of a contested match with its last known day
    assert.deepEqual(differ(later, again.later, [...ANEW, 'challengeCompletions', 'contentState']), [], 'two days later: only numbers of entries and times');
    for (const key of SUMMARIES) assert.equal(again.open.summaries[key], shut.summaries[key], key);
    assert.deepEqual(again.open.world, shut.world, 'the world remembers the same');
    assert.deepEqual(again.open.print.core, shut.print.core); assert.deepEqual(again.later.print.core, later.print.core);
  })));
});
