# How the game is built

The game is one page that runs in the browser: no server, no account, no network, no Web Workers. React is its only library. It is written in many files under `src/` and delivered as one.

## Commands

| Command | What it does |
|---|---|
| `npm install` | once, before anything else |
| `npm run dev` | the game at http://localhost:5173, joined again after every edit, with the self-tests |
| `npm run release` | writes what is delivered: `(V…) australia-game-with-ai.tsx` and `release/australia-game.html` |
| `npm test` | every check, one after the other (about 15 minutes on four cores); `npm test -- --only types,self` runs some of them |
| `npm run imports` | writes the import block at the top of every source file, after an edit that uses a new name |
| `npm run build` | a normal Vite build in `dist/` |

`release/australia-game.html` is the whole game in one page: open it with a double-click, no server and no internet needed.

## From many files to one

```
src/order.json ──► tools/build/join.mjs ──► .build/game.tsx            dev server and self-tests
  104 modules         + the stylesheet  └─► .build/game.delivery.tsx   build, golden matches, mounted tests
tests/selftest/order.json (development only)          │
                                                      └─► tools/build/release.mjs ──► (V…) australia-game-with-ai.tsx
                                                                                  └─► release/australia-game.html
```

- **Joining** means putting the modules behind each other in the order of `src/order.json`, without their import blocks. Every top-level name is therefore unique in the whole game, and `src/order.json` decides what is defined first. The dev server, the tests and the delivered file all run this same joined text, so nothing can be tested in one version and delivered in another.
- **The import block** at the top of a module is written by `npm run imports`; never edit it by hand. It exists for the editor and the type check, which look at the modules, not at the joined text. A module that is used by an earlier one is fine as long as the use happens inside a function.
- **Styles.** `tools/build/styles.mjs` compiles the Tailwind classes that occur in the source text into one stylesheet that ships inside the game. Nothing is loaded from the network.
- **The same source always gives the same files.** `npm run release` builds twice and compares; `npm run release -- --check` (part of `npm test`) fails when the files in the repository are not what `src/` gives.

## Where things are

| Folder | What is in it |
|---|---|
| `src/game/data` | regions, challenges, goods, characters, types, default settings, version numbers |
| `src/game/core` | helpers, state slices, engine integrity, the door to the self-tests |
| `src/game/rules` | the rules of a match: the reducer (`actions-and-reducer.ts`), economy, scenarios, races, match shape, endings |
| `src/game/rival` | the rival: its decision systems, turn controller, memory, match flow |
| `src/game/assistants` | Co-Pilot, Guardian, Strategy Planner, Command Center, team oversight |
| `src/game/advice` | Ask the Game, Game Intelligence, Background AI, the cohesion layer behind the play card |
| `src/game/world` | the optional national systems: diplomacy, regions, factions, industries, finance, households … |
| `src/game/saves` | saving, loading, migration, replay, autosave, campaign, release checks |
| `src/game/screens` | settings, play screen, Find Anything, first run, journal, shared parts |
| `src/game/lab` | the Balance Lab |
| `src/game/app` | `australia-game.tsx`, the main component that ties everything together, and `root.tsx`, the error boundary around it |
| `src/atlas` | the Atlas play screen: map, panels, layout, theme. It draws plain data and reports key strings; it knows no rule |
| `src/attic` | code that nothing uses, kept until the retire list of V12.1 is settled. Not part of any build |

The main component is still very large (4.2 MB). It holds the handlers of the live match and the old screens. New live code goes into its own modules and is called from there.

## Two rules that keep old matches safe

1. **A match is played to its end under the rules it started with.** Every match carries `rulesVersion`: 1000 Classic (V10.0), 1010 (V10.1 and V11.0), 1110 (V11.1 and V11.2). A repair that changes what happens in a match asks for the stamp first (`isV111Match`).
2. **Chance comes from named dice.** Each purpose has its own stream (`RNG_STREAM_NAMES`); the n-th throw of a stream depends only on the match's seed, the stream's name and n. Looking at a screen throws nothing.

## Tests

| Folder | What it checks |
|---|---|
| `tests/selftest` | the 3,216 self-tests the game used to carry in its own file, unchanged. They are joined to the game only for development and testing |
| `tests/live` | the real buttons: the whole game is mounted in Node, a test presses a button and then reads the real player. `tests/live/README.md` explains the harness |
| `tests/golden` | 14 recorded matches: every day's cash, places, goods, weather, prices, dice and messages. A release may change one only where the log says why |
| `tests/atlas` | pictures of the Atlas at ten sizes, compared with the concept and with the last accepted pictures |

The game never names a test. Its developer screens call `gameSelfTests.<name>()` in `src/game/core/self-tests-door.ts`; in the delivered game that answers "The self-tests are not part of the delivered game."

`tools/build/style-budget.json` holds the number of button styles, text sizes and fixed colours. The check fails when one of them grows; `node tools/build/style-census.mjs --lower` stores a lower number.

## How the split was made

`tools/build/once/split.mjs` cut V11.1's single file at its section headings, moved the self-tests out and added the import blocks; `tools/build/once/precut.edits.mjs` holds the fifteen small edits made just before (version number, styles from inside, the door to the self-tests). Both ran once and are kept as a record. The recorded matches before and after are identical.
