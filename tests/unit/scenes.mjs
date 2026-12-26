// Positions of real matches, as the Atlas sees them: played on the rulebook by the fast player on both sides, or by it against the rival's own brain in a match of V12.0.
import { readFileSync } from 'node:fs';
import { CHARACTERS, generator } from './sides.mjs';

/** What V11.5 gave a contested match of its own: such a match keeps these numbers. */
export const V115 = JSON.parse(readFileSync(new URL('../golden/contested-v115.json', import.meta.url), 'utf8'));

/** The rules and characters of a new match: `classic` = V11.3 and V11.4, `balanced` and `contested` = V11.5 and its trial rules with that version's numbers, `apart` and `meeting` = the same two since V12.0, against the rival that plans. */
export function newRules(g, kind, { goal = 'money', alone = false, assets = false } = {}) {
  const contested = kind === 'contested' || kind === 'meeting', version = { classic: g.V113_RULES_VERSION, balanced: g.V115_RULES_VERSION, contested: g.CONTESTED_RULES_VERSION, apart: g.V120_RULES_VERSION, meeting: g.V120_CONTESTED_RULES_VERSION }[kind];
  return {
    rules: g.kernelRules({ version, goal, duel: !alone, ...(kind === 'classic' ? {} : { forecast: g.KERNEL_DAYS_AHEAD }), ...(contested ? { contest: kind === 'contested' ? V115.contest : g.CONTEST_AUSTRALIA, mercy: false } : {}), ...(assets ? { assets: [1, 1] } : {}) }),
    talents: kind === 'classic' ? undefined : kind === 'contested' ? V115.talents : Object.fromEntries(CHARACTERS.map(name => [name, g.kernelNewTalents(name, contested)]))
  };
}

/** The match on the morning of `day` (or finished, with `over`), after `spent` moves of the player on that day. `rich` = cash the player begins with beside its own. With `adviser` the player has followed the adviser from the start, with `flown` the Co-Pilot has made the player's moves. `told` = the regions the player announces, by day; `assets` = with businesses to buy. */
export function position(g, { day = 6, who = 0, foe = (who + 1) % 4, goal = 'money', alone = false, n = 1, spent = 1, over = false, level = 'medium', wait = '', loans = 0, adviser = false, kind = 'classic', told = {}, assets = false, flown = false, rich = 0 } = {}) {
  const { rules, talents } = newRules(g, kind, { goal, alone, assets }), registry = new g.GameplayRngRegistry(9000 + n), dice = g.kernelMatchDice(registry);
  const s = g.kernelNewMatch(CHARACTERS[who], CHARACTERS[foe], rules, ['QLD', 'NSW'], talents); g.kernelOpen(s, dice); s.sides[0].cash += rich;
  const start = g.kernelJournal(s, registry), entries = [], habits = new g.MindHabits(), notes = new g.MindNotes(level), past = new g.KernelChronicle(habits, notes);
  // Since V12.0 the rival thinks for itself, with notes it takes while the match runs (`mind`); `notes` are the ones read back from the journal, as after loading a save.
  const plans = g.v120PlanningRival(rules.version) && !alone, mind = new g.MindNotes(level), slips = generator(n); mind.start(plans ? s : null);
  const make = (seat, move) => { const out = move !== null && g.kernelPlay(s, seat, move, dice), ok = out && out.ok; if (ok) { entries.push(['m', seat ? 'rival' : flown ? 'copilot' : 'hand', seat, move]); mind.read({ state: s, outcome: out, entry: entries.at(-1) }); } return ok; };
  const follow = () => past.follow({ ...start, entries: [...entries] }), say = region => { entries.push(['s', 0, region]); mind.read({ state: s, entry: entries.at(-1) }); follow(); };
  while (!s.over && (over || s.day < day)) {
    if (told[s.day] !== undefined) say(told[s.day]);
    for (const seat of alone ? [0] : [0, 1]) { s.turn = seat; for (let k = 0; k < 14 && make(seat, seat === 0 && adviser ? g.atlasBest(s, g.atlasStakes(s, null).bet) : seat === 1 && plans ? g.mindRivalMove(s, 1, level, mind, slips) : g.mindForage(s, seat)); k++); g.kernelEndTurn(s, seat); entries.push(['e', seat]); }
    if (alone) { g.kernelEndTurn(s, 1); entries.push(['e', 1]); }
    const night = g.kernelNight(s, dice); entries.push(g.kernelNightEntry(s)); mind.read({ state: s, night, entry: entries.at(-1) });
  }
  if (!s.over) { s.turn = 0; for (let k = 0; k < loans; k++) make(0, { t: 'borrow' }); for (let k = 0; k < spent; k++) make(0, g.mindForage(s, 0)); }
  follow();
  const words = plans ? { said: notes.said, claim: notes.claim, told: notes.told, listens: g.mindRivalMind(s, level).recalls > 0, bluffs: g.mindRivalMind(s, level).bluffs > 0 } : null;
  const rival = alone ? '' : CHARACTERS[foe], foresee = (state, style, anew) => g.mindForecast(state, level, (past.dawn && state.day < past.dawn.day && habits.yesterday) || habits, style, anew);
  /** Plays one more move of the player's for real and returns the forecast after it. */
  const play = move => { if (!make(0, move)) throw new Error(`refused: ${JSON.stringify(move)}`); follow(); return foresee(s); };
  return { play, s, past, ui: { region: 'QLD', tab: 'adviser', layer: 'hold', question: null }, stake: null, rival, wait, status: '', heading: alone || s.over ? [] : g.atlasHeading(s, level, words), that: null, ahead: foresee(s), foresee, registry, notes, mind, say, level, words, journal: () => ({ ...start, entries: [...entries] }) };
}
