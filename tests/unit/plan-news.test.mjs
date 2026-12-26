// "Yesterday this day was to begin with …": who looks at the plan in the evening and goes along with it is told in the morning when it changed, and why.
// Whole matches are played along the plan, and whatever the line claims is looked up in the match.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { newRules } from './scenes.mjs';
import { CHARACTERS, generator } from './sides.mjs';

const g = await game(), T = g.kernelTables(false), region = name => T.regions.findIndex((_, r) => g.ATLAS_REGION_NAMES[T.regions[r]] === name), site = name => T.sites.findIndex(one => g.atlasSiteAs(one.name) === name);

/** Follows the plan for a whole match; `read` sees every morning with what the plan had said. */
function follow(kind, n, read, goal = 'money') {
  const { rules, talents } = newRules(g, kind, { goal }), registry = new g.GameplayRngRegistry(13000 + n), dice = g.kernelMatchDice(registry), who = n % 4, foe = (n + 1 + (n >> 2)) % 4, level = ['medium', 'hard', 'expert'][n % 3], rival = CHARACTERS[foe];
  const s = g.kernelNewMatch(CHARACTERS[who], CHARACTERS[foe], rules, ['QLD', 'NSW'], talents); g.kernelOpen(s, dice);
  const start = g.kernelJournal(s, registry), entries = [], habits = new g.MindHabits(), notes = new g.MindNotes(level), past = new g.KernelChronicle(habits, notes), mind = new g.MindNotes(level), slips = generator(n); mind.start(s);
  const make = (seat, move) => { const out = move !== null && g.kernelPlay(s, seat, move, dice); if (!out || !out.ok) return false; entries.push(['m', seat ? 'rival' : 'hand', seat, move]); mind.read({ state: s, outcome: out, entry: entries.at(-1) }); return true; };
  const foresee = (state, style, anew) => g.mindForecast(state, level, habits, style, anew), scene = extra => { past.follow({ ...start, entries: [...entries] }); return { s, past, ui: { region: 'QLD', tab: 'plan', layer: 'hold', question: null }, stake: null, rival, wait: '', status: '', heading: [], that: null, ahead: foresee(s), foresee, ...extra }; };
  for (let hoped = null; !s.over;) {
    s.turn = 0; const x = scene({ hoped }), before = g.kernelPrint(s), kept = hoped && g.kernelPrint(hoped.state), view = g.atlasPlanView(x);
    assert.equal(g.kernelPrint(s), before, 'looking changes nothing'); if (hoped) assert.equal(g.kernelPrint(hoped.state), kept, 'and what was expected stays as it was'); read({ ...x, view, hoped });
    for (let k = 0; k < 14 && make(0, g.atlasBest(s, g.atlasStakes(s, null).bet)); k++); hoped = g.atlasPlanView(scene()).next ?? null; if (hoped) assert.equal(hoped.day, s.day + 1); g.kernelEndTurn(s, 0); entries.push(['e', 0]);
    for (let k = 0; k < 14 && make(1, g.mindRivalMove(s, 1, level, mind, slips)); k++); g.kernelEndTurn(s, 1); entries.push(['e', 1]);
    const night = g.kernelNight(s, dice); entries.push(g.kernelNightEntry(s)); mind.read({ state: s, night, entry: entries.at(-1) });
  }
}

/** Looks up what the line says. */
function check({ s, past, rival, view, hoped }, seen) {
  if (!hoped) { assert.equal(view.news, undefined); return; }
  seen.mornings++; const { news = '' } = view, first = view.today?.find(({ move }) => move.t !== 'sell')?.move;
  if (news === '') { if (first) assert.ok(view.today.some(({ move }) => g.atlasSameMove(move, hoped.move)), 'nothing is said only when the step still comes today'); return; }
  seen.told++; const said = /^Yesterday this day was to begin with “(.+?)”\. (.+)$/.exec(news); assert.ok(said, news); assert.equal(said[1], hoped.title); assert.doesNotMatch(news, /NaN|undefined|null|\$-/); const why = said[2], last = past.moves.filter(m => m.out.seat === 1 && m.day === s.day - 1).map(m => m.out);
  const won = /^(.+) won it on day (\d+)\.$/.exec(why), took = new RegExp(`${rival} took (.+?) last night`).exec(why), theirs = new RegExp(`${rival} won (.+?) last night`).exec(why), backed = new RegExp(`${rival} backed (.+?) last night`).exec(why), star = /^(?:.* last night and )?([A-Z][\w ()]*) is the star region now/.exec(why);
  if (won) { seen.won++; const k = hoped.move.site; assert.ok(s.sides[0].closed[k]); assert.deepEqual(past.winner(k), { seat: won[1] === rival ? 1 : 0, day: Number(won[2]) }); }
  if (took) { seen.took++; assert.equal(g.kernelHolder(s, region(took[1])), 1, news); assert.ok(last.some(out => out.took), news); }
  if (theirs) { seen.theirs++; assert.ok(last.some(out => out.move.t === 'challenge' && out.move.site === site(theirs[1]) && out.won), news); }
  if (backed) { seen.backed++; assert.ok(last.some(out => out.move.t === 'back' && out.move.region === region(backed[1])), news); }
  if (star) { seen.star++; assert.equal(region(star[1]), s.star, news); }
  if (won || took || theirs || backed || star) seen.concrete++;
}

test('on a contested map the reason is named, and it is true', () => {
  const seen = { mornings: 0, told: 0, concrete: 0, won: 0, took: 0, theirs: 0, backed: 0, star: 0 };
  for (const [n, goal] of [[0, 'money'], [1, 'challenges'], [2, 'regions'], [3, 'netWorth'], [4, 'money'], [5, 'challenges']]) follow('meeting', n, x => { check(x, seen); }, goal);
  assert.ok(seen.told >= 0.3 * seen.mornings && seen.told <= 0.7 * seen.mornings, `the rival's play turns a plan about every other day: ${JSON.stringify(seen)}`); assert.ok(seen.concrete >= 0.9 * seen.told, `nearly always with what turned it: ${JSON.stringify(seen)}`);
  for (const kind of ['won', 'took', 'theirs', 'backed', 'star']) assert.ok(seen[kind] > 0, `${kind}: ${JSON.stringify(seen)}`);
});

test('in a Classic match the plan holds, because nobody comes between', () => {
  const seen = { mornings: 0, told: 0, concrete: 0, won: 0, took: 0, theirs: 0, backed: 0, star: 0 };
  for (let n = 0; n < 5; n++) follow('apart', n, x => { check(x, seen); });
  assert.ok(seen.mornings > 90); assert.ok(seen.told <= 0.05 * seen.mornings, JSON.stringify(seen));
});
