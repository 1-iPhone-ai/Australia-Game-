// The two windows of the start page: what they say about the kept matches and the campaign, and what their buttons start.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';

const g = await game(), ODD = /NaN|undefined|Infinity|\[object|null|  |\.\.|\$-| · |, ,|, \.|\bvs\b/, tidy = said => said.replace(/\u2060/g, '');
const lines = page => page.parts.flatMap(part => [part.title, ...(part.blocks ?? []).flatMap(b => (b.text !== undefined ? [b.text] : b.rows.flatMap(r => [r.label, r.text, r.title, r.move?.title, r.move?.spoken])))]).concat(page.title, ...page.actions.map(a => a.title)).filter(one => one !== undefined);
const facts = (page, key) => page.parts.find(part => part.key === key)?.blocks.find(b => b.kind === 'facts')?.rows ?? [];
const TODAY = '2026-12-24', noon = Date.UTC(2026, 11, 24, 12);
const entry = (id, change = {}) => ({
  id, at: noon - id * 86400000, mode: 'ai', experienceMode: 'explorer', difficulty: 'medium', character: 'Tourist', seed: 100 + id, winMetric: 'money', playerScore: 21000 + id, rivalScore: 18000, outcome: 'win', endCause: 'day_limit', daysPlayed: 29, matchLength: 29,
  scenarioId: null, scenarioTitle: null, dailyKey: null, campaign: false, actionsPerDay: 3, rules: g.V120_RULES_VERSION, rival: 'Explorer', ...change
});
const scene = (entries, change = {}) => ({ record: { version: 1, nextId: 1000, entries }, today: TODAY, goal: 'money', scenarios: 0, daily: null, ...change });

test('every kind of kept match is told in plain words, newest first, and can be played again when it has a number', () => {
  const kept = [
    entry(1), entry(2, { rules: g.V120_CONTESTED_RULES_VERSION, outcome: 'loss', difficulty: 'expert', rival: 'Scientist', winMetric: 'regions', playerScore: 3, rivalScore: 5 }), entry(3, { mode: 'single', difficulty: '', rivalScore: null, outcome: 'completed', rival: undefined, rules: 1150 }),
    entry(4, { mode: 'grand_tour', winMetric: 'stamps', playerScore: 8, rivalScore: 1, daysPlayed: 6, endCause: 'grand_tour_finale', rules: 1150 }), entry(5, { mode: 'scenario', scenarioId: 'outback_siege', scenarioTitle: 'Outback Siege', daysPlayed: 1, rival: undefined }),
    entry(6, { mode: 'scenario', scenarioId: 'x', scenarioTitle: 'A long name', outcome: 'loss', rival: undefined }), entry(7, { mode: 'team_ai_vs_ai', outcome: 'watched', rival: undefined, rules: 1110 }), entry(8, { mode: 'team_human_ai_vs_ai_ai', rules: 1110, rival: undefined }),
    entry(9, { at: null, seed: null, rules: undefined, rival: undefined, actionsPerDay: undefined }), entry(10, { campaign: true, endCause: 'mercy_rival', outcome: 'loss', daysPlayed: 12 })
  ];
  const last = g.pageOfPastMatches(scene(kept, { scenarios: 2 }), 'Tourist', false), all = g.pageOfPastMatches(scene(kept, { scenarios: 2 }), 'Tourist', true);
  for (const page of [last, all]) for (const line of lines(page)) assert.doesNotMatch(tidy(line), ODD, line);
  assert.equal(facts(last, 'matches').length, 5); assert.deepEqual(facts(all, 'matches').map(row => Number(row.key)), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  const row = id => { const { label, text, move } = facts(all, 'matches').find(one => one.key === String(id)); return { label: tidy(label), text: tidy(text), move: move?.key }; };
  assert.deepEqual(row(1), { label: 'Won, $21,001 to $18,000', text: 'Against the Explorer, medium, as the Tourist. 29 days. 23 December. Match number 101.', move: 'again:1' });
  assert.deepEqual(row(2), { label: 'Lost, 3 to 5 regions', text: 'Against the Scientist, Contested Australia, expert, as the Tourist. 29 days. 22 December. Match number 102.', move: 'again:2' });
  assert.match(row(3).text, /^On your own, as the Tourist\./); assert.match(row(4).text, /^Grand Tour against the Explorer, medium, as the Tourist\. 6 days\./); assert.equal(row(4).label, 'Won, 8 to 1 stamps');
  assert.equal(row(5).label, 'Won, goals met on day 1'); assert.match(row(5).text, /^Scenario “Outback Siege”, as the Tourist\. /); assert.equal(row(5).move, undefined); assert.equal(row(6).label, 'Lost, goals not met'); assert.match(row(7).text, /^Watch, medium\. /); assert.match(row(8).text, /^With a partner, medium/);
  assert.equal(row(9).move, undefined); assert.equal(row(9).text, 'Against a rival, medium, as the Tourist. 29 days.'); assert.match(row(10).text, /a chapter of the campaign, medium, as the Tourist\. 12 days\. It ended early: the rival was far ahead\./);
  assert.match(tidy(last.parts[0].blocks[0].text), /^\d wins?, \d loss/); assert.ok(lines(last).includes('Show all 10')); assert.ok(lines(all).includes('Show the last five')); assert.match(tidy(lines(last).join(' ')), /2 scenarios completed\./); assert.equal(last.actions[0].key, 'clear');
  // The best of a kind says by which rules it was reached, when those are not today's.
  const bests = tidy(facts(all, 'bests').map(one => one.text).join('\n')); assert.match(bests, /by earlier rules/); assert.doesNotMatch(bests, /by the rules of V11\.5/); assert.match(tidy(facts(g.pageOfPastMatches(scene([entry(1, { rules: 1150 })]), 'Tourist', false), 'bests')[0].text), /by the rules of V11\.5\.$/);
  const g2 = facts(g.pageOfPastMatches(scene([entry(1), entry(2, { playerScore: 30000 }), entry(3, { actionsPerDay: 5 })]), 'Tourist', false), 'bests').map(one => tidy(`${one.label}: ${one.text}`)); assert.equal(g2.length, 2); assert.ok(g2.some(one => /^\$30,000: .*The best of 2\.$/.test(one)) && g2.some(one => /5 actions a day/.test(one)), g2.join(' | '));
});

test('a kept match starts again as it was: character, rival, strength, number and rules', () => {
  const names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
  for (const [id, change, more] of [[1, {}, { contested: undefined }], [2, { rules: 1210, difficulty: 'expert', character: 'Scientist', rival: 'Businessman' }, { contested: true }], [3, { mode: 'grand_tour', rules: 1150 }, {}], [4, { mode: 'single', difficulty: '', rival: undefined }, {}]]) {
    const one = entry(id, change), start = g.pastMatchStart(scene([one]), `again:${id}`, 'Tourist'), made = g.resolveMatchJournalStart(start);
    assert.equal(made.seed, one.seed); assert.equal(made.mode, one.mode); assert.equal(made.difficulty, one.difficulty || 'medium'); assert.equal(names[made.characterIndex], one.character); assert.equal(made.rival === undefined ? undefined : names[made.rival], one.rival); assert.equal(made.contested, more.contested);
  }
  assert.equal(g.pastMatchStart(scene([entry(1)]), 'again:9', 'Tourist'), null); assert.equal(g.pastMatchStart(scene([entry(1, { mode: 'scenario' })]), 'again:1', 'Tourist'), null);
  const input = { selectedMode: 'ai', scenarioActive: false, scenarioId: null, scenarioVictory: null, experienceMode: 'explorer', difficulty: 'hard', characterName: 'Tourist', seed: 5, winCondition: 'money', outcome: { playerWon: true, playerValue: 1, aiValue: 0, endCause: null }, matchEnd: null, day: 30, totalDays: 30, dailyCandidateKeys: [], campaignChapter: false, rules: 1160 };
  assert.equal(g.buildMatchJournalDraft({ ...input, rivalName: 'Scientist' }).rival, 'Scientist'); assert.ok(!('rival' in g.buildMatchJournalDraft(input))); assert.ok(!('rival' in g.buildMatchJournalDraft({ ...input, selectedMode: 'single', rivalName: 'Scientist' })));
  const filed = g.sanitizeMatchJournalEntry({ ...g.buildMatchJournalDraft({ ...input, rivalName: 'Scientist' }), id: 3, at: noon }); assert.equal(filed.rival, 'Scientist', 'it survives being stored and read');
});

test('the match of the day: one number for everybody, by set rules or by the player\'s own character', () => {
  const empty = g.pageOfPastMatches(scene([]), 'Scientist', false); assert.match(tidy(lines(empty).join(' ')), /Finish a match and its result stands here/); assert.deepEqual(empty.actions, []);
  const [own] = facts(empty, 'daily'); assert.equal(own.label, '24 December 2026'); assert.match(tidy(own.text), /You play it as the Scientist, by Classic rules, against a medium rival\. Not played yet today\.$/);
  const start = g.pastMatchStart(scene([]), 'daily', 'Scientist'); assert.equal(start.character, 'Scientist'); assert.equal(g.resolveMatchJournalStart(start).contested, undefined);
  const daily = g.dailyRulesForDate(TODAY), set = scene([], { daily }), [pinned] = facts(g.pageOfPastMatches(set, 'Scientist', false), 'daily'); assert.match(tidy(pinned.text), new RegExp(`^${daily.character}, \\d+ days, most|^${daily.character}, \\d+ days, highest`)); assert.match(tidy(pinned.text), /the same for everybody/); assert.doesNotMatch(tidy(pinned.text), ODD);
  assert.equal(g.pastMatchStart(set, 'daily', 'Scientist').character, daily.character); assert.equal(g.pageOfPastMatches(scene([], { today: null }), 'Tourist', false).parts.some(part => part.key === 'daily'), false, 'without a date there is none');
  const played = g.pageOfPastMatches(scene([entry(1, { dailyKey: TODAY, winMetric: 'regions', playerScore: 4 })]), 'Tourist', false); assert.match(tidy(facts(played, 'daily')[0].text), /Played 1 time today with another goal\./);
  assert.equal(g.pastDate('2026-01-05', TODAY), '5 January'); assert.equal(g.pastDate('2025-12-31', TODAY), '31 December 2025'); assert.equal(g.pastDate(TODAY, null), '24 December 2026'); assert.equal(g.pastDate(TODAY, TODAY), 'today'); assert.equal(g.pastDate('', TODAY), '');
});

test('the campaign says where it stands, offers exactly the step the game takes next, and claims nothing it does not do', () => {
  const none = g.pageOfCampaign(null); assert.deepEqual(none.actions.map(a => a.key), ['campaign:new']); assert.equal(tidy(g.campaignLine(null)), '8 matches in a row');
  let at = g.startCampaign(77, { ...g.DEFAULT_GAME_SETTINGS, rivalryCampaignEnabled: true }); const steps = [];
  for (let n = 0; n < 40 && g.campaignNextStep(at) !== 'none'; n++) {
    const step = g.campaignNextStep(at), page = g.pageOfCampaign(at), chapter = at.chapterIndex + 1; steps.push(step); for (const line of lines(page)) assert.doesNotMatch(tidy(line), ODD, line);
    assert.doesNotMatch(lines(page).join(' '), new RegExp(at.rivalProfile.name), 'the campaign\'s own rival never plays, so it is not promised'); const go = page.actions.find(a => a.key === 'campaign:go'); assert.ok(go && page.actions.some(a => a.key === 'campaign:new'));
    if (step === 'begin') { assert.equal(go.title, `Start chapter ${chapter}`); at = g.beginChapter(at); continue; }
    if (step === 'restart') { assert.equal(go.title, `Start chapter ${chapter} again`); at = g.completeChapter(at, { chapterIndex: at.chapterIndex, outcome: chapter % 3 ? 'won' : 'lost', scoreMetric: 'money', playerScore: 20000 + n, rivalScore: 15000, daysPlayed: 29, finalRegion: 'NSW', branch: { kind: 'none' } }); continue; }
    if (step === 'advance') { assert.match(tidy(lines(page).join(' ')), new RegExp(`Chapter ${chapter}: (won|lost), \\$20,\\d+ to \\$15,000\\.`)); assert.equal(go.title, `On to chapter ${chapter + 1}`); at = g.advanceChapter(at); continue; }
    assert.equal(step, 'finish'); assert.equal(go.title, 'See how it ends'); at = g.finishCampaign(at, { endingId: g.provisionalCampaignEndingId(at) });
  }
  assert.equal(g.campaignNextStep(at), 'none'); assert.equal(steps.filter(step => step === 'begin').length, 8); const over = g.pageOfCampaign(at), said = tidy(lines(over).join(' ')); assert.match(said, /The campaign is over: you finished ahead\./); assert.match(said, /So far: 6 won, 2 lost/); assert.deepEqual(over.actions.map(a => a.key), ['campaign:new']); assert.equal(g.campaignLine(at), 'Finished');
  assert.equal(facts(over, 'results').length, 8);
});
