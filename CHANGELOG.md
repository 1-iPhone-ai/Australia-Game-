# Changelog

Each release keeps the rules of matches that were started earlier. Details and reasons are in `V12_IMPLEMENTATION_LOG.md`, measurements in `V12_TEST_RESULTS.md`.

## V11.3 · One rulebook, and the first match on the Atlas

- You, the rival, the Co-Pilot and every preview now read the same rulebook (`src/kernel`): the odds, prices and pay on the screen are the ones that are played. The autopilot does exactly as well as the same choices made by hand (240 of 240 matches identical).
- The rival no longer has better odds or prices than you in new matches. Matches started earlier, and team matches, finish under their own rules.
- "Try the Atlas" on the play page opens the new play screen: the map, one panel with three tabs, one action bar. It works on a desktop, on a phone and with the keyboard alone.
- Every match for one player keeps a journal. "Look back" shows any earlier day on the map, and "Why am I behind?" splits the gap into luck, sites and the rest, to the dollar.
- The same seed and the same moves give the same match, also the second time in one visit.
- Autosave is on from the start, and a waiting match is offered before anything else.
- The adviser follows what your match counts: money, net worth, regions or challenges.
- One move gives one message. The Replay Studio shows the right cash again.

## V11.2 · The same game, lighter and offline

- The game is written in 104 modules under `src/` and delivered as one file; `npm run release` builds it. See `docs/ARCHITECTURE.md`.
- It no longer needs the network: the stylesheet, which came from a web address at every start, is built in.
- The self-tests live beside the game (`tests/selftest`) instead of inside it. The delivered `.tsx` is a fifth smaller.
- `release/australia-game.html` is the whole game in one page that opens with a double-click.
- Nothing in a match changed: 14 recorded matches are identical to V11.1, day by day.

## V11.1 · Every message and button does what it says

- Fifteen repairs: see `V12_IMPLEMENTATION_LOG.md`, "V11.1". Among them: Co-Pilot messages name the action that was carried out, an approved action is never swapped for another, opening a Co-Pilot screen changes nothing, a borrowed teammate turn is used and returned, the region alarm warns only when a region can be lost, help texts match the real rules.
- An extra action no longer eats the cash its own move needs, and a match that ends early books its last night.
- Repairs that change what happens in a match apply to new matches only (rules stamp 1110).
- Mounted tests press the real buttons and compare every message with the player's real state.
- Developer tools and testing data left the ordinary screens.

## V11.0 and earlier

See `V11.0_RELEASE_NOTES.md` and `V10.1_RELEASE_NOTES.md`.
