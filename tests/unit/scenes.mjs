// Positions of real matches, as the Atlas sees them: played on the rulebook by the fast player on both sides.
import { CHARACTERS } from './sides.mjs';

/** The match on the morning of `day` (or finished, with `over`), after `spent` moves of the player on that day. With `adviser` the player has followed the adviser from the start. */
export function position(g, { day = 6, who = 0, foe = (who + 1) % 4, goal = 'money', alone = false, n = 1, spent = 1, over = false, level = 'medium', wait = '', loans = 0, adviser = false } = {}) {
  const rules = g.kernelRules({ version: g.V113_RULES_VERSION, goal, duel: !alone }), registry = new g.GameplayRngRegistry(9000 + n), dice = g.kernelMatchDice(registry);
  const s = g.kernelNewMatch(CHARACTERS[who], CHARACTERS[foe], rules, ['QLD', 'NSW']), start = g.kernelJournal(s, registry), entries = [], habits = new g.MindHabits(), past = new g.KernelChronicle(habits);
  const make = (seat, move) => { const ok = move !== null && g.kernelPlay(s, seat, move, dice).ok; if (ok) entries.push(['m', seat ? 'rival' : 'hand', seat, move]); return ok; };
  while (!s.over && (over || s.day < day)) {
    for (const seat of alone ? [0] : [0, 1]) { s.turn = seat; for (let k = 0; k < 14 && make(seat, seat === 0 && adviser ? g.atlasBest(s, g.atlasStakes(s, null).bet) : g.mindForage(s, seat)); k++); g.kernelEndTurn(s, seat); entries.push(['e', seat]); }
    if (alone) { g.kernelEndTurn(s, 1); entries.push(['e', 1]); }
    g.kernelNight(s, dice); entries.push(g.kernelNightEntry(s));
  }
  if (!s.over) { s.turn = 0; for (let k = 0; k < loans; k++) make(0, { t: 'borrow' }); for (let k = 0; k < spent; k++) make(0, g.mindForage(s, 0)); }
  past.follow({ ...start, entries });
  const rival = alone ? '' : CHARACTERS[foe], foresee = (state, style, anew) => g.mindForecast(state, level, habits, style, anew);
  return { s, past, ui: { region: 'QLD', tab: 'adviser', layer: 'hold', question: null }, stake: null, rival, wait, status: '', heading: alone || s.over ? [] : g.atlasHeading(s), that: null, ahead: foresee(s), foresee, registry };
}
