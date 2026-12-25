// Helpers for tests that play on the Atlas: they press what is on the screen and read what the screen says.
import assert from 'node:assert/strict';

const dollars = text => Number(String(text).replace(/[^\d.]/g, ''));
export const tidy = text => String(text ?? '').replace(/[\u2060\u00a0]/g, m => (m === '\u00a0' ? ' ' : '')).replace(/\s+/g, ' ').trim();
const root = () => document.querySelector('[data-testid="atlas"]');
const shown = () => { const r = root(); if (!r) throw new Error('the Atlas is not on the screen'); return r; };

/** Leaves whatever is on (a new browser begins with the guided first match) for the main menu. A match that is started from there finds the world's systems freshly set up, as every player's does. */
export async function toMenu(t) { await t.act(l => l.handleReturnToMenu()); await t.waitFor(() => t.L().gameState.gameMode === 'menu', 2000); await t.settle(20); }

/** Starts a match that is played on the Atlas. `who` = 0 Tourist, 1 Businessman, 2 Explorer, 3 Scientist. */
export async function startOnAtlas(t, { who = 0, settings = {}, ...match } = {}) {
  await t.act(l => l.updateUiState({ selectedCharacter: who }));
  await t.start({ ...match, settings: { ...settings, atlasPlayScreen: true } });
  shown();
}

/** The match as the shared rulebook reads it, with the dice drawn so far. */
export function matchNow(t) {
  const l = t.L(), g = t.g;
  return { state: g.kernelPack(g.kernelRead({ gameState: { ...l.gameStateLiveRef.current, worldReaction: l.swrState }, player: l.playerRef.current, ai: l.aiPlayerRef.current, settings: l.gameSettings })), dice: t.draws(), journal: l.gameStateLiveRef.current.journal?.entries.length ?? 0 };
}

export const atlas = {
  root,
  /** Every button on the Atlas that can be pressed and changes the match. */
  moves: () => [...shown().querySelectorAll('button[data-move]')].filter(b => !b.disabled && !/^(end-day|skip|take-over|new-match|play-on:|results|leave|menu:|tell:|day:|pilot:|go:|known:|now$)/.test(b.dataset.move)),
  button: key => shown().querySelector(`button[data-move="${key}"]`),
  tab: () => shown().querySelector('[role=tab][aria-selected=true]')?.textContent,
  title: () => tidy(shown().querySelector('.atlas-body h3')?.textContent),
  text: selector => tidy(shown().querySelector(selector)?.textContent),
  actions: () => /(\d+) of (\d+) actions left/.exec(shown().querySelector('.atlas-pips')?.getAttribute('aria-label') ?? '')?.slice(1).map(Number) ?? null,
  scores: () => [...shown().querySelectorAll('.atlas-score b')].map(b => (tidy(b.textContent).startsWith('−') ? -1 : 1) * dollars(b.textContent)),
};

/** Clicks an element the way a player does and waits for the screen to come to rest. */
export async function click(t, element, ms = 8) {
  assert.ok(element, 'there is something to click');
  return t.act(() => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); }, ms);
}
/** Answers the question that a move may have raised ("Sell 3 of these?", "This one is risky"). */
export async function agree(t) { for (let k = 0; k < 4 && t.L().confirmationDialog?.isOpen; k++) await t.act(l => l.handleConfirm()); }

/** Opens and closes everything that can be looked at. Returns how many things were pressed. */
export async function lookAround(t) {
  let pressed = 0;
  const go = async element => { if (element && !element.disabled) { await click(t, element, 4); pressed++; } };
  const all = selector => [...(root()?.querySelectorAll(selector) ?? [])];
  for (let k = 0; k < all('[role=group][aria-label="Map shows"] button').length; k++) await go(all('[role=group][aria-label="Map shows"] button')[k]);
  await go(all('[role=group][aria-label="Map shows"] button')[0]);
  for (const place of all('[data-place]').map(p => p.dataset.place)) {
    await go(root().querySelector(`[data-place="${place}"]`));
    for (let k = 0; k < all('.atlas-body [role=group] button').length; k++) await go(all('.atlas-body [role=group] button')[k]);
    for (const more of all('.atlas-more')) { more.open = true; }
  }
  for (const tab of [1, 2, 0]) {
    await go(all('[role=tab]')[tab]);
    for (let k = 0; k < all('.atlas-questions button').length; k++) { await go(all('.atlas-questions button')[k]); await go(all('.atlas-questions button')[k]); }
  }
  await go(all('.atlas-menu')[0]);
  await go(all('.atlas-menu-card > button, .atlas-menu-card .atlas-plain').at(-1));
  return pressed;
}

/** Holds the journal of the match against the match itself: the same cash on every day, the same state now. */
export function replayAgrees(t, cashByDay) {
  const l = t.L(), g = t.g, journal = l.gameStateLiveRef.current.journal, wrong = [];
  assert.ok(journal, 'the match keeps its journal');
  const final = g.kernelReplay(journal, step => {
    if (step.entry?.[0] !== 'n') return;
    const s = step.state, want = cashByDay[s.day];
    if (want && (want[0] !== s.sides[0].cash || want[1] !== s.sides[1].cash)) wrong.push(`day ${s.day}: replay ${s.sides[0].cash}/${s.sides[1].cash}, live ${want.join('/')}`);
  }, new g.GameplayRngRegistry(journal.seed));
  assert.deepEqual(wrong, [], 'the replay has the same cash every day');
  const now = g.kernelRead({ gameState: { ...l.gameStateLiveRef.current, worldReaction: l.swrState }, player: l.playerRef.current, ai: l.aiPlayerRef.current, settings: l.gameSettings });
  assert.deepEqual(g.kernelDiffer(g.kernelPack(final), g.kernelPack({ ...now, turn: final.turn, over: final.over })), [], 'and ends in the same state');
  return journal.entries;
}
