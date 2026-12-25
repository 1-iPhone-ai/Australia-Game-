// The short form of a save: what it leaves out is back after reading, to the letter, and a save of an earlier version is left alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';

const g = await game(), copy = x => JSON.parse(JSON.stringify(x)), long = 'x'.repeat(4000);
const event = (id, change = {}) => ({
  id, turn: 9, day: 9, sourceSystem: 'state_delta', sourceEventId: null, actorId: null, teamId: null, kind: 'market_shift_major', subjectType: 'market', subjectId: 'Wine', magnitude: 26, significance: 'meaningful', visibility: 'public',
  observers: ['player', 'ai'], evidence: ['Wine $118 → $144'], before: { price: 118 }, after: { price: 144 }, delta: { price: 26 }, strategicMeaning: 'Wine prices returned to normal.', affectedDomains: ['market'], tags: [], layer: 'strategic',
  confidence: 'high', claimKind: 'fact', causedByEventId: null, contributingCauses: [], rootEventId: id, reactionDepth: 0, expiresTurn: null, dedupeKey: `price:${id}`, ...change
});
const intent = (id, change = {}) => ({
  id, sourceEventId: 'e1', rootEventId: 'e1', targetSystem: 'contextual_actions', targetActorId: null, targetTeamId: null, priority: 21, reason: 'Wine prices returned to normal.', requestedEvaluation: 'relevance_update', subjectId: 'Wine',
  context: { kind: 'market_shift_major' }, timing: 'immediate', expiresTurn: 12, dedupeKey: `d:${id}`, depth: 0, status: 'delivered', turn: 9, note: null, ...change
});
const save = (change = {}) => ({
  metadata: { timestamp: 5, gameVersion: '12.0.0' }, player: { money: 5 }, aiPlayer: { money: 6 }, gameSettings: { a: 1 },
  notifications: [{ id: 'n1', type: 'info', notificationType: 'system', message: 'One', timestamp: 1, day: 1, read: false, persistent: false, toastHidden: true }, { id: 'n2', type: 'ai', notificationType: 'ai_travel', message: 'Two', timestamp: 2, day: 2, read: true, persistent: true }],
  gameState: {
    day: 9, economicGeographyState: { long }, stateCapacityState: { long }, publicFinanceState: { long }, householdEconomyState: { long }, publicFinance: { revision: 3, lastInputHash: long },
    worldReaction: { version: 1, revision: 4, events: [event('e1'), event('e2', { visibility: 'hidden', observers: ['ai'], rootEventId: 'e1', reactionDepth: 1, day: 8, expiresTurn: 0, tags: ['x'], before: {}, after: {}, delta: {} })], intents: [intent('i1'), intent('i2', { status: 'suppressed', note: 'budget', targetActorId: 'player', rootEventId: 'e0', timing: 'day_end' })], windows: [] },
    ...change
  }
});

test('what is left out is worked out again or comes back to the letter', () => {
  const full = save(), before = JSON.stringify(full), short = g.savedFacts(full); assert.equal(JSON.stringify(full), before, 'the match itself is not changed');
  const read = copy(short), whole = g.savedWhole(read);
  assert.ok(JSON.stringify(short).length < before.length / 4, 'the text is short');
  for (const key of g.SAVED_SUMMARIES) assert.equal(key in short.gameState, false, key);
  assert.equal(JSON.stringify(whole.gameState.worldReaction), JSON.stringify(full.gameState.worldReaction), 'the world remembers the same, in the same order');
  assert.ok(JSON.stringify(short.gameState.worldReaction.events[0]).length < JSON.stringify(full.gameState.worldReaction.events[0]).length * 0.6);
  assert.equal(short.gameState.worldReaction.events[1].visibility, 'hidden', 'what is not usual is written'); assert.deepEqual(short.gameState.worldReaction.events[1].observers, ['ai']);
  const { read: _r, persistent: _p, toastHidden: _t, ...one } = full.notifications[0]; assert.deepEqual(read.notifications, [one, full.notifications[1]]);
  assert.equal(g.publicFinanceUnchanged(short.gameState.publicFinance.lastInputHash, long), true); assert.equal(g.publicFinanceUnchanged(short.gameState.publicFinance.lastInputHash, `${long}y`), false); assert.ok(short.gameState.publicFinance.lastInputHash.length < 12);
  assert.equal(JSON.stringify(g.savedFacts(g.savedWhole(copy(short)))), JSON.stringify(short), 'a save that was loaded and is written again is the same');
});

test('a list with an entry that lacks something is written whole, so nothing is invented when it is read', () => {
  const { visibility: _v, ...bare } = event('e3'), full = save({ worldReaction: { events: [event('e1'), bare], intents: [intent('i1')] } }), short = g.savedFacts(full);
  assert.deepEqual(short.metadata.facts.thin, ['intents']); assert.deepEqual(g.savedWhole(copy(short)).gameState.worldReaction, full.gameState.worldReaction);
});

test('saves without the mark, broken ones and those of the other kinds pass as they are', () => {
  const old = save(); assert.equal(g.savedWhole(old), old); for (const raw of [null, undefined, {}, { metadata: { facts: { thin: 'events' } }, gameState: { worldReaction: { events: 5 } } }, { metadata: { facts: { thin: ['events'] } }, gameState: { worldReaction: { events: 5 } } }]) assert.equal(g.savedWhole(raw), raw);
  assert.deepEqual(g.savedFacts({ metadata: null, gameState: null }), { metadata: null, gameState: null });
  assert.deepEqual(g.savedFacts(save({ worldReaction: undefined, publicFinance: undefined })).metadata.facts, { version: 1, thin: [] });
  const strange = g.savedWhole({ metadata: { facts: { thin: ['events'] } }, gameState: { worldReaction: { events: [null, 4, { id: 'e', turn: 3 }] } } }); assert.equal(strange.gameState.worldReaction.events.length, 1); assert.equal(strange.gameState.worldReaction.events[0].day, 3);
});
