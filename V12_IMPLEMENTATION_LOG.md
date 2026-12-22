# V12 implementation log

Newest milestone last. Each entry says what changed, where, and how it was checked. Measurements are in `V12_TEST_RESULTS.md`; choices and their reasons are in `V12_DECISIONS.md`.

## V11.1, Correctness

**Groundwork**

- The repository's development page, production build, type check and all three self-test tools loaded `(V9.9) australia-game-with-ai.tsx`, a byte-for-byte copy of V10.1. None of them had been testing V11.0. `src/current-game.ts` now names the current game file and `tools/current-file.mjs` reads it, so every tool follows one line.
- `tools/selftest/parallel.mjs` runs the same 78 suites, five extra suites and full release check as `node-run.mjs`, split over four processes. Its 3,216 rows are identical to the single-process run.
- `tools/live/` mounts the real game component in Node (jsdom, a development dependency only) and drives it through its own handlers and buttons. The hooks it needs are added while the test bundle is built, so the shipped file contains none.
- `docs/atlas/reference/` holds 28 captures of the Atlas concept's game area at six sizes, made by `tools/atlas/capture-concept.cjs` before any interface work. Overpass (SIL Open Font License 1.1) is stored in `assets/fonts/`.

**The 15 repairs of P1.** Each has a mounted test in `tests/live/` that presses the real button and reads the real player; each of those tests fails on V11.0.

| Row | Now | Test |
|---|---|---|
| 1 | Both Co-Pilot windows list the play card's own moves with cost, reason and risk. A press takes the card's own path. The canned plans are gone. | `r01` |
| 2 | Opening and drawing windows rolls no die of the match. The interface has its own dice stream. | `r02` |
| 3 | The Co-Pilot reports every move with place, amount and result, and says so when it lost. | `r03` |
| 4 | A borrowed turn is given back in the mode the player had, however the session ends, also in a save made meanwhile. | `r04` |
| 5 | Contracts, projects, expeditions and relics use the real player's cash, goods, actions and place. A press that cannot work says why and costs nothing. New matches only. | `r05-*` |
| 6 | One shared rule decides whether a rival can take a region next turn: it stands there and has the money. Ask, the background adviser, the strategy tracker, the play card and the team texts use it. | `r06` |
| 7 | Crises that are switched off are not counted, and a region's normal opening level is not read as poor. New matches only, because these readings feed the rival's choices. | `r07` |
| 8 | Every paid option returns something that counts, and says before the choice what it pays, when, and what raises it. New matches only. | `r08` |
| 9 | The approved action itself runs, after it was checked again. If it has become impossible the player is told why and decides again. New matches only. | `r09` |
| 10 | "Avoid" is understood, and a region that is only mentioned is no longer a target. 44 of 44 test sentences are stored as written (V11.0: 6). | `r10` |
| 11 | The three standing banners are gone. The question before the day ends names the real number of unused actions. | `r11` |
| 12 | With no action left, a free sale is suggested before the day ends. | `r12` |
| 13 | About 120 help statements were checked against the rules, and 39 were corrected. | `r13` |
| 14 | All 976 Find Anything entries lead somewhere (11 did nothing). "View Plan" and "Change Goal" open what they name. | `r14` |
| 15 | Migration, Determinism, Diagnostics and "Claim +100 Test XP" have left the play page. They stay in the Lab. | `r15` |

**Also repaired**

- Action types are closed unions, so an unknown type no longer compiles. The plan named 18 types that a reducer ignored; there were 21. `tools/check-action-types.mjs` and `r16` guard this.
- Paying for one more action first checks that the trip or the stake can be paid too, and a risky challenge still asks its question afterwards (`r17`).
- A match that ended early announced the income of its last night and never booked it. New matches book it. The 1,000-action check found this.

**Where the plan was not quite right**

- Row 9: in V11.0 the approved action differs only when the ranking changes between the question and the answer (2 of 18 approvals). Rejections were recorded, but under a signature that contained the cash, so they never matched again. They now count for the day.
- Row 12: the Co-Pilot in control still keeps goods over the turn on purpose; a self-test pins that. It is left for the new Co-Pilot (beta 3).
- Row 14: eleven dead entries, not five.
- Row 6: see the measurements in `V12_TEST_RESULTS.md`.

**Seen and left alone.** These are written down so that nobody has to find them again.

- Reducer cases that read `state.gameSettings` never act (career experience, achievements, fog scouting, trust in the AI). Campaign progress reads a player that does not exist there.
- The rival's own contract branch always fails, and the one-on-one rival counts seven world actions as done although they do nothing.
- The penalty on regional standing for a failed contract is never applied.
- The "High risk" approval never sees the price of a purchase.
- The first match after a page load has no `livingRegions` and `regionalFactions` record.
- Guardian assumes 5 % or 8 % loan interest; the game charges 25 %. The nightly interest has no message.
- The adviser and the strategy stop saving after 12 automatic changes in one turn.
- INTELLIGENCE still shows version labels and raw project ids in Nation and Full.
- Guardian uses an invented return fare (1.5 times) for Tasmania and the Northern Territory, and writes activity records while the screen is being drawn. A player who silenced the End Turn question gets no Guardian line at all.
- The Command Center (off by default) sees $0 cash and a fixed three actions.
- With an active strategy, "How far is Tasmania?" is answered with "no open cash target". Household advice matches on letters, so "Port Arthur" counts as transport relief. Three of about 105 other strategy sentences still fail: "do not take Tasmania before Victoria" loses Tasmania, two store nothing.
- The Launch button disappears once any expedition is listed. Any relic fits any slot. The decision card's "Ask" link gives general advice.
- With challenge approaches on, a bad reputation makes the events that cut fares cheaper. The Co-Pilot's own way of completing a contract skips the standing it should bring.
- From the V12.0 audit, still open: the Contracts button that opens a "switched off" card, six accessibility settings without effect, team-only zeros in the Live Control Center, toasts that cannot be clicked, end-game cards that only announce a start, `showStats`.

**Differences between the two sides' rules in today's code.** Found while writing the shared rulebook. They stay in matches stamped 1110 or older and end with V11.3.

- The rival's reward applies the mastery bonus before the streak bonus; its experience lacks the Scientist's 15 % and the streak bonus, and it rises at most one level per win.
- A rival Explorer never gets the second find.
- The Efficiency Expert works for the rival on every action, for the player only when buying, crafting and staking.
- The player's free attempt is used up only by a win, the rival's by any attempt.
- An extra action is priced by the player's cash but by the rival's net worth.
- The rival may stake money in any region from afar.

## V11.2, Architecture

**The source is modular.** `tools/build/once/split.mjs` cut the V11.1 file at its section headings into 104 modules under `src/game`, moved 48,600 lines of self-tests to `tests/selftest`, and put code that nothing uses into `src/attic` (46 files, kept until the retire list of V12.1 is settled). `tools/build/join.mjs` puts the modules behind each other again. Dev server, build, self-tests, golden matches and mounted tests all run that same joined text. `docs/ARCHITECTURE.md` explains how to work with it.

**Fifteen edits before the cut** (`tools/build/once/precut.edits.mjs`): the version number, the stylesheet from inside, and a door to the self-tests, so the game never names a test. In the delivered game the developer screens say that the self-tests are not part of it.

**One release command.** `npm run release` writes the single `.tsx` and a single page that opens from disk. It builds twice and refuses to write when the two results differ.

**Styles are built in.** Until now the page loaded a style compiler from the network at every start, so the game without a network had no layout. The 9,000 class names in the source are now compiled during the build.

**A person's name** that stood in 25 comments and test fixtures was replaced by a neutral one. The rules, texts and saves of the game were not touched by this.

**Checks.** `npm test` runs all of them and keeps the full output of each in `.build/checks`. `tools/build/style-census.mjs` counts button styles (964), text sizes (13) and fixed colours (7,504), and fails when one of them grows. P15 brings these numbers down as the Atlas replaces the old screens.

**Development tools.** Vite 7.3.7 had a critical weakness when its development server can be reached by others, and this project's server listens on every address. It is now 7.3.8. Tailwind, PostCSS and esbuild are development dependencies with exact versions; the game itself still depends only on React.

**Left for later, on purpose.** The main component is still one module of 4.2 MB. Its handlers are replaced step by step from V11.3 on, by calls into the shared rulebook and the Atlas, instead of being moved as they are.
