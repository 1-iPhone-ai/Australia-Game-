# How the game is built

The game is one page that runs in the browser: no server, no account, no network, no Web Workers. React is its only library. It is written in many files under `src/` and delivered as one.

## Commands

| Command | What it does |
|---|---|
| `npm install` | once, before anything else |
| `npm run dev` | the game at http://localhost:5173, joined again after every edit, with the self-tests |
| `npm run release` | writes what is delivered: `(V…) australia-game-with-ai.tsx` and `release/australia-game.html` |
| `npm test` | every check, one after the other (about 30 minutes on four cores); `npm test -- --only types,self` runs some of them |
| `npm run imports` | writes the import block at the top of every source file, after an edit that uses a new name |
| `npm run build` | a normal Vite build in `dist/` |

`release/australia-game.html` is the whole game in one page: open it with a double-click, no server and no internet needed.

## From many files to one

```
src/order.json ──► tools/build/join.mjs ──► .build/game.tsx            dev server and self-tests
  about 170 modules   + the stylesheet  └─► .build/game.delivery.tsx   build, golden matches, mounted tests
tests/selftest/order.json (development only)          │
                                                      └─► tools/build/release.mjs ──► (V…) australia-game-with-ai.tsx
                                                                                  └─► release/australia-game.html
```

- **Joining** means putting the modules behind each other in the order of `src/order.json`, without their import blocks. Every top-level name is therefore unique in the whole game, and `src/order.json` decides what is defined first. The dev server, the tests and the delivered file all run this same joined text, so nothing can be tested in one version and delivered in another.
- **What is needed while the game loads must be defined before.** Packing the page turns top-level constants into variables and so hides a constant that is read too early; the delivered `.tsx` file and the dev server would stop. `tools/build/loads.mjs` (the check "starts") loads both files the way a browser does.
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
| `src/kernel` | the rulebook: every rule of a match for one player, as pure functions over a small numeric state. No React, no text except refusals and stories |
| `src/mind` | what thinks with the rulebook: the adviser's planner, the value of a goal, where the rival is heading, the forecast |
| `src/game/play` | the bridge between the live match and the rulebook (`kernel-*.ts`), between the match and the Atlas (`atlas-*.ts`), and between the adviser and the older pages (`adviser-moves.ts`, `match-outlook.tsx`) |
| `src/game/ask` | "Ask": reads a typed question and answers it from the rulebook, the journal and the forecast |
| `src/attic` | code that nothing uses, kept until the retire list of V12.1 is settled. Not part of any build |

The main component is still very large (4.2 MB). It holds the handlers of the live match and the old screens. New live code goes into its own modules and is called from there.

## How a move is made (matches from V11.3 on)

```
button, key, Co-Pilot, rival, automation
        │  "try site 12 with $350"
        ▼
KernelPlay (src/game/play/kernel-play.ts)
   reads the live match into a KernelState ─► kernelRefusal? ─► asks the player if the game asks ─► kernelPlay (rules + the match's dice)
        │                                                                                               │
        ├─ writes player, rival and match in one stroke, with the journal ◄─────────────────────────────┘
        ├─ one message, one ledger line
        └─ tells the screens that watch (the Atlas shows the result, the levels, the morning)
```

- **The state in React stays the truth.** The numeric state is read from it before every move and only the changed fields are written back. Systems outside the rulebook (world events, contracts, the shop) may change the match between two moves; the journal notes such a change as it finds it.
- **The journal** (`src/kernel/journal.ts`) holds the seed, the start and every move, end of turn and night. Playing it again gives the same match. Looking back on the Atlas, the reasons and the replay check all use it.
- **Advice never throws the match's dice.** It works with averages (`expect.ts`) or with dice of its own.
- **The Atlas knows no rule.** `atlas-view.ts` turns a state into plain data with the texts and one key per button (`try:12:350`); `atlas-host.tsx` turns a pressed key back into a move, and refuses it when the price or the odds on the button are no longer true.

## Where a chance to win comes from (V11.4, extended in V11.5)

```
this morning's position ─► outlook.ts   the rest of the match on averages, both sides, four ways to go on
today's position        ─► outlook.ts   what today still brings
moves already made      ─► judge.ts, pace.ts   how well does this player play? (MindHabits)
                                 │
                                 ▼
                           mindForecast   chance · range for every evening · likely finish
                                 │
   Atlas · old page · Command Center · Live Control Center · "Ask" · comparison of plans · "what if"
```

- `mindForecast` is the only place that estimates how a match ends. A screen that wants a chance asks `KernelPlay.outlook()` (the match as it stands) or `foresee()` (another position or another way of playing).
- Nobody plays exactly like the average player, so what is worked out is scaled by measured numbers: `MIND_RACES` for money, net worth and points, `MIND_LANDS` for regions, each once for the classic characters, the balanced ones and the contested map. `tools/lab/calibrate.mjs` measures them. **After a change of the rules, of the planner or of the rival these numbers must be fitted again** on one set of matches and judged on another.
- How well the player plays is learned from the moves and never from their luck: every move is compared with the best one at hand (`judge.ts`); in a match for points by the older rules the finished days are compared with the adviser's (`pace.ts`).
- In matches since V11.5 the days whose weather and events are known are worked out with them.
- It reads a `KernelState`, the difficulty and the journal. The state holds nothing that the player cannot see, so there is nothing to hide from it.

## How a question is answered (V11.4)

```
question ─► ask-words.ts      words, regions, goods, sites, amounts, days (misspelled ones too)
         ─► ask-reader.ts     compares with the counted examples (ask-cards.ts) ─► the likeliest topics
         ─► ask-request.ts    one request: topic, details, "that", "the second one", steps of a plan
         ─► ask-answers.ts    the topic's speaker (ask-moves, -match, -map, -rules, -days, -screen, -story)
```

- A topic is one kind of question (`move`, `region/go`, `whatif/stake` ...). `tools/ask/cards.txt` lists the 173 topics with their standing question; `tools/ask/examples/` holds the sentences they are learned from. `node tools/ask/build.mjs` writes `src/game/ask/ask-cards.ts` from them; `node tools/ask/judge.mjs` measures the reader with one writer left out at a time.
- To teach it a new way of asking, add a line to `tools/ask/examples/short.json` or `asked.json` and build. To add a topic, add it to `cards.txt`, write examples for it (the present ones have 57 on average) and give it a speaker in `ask-answers.ts`.
- A speaker takes every number from the rulebook, the journal or the forecast and returns plain blocks; it never writes to the match. The Atlas and the old page draw the same answer.

## The contested rules (V11.5, a trial)

- **The rules are data.** `src/kernel/contest.ts` holds three rule sets of the same shape: what a region pays, what backing costs, how influence fades, whether sites are shared. `CONTEST_AUSTRALIA` is the one in the game; `CONTEST_RACES` and `CONTEST_SITES` are the two others that were measured. The rulebook asks `s.rules.contest` wherever a rule differs.
- **A match keeps its own copy** of the rules and of its characters' strengths (`matchTerms`, made by `terms.ts`), so a later release can change the numbers without touching matches that are running. What lies on the map (the star region, influence, businesses, the known days, the open decision) is `matchBoard`.
- **Decisions** (`decisions.ts`) are a list of questions with three options each; an option is a deed made of parts (money, actions, influence here or there, abilities, an event). A test plays every option from both seats and fails if one does something else than its words say, or nothing.
- **What a place is worth on such a map** is worked out in `src/mind/contend.ts`: income for the nights that are left, what the other side loses, what fades at the next season, what a decision brings. The adviser, the forecast, the arrows and the rival (`rival.ts`) use the same numbers.
- `node tools/lab/gate.mjs` measures whether such rules make a better game, `trial.mjs` plays them in bulk, `decide.mjs` measures the options of the decisions, `whatif.mjs` compares what a preview says with what then happens.

## Two rules that keep old matches safe

1. **A match is played to its end under the rules it started with.** Every match carries `rulesVersion`: 1000 Classic (V10.0), 1010 (V10.1 and V11.0), 1110 (V11.1 and V11.2, and team matches), 1130 (V11.3 and V11.4: the shared rulebook, for one player), 1150 (since V11.5: balanced characters, three days in sight), 1200 (the contested rules). A repair that changes what happens in a match asks for the stamp first (`isV111Match`, `isKernelMatch`).
2. **Chance comes from named dice.** Each purpose has its own stream (`RNG_STREAM_NAMES`); the n-th throw of a stream depends only on the match's seed, the stream's name and n. Looking at a screen throws nothing.

## Tests

| Folder | What it checks |
|---|---|
| `tests/selftest` | the 3,216 self-tests the game used to carry in its own file, unchanged. They are joined to the game only for development and testing |
| `tests/unit` | the rulebook, the journal, the planner, the forecast, "Ask" and the Atlas's texts on their own, on thousands of positions, without the page |
| `tests/live` | the real buttons: the whole game is mounted in Node, a test presses a button and then reads the real player. `tests/live/README.md` explains the harness |
| `tests/golden` | recorded matches: every day's cash, places, goods, weather, prices, dice and messages. 14 with the rules of V11.1, recorded from V11.1; 11 with the shared rulebook, 4 with the characters of V11.5 and 4 contested ones, whose journals are replayed as well. A release may change one only where the log says why |
| `tests/saves` | eight save files made by V11.0, V11.1 and V11.2, with the days those versions played on from there. The current version has to play exactly the same days |
| `tests/browser` | Chromium: a whole match with the keyboard only, and the one-page build without a network. Skipped, and reported as skipped, where Playwright is not installed |
| `tests/atlas` | pictures of the Atlas at ten sizes, compared with the concept and with the last accepted pictures |

Measurements that are not tests are in `tools/lab`: players against each other on the rulebook alone (`duel.mjs`), the adviser against the live rival (`advice.mjs`), the Co-Pilot against the same moves by hand (`autopilot.mjs`), the forecast against what really happened (`calibrate.mjs`), the rival's arrows (`heading.mjs`, `arrows.mjs`), positions with little cash (`broke.mjs`), how calmly the shown chance moves (`steady.mjs`), the characters against each other (`balance.mjs`) and the contested rules (`gate.mjs`, `trial.mjs`, `decide.mjs`, `whatif.mjs`).

The game never names a test. Its developer screens call `gameSelfTests.<name>()` in `src/game/core/self-tests-door.ts`; in the delivered game that answers "The self-tests are not part of the delivered game."

`tools/build/style-budget.json` holds the number of button styles, text sizes and fixed colours. The check fails when one of them grows; `node tools/build/style-census.mjs --lower` stores a lower number.

## How the split was made

`tools/build/once/split.mjs` cut V11.1's single file at its section headings, moved the self-tests out and added the import blocks; `tools/build/once/precut.edits.mjs` holds the fifteen small edits made just before (version number, styles from inside, the door to the self-tests). Both ran once and are kept as a record. The recorded matches before and after are identical.
