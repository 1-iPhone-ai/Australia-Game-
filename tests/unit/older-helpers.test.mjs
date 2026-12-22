// The odds, prizes, fares and sale prices of the older helpers: since V11.3 they hand their numbers to the shared rules
// (src/kernel/arithmetic.ts). They have to give what V11.0's own formulas gave, to the last digit: older matches use them.
//
//   GAME_FILE="(V11.0) australia-game-with-ai.tsx" node tests/unit/older-helpers.test.mjs --record     prints the fingerprints of that version
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { game } from '../../tools/lab/game.mjs';

/** Taken from V11.0: number of cases and a hash of all their results. */
const V110 = {
  odds: '18432 fd73a8d079', prize: '46080 5e0db5d0dd', fare: '57600 a171054aae', sale: '52488 c66a352c76'
};

const g = await game();
const all = function* (lists, at = 0, picked = []) { if (at === lists.length) yield picked; else for (const x of lists[at]) yield* all(lists, at + 1, [...picked, x]); };
const print = values => { const hash = crypto.createHash('sha1'); let n = 0; for (const v of values) { hash.update(`${JSON.stringify(v)}\n`); n++; } return `${n} ${hash.digest('hex').slice(0, 10)}`; };

const CASES = {
  * odds() {
    const people = [{ strength: 2, charisma: 3, luck: 5, intelligence: 4 }, { strength: 9, charisma: 1, luck: 0, intelligence: 7 }];
    for (const [difficulty, type, stats, characterName, level, weatherEffect, seasonEffect, eventBonus, tired, equipmentBonus, oddsCeiling] of all([[1, 2, 3, 4], ['physical', 'social', 'wildlife', 'finale'], people, ['Tourist', 'Scientist', null], [undefined, 1, 7], [undefined, -0.1], [0.05, undefined], [undefined, 0.15], [0, 0.08], [undefined, 0.12], [undefined, 0.85]]))
      yield g.computeChallengeSuccessChanceCore({ difficulty, type, stats, characterName, level, weatherEffect, seasonEffect, eventBonus, fatiguePenalty: tired, sabotagePenalty: tired ? 0.15 : undefined, underdogBonus: level === 7 ? 0.05 : undefined, leaderPenalty: eventBonus ? 0.05 : 0, equipmentBonus, ...(oddsCeiling ? { oddsCeiling } : {}) });
  },
  * prize() {
    for (const [wager, rewardMultiplier, characterName, leaderPenalty, luckyStreak, consecutiveWins, masteryCount, payoutFactor] of all([[50, 137, 500, 1999], [1.2, 1.5, 2, 2.75], ['Tourist', 'Businessman', 'Explorer'], [false, true], [false, true], [undefined, 0, 1, 2, 4, 5, 9, 14], [undefined, 1, 2, 3, 4, 9], [undefined, 1, 0.87, 0.45, 0]]))
      yield g.computeChallengeRewardCore({ wager, rewardMultiplier, characterName, leaderPenalty, luckyStreak, consecutiveWins, masteryCount, payoutFactor });
  },
  * fare() {
    const places = ['QLD', 'NSW', 'VIC', 'TAS', 'SA', 'WA', 'NT', 'ACT', ...Object.keys(g.EXTERNAL_TERRITORIES).slice(0, 2)], skills = [undefined, ['Globe Trotter'], ['Negotiator', 'Globe Trotter'], ['Pathfinder'], ['Fast Travel', 'Negotiator']];
    for (const [from, to, characterName, mastery, weatherMod, eventMod, standingMult, equipmentDiscount, underdog, leaderTax] of all([places, places, ['Explorer', 'Tourist'], skills, [undefined, 1.3], [undefined, 0.7], [null, 0.9], [undefined, 0.2], [false, true], [false, true]]))
      if (from !== to) yield g.computeTravelCostCore({ from, to, characterName, mastery, weatherMod, seasonMod: weatherMod ? 0.9 : undefined, eventMod, standingMult, equipmentDiscount, underdog, leaderTax });
  },
  * sale() {
    const people = [{ character: g.CHARACTERS[0] }, { character: g.CHARACTERS[1], masteryUnlocks: ['Investment Genius'] }, { character: g.CHARACTERS[3], debuffs: [{ type: 'rumors', remainingDays: 1 }] }, { masteryUnlocks: [] }];
    const goods = [...Object.keys(g.RESOURCE_CATEGORIES).slice(0, 12), ...g.CRAFTING_RECIPES.slice(0, 6).map(r => r.output)];
    const events = [null, [{ region: 'QLD', effect: { resourcePrice: { Coral: 1.4, Gold: 0.8, Wine: 1.25 } } }], [{ region: 'WA', effect: { resourcePrice: { Gold: 1.3 } } }, { region: 'SA', effect: { resourcePrice: { Gold: 1.1, Wine: 0.9 } } }]];
    for (const [resource, listPrice, region, unitsAlreadySold, activeEvents, season, seller, ahead] of all([goods, [0, 37, 251], ['QLD', 'WA', 'NSW'], [0, 3, 40], events, [null, 'Summer', 'Winter'], people, [0, 1, 2]]))
      yield g.v99ComputeSellPrice({ resource, listPrice, region, unitsAlreadySold, activeEvents, season, seller, isUnderdog: ahead === 1, leaderTax: ahead === 2, approachesEnabled: false, sabotageEnabled: true });
  }
};

if (process.argv.includes('--record')) { for (const [name, cases] of Object.entries(CASES)) console.log(`${name}: '${print(cases())}'`); process.exit(0); }
for (const [name, cases] of Object.entries(CASES)) test(`${name}: what V11.0 worked out`, () => { assert.equal(print(cases()), V110[name]); });
