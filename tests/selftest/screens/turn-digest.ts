// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { V95_EXISTING_SUITES } from '../../../src/game/saves/stability-and-release-checks';
import { fmtMoney } from '../../../src/game/data/foundations-v99';
import {
  buildTurnDigest, readTurnDigestCollapsed, V99_DIGEST_LINE_MAX_CHARS, V99_DIGEST_MAX_ACTOR_LINES, V99_DIGEST_MAX_HEADS_UP_LINES, V99_DIGEST_MAX_OUTCOMES,
  V99_DIGEST_MAX_WORLD_LINES, V99_DIGEST_NO_LINES, V99_TURN_DIGEST_STORAGE_KEY, V99_TURN_DIGEST_TITLE, v99AdvanceDigestTracker, v99ClassifyDigestNote,
  type V99DigestActivity, v99DigestActivityOf, type V99DigestActorSnapshot, v99DigestClipAtSentence, v99DigestDaysLabel, v99DigestFilterToasts,
  v99DigestFoldedLabel, v99DigestHistoryCount, v99DigestIsOwnTurnEnd, v99DigestLaneClearClass, v99DigestLaneSide, type V99DigestLaneSide,
  v99DigestNeedsAnswer, v99DigestNeverFolds, v99DigestNightStillLanding, type V99DigestNote, type V99DigestNoteKind, type V99DigestObservation,
  type V99DigestOutcome, type V99DigestOutcomeKind, v99DigestPlainText, v99DigestPlayerActed, v99DigestRegionName, type V99DigestScore,
  v99DigestScoreLine, v99DigestScoreText, type V99DigestScoreUnit, v99DigestScoreUnitOf, v99DigestShowAllLabel, v99DigestShownOutcomes, v99DigestSigned,
  type V99DigestSnapshot, v99DigestSnapshotOf, v99DigestStartsCollapsed, type V99DigestTracker, v99DigestWaitingLines, v99ParseDigestOutcome,
  V99TurnDigestCardView, type V99TurnDigestInput, writeTurnDigestCollapsed,
} from '../../../src/game/screens/turn-digest';
import { createV99MemoryStorage } from '../data/foundations-v99';
// </imports>

export function runV99TurnDigestSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  check('v99td_00_registered', 'Suite v99td is registered in V95_EXISTING_SUITES', () => V95_EXISTING_SUITES.some(s => s.id === 'v99td') || 'v99td is not registered');

  const json = (v: unknown) => JSON.stringify(v);
  const RIVAL = 'Scientist AI';
  const rival = (cash: number, region = 'Australian Capital Territory'): V99DigestActorSnapshot => ({ id: 'ai', name: RIVAL, side: 'rival', cash, region });
  const snap = (o: Partial<V99DigestSnapshot> = {}): V99DigestSnapshot => ({ day: 3, weather: 'Rainy', marketTrend: 'stable', cash: 1000, actors: [rival(1588)], score: { mine: 1000, rival: 1588, unit: 'money', team: false }, prices: {}, ...o });
  const note = (id: string, message: string, type = 'info', persistent = false, extra: Partial<V99DigestNote> = {}): V99DigestNote => ({ id, type, notificationType: 'system', message, persistent, ...extra });
  // A real rival turn, word for word as the game raised it (Medium rival, day 3 → 4 of an AI Opponent match).
  const wonTurn = (): V99DigestNote[] => [
    note('n1', 'Your turn ended'),
    note('n2', `🤖 ${RIVAL}'s turn begins`, 'ai', true),
    note('n3', `🤖 ${RIVAL} completed Visit Australian War Memorial and won $750!`, 'ai'),
    note('n4', `🤖 ${RIVAL} completed Tour Parliament House and won $700!`, 'ai'),
    note('n5', `🤖 ${RIVAL} failed Hot air ballooning over Canberra and lost $500`, 'ai'),
    note('n6', `🤖 ${RIVAL} ended their turn`, 'ai', true),
    note('n7', 'Day 4 begins', 'info', true),
    note('n8', 'Event: Tourism Surge in New South Wales!', 'event', true),
    note('n9', 'Market trend: falling', 'market', true),
    note('n10', 'Weather: Stormy - Dangerous conditions, higher travel costs', 'info', true),
    note('n11', '📰 Renewables Auction: A capacity auction favours energy investment for a few days.', 'event', true)
  ];
  const wonAfter = () => snap({ day: 4, weather: 'Stormy', marketTrend: 'falling', actors: [rival(2538)], score: { mine: 1000, rival: 2538, unit: 'money', team: false } });
  const act = (o: Partial<V99DigestActivity> = {}): V99DigestActivity => ({ used: 0, region: 'QLD', goods: 0, loans: 0, cash: 1000, ...o });
  const obs = (o: Partial<V99DigestObservation> = {}): V99DigestObservation => ({ epoch: 1, turnKey: '3:5', humanTurn: true, activity: act(), snapshot: snap(), notes: [], waiting: V99_DIGEST_NO_LINES, ...o });
  const run = (steps: Array<V99DigestObservation | null>): V99DigestTracker | null => steps.reduce<V99DigestTracker | null>((t, o) => v99AdvanceDigestTracker(t, o), null);
  const theme = { card: 'card', border: 'border', shadow: 'shadow', buttonSecondary: 'btn' };
  const nodeText = (node: unknown): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(nodeText).join('');
    if (React.isValidElement(node)) return nodeText((node as React.ReactElement<{ children?: unknown }>).props.children);
    return '';
  };
  const nodeTestIds = (node: unknown): string[] => {
    if (Array.isArray(node)) return node.flatMap(nodeTestIds);
    if (!React.isValidElement(node)) return [];
    const el = node as React.ReactElement<{ children?: unknown; 'data-testid'?: string }>;
    return [...(typeof el.props['data-testid'] === 'string' ? [el.props['data-testid']] : []), ...nodeTestIds(el.props.children)];
  };

  // ---- the digest: the rival ---------------------------------------------------------------------------------------------
  check('v99td_01_rival_won', 'A rival that won: the net change is its real balance difference and the best line is what happened', () => {
    const d = buildTurnDigest({ before: snap(), after: wonAfter(), notes: wonTurn(), waiting: [] });
    if (!d) return 'no digest';
    const a = d.actors[0];
    return (d.actors.length === 1 && a.cashBefore === 1588 && a.cashAfter === 2538 && a.cashDelta === 950 && a.summary === '+$950 ($1,588 → $2,538)'
      && a.best === 'won $750 at Visit Australian War Memorial' && json(a.outcomes) === json(['won $750 at Visit Australian War Memorial', 'won $700 at Tour Parliament House', 'lost $500 at Hot air ballooning over Canberra'])
      && a.moves === 3 && a.idle === false && d.dayFrom === 3 && d.dayTo === 4 && d.headline.startsWith(`${RIVAL} +$950 — won $750 at Visit Australian War Memorial`)) || json({ a, headline: d.headline });
  });
  check('v99td_02_rival_lost', 'A rival that lost: the loss is the best line, the balance went down and the gap moved the player\'s way', () => {
    const d = buildTurnDigest({ before: snap(), after: snap({ day: 4, actors: [rival(1088)], score: { mine: 1000, rival: 1088, unit: 'money', team: false } }),
      notes: [note('a', 'Your turn ended'), note('b', `🤖 ${RIVAL} failed Surf at Gold Coast and lost $500`, 'ai'), note('c', 'Day 4 begins', 'info', true)], waiting: [] });
    if (!d) return 'no digest';
    const a = d.actors[0];
    return (a.cashDelta === -500 && a.summary === '−$500 ($1,588 → $1,088)' && a.best === 'lost $500 at Surf at Gold Coast' && d.score !== null && d.score.trend === 'better'
      && d.score.text === 'You trail by $88 (you trailed by $588)' && d.headline.includes('−$500 — lost $500 at Surf at Gold Coast')) || json({ a, score: d.score, headline: d.headline });
  });
  check('v99td_03_rival_did_nothing', 'A rival that did nothing is reported as such — "is thinking…" and refused attempts are not moves', () => {
    const d = buildTurnDigest({ before: snap(), after: snap({ day: 4 }), notes: [note('a', 'Your turn ended'), note('b', `🤖 ${RIVAL}'s turn begins`, 'ai', true), note('c', `🤖 ${RIVAL} is thinking...`, 'ai'),
      note('d', `🤖 ${RIVAL} can't afford travel (needs $300)`, 'ai'), note('e', `🤖 ${RIVAL} ended their turn — no more useful moves`, 'ai', true), note('f', 'Day 4 begins', 'info', true)], waiting: [] });
    if (!d) return 'no digest';
    const a = d.actors[0];
    return (a.idle === true && a.moves === 0 && a.best === null && a.outcomes.length === 0 && a.cashDelta === 0 && a.summary === 'made no moves — cash unchanged at $1,588'
      && d.headline.startsWith(`${RIVAL} made no moves`) && d.score !== null && d.score.trend === 'same' && d.score.text === 'You trail by $588 (unchanged)' && d.foldedCount === 6) || json({ a, d });
  });
  check('v99td_04_net_cash_is_the_balance', 'The net cash change comes from the two balances, never from adding up sentences', () => {
    // The sentences mention +$750 only; travel and a purchase that raised no amount took the rest.
    const d = buildTurnDigest({ before: snap(), after: snap({ day: 4, actors: [rival(1688, 'Queensland')] }), notes: [note('a', `🤖 ${RIVAL} completed Visit Uluru and won $750!`, 'ai'), note('b', `🤖 ${RIVAL} bought Hiking Boots`, 'ai')], waiting: [] });
    if (!d) return 'no digest';
    const a = d.actors[0];
    return (a.cashDelta === 100 && a.summary === '+$100 ($1,588 → $1,688)' && a.best === 'won $750 at Visit Uluru' && json(a.outcomes) === json(['won $750 at Visit Uluru', 'bought Hiking Boots', 'moved to Queensland'])) || json(a);
  });
  check('v99td_05_moved_only', 'A rival that only travelled: "moved to …" is the best line, with what it found', () => {
    const d = buildTurnDigest({ before: snap(), after: snap({ day: 4, actors: [rival(1288, 'Western Australia')] }), notes: [note('a', `🤖 ${RIVAL} traveled to Northern Territory and found Aboriginal Art`, 'ai'),
      note('b', `🤖 ${RIVAL} traveled to Western Australia (inventory full, couldn't collect Iron Ore)`, 'ai'), note('c', `🤖 ${RIVAL} leveled up to level 2!`, 'levelup', true)], waiting: [] });
    if (!d) return 'no digest';
    const a = d.actors[0];
    return (a.best === 'moved to Western Australia' && json(a.outcomes) === json(['moved to Northern Territory (found Aboriginal Art)', 'moved to Western Australia', 'reached level 2']) && a.moves === 2 && a.cashDelta === -300 && d.foldedCount === 3) || json(a);
  });
  check('v99td_06_unknown_before_not_guessed', 'An actor that was not in the "before" picture gets no invented change', () => {
    const d = buildTurnDigest({ before: snap({ actors: [] }), after: snap({ day: 4 }), notes: [note('a', `🤖 ${RIVAL} sold Wine for $138`, 'ai')], waiting: [] });
    if (!d) return 'no digest';
    const a = d.actors[0];
    return (a.cashBefore === null && a.cashDelta === null && a.summary === 'cash $1,588' && a.best === 'sold Wine for $138' && !d.headline.includes('±')) || json({ a, headline: d.headline });
  });

  // ---- the digest: no rival, teams ------------------------------------------------------------------------------------------
  check('v99td_07_single_player_no_rival', 'Single Player: no rival section and no score line; the day still gets a digest', () => {
    const d = buildTurnDigest({ before: snap({ actors: [], score: null, weather: 'Sunny' }), after: snap({ day: 4, actors: [], score: null, weather: 'Sunny' }),
      notes: [note('a', 'Your turn ended'), note('b', 'Day 4 begins', 'info', true), note('c', 'Market trend: stable', 'market', true), note('d', 'Weather: Sunny - Perfect weather for outdoor activities', 'info', true)], waiting: [] });
    if (!d) return 'no digest';
    return (d.actors.length === 0 && d.moreActors === 0 && d.score === null && d.world.length === 0 && d.steady === 'No change: weather still Sunny, market still stable'
      && d.foldedCount === 4 && d.noteCount === 4 && d.headline === 'Nothing changed that affects today') || json(d);
  });
  check('v99td_08_team_one_line_per_actor_capped', 'Team modes: one line per other actor in turn order, allies marked, capped with a count of the rest', () => {
    const team = (cash: number[]): V99DigestActorSnapshot[] => [
      { id: 'ai', name: 'Scientist AI', side: 'rival', cash: cash[0], region: 'Queensland' }, { id: 'ally_ai', name: 'Businessman Ally', side: 'ally', cash: cash[1], region: 'Queensland' },
      { id: 'opponent_ai_2', name: 'Explorer AI', side: 'rival', cash: cash[2], region: 'Queensland' }, { id: 'extra', name: 'Tourist AI', side: 'rival', cash: cash[3], region: 'Queensland' }];
    const d = buildTurnDigest({ before: snap({ actors: team([1177, 1500, 1200, 900]), score: { mine: 2500, rival: 2300, unit: 'money', team: true } }),
      after: snap({ day: 4, actors: team([992, 2008, 1200, 950]), score: { mine: 3008, rival: 2192, unit: 'money', team: true } }),
      notes: [note('a', 'Scientist AI crafted Heat Shielding Suit.', 'ai'), note('b', 'Scientist AI failed Surf at Gold Coast and lost $185.', 'ai'), note('c', 'Businessman Ally completed Tour Great Barrier Reef and won $508.', 'ai'),
        note('d', 'Tourist AI sold Opal for $50.', 'ai')], waiting: [] });
    if (!d) return 'no digest';
    return (d.actors.length === V99_DIGEST_MAX_ACTOR_LINES && d.moreActors === 1 && json(d.actors.map(a => a.actorId)) === json(['ai', 'ally_ai', 'opponent_ai_2'])
      && d.actors[0].best === 'lost $185 at Surf at Gold Coast' && json(d.actors[0].outcomes) === json(['crafted Heat Shielding Suit', 'lost $185 at Surf at Gold Coast']) && d.actors[0].cashDelta === -185
      && d.actors[1].side === 'ally' && d.actors[1].best === 'won $508 at Tour Great Barrier Reef' && d.actors[2].idle === true
      && d.score !== null && d.score.text === 'Your team leads by $816 (your team led by $200)' && d.foldedCount === 4
      && d.headline.startsWith('Scientist AI −$185, Businessman Ally +$508, Explorer AI ±$0 +1 more')) || json(d);
  });

  // ---- folding ----------------------------------------------------------------------------------------------------------------
  check('v99td_09_folding_count', 'The folded count is exactly the routine notifications the card stands in for', () => {
    const d = buildTurnDigest({ before: snap(), after: wonAfter(), notes: [...wonTurn(), note('n12', '🧭 Team Strategy rev 2 (replan): World change')], waiting: [] });
    if (!d) return 'no digest';
    // boundary 4 + rival sentences 3 + the three world lines shown (two events, the weather); the trend line lost its place to them and the advisor line is not the digest's.
    return (d.noteCount === 12 && d.foldedCount === 10 && json(d.foldedIds) === json(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n10', 'n11'])
      && d.foldedIds.every(id => d.noteIds.includes(id)) && new Set(d.foldedIds).size === d.foldedIds.length) || json({ folded: d.foldedIds, n: d.noteCount });
  });
  check('v99td_10_critical_never_folded', 'Critical and decision items are never folded: they stay toasts; what can be answered is listed as waiting on the player, the rest leads the world lines (W4A, f3-05)', () => {
    const must: V99DigestNote[] = [
      note('g', 'High risk action detected', 'warning', true, { guardianRiskId: 'risk_1' }),
      note('e', 'Could not complete the trade', 'error'),
      note('w', 'Market Crash is active on you.', 'warning', true),
      note('m', '⚠️ Mercy rule: Scientist AI leads 5-to-1 for 3 of 5 days. Close the gap or the match ends in 2 days.', 'warning', true),
      note('m2', 'Mercy rule: your count is back to 0 — you no longer lead 5-to-1. The match plays on.', 'info', true),
      note('t', '⏳ Three days to play, today included: the match ends when day 29 ends.', 'info', true),
      note('f', '🏁 Final day! The match ends when this day ends — sell, repay and make your last moves now.', 'warning', true),
      note('d', '⚖️ Decision: Conservation or Growth', 'event', true),
      note('b', 'You are close to bankrupt — sell goods or take a loan', 'info', true),
      note('r', 'Trade offer is waiting for your answer', 'info', true),
      note('x', '[RESCUE] Emergency plan started', 'info', true)
    ];
    const d = buildTurnDigest({ before: snap(), after: wonAfter(), notes: [...wonTurn(), ...must], waiting: [] });
    if (!d) return 'no digest';
    const leaked = must.filter(n => d.foldedIds.includes(n.id)).map(n => n.id);
    const classes = must.filter(n => v99ClassifyDigestNote(n, [RIVAL]).kind !== 'attention' || !v99DigestNeverFolds(n)).map(n => n.id);
    return (leaked.length === 0 && classes.length === 0 && json(d.waiting) === json(['Decision: Conservation or Growth', 'Trade offer is waiting for your answer']) && d.moreWaiting === 0
      && d.world[0] === 'High risk action detected' && d.world.slice(0, V99_DIGEST_MAX_HEADS_UP_LINES).every(line => !d.waiting.includes(line)) && d.foldedCount === 10 && d.headline.includes('2 waiting on you')) || json({ leaked, classes, waiting: d.waiting, world: d.world, more: d.moreWaiting, folded: d.foldedCount });
  });
  check('v99td_11_classification', 'Each notification is one of: turn bookkeeping, an actor\'s result, a world line, attention, or not the digest\'s business', () => {
    const names = ['Scientist AI', 'Scientist AI Prime', 'Businessman Ally'];
    const table: Array<[V99DigestNote, V99DigestNoteKind, number]> = [
      [note('1', 'Your turn ended'), 'boundary', -1], [note('2', "🤖 Scientist AI's turn begins", 'ai', true), 'boundary', 0], [note('3', '🤖 Scientist AI Prime ended their turn — stopped retrying', 'ai', true), 'boundary', 1],
      [note('4', 'Day 12 begins', 'info', true), 'boundary', -1], [note('5', '🤖 Scientist AI Prime sold Gold for $90', 'ai'), 'actor', 1], [note('6', 'Businessman Ally crafted Heat Shielding Suit.', 'ai'), 'actor', 2],
      [note('7', '🤖 Scientist AI leveled up to level 3!', 'levelup', true), 'actor', 0], [note('8', '⚡ Efficiency Expert! Scientist AI performed action instantly!', 'ai'), 'actor', 0],
      [note('9', 'Weather: Rainy - Slippery conditions, but great for museums', 'info', true), 'weather', -1], [note('10', 'Market trend: rising', 'market', true), 'trend', -1],
      [note('11', 'Event: Mining Boom in Western Australia!', 'event', true), 'event', -1], [note('12', 'Sold Gold for $120', 'money'), 'other', -1], [note('13', 'AI Battle started! Difficulty: Medium', 'ai', true), 'other', -1],
      [note('14', '🧠 Background AI: Businessman Ally\'s economy task is effectively complete', 'info'), 'other', -1], [note('15', 'You leveled up to level 2!', 'levelup', true), 'other', -1],
      [note('16', 'Scientist AI is thinking about a trade with you — respond', 'ai'), 'attention', -1],
      [note('17', '🤖 Scientist AI: Loan payment of $75 is due tomorrow', 'ai'), 'actor', 0], [note('18', '🤖 Investor Interest! Scientist AI received $300 to catch up.', 'ai', true), 'actor', 0],
      [note('19', 'Season changed to Autumn. Challenges have refreshed with mastery tiers.', 'info', true), 'event', -1],
      [note('20', '🏁 The Final Stretch begins! High-stakes finale challenges are open in every region until the match ends (day 29).', 'event', true), 'attention', -1],
      [note('21', '🤖 The opposing team is broke. Three days under $50 will end the game.', 'ai', true), 'other', -1]
    ];
    const wrong = table.filter(([n, kind, index]) => { const c = v99ClassifyDigestNote(n, names); return c.kind !== kind || (kind !== 'other' && kind !== 'attention' && c.actorIndex !== index); }).map(([n]) => `${n.id}:${v99ClassifyDigestNote(n, names).kind}/${v99ClassifyDigestNote(n, names).actorIndex}`);
    return (wrong.length === 0 && v99ClassifyDigestNote(null, names).kind === 'attention' && v99DigestPlainText('🤖  Scientist AI\'s   turn begins ') === "Scientist AI's turn begins") || wrong.join(', ');
  });
  check('v99td_12_outcome_sentences', 'Every result sentence the rival and the team AI write is read as what happened, with its real amount', () => {
    const table: Array<[string, V99DigestOutcome | null]> = [
      ['completed Visit Uluru and won $1100!', { kind: 'won', amount: 1100, text: 'won $1,100 at Visit Uluru' }],
      ['completed Tour Great Barrier Reef and won $462.', { kind: 'won', amount: 462, text: 'won $462 at Tour Great Barrier Reef' }],
      ['failed Surf at Gold Coast and lost $185.', { kind: 'lost', amount: -185, text: 'lost $185 at Surf at Gold Coast' }],
      ['sold Research Funds for $138', { kind: 'sold', amount: 138, text: 'sold Research Funds for $138' }],
      ['used the Resource Market: 2x Gold for $1,240. Stocking up.', { kind: 'bought', amount: -1240, text: 'bought 2x Gold for $1,240' }],
      ['traveled to New South Wales and found Coal', { kind: 'moved', amount: 0, text: 'moved to New South Wales (found Coal)' }],
      ['traveled to Tasmania', { kind: 'moved', amount: 0, text: 'moved to Tasmania' }],
      ['crafted Heat Shielding Suit! (Got Coal back)', { kind: 'made', amount: 0, text: 'crafted Heat Shielding Suit' }],
      ["'s crafting failed! Materials were lost.", { kind: 'other', amount: 0, text: 'lost materials in a failed craft' }],
      ['used Market Crash!', { kind: 'other', amount: 0, text: 'used Market Crash' }],
      ['unlocked mastery: Quick Study!', { kind: 'progress', amount: 0, text: 'unlocked Quick Study' }],
      ['reached Expert tier for Visit Uluru', { kind: 'progress', amount: 0, text: 'reached Expert tier at Visit Uluru' }],
      ['invested in Vineyard (South Australia)', { kind: 'other', amount: 0, text: 'invested in Vineyard (South Australia)' }],
      ["couldn't travel due to sabotage", { kind: 'other', amount: 0, text: 'could not travel (sabotaged)' }],
      ['earned $120 from investments', { kind: 'other', amount: 120, text: 'earned $120 from investments' }],
      ['liquidated inventory for $340 to stay afloat.', { kind: 'sold', amount: 340, text: 'sold off its goods for $340' }],
      ['received $300 to catch up.', { kind: 'other', amount: 300, text: 'received $300' }],
      ['grabbed an emergency $500 loan.', { kind: 'other', amount: 500, text: 'took a $500 emergency loan' }],
      ['took an emergency loan ($500).', { kind: 'other', amount: 500, text: 'took a $500 emergency loan' }],
      ['Loan payment of $75 is due tomorrow', { kind: 'other', amount: 0, text: 'Loan payment of $75 is due tomorrow' }],
      ['is thinking...', null], ["can't afford challenge (needs $500)", null], ["doesn't have Wine to sell", null], ['has no special ability uses left', null], ['', null]
    ];
    const wrong = table.filter(([text, want]) => json(v99ParseDigestOutcome(text)) !== json(want)).map(([text]) => `${text} → ${json(v99ParseDigestOutcome(text))}`);
    return wrong.length === 0 || wrong.join(' | ');
  });

  // ---- the world, the score, waiting ------------------------------------------------------------------------------------------
  check('v99td_13_world_lines_capped', 'At most three world lines, events first; a line that lost its place keeps its toast', () => {
    const notes = [note('e1', 'Event: Tourism Surge in New South Wales!', 'event', true), note('e2', 'Event: Mining Boom in Western Australia!', 'event', true), note('e3', '📰 Renewables Auction: A capacity auction favours energy investment for a few days.', 'event', true),
      note('w', 'Weather: Stormy - Dangerous conditions, higher travel costs', 'info', true), note('t', 'Market trend: falling', 'market', true)];
    const d = buildTurnDigest({ before: snap(), after: snap({ day: 4, weather: 'Stormy', marketTrend: 'falling' }), notes, waiting: [] });
    if (!d) return 'no digest';
    return (d.world.length === V99_DIGEST_MAX_WORLD_LINES && d.world[0] === 'Event: Tourism Surge in New South Wales!' && d.world[2].startsWith('Renewables Auction')
      && json(d.foldedIds) === json(['e1', 'e2', 'e3']) && d.steady === null) || json(d);
  });
  check('v99td_14_weather_and_trend', 'Weather and market trend are world lines only when they changed; unchanged they are named as unchanged', () => {
    const notes = [note('w', 'Weather: Stormy - Dangerous conditions, higher travel costs', 'info', true), note('t', 'Market trend: falling', 'market', true)];
    const changed = buildTurnDigest({ before: snap(), after: snap({ day: 4, weather: 'Stormy', marketTrend: 'falling' }), notes, waiting: [] });
    const same = buildTurnDigest({ before: snap({ weather: 'Stormy', marketTrend: 'falling' }), after: snap({ day: 4, weather: 'Stormy', marketTrend: 'falling' }), notes, waiting: [] });
    const silent = buildTurnDigest({ before: snap(), after: snap({ day: 4, weather: 'Stormy' }), notes: [], waiting: [] });
    if (!changed || !same || !silent) return 'no digest';
    return (json(changed.world) === json(['Weather: Stormy - Dangerous conditions, higher travel costs (was Rainy)', 'Market trend: falling (was stable)']) && changed.steady === null && changed.foldedCount === 2
      && same.world.length === 0 && same.steady === 'No change: weather still Stormy, market still falling' && same.foldedCount === 2
      && json(silent.world) === json(['Weather: Stormy (was Rainy)']) && silent.steady === null) || json({ changed, same, silent });
  });
  check('v99td_15_price_of_held_goods', 'A price move on goods the player holds is a world line; small moves and goods not held are not', () => {
    const big = buildTurnDigest({ before: snap({ prices: { Wine: 120, Gold: 300 } }), after: snap({ day: 4, prices: { Wine: 150, Gold: 304 } }), notes: [], waiting: [] });
    const small = buildTurnDigest({ before: snap({ prices: { Wine: 120 } }), after: snap({ day: 4, prices: { Wine: 124 } }), notes: [], waiting: [] });
    const fresh = buildTurnDigest({ before: snap({ prices: {} }), after: snap({ day: 4, prices: { Opal: 500 } }), notes: [], waiting: [] });
    const fall = buildTurnDigest({ before: snap({ prices: { Coal: 80, Wine: 120 } }), after: snap({ day: 4, prices: { Coal: 40, Wine: 150 } }), notes: [], waiting: [] });
    if (!big || !small || !fresh || !fall) return 'no digest';
    return (json(big.world) === json(['Wine you hold: $120 → $150 each (+$30)']) && small.world.length === 0 && fresh.world.length === 0 && json(fall.world) === json(['Coal you hold: $80 → $40 each (−$40)'])) || json({ big: big.world, small: small.world, fresh: fresh.world, fall: fall.world });
  });
  check('v99td_16_score_line', 'The score line says where the gap is and where it was, in the unit of the win metric', () => {
    const s = (mine: number, rivalValue: number, unit: V99DigestScoreUnit = 'money', team = false): V99DigestScore => ({ mine, rival: rivalValue, unit, team });
    const got = [
      v99DigestScoreLine(s(1000, 1588), s(1000, 2538)), v99DigestScoreLine(s(3000, 1000), s(3000, 1000)), v99DigestScoreLine(s(900, 1000), s(1500, 1000)), v99DigestScoreLine(s(1200, 1000), s(1000, 1000)),
      v99DigestScoreLine(s(2, 3, 'regions'), s(3, 3, 'regions')), v99DigestScoreLine(s(3, 1, 'stamps'), s(3, 2, 'stamps')), v99DigestScoreLine(s(40, 60, 'pts', true), s(40, 100, 'pts', true))
    ].map(l => (l ? `${l.text}|${l.trend}` : 'null'));
    const want = ['You trail by $1,538 (you trailed by $588)|worse', 'You lead by $2,000 (unchanged)|same', 'You lead by $500 (you trailed by $100)|better', 'The scores are level (you led by $200)|worse',
      'The scores are level (you trailed by 1 region)|better', 'You lead by 1 stamp (you led by 2 stamps)|worse', 'Your team trails by 60 pts (your team trailed by 20 pts)|worse'];
    return (json(got) === json(want) && v99DigestScoreLine(null, s(1, 2)) === null && v99DigestScoreLine(s(1, 2), null) === null && v99DigestScoreLine(s(1, 2, 'money'), s(1, 2, 'regions')) === null
      && v99DigestSigned(0) === '±$0' && v99DigestSigned(1850.4) === '+$1,850' && v99DigestSigned(-500) === '−$500' && v99DigestScoreText(-2138, 'money') === '$2,138') || json(got);
  });
  check('v99td_17_waiting_lines', 'What is waiting on the player: the open decision once (not twice), then things due, then raised attention items', () => {
    const lines = v99DigestWaitingLines({ decision: { title: 'Conservation or Growth' }, upcoming: [{ turnsLeft: 0, text: 'Trade pact with Scientist AI' }, { turnsLeft: 1, text: 'Wilderness Trust: protect the coast' }, { turnsLeft: 3, text: 'Later thing' }] });
    const d = buildTurnDigest({ before: snap(), after: snap({ day: 4 }), notes: [note('d', '⚖️ Decision: Conservation or Growth', 'event', true), note('s', 'Market Crash is active on you.', 'warning', true)], waiting: lines });
    if (!d) return 'no digest';
    return (json(lines) === json(['Decision waiting: Conservation or Growth', 'Trade pact with Scientist AI — expires this turn', 'Wilderness Trust: protect the coast — due next turn'])
      && json(d.waiting) === json(lines) && d.moreWaiting === 0 && d.world[0] === 'Market Crash is active on you.' /* W4A (f3-05): a heads-up, nothing to answer */ && d.foldedCount === 0 && v99DigestWaitingLines(null) === V99_DIGEST_NO_LINES && v99DigestWaitingLines({ decision: null, upcoming: [] }) === V99_DIGEST_NO_LINES) || json({ lines, d });
  });
  check('v99td_18_own_cash_overnight', 'The player\'s own cash is reported when it moved since they ended their turn (interest, upkeep, income)', () => {
    const d = buildTurnDigest({ before: snap(), after: snap({ day: 4, cash: 950 }), notes: [], waiting: [] });
    const still = buildTurnDigest({ before: snap(), after: snap({ day: 4 }), notes: [], waiting: [] });
    if (!d || !still) return 'no digest';
    return (d.self !== null && d.self.cashDelta === -50 && d.self.text === 'Your cash: −$50 since you ended your turn ($1,000 → $950)' && still.self === null) || json({ d: d.self, still: still.self });
  });

  // ---- determinism, nothing to say ---------------------------------------------------------------------------------------------
  check('v99td_19_deterministic', 'The same input gives the same digest, word for word, and the input is left untouched', () => {
    const input = (): V99TurnDigestInput => ({ before: snap({ prices: { Wine: 120 } }), after: { ...wonAfter(), prices: { Wine: 150 } }, notes: wonTurn(), waiting: ['Decision waiting: Conservation or Growth'] });
    const a = input(), keep = json(a);
    const first = json(buildTurnDigest(a)), second = json(buildTurnDigest(a)), third = json(buildTurnDigest(input()));
    return (first === second && second === third && json(a) === keep && first !== 'null') || 'digest differs between runs or the input was changed';
  });
  check('v99td_20_empty_is_null', 'Nothing happened, nothing changed, nothing waiting → no digest at all', () => {
    const same = snap();
    return (buildTurnDigest({ before: same, after: snap(), notes: [], waiting: [] }) === null && buildTurnDigest(null) === null && buildTurnDigest(undefined) === null
      && buildTurnDigest({ before: snap({ actors: [], score: null }), after: snap({ actors: [], score: null }), notes: [], waiting: [] }) === null
      && buildTurnDigest({ before: same, after: snap(), notes: [], waiting: ['Decision waiting: Conservation or Growth'] }) !== null
      && buildTurnDigest({ before: same, after: snap({ day: 4 }), notes: [], waiting: [] }) !== null) || 'an empty window produced a digest (or a real one did not)';
  });

  // ---- the tracker ---------------------------------------------------------------------------------------------------------------
  const turn = wonTurn();
  check('v99td_21_tracker_full_turn', 'A watched rival turn: notifications are collected as they appear — also the ones deleted before the turn returns', () => {
    const steps: V99DigestObservation[] = [
      obs({ notes: [] }),
      obs({ humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 2) }),
      obs({ humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 5) }),
      obs({ humanTurn: false, turnKey: '3:6', notes: [turn[1], turn[5]] }),                       // the short-lived result toasts have been deleted
      obs({ humanTurn: true, turnKey: '4:7', snapshot: wonAfter(), notes: [turn[1], ...turn.slice(5, 10)] })
    ];
    const away = run(steps.slice(0, 4)), back = run(steps);
    if (!away || !back || !back.digest) return 'no tracker or no digest';
    const d = back.digest;
    return (away.phase === 'away' && away.digest === null && back.phase === 'human' && back.windowKey === '1:4:7' && d.noteCount === 10 && d.actors[0].cashDelta === 950
      && json(d.actors[0].outcomes) === json(['won $750 at Visit Australian War Memorial', 'won $700 at Tour Parliament House', 'lost $500 at Hot air ballooning over Canberra'])
      && json(Object.keys(back.folded).sort()) === json(['n10', 'n2', 'n6', 'n7', 'n8', 'n9'].sort())) || json({ phase: back.phase, d, folded: Object.keys(back.folded) });
  });
  check('v99td_22_tracker_folds_at_once', 'While the rival plays, its routine toasts are folded the moment they are raised — attention items never', () => {
    const alert = note('x', 'Market Crash is active on you.', 'warning', true);
    const t = run([obs(), obs({ humanTurn: false, turnKey: '3:6', notes: [...turn.slice(0, 3), alert] })]);
    if (!t) return 'no tracker';
    const lane = v99DigestFilterToasts([...turn.slice(0, 3), alert], t.folded);
    return (t.digest === null && json(Object.keys(t.folded).sort()) === json(['n1', 'n2', 'n3']) && json(lane.map(n => n.id)) === json(['x'])) || json(Object.keys(t.folded));
  });
  check('v99td_23_tracker_loaded_mid_turn', 'A turn that was not watched from its start (a save loaded mid rival turn) gets no digest; the next one does', () => {
    const steps: V99DigestObservation[] = [
      obs({ epoch: 7, humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 3) }),
      obs({ epoch: 7, humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 6) }),
      obs({ epoch: 7, humanTurn: true, turnKey: '4:7', snapshot: wonAfter(), notes: turn.slice(0, 10) })
    ];
    const blind = run(steps.slice(0, 2)), back = run(steps);
    const next = run([...steps, obs({ epoch: 7, humanTurn: false, turnKey: '4:8', snapshot: wonAfter(), notes: [...turn.slice(0, 10), note('p1', `🤖 ${RIVAL} sold Coal for $90`, 'ai')] }),
      obs({ epoch: 7, humanTurn: true, turnKey: '5:9', snapshot: { ...wonAfter(), day: 5, actors: [rival(2628)] }, notes: [...turn.slice(0, 10), note('p1', `🤖 ${RIVAL} sold Coal for $90`, 'ai'), note('p2', 'Day 5 begins', 'info', true)] })]);
    if (!blind || !back || !next) return 'no tracker';
    return (blind.phase === 'blind' && back.phase === 'human' && back.digest === null && Object.keys(back.folded).length === 0
      && next.digest !== null && next.digest.actors[0].cashDelta === 90 && next.digest.noteCount === 2 && next.digest.dayFrom === 4 && next.digest.dayTo === 5) || json({ blind: blind.phase, back: back.digest, next: next.digest });
  });
  check('v99td_24_tracker_single_player', 'Single Player ends the day inside one step: the digest is built from what was raised since the last look', () => {
    const solo = (day: number, o: Partial<V99DigestSnapshot> = {}) => snap({ day, actors: [], score: null, weather: 'Sunny', ...o });
    const old = [note('o1', 'Welcome to Australia! 🦘', 'info', true), note('o2', 'Sold Gold for $120', 'money')];
    const dayNotes = [note('a', 'Your turn ended'), note('b', 'Day 4 begins', 'info', true), note('c', 'Market trend: stable', 'market', true), note('d', 'Weather: Rainy - Slippery conditions, but great for museums', 'info', true)];
    const t = run([obs({ snapshot: solo(3), turnKey: '3:1', notes: old }), obs({ snapshot: solo(4, { weather: 'Rainy' }), turnKey: '4:1', notes: [...old, ...dayNotes] })]);
    if (!t || !t.digest) return 'no digest';
    return (t.phase === 'human' && t.digest.actors.length === 0 && t.digest.score === null && t.digest.noteCount === 4 && json(t.digest.world) === json(['Weather: Rainy - Slippery conditions, but great for museums (was Sunny)'])
      && t.digest.steady === 'No change: market still stable' && json(Object.keys(t.folded).sort()) === json(['a', 'b', 'c', 'd'])) || json(t.digest);
  });
  check('v99td_25_tracker_instant_rival', 'A rival turn that is over within one frame of End Turn still gives a complete digest', () => {
    const t = run([obs(), obs({ humanTurn: true, turnKey: '4:7', snapshot: wonAfter(), notes: turn })]);
    if (!t || !t.digest) return 'no digest';
    return (t.digest.noteCount === 11 && t.digest.actors[0].cashDelta === 950 && t.digest.actors[0].moves === 3 && t.digest.foldedCount === 10 && Object.keys(t.folded).length === 10) || json(t.digest);
  });
  check('v99td_26_tracker_first_action_closes', 'The card goes away with the player\'s first action; what it folded stays folded and later toasts are the player\'s own', () => {
    const back = [obs(), obs({ humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 6) }), obs({ turnKey: '4:7', snapshot: wonAfter(), notes: turn.slice(0, 10) })];
    const own = note('own', 'Sold Gold for $120', 'money');
    const acted = run([...back, obs({ turnKey: '4:7', snapshot: { ...wonAfter(), cash: 1120 }, activity: act({ goods: 1 }), notes: [...turn.slice(0, 10), own] })]);
    const idle = run([...back, obs({ turnKey: '4:7', snapshot: wonAfter(), notes: turn.slice(0, 10) })]);
    const moved = run([...back, obs({ turnKey: '4:7', snapshot: wonAfter(), activity: act({ region: 'NSW', used: 1 }), notes: turn.slice(0, 10) })]);
    if (!acted || !idle || !moved) return 'no tracker';
    return (idle.digest !== null && acted.digest === null && acted.windowKey === '' && moved.digest === null && acted.folded.n7 === true && acted.folded.own !== true
      && v99DigestPlayerActed(act(), act({ used: 1 })) && v99DigestPlayerActed(act(), act({ loans: 1 })) && !v99DigestPlayerActed(act({ used: 2 }), act({ used: 0 })) && !v99DigestPlayerActed(act(), act())) || json({ acted: acted.digest, idle: idle.digest });
  });
  check('v99td_27_tracker_late_lines', 'Day-start lines that arrive a moment after the turn returned join the digest; a late action reset does not close it', () => {
    const back = [obs({ activity: act({ used: 3 }) }), obs({ humanTurn: false, turnKey: '3:6', activity: act({ used: 3 }), notes: turn.slice(0, 6) }),
      obs({ turnKey: '4:7', snapshot: wonAfter(), activity: act({ used: 3 }), notes: turn.slice(0, 10) })];
    const first = run(back);
    const late = run([...back, obs({ turnKey: '4:7', snapshot: wonAfter(), activity: act({ used: 0 }), notes: turn })]);
    const after = late ? v99AdvanceDigestTracker(late, obs({ turnKey: '4:7', snapshot: wonAfter(), activity: act({ used: 1 }), notes: turn })) : null;
    if (!first || !first.digest || !late || !late.digest || !after) return 'no digest';
    return (first.digest.noteCount === 10 && first.digest.world.length === 3 && late.digest.noteCount === 11 && late.windowKey === first.windowKey && late.digest.world.includes('Renewables Auction: A capacity auction favours energy investment for a few days.')
      && late.folded.n11 === true && late.folded.n9 !== true && after.digest === null) || json({ first: first.digest.world, late: late.digest.world, folded: Object.keys(late.folded) });
  });
  check('v99td_28_tracker_new_match_and_off', 'A new match or a load starts clean (what is on the list is history); with the setting off nothing is kept', () => {
    const watched = run([obs(), obs({ humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 6) })]);
    const loaded = v99AdvanceDigestTracker(watched, obs({ epoch: 2, turnKey: '9:20', snapshot: snap({ day: 9 }), notes: turn }));
    const off = v99AdvanceDigestTracker(watched, null);
    const rewound = v99AdvanceDigestTracker(run([obs({ snapshot: snap({ day: 9 }) })]), obs({ snapshot: snap({ day: 1 }), turnKey: '1:1', notes: turn }));
    if (!watched || !loaded || !rewound) return 'no tracker';
    return (loaded.epoch === 2 && loaded.phase === 'human' && loaded.digest === null && loaded.notes.length === 0 && Object.keys(loaded.folded).length === 0 && off === null
      && rewound.digest === null && rewound.notes.length === 0 && v99AdvanceDigestTracker(null, null) === null) || json({ loaded, off });
  });
  check('v99td_29_tracker_idempotent', 'Advancing twice with the same observation changes nothing (a repeated render is harmless)', () => {
    const steps = [obs(), obs({ humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 6) }), obs({ turnKey: '4:7', snapshot: wonAfter(), notes: turn.slice(0, 10) })];
    let t: V99DigestTracker | null = null;
    const wrong: number[] = [];
    steps.forEach((o, i) => { t = v99AdvanceDigestTracker(t, o); const again = v99AdvanceDigestTracker(t, o); if (again !== t) wrong.push(i); });
    const waitingA = ['Decision waiting: X'], waitingB = ['Decision waiting: X'];
    const w1 = v99AdvanceDigestTracker(t, { ...steps[2], waiting: waitingA });
    const w2 = v99AdvanceDigestTracker(w1, { ...steps[2], waiting: waitingB });
    // A render that shows an older list and then the newer one again must not count a line twice.
    const listA = turn.slice(0, 3), listB = turn.slice(0, 5);
    const flip = run([obs(), obs({ humanTurn: false, turnKey: '3:6', notes: listB }), obs({ humanTurn: false, turnKey: '3:6', notes: listA }), obs({ humanTurn: false, turnKey: '3:6', notes: listB })]);
    return (wrong.length === 0 && w1 !== null && w2 !== null && w1.digest !== null && w2.digest === w1.digest && json(w1.digest.waiting) === json(['Decision waiting: X'])
      && flip !== null && json(flip.notes.map(n => n.id)) === json(['n1', 'n2', 'n3', 'n4', 'n5'])) || `changed again at steps ${wrong.join(',')} / ${flip ? flip.notes.map(n => n.id).join(',') : 'no tracker'}`;
  });
  check('v99td_36_tracker_free_action_closes', 'An action that costs no action point still closes the card: the player\'s cash moved (Action Limits off, a free attempt)', () => {
    const back = [obs(), obs({ humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 6) }), obs({ turnKey: '4:7', snapshot: wonAfter(), notes: turn.slice(0, 10) })];
    const own = note('own', '✅ Feed kangaroos completed! Won $450', 'success');
    const shown = run(back);
    const won = run([...back, obs({ turnKey: '4:7', snapshot: { ...wonAfter(), cash: 1450 }, activity: act({ cash: 1450 }), notes: [...turn.slice(0, 10), own] })]);
    const lost = run([...back, obs({ turnKey: '4:7', snapshot: { ...wonAfter(), cash: 640 }, activity: act({ cash: 640 }), notes: [...turn.slice(0, 10), note('own2', 'Surf at Gold Coast failed. Lost $360', 'error')] })]);
    if (!shown || !won || !lost) return 'no tracker';
    return (shown.digest !== null && shown.activity.cash === 1000 && won.digest === null && won.windowKey === '' && won.before === null && won.folded.own !== true && won.folded.n7 === true
      && lost.digest === null && lost.folded.own2 !== true
      && v99DigestPlayerActed(act(), act({ cash: 1450 })) && v99DigestPlayerActed(act(), act({ cash: 999 })) && !v99DigestPlayerActed(act({ cash: 1450 }), act({ cash: 1450 }))) || json({ shown: shown.digest !== null, won: won.digest, lost: lost.digest });
  });
  check('v99td_37_tracker_night_still_landing', 'Cash that lands together with a late day-start line is the night\'s, not an action: the card stays, counts it, and closes at the next change', () => {
    const back = [obs(), obs({ humanTurn: false, turnKey: '3:6', notes: turn.slice(0, 6) }), obs({ turnKey: '4:7', snapshot: wonAfter(), notes: turn.slice(0, 6) })];
    const lateSame = run([...back, obs({ turnKey: '4:7', snapshot: wonAfter(), notes: turn.slice(0, 10) })]);                                                     // "Day 4 begins" a moment late, cash unchanged
    const lateCash = run([...back, obs({ turnKey: '4:7', snapshot: { ...wonAfter(), cash: 1040 }, activity: act({ cash: 1040 }), notes: turn.slice(0, 10) })]);     // … together with overnight income
    const reset = run([obs({ activity: act({ used: 3 }) }), obs({ humanTurn: false, turnKey: '3:6', activity: act({ used: 3 }), notes: turn.slice(0, 6) }),
      obs({ turnKey: '4:7', snapshot: wonAfter(), activity: act({ used: 3 }), notes: turn.slice(0, 10) }), obs({ turnKey: '4:7', snapshot: { ...wonAfter(), cash: 960 }, activity: act({ used: 0, cash: 960 }), notes: turn.slice(0, 10) })]);
    const then = lateCash ? v99AdvanceDigestTracker(lateCash, obs({ turnKey: '4:7', snapshot: { ...wonAfter(), cash: 1490 }, activity: act({ cash: 1490 }), notes: [...turn.slice(0, 10), note('own', '✅ Feed kangaroos completed! Won $450', 'success')] })) : null;
    const quiet = [note('q1', 'Investment income: +$40', 'money')];
    if (!lateSame || !lateCash || !reset || !then) return 'no tracker';
    return (lateSame.digest !== null && lateSame.digest.noteCount === 10 && lateCash.digest !== null && lateCash.digest.self !== null && lateCash.digest.self.cashDelta === 40 && lateCash.activity.cash === 1040
      && reset.digest !== null && reset.activity.used === 0 && reset.activity.cash === 960 && then.digest === null
      && v99DigestNightStillLanding(act(), act({ cash: 1040 }), [turn[6]], [RIVAL]) && v99DigestNightStillLanding(act(), act(), [turn[9]], [RIVAL]) && v99DigestNightStillLanding(act(), act(), [turn[7]], [RIVAL])
      && v99DigestNightStillLanding(act({ used: 2 }), act({ used: 0 }), [], [RIVAL]) && !v99DigestNightStillLanding(act(), act({ cash: 1040 }), quiet, [RIVAL]) && !v99DigestNightStillLanding(act(), act({ cash: 1040 }), [], [RIVAL]))
      || json({ lateSame: lateSame.digest !== null, lateCash: lateCash.digest && lateCash.digest.self, reset: reset.activity, then: then.digest });
  });
  check('v99td_38_best_line_always_shown', 'Over the cap of shown outcomes the best line keeps its place, then what names the player; under the cap nothing changes', () => {
    const six = [note('1', `🤖 ${RIVAL} chose “Careful” for Feed kangaroos`, 'ai'), note('2', `🤖 ${RIVAL} failed Feed kangaroos and lost $100`, 'ai'), note('3', `🤖 ${RIVAL} chose “Bold” for Surf at Gold Coast`, 'ai'),
      note('4', `🤖 ${RIVAL} failed Surf at Gold Coast and lost $200`, 'ai'), note('5', `🤖 ${RIVAL} accepted your proposal for a trade pact`, 'ai'), note('6', `🤖 ${RIVAL} completed Tour Great Barrier Reef and won $1300!`, 'ai')];
    const d = buildTurnDigest({ before: snap(), after: snap({ day: 4, actors: [rival(2588)] }), notes: six, waiting: [] });
    const five = buildTurnDigest({ before: snap(), after: snap({ day: 4, actors: [rival(2588)] }), notes: [...six.slice(0, 4), six[5]], waiting: [] });
    const four = buildTurnDigest({ before: snap(), after: snap({ day: 4, actors: [rival(1288)] }), notes: six.slice(0, 4), waiting: [] });
    if (!d || !five || !four) return 'no digest';
    const a = d.actors[0], b = five.actors[0], c = four.actors[0];
    const o = (kind: V99DigestOutcomeKind, amount: number, text: string): V99DigestOutcome => ({ kind, amount, text });
    const list = [o('other', 0, 'a'), o('other', 0, 'b'), o('other', 0, 'c'), o('other', 0, 'd'), o('won', 900, 'e')];
    return (a.best === 'won $1,300 at Tour Great Barrier Reef' && a.outcomes.length === V99_DIGEST_MAX_OUTCOMES && a.outcomes.includes(a.best) && a.outcomes.includes('accepted your proposal for a trade pact') && a.moreOutcomes === 2
      && json(a.outcomes) === json(['chose “Careful” for Feed kangaroos', 'lost $100 at Feed kangaroos', 'accepted your proposal for a trade pact', 'won $1,300 at Tour Great Barrier Reef'])
      && json(b.outcomes) === json(['chose “Careful” for Feed kangaroos', 'lost $100 at Feed kangaroos', 'chose “Bold” for Surf at Gold Coast', 'won $1,300 at Tour Great Barrier Reef']) && b.moreOutcomes === 1
      && json(c.outcomes) === json(['chose “Careful” for Feed kangaroos', 'lost $100 at Feed kangaroos', 'chose “Bold” for Surf at Gold Coast', 'lost $200 at Surf at Gold Coast']) && c.moreOutcomes === 0 && c.best === 'lost $200 at Surf at Gold Coast'
      && json(v99DigestShownOutcomes(list, list[4]).map(x => x.text)) === json(['a', 'b', 'c', 'e']) && json(v99DigestShownOutcomes(list, null).map(x => x.text)) === json(['a', 'b', 'c', 'd'])
      && json(v99DigestShownOutcomes(list, list[4], 1).map(x => x.text)) === json(['e']) && v99DigestShownOutcomes(list.slice(0, 3), list[0]).length === 3) || json({ a: a.outcomes, b: b.outcomes, c: c.outcomes });
  });
  check('v99td_39_tracker_turn_key_moves_again', 'A turn key that moves again while the card is showing does not restart the window: the rival is still reported; the player\'s own End Turn does start a new one', () => {
    const wonNote = note('w', `🤖 ${RIVAL} completed Visit Uluru and won $500!`, 'ai');
    const richer = (day: number) => snap({ day, actors: [rival(2088)], score: { mine: 1000, rival: 2088, unit: 'money', team: false } });
    const awayNotes = [turn[0], turn[1], wonNote, turn[5]];
    const back = [obs(), obs({ humanTurn: false, turnKey: '3:6', notes: awayNotes }), obs({ turnKey: '3:7', snapshot: richer(3), notes: awayNotes })];
    const first = run(back);
    const again = run([...back, obs({ turnKey: '4:7', snapshot: richer(4), notes: [...awayNotes, turn[6]] })]);
    const ownEnd = note('e2', 'Your turn ended');
    const ended = run([...back, obs({ turnKey: '4:9', snapshot: richer(4), notes: [...awayNotes, ownEnd, turn[6]] })]);
    const instant = run([...back, obs({ turnKey: '4:9', snapshot: snap({ day: 4, actors: [rival(2838)] }), notes: [...awayNotes, ownEnd, note('w2', `🤖 ${RIVAL} completed Visit Australian War Memorial and won $750!`, 'ai'), turn[6]] })]);
    if (!first || !first.digest || !again || !again.digest || !ended || !ended.digest || !instant || !instant.digest) return 'no tracker or no digest';
    const a = again.digest.actors[0], e = ended.digest.actors[0], i = instant.digest.actors[0];
    return (first.windowKey === '1:3:7' && again.windowKey === '1:3:7' && a.cashDelta === 500 && a.idle === false && a.best === 'won $500 at Visit Uluru' && again.digest.dayFrom === 3 && again.digest.dayTo === 4 && again.digest.noteCount === 5 && again.folded.n7 === true
      && ended.windowKey === '1:4:9' && e.idle === true && e.cashDelta === 0 && ended.digest.noteCount === 2
      && instant.windowKey === '1:4:9' && i.cashDelta === 750 && i.best === 'won $750 at Visit Australian War Memorial' && instant.digest.noteCount === 3
      && v99DigestIsOwnTurnEnd(ownEnd) && v99DigestIsOwnTurnEnd(note('x', 'Your turn ended.')) && !v99DigestIsOwnTurnEnd(turn[5]) && !v99DigestIsOwnTurnEnd(null)) || json({ again: again.digest.headline, key: again.windowKey, ended: ended.digest.headline, instant: instant.digest.headline });
  });

  // ---- the toast lane, the history, the stored choice ----------------------------------------------------------------------------
  check('v99td_30_lane_filter', 'The lane filter drops only what was folded, and hands back the same list when there is nothing to drop', () => {
    const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    return (v99DigestFilterToasts(list, null) === list && v99DigestFilterToasts(list, undefined) === list && v99DigestFilterToasts(list, {}) === list && v99DigestFilterToasts(list, { z: true }) === list
      && json(v99DigestFilterToasts(list, { b: true }).map(n => n.id)) === json(['a', 'c']) && DEFAULT_GAME_SETTINGS.turnDigestEnabled === false) || 'filter wrong or the setting is not off by default';
  });
  check('v99td_31_history_count', '"Show all N notifications" counts what the Notification History still holds', () => {
    const d = buildTurnDigest({ before: snap(), after: wonAfter(), notes: wonTurn(), waiting: [] });
    if (!d) return 'no digest';
    const left = [note('old', 'Press ? for keyboard shortcuts', 'info', true), ...wonTurn().filter(n => n.persistent === true)];
    return (v99DigestHistoryCount(d, wonTurn()) === 11 && v99DigestHistoryCount(d, left) === 7 && v99DigestHistoryCount(d, []) === 0 && v99DigestHistoryCount(null, left) === 0 && v99DigestHistoryCount(d, null) === 0
      && v99DigestShowAllLabel(7) === 'Show all 7 notifications' && v99DigestShowAllLabel(1) === 'Show all 1 notification' && v99DigestShowAllLabel(0) === 'Open Notification History'
      && v99DigestFoldedLabel(9) === '9 routine notices folded in here' && v99DigestFoldedLabel(1) === '1 routine notice folded in here' && v99DigestFoldedLabel(0) === ''
      && v99DigestDaysLabel(3, 4) === 'Day 3 → Day 4' && v99DigestDaysLabel(4, 4) === 'Day 4') || 'history count or labels wrong';
  });
  check('v99td_32_collapse_choice', 'Folded or open is the player\'s choice on this device; without one, a short window starts as one line', () => {
    const store = createV99MemoryStorage();
    const none = readTurnDigestCollapsed(store);
    const wrote = writeTurnDigestCollapsed(store, true), on = readTurnDigestCollapsed(store);
    writeTurnDigestCollapsed(store, false);
    const offNow = readTurnDigestCollapsed(store);
    const corrupt = createV99MemoryStorage({ [V99_TURN_DIGEST_STORAGE_KEY]: '{"version":2,"collapsed":true}' }), junk = createV99MemoryStorage({ [V99_TURN_DIGEST_STORAGE_KEY]: 'not json' });
    return (none === null && wrote === true && on === true && offNow === false && Object.keys(store.data).length === 1 && readTurnDigestCollapsed(corrupt) === null && readTurnDigestCollapsed(junk) === null
      && readTurnDigestCollapsed(null) === null && writeTurnDigestCollapsed(null, true) === false
      && v99DigestStartsCollapsed(null, 720) === true && v99DigestStartsCollapsed(null, 950) === false && v99DigestStartsCollapsed(undefined, 0) === false
      && v99DigestStartsCollapsed(null, 720, 1280) === true && v99DigestStartsCollapsed(null, 950, 1400) === false && v99DigestStartsCollapsed(null, 844, 390) === true && v99DigestStartsCollapsed(null, 0, 0) === false
      && v99DigestStartsCollapsed(false, 720, 390) === false && v99DigestStartsCollapsed(true, 950, 1400) === true) || 'stored choice wrong';
  });

  // ---- reading the match ---------------------------------------------------------------------------------------------------------
  check('v99td_33_snapshot_of_match', 'The picture of the match: nobody else in Single Player, the rival in solo modes, everyone else (allies marked) in team modes', () => {
    const human = { id: 'player', name: 'Tester', money: 1000.4, currentRegion: 'QLD', teamId: 'team_player', inventory: ['Wine', 'Wine', 'Gold'], actionsUsedThisTurn: 2, loans: [{}], advancedLoans: [{}, {}] };
    const actors = { player: human, ai: { id: 'ai', name: 'Scientist AI', money: 1588, currentRegion: 'ACT', teamId: 'team_opponent' }, ally_ai: { id: 'ally_ai', name: 'Businessman Ally', money: 1500, currentRegion: 'QLD', teamId: 'team_player' } };
    const base = { day: 3, weather: 'Rainy', marketTrend: 'stable', prices: { Wine: 120.2, Gold: 300, Coal: 40 }, human, actors };
    const score = (): V99DigestScore => ({ mine: 1000, rival: 1588, unit: 'money', team: false });
    const single = v99DigestSnapshotOf({ ...base, mode: 'single', score });
    const solo = v99DigestSnapshotOf({ ...base, mode: 'ai', score });
    const tour = v99DigestSnapshotOf({ ...base, mode: 'grand_tour', score: () => { throw new Error('no score'); } });
    const team = v99DigestSnapshotOf({ ...base, mode: 'team_human_ai_vs_ai_ai', score: () => ({ mine: 2500, rival: 1588, unit: 'money', team: true }) });
    return (single.actors.length === 0 && single.score === null && single.cash === 1000 && json(single.prices) === json({ Wine: 120, Gold: 300 }) && single.day === 3
      && json(solo.actors) === json([{ id: 'ai', name: 'Scientist AI', side: 'rival', cash: 1588, region: 'Australian Capital Territory' }]) && solo.score !== null && solo.score.rival === 1588
      && tour.actors.length === 1 && tour.score === null
      && json(team.actors.map(a => `${a.id}:${a.side}:${a.region}`)) === json(['ai:rival:Australian Capital Territory', 'ally_ai:ally:Queensland']) && team.score !== null && team.score.team === true
      && json(v99DigestActivityOf(human)) === json({ used: 2, region: 'QLD', goods: 3, loans: 3, cash: 1000 }) && json(v99DigestActivityOf(null)) === json({ used: 0, region: '', goods: 0, loans: 0, cash: 0 })
      && v99DigestScoreUnitOf('money', false) === 'money' && v99DigestScoreUnitOf('netWorth', false) === 'money' && v99DigestScoreUnitOf('regions', false) === 'regions' && v99DigestScoreUnitOf('challenges', false) === 'pts' && v99DigestScoreUnitOf('money', true) === 'stamps'
      && v99DigestRegionName('NT') === 'Northern Territory' && v99DigestRegionName('nowhere') === 'nowhere' && v99DigestRegionName(null) === '') || json({ single, solo, team });
  });

  // ---- the card ------------------------------------------------------------------------------------------------------------------
  check('v99td_34_card_collapsed_and_open', 'The card: one line when folded, a short body when open, "Show all N notifications", fold and dismiss buttons', () => {
    const d = buildTurnDigest({ before: snap(), after: wonAfter(), notes: wonTurn(), waiting: ['Decision waiting: Conservation or Growth'] });
    if (!d) return 'no digest';
    const noop = () => undefined;
    const folded = V99TurnDigestCardView({ digest: d, theme, collapsed: true, historyCount: 7, onToggle: noop, onDismiss: noop, onShowAll: noop });
    const open = V99TurnDigestCardView({ digest: d, theme, collapsed: false, historyCount: 7, onToggle: noop, onDismiss: noop, onShowAll: noop });
    const classic = V99TurnDigestCardView({ digest: d, theme, collapsed: true, historyCount: 7, onToggle: noop, onDismiss: noop, onShowAll: noop, laneSide: 'right' });
    const fIds = nodeTestIds(folded), oIds = nodeTestIds(open), cIds = nodeTestIds(classic), fText = nodeText(folded), oText = nodeText(open);
    return (fIds[0] === 'v99-turn-digest' && fIds.includes('v99-turn-digest-headline') && !fIds.includes('v99-turn-digest-body') && fIds.includes('v99-turn-digest-show-all') && fIds.includes('v99-turn-digest-toggle') && fIds.includes('v99-turn-digest-dismiss')
      && fText.includes(V99_TURN_DIGEST_TITLE) && fText.includes('Day 3 → Day 4') && fText.includes(d.headline) && fText.includes('Show all 7 notifications')
      && oIds.includes('v99-turn-digest-body') && !oIds.includes('v99-turn-digest-headline') && oIds.filter(id => id === 'v99-turn-digest-actor').length === 1 && oIds.includes('v99-turn-digest-score')
      && oIds.filter(id => id === 'v99-turn-digest-world').length === 3 && oIds.filter(id => id === 'v99-turn-digest-waiting').length === 1
      && oText.includes('+$950 ($1,588 → $2,538)') && oText.includes('won $750 at Visit Australian War Memorial') && oText.includes('You trail by $1,538') && oText.includes('10 routine notices folded in here')
      && fIds.indexOf('v99-turn-digest-controls') > fIds.indexOf('v99-turn-digest-headline') && cIds.indexOf('v99-turn-digest-controls') < cIds.indexOf('v99-turn-digest-headline') && cIds.length === fIds.length) || json({ fIds, oIds, cIds, oText });
  });
  check('v99td_40_card_clear_of_toast_lane', 'Where the toast lane starts beside the card (classic layout, classic sticky toasts) the card keeps that side clear and its summary wraps on its own line', () => {
    const d = buildTurnDigest({ before: snap(), after: wonAfter(), notes: wonTurn(), waiting: ['Decision waiting: Conservation or Growth'] });
    if (!d) return 'no digest';
    const noop = () => undefined;
    const view = (laneSide: V99DigestLaneSide | undefined, collapsed: boolean) => V99TurnDigestCardView({ digest: d, theme, collapsed, historyCount: 7, onToggle: noop, onDismiss: noop, onShowAll: noop, laneSide });
    const classOf = (node: unknown): string => (React.isValidElement(node) ? String((node as React.ReactElement<{ className?: string }>).props.className || '') : '');
    const find = (node: unknown, testId: string): unknown => {
      if (Array.isArray(node)) { for (const child of node) { const hit = find(child, testId); if (hit) return hit; } return null; }
      if (!React.isValidElement(node)) return null;
      const el = node as React.ReactElement<{ children?: unknown; 'data-testid'?: string }>;
      return el.props['data-testid'] === testId ? el : find(el.props.children, testId);
    };
    const docked = view(undefined, true), right = view('right', true), left = view('left', true), center = view('center', false);
    const order = (node: unknown) => { const ids = nodeTestIds(node); return ids.indexOf('v99-turn-digest-controls') < ids.indexOf('v99-turn-digest-headline'); };
    return (v99DigestLaneSide('top-right', false, false) === 'none' && v99DigestLaneSide('top-left', false, false) === 'none'
      && v99DigestLaneSide('top-right', true, false) === 'right' && v99DigestLaneSide(undefined, true, false) === 'right' && v99DigestLaneSide('somewhere', true, false) === 'right' && v99DigestLaneSide('top-right', false, true) === 'right'
      && v99DigestLaneSide('top-left', true, false) === 'left' && v99DigestLaneSide('top-center', true, true) === 'center' && v99DigestLaneSide('bottom-right', true, false) === 'none' && v99DigestLaneSide('bottom-center', false, true) === 'none'
      && v99DigestLaneClearClass('none') === '' && v99DigestLaneClearClass(undefined) === '' && v99DigestLaneClearClass('right') === 'md:pr-[25rem]' && v99DigestLaneClearClass('left') === 'md:pl-[25rem]' && v99DigestLaneClearClass('center').startsWith('lg:pr-[')
      && !/\b(md|lg):p[lr]-\[/.test(classOf(docked)) && classOf(right).includes('md:pr-[25rem]') && classOf(left).includes('md:pl-[25rem]') && classOf(center).includes('lg:pr-[calc(50%+13rem)]')
      && classOf(find(docked, 'v99-turn-digest-headline')).includes('sm:truncate') && !classOf(find(right, 'v99-turn-digest-headline')).includes('truncate') && classOf(find(right, 'v99-turn-digest-headline')).includes('basis-full')
      && !order(docked) && order(right) && !order(left) && nodeTestIds(center).includes('v99-turn-digest-body') && nodeText(right).includes(d.headline)) || json({ docked: classOf(docked), right: classOf(right), headline: classOf(find(right, 'v99-turn-digest-headline')) });
  });
  check('v99td_35_card_quiet_day', 'A quiet day in Single Player says so instead of showing an empty card', () => {
    const d = buildTurnDigest({ before: snap({ actors: [], score: null }), after: snap({ day: 4, actors: [], score: null }), notes: [note('a', 'Your turn ended'), note('b', 'Day 4 begins', 'info', true)], waiting: [] });
    if (!d) return 'no digest';
    const open = V99TurnDigestCardView({ digest: d, theme, collapsed: false, historyCount: 1, onToggle: () => undefined, onDismiss: () => undefined, onShowAll: () => undefined });
    const ids = nodeTestIds(open);
    return (ids.includes('v99-turn-digest-quiet') && !ids.includes('v99-turn-digest-actor') && !ids.includes('v99-turn-digest-score') && nodeText(open).includes('2 routine notices folded in here')) || json(ids);
  });

  // ---- Package W4B1 (leftover 4) ---------------------------------------------------------------------------------------
  check('v99td_x01_amounts_with_and_without_separators', 'Every result sentence that states an amount is read the same whether the amount is written "$1144" (the rival-turn lines) or "$1,144" (the lines that go through fmtMoney) — up to millions', () => {
    const kinds: Array<[(amount: string) => string, V99DigestOutcomeKind, 1 | -1]> = [
      [a => `completed Visit Uluru and won $${a}!`, 'won', 1], [a => `completed Visit Uluru and won $${a}.`, 'won', 1], [a => `failed Surf at Gold Coast and lost $${a}`, 'lost', -1], [a => `failed Surf at Gold Coast and lost $${a}.`, 'lost', -1],
      [a => `sold Research Funds for $${a}`, 'sold', 1], [a => `sold Research Funds for $${a}.`, 'sold', 1], [a => `used the Resource Market: 2x Gold for $${a}. Stocking up.`, 'bought', -1],
      [a => `earned $${a} from investments`, 'other', 1], [a => `liquidated inventory for $${a} to stay afloat.`, 'sold', 1], [a => `received $${a} to catch up.`, 'other', 1],
      [a => `grabbed an emergency $${a} loan.`, 'other', 1], [a => `took an emergency loan ($${a}).`, 'other', 1],
      [a => `deposited $${a} in Queensland. (to take control)`, 'other', -1], [a => `deposited $${a} in New South Wales.`, 'other', -1], [a => `cashed out Queensland for $${a} (50% of $2,288).`, 'other', 1], [a => `paid $${a} for extra actions`, 'other', -1]
    ];
    const amounts: Array<[string, string, number]> = [['85', '85', 85], ['1144', '1,144', 1144], ['25000', '25,000', 25000], ['1234567', '1,234,567', 1234567]];
    const wrong: string[] = [];
    kinds.forEach(([sentence, kind, sign]) => amounts.forEach(([plain, grouped, value]) => {
      const a = v99ParseDigestOutcome(sentence(plain)), b = v99ParseDigestOutcome(sentence(grouped));
      if (!a || !b || a.kind !== kind || b.kind !== kind || a.amount !== sign * value || b.amount !== sign * value || a.text !== b.text || !a.text.includes(fmtMoney(value))) wrong.push(`${sentence(grouped)} → ${json(a)} / ${json(b)}`);
    }));
    const stake = v99ParseDigestOutcome('deposited $300 in Queensland. (to take control)'), out = v99ParseDigestOutcome('cashed out Western Australia for $1,150 (50% of $2,300).');
    return (wrong.length === 0 && stake !== null && stake.text === 'staked $300 in Queensland' && out !== null && out.text === 'cashed out Western Australia for $1,150') || wrong.slice(0, 3).join(' | ') || json({ stake, out });
  });
  // ---- W4A (final review) ----------------------------------------------------------------------------------------------
  check('v99td_z01_waiting_is_for_decisions', 'f3-05: a crisis event, a countdown and mercy-rule progress are heads-up lines, not "Waiting on you"; an open decision still is; a long line ends at a sentence', () => {
    const mk = (id: string, message: string, type: string): V99DigestNote => ({ id, type, message, persistent: true });
    const crisis = mk('a', 'Event: Energy Crisis in South Australia!', 'warning');
    const countdown = mk('b', 'Three days to play, today included: the match ends when day 9 ends.', 'warning');
    const mercy = mk('c', 'Mercy rule: your team have led Rose Team 5-to-1 on most money for 1 of 5 days. If it holds, the match ends as a win in 4 more days.', 'info');
    const decision = mk('d', 'Decision: Open Tasmania for development? Waiting for your decision.', 'info');
    const got = [crisis, countdown, mercy, decision].map(n => v99DigestNeedsAnswer(n));
    const never = [crisis, countdown, mercy, decision].map(n => v99DigestNeverFolds(n));
    const clipped = v99DigestClipAtSentence(v99DigestPlainText(mercy.message));
    const short = v99DigestClipAtSentence('Short line.');
    const run = v99DigestClipAtSentence('x'.repeat(200));
    return (got.join() === 'false,false,false,true' && never.every(Boolean) && clipped === 'Mercy rule: your team have led Rose Team 5-to-1 on most money for 1 of 5 days.' && short === 'Short line.' && run.length === V99_DIGEST_LINE_MAX_CHARS && run.endsWith('…')
      && !v99DigestNeedsAnswer(null)) || json({ got, never, clipped });
  });
  return results;
}

