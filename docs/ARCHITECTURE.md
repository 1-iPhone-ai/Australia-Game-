# How the game is built

The game is one page that runs in the browser: no server, no account, no network, no Web Workers. React is its only library. It is written in many files under `src/` and delivered as one.

## Commands

| Command | What it does |
|---|---|
| `npm install` | once, before anything else |
| `npm run dev` | the game at http://localhost:5173, joined again after every edit, with the self-tests |
| `npm run release` | writes what is delivered: `(V…) australia-game-with-ai.tsx` and `release/australia-game.html` |
| `npm test` | every check, one after the other (about 40 minutes on four cores); `npm test -- --only types,self` runs some of them |
| `npm run imports` | writes the import block at the top of every source file, after an edit that uses a new name |
| `npm run build` | a normal Vite build in `dist/` |

`release/australia-game.html` is the whole game in one page: open it with a double-click, no server and no internet needed.

## From many files to one

```
src/order.json ──► tools/build/join.mjs ──► .build/game.tsx            dev server and self-tests
  about 235 modules   + the stylesheet  └─► .build/game.delivery.tsx   build, golden matches, mounted tests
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
| `src/atlas` | everything that is drawn in the Atlas's design: the play screen (map, panels, layout, theme), the setup, the settings, every window and the search. It draws plain data and reports key strings; it knows no rule |
| `src/kernel` | the rulebook: every rule of a match for one player, as pure functions over a small numeric state. No React, no text except refusals and stories |
| `src/mind` | what thinks with the rulebook: the adviser's planner, the value of a goal, the rival, where it is heading, the forecast |
| `src/game/play` | the bridge between the live match and the rulebook (`kernel-*.ts`), between the match and the Atlas (`atlas-*.ts`), and between the adviser and the older pages (`adviser-moves.ts`, `match-outlook.tsx`) |
| `src/game/setup` | the setup of a match and the start page as plain data (`match-setup.ts`), and what connects it to the game |
| `src/game/settings` | the one list of settings a player can explain (`player-settings.ts`); the window, the search and the setup's "Adjust the rules" are made from it |
| `src/game/windows` | every other window of the Atlas as plain data: questions, saves, help, what happened, contracts, deals, market, past matches, campaign, the search |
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
- **What is not in the rulebook** stands beside it and is carried out by the older handlers: equipment, sabotage, double or nothing, the bank, contracts and deals. `atlas-extras.ts` and `deal-pages.ts` say for each button what will happen (money, chance, how long), the older handler does it, and the journal notes the change. Businesses (`investmentsEnabled`) are moves of the rulebook since V12.0, so everybody who plans knows them.
- **Four rule families stay on the older play page in V12.0**: offshore territories, the extended challenge board, ways to take on a site, and secret objectives with the final stretch. They are off unless a player switches them on, no part of the rulebook or the forecast knows them, and `atlasMisfit` (`atlas-host.tsx`) says why such a match is played there. Team matches stay there, too.
- **The Atlas knows no rule.** `atlas-view.ts` turns a state into plain data with the texts and one key per button (`try:12:350`); `atlas-host.tsx` turns a pressed key back into a move, and refuses it when the price or the odds on the button are no longer true.

## Where a chance to win comes from (V11.4, extended in V11.5 and V12.0)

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
- Nobody plays exactly like the average player, so what is worked out is scaled by measured numbers: `MIND_RACES` for money, net worth and points, `MIND_LANDS` for regions, each once for every kind of match that can still be running (`mindEra`: classic, balanced, contested with V11.5's rival, and since V12.0 Classic and contested matches against the rival that plans). `tools/lab/calibrate.mjs` measures them. **After a change of the rules, of the planner or of the rival these numbers must be fitted again** on one set of matches and judged on another.
- How well the player plays is learned from the moves and never from their luck: every move is compared with the best one at hand (`judge.ts`); in a match for points by the older rules the finished days are compared with the adviser's (`pace.ts`).
- In matches since V11.5 the days whose weather and events are known are worked out with them.
- What changes a side's terms counts: equipment bought today, sabotage for as long as it lasts (`gear.ts`), businesses and what they pay until the end (`assets.ts`). A match without any of these is worked out exactly as before.
- It reads a `KernelState`, the difficulty and the journal. The state holds nothing that the player cannot see, so there is nothing to hide from it.

## How a question is answered (V11.4, extended in V12.0)

```
question ─► ask-words.ts      words, regions, goods, sites, amounts, days (misspelled ones too)
         ─► ask-reader.ts     compares with the counted examples (ask-cards.ts) ─► the likeliest topics
         ─► ask-seen.ts       a number quoted from the screen, or who holds the named region, tips the scales
         ─► ask-request.ts    one request: topic, details, "that", "the second one", steps of a plan
         ─► ask-answers.ts    the topic's speaker (ask-moves, -match, -map, -land, -contest, -rules, -outlook, -numbers,
                              -versus, -days, -season, -record, -screen, -story, -handover, -aim, -extras, -assets)
```

- A topic is one kind of question (`move`, `region/go`, `whatif/stake` ...). `tools/ask/cards.txt` lists the 223 topics with their standing question; `tools/ask/examples/` holds the sentences they are learned from. `node tools/ask/build.mjs` writes `src/game/ask/ask-cards.ts` from them; `node tools/ask/judge.mjs` measures the reader with one writer left out at a time.
- To teach it a new way of asking, add a line to `tools/ask/examples/short.json` or `asked.json` and build. To add a topic, add it to `cards.txt`, write examples for it (the present ones have 66 on average) and give it a speaker in `ask-answers.ts`.
- When a question can mean two things, the likelier one is answered and the other one gets a sentence, or its facts when it is at least a fifth as likely. A question nobody could understand gets the best guess answered whole, the other guesses in a sentence each, and three questions that can be answered (`ask-answers.ts`, `ask-glance.ts`).
- A speaker takes every number from the rulebook, the journal or the forecast and returns plain blocks; it never writes to the match. The Atlas and the old page draw the same answer.

## The contested rules (V11.5, a trial)

- **The rules are data.** `src/kernel/contest.ts` holds three rule sets of the same shape: what a region pays, what backing costs, how influence fades, whether sites are shared. `CONTEST_AUSTRALIA` is the one in the game; `CONTEST_RACES` and `CONTEST_SITES` are the two others that were measured. The rulebook asks `s.rules.contest` wherever a rule differs.
- **A match keeps its own copy** of the rules and of its characters' strengths (`matchTerms`, made by `terms.ts`), so a later release can change the numbers without touching matches that are running. What lies on the map (the star region, influence, businesses, the known days, the open decision) is `matchBoard`.
- **Decisions** (`decisions.ts`) are a list of questions with three options each; an option is a deed made of parts (money, actions, influence here or there, abilities, an event). A test plays every option from both seats and fails if one does something else than its words say, or nothing.
- **What a place is worth on such a map** is worked out in `src/mind/contend.ts`: income for the nights that are left, what the other side loses, what fades at the next season, what a decision brings. The adviser, the forecast, the arrows and the rival (`rival.ts`) use the same numbers.
- `node tools/lab/gate.mjs` measures whether such rules make a better game, `trial.mjs` plays them in bulk, `decide.mjs` measures the options of the decisions, `whatif.mjs` compares what a preview says with what then happens.

## How the rival thinks (V12.0)

```
journal ─► MindNotes (notes.ts)
             memory.ts    your trips ─► a habit, and how sure it is of it
             campaign.ts  what it is after this season; chosen when the season turns or a region was lost
             what it said, what you said, who kept their word
                   │
position ──────────┼─► how it judges (its character's taste, its campaign, a grudge)
                   ├─► what it expects of you (a steady player, your habit, or where you said you would go)
                   ▼
             plan.ts   mindLook: every sensible first move, then both sides play on in averages for two to four evenings
                   ▼
             one move ─► the same rulebook, odds, prices and dice as yours
```

- **A level is a row in a table** (`MIND_MINDS` for the contested map, `MIND_MINDS_APART` for Classic matches, both in `rival.ts`): how many evenings it looks ahead, how long it remembers, how often it bluffs, what it stakes. Nothing else differs: no level gets better odds, prices, cash or information. Only Easy slips.
- **It is a pure function** of the position, its notes and, for Easy alone, a number from the match's own stream. It counts simulated moves, never milliseconds, so a slow computer plays the same match as a fast one.
- **It sees what you can see.** A `KernelState` holds nothing hidden, the notes are read from the journal, and no part of either knows what you asked, planned or were advised. A test swaps all of that and expects the same move.
- **It does not plan itself into bankruptcy.** Averages do not show that a player without money can do nothing. So the planner takes no loan on the contested map except to stay in the match, a dollar counts three times until one backing and one full stake are in hand (`MIND_POOR`), and before a third night below $50 `mindStaysIn` allows only what keeps the player in. The adviser uses the same planner. All of it applies to new matches only (`mindPlans`).
- **What it says comes from its notes** (`atlas-rival.ts` puts it into words). Remarks about your habits, your lands and your word are always true. Only an announced campaign may be a bluff, on the two upper levels, and the screen keeps what it says apart from what it did.
- **Announcing a trip** writes a line into the journal and changes nothing else. The rival believes you as long as you mostly keep your word.
- The new mind plays matches that began with the stamps 1160 and 1210. V11.5's contested rival (`MIND_RIVALS`) and V11.0's chooser stay for matches that began with them.
- **After changing a level, a campaign or the planner:** `node tools/lab/levels.mjs` (how hard is each level for the same player), `sense.mjs` (does it answer to your position), `rival.mjs` (against V11.0's Expert, memory, announcements, characters, the adviser on the same seat); then fit the forecast again (`calibrate.mjs`) and measure the arrows (`arrows.mjs`).

## The screens of the Atlas (V12.0)

```
gameState, settings, journal ─► *-page.ts, match-setup.ts, player-settings.ts, atlas-view.ts    plain data: texts, fields, buttons with a key
                                        │
                                        ▼
                      src/atlas (page.tsx, setup.tsx, settings.tsx, index.tsx, find.tsx)      draws it
                                        │  key of the pressed button: `agree:p12`, `set:totalDays`, `menu:save`
                                        ▼
                      *-host.tsx, *-windows.tsx, australia-game.tsx                           does it
```

- **A window is data.** `AtlasPage` holds a title, tabs, parts (texts, tables, fields) and buttons; one component draws them all, with the way in and out for the keyboard, a name for screen readers and the same look. A new window needs a function that returns such a page and nothing else on the screen's side.
- **A place on the map can be led to.** Regions, sites, tabs, layers and the groups of the fold-out carry `data-group`; `AtlasDesk.visit('go:TAS:14')` or `lead(region, group)` opens, scrolls and gives the focus. The search ("Find anything"), the keys and the older windows' flags all use these two, so nothing opens an older window over the map.
- **Settings** are one typed list of the 33 a player can explain: label, what it does, kind of control, when it can be changed. The window, the setup's rules and the search are made from it. All 607 names are listed in `docs/SETTINGS.md`, which `node tools/settings-table.mjs` writes from the running game; the check "settings" fails when it is out of date. Every setting that is offered has a test that shows it changing something (`tests/live/a19-settings-work.test.mjs`).
- **What stays on the device** over a reload and is not replaced by a loaded save: everything about display, sound and reading, and the keys in `V120_DEVICE_KEPT_KEYS` (`session-safety.tsx`). A match's rules are chosen for each match and never remembered.
- **The first match teaches by playing** (`first-lessons.ts`): one idea a day in a line of its own with a ring on the control it is about. It is learned by doing it, no step waits for a button, and it is kept in the match (`gameState.firstLessons`).
- **The older start and play page** is one press away and draws team matches and matches by older rules. It is kept through V12.0.

## What the adviser may do for the player (V12.0)

```
the form or the window ─► a mandate (mandate.ts): task, until when, limits, what ends it early
                              │
position ─► mandateView ──────┤  the cash that has to stay is not there, a loan or an extra action that is not allowed is not for sale
                              ▼
                         the adviser's planner ─► mandateRefuses: the finished move once more ─► the safety check ─► the rulebook
                              │                                                                       │
                              └─ mandateEnds: before every move ─► handed back, with the reason ◄──────┘ it would have to ask
```

- **One thing for every hand-over.** A `Mandate` is plain data with one of four tasks: `play` (what the adviser would do), `region` (one region first), `money` (the standing order: sales, loans and wages at the end of the player's own days) and `steps` (today's plan, approved by the player). "Play for me", the window with all limits, the button under the plan and the questions about handing over all make one, and `src/game/play/atlas-pilot.ts` is the only place that plays under it.
- **The limits are kept twice.** The planner thinks in a view of the match in which what it may not use does not exist, so it plans within the limits instead of running into them. Right before a move `mandateRefuses` looks at it once more, whoever thought of it.
- **An approved step is never replaced.** `mandateHolds` compares it with the price and the odds it was approved with. When it does not hold any more, the player hears why and decides again.
- **The match keeps it** (`gameState.delegation`). After loading, whoever was playing has handed back; the standing order goes on. The mandate itself says nothing about the rival, and the rival does not see it.
- **On the map nothing else plays for the player.** The automatic rescue, the automation rules and Auto Mode of the older play page rest there (`atlasShownRef` in the component), and a Co-Pilot that was started on the older page gives the match back when the map opens. The Co-Pilot's window says so when one of them is switched on (`pilotRests`). The limits somebody set for the older Co-Pilot are where the first hand-over on a device begins (`pilotOlder`); from then on the limits of the last hand-over count.
- `node tools/lab/pilot.mjs` plays whole matches under random mandates and looks at every move with an auditor of its own that uses nothing of `mandate.ts`.

## The safety check (V12.0)

- **One pure function** (`mindGuard` in `src/mind/guard.ts`, `mindGuardEvening` for the end of a day) looks at a move right before it is made: by a button, a key, or the Co-Pilot. It answers with nothing, a `note` (a cost that is easy to miss: one line beside the button) or an `ask` (the player could be ruined, stranded, break a promise, or throws away a good part of the money: one question). It never stops anybody, and for the Co-Pilot an `ask` means that it hands back.
- **`src/game/play/atlas-guard.ts` puts it into words**, with real numbers and a safer move. `AtlasDesk.press` and `AtlasDesk.evening` ask it; the same reason is not asked about twice on a day. The setting "Questions before risky moves" makes it silent or lets it ask about every cost.
- **Its rules are judged by situations others wrote** without seeing it: independent AI agents, not people (`tools/lab/guard-cases.md` is what they were given, `tests/unit/guard/` holds the sets that have been used, `docs/evaluation/SAFETY_CHECK.md` says how each judgement went). Right is what most of three readers say. `node tools/lab/guard.mjs --cases <file>` judges a set; without a file it plays whole matches and counts how often each kind of player would be asked. After a change of a rule, judge it on a set nobody has used yet.

## When the plan changes over night (V12.0)

The Plan tab says how the next morning would begin. Whoever looks at it in the evening and goes along with it finds one sentence there in the morning when that is no longer so: "Yesterday this day was to begin with “Travel to Tasmania”. Explorer took Tasmania last night, so something else is worth more now." (`src/game/play/atlas-replan.ts`)

- **The reason is tried out, not guessed.** The plan keeps the morning it expected (`AtlasHoped`). `atlasReplanned` puts parts of it back into the real morning (what the rival did, the star region, the weather and prices, your own cash and goods) and asks the adviser again. The first part that brings yesterday's step back is the reason.
- **On contested maps tomorrow is planned with the same look-ahead as today.** With the quicker player it used before, 45 of 105 changes had no cause in the match at all.
- It is silent when the step still comes today, when nobody looked at the plan, and when the player went another way.

## The line in the morning, and what the Co-Pilot knows about you (V12.0)

- **One thing at most, and only what is lost tonight and can still be kept today** (`atlas-hint.ts`): influence that is halved at the end of a season, or the rival standing where one backing takes a region away. It is silent when the recommendation says the same. `node tools/lab/hints.mjs` checks each line against what then happens.
- **Five habits** (`atlas-known.ts`): how much you stake, what you keep in hand, what you like to do, how often you ask, how many days you hand over. They are read from the journal of finished matches, only from your own moves, and used from the second match on. They decide where things begin (a stake one button lower, the cash the Co-Pilot leaves alone, the order of options that are worth about the same), never what is recommended.
- **A match keeps its own copy** from its first day (`gameState.knows`), so the same match and the same choices always get the same advice. All of it stands in the settings in words and can be erased there or by asking for it.

## What keeps it quick and small (V12.0)

`node tools/speed.cjs <page.html>` plays whole matches in Chromium and measures what the plan has a budget for: from "End Turn" until you can act again, the longest time the page stands still, the rival's turn, and the memory after every ten days. `--mode full`, `--contested`, `--pace normal`, `--slow 4` and `--older` (V11.0's page) measure the other cases.

- **Results that say the same stay the same object** (`core/steady.ts`). React compares objects, not what they say, and after every move the match is a new object. So a position is recognised by its text (`kernelText`), and the national systems' inputs by their content: the forecast, the recommendation and the map's texts are worked out once for each position.
- **What nobody sees rests.** While a match stands on the map, the older page's adviser, ranking, teaching cards and feedback are not worked out (`olderPageRests` in the component), and `renderOlderGame` is not even translated by the browser. They wake up when the older page is opened.
- **Old drawings can be let go** (`core/use-callback.ts`). React keeps every version of a callback, and a version keeps the whole drawing it was made in. All versions of one callback now share a cell with the newest one. In matches under V11.2's rules and older they stay what they were, because a team's turn goes on with the callbacks it began with.
- **The rival's turn on the map is a short scene** (`play/turn-scene.ts`): all pauses of a turn share one budget, what shows on the map gets time, sales and purchases go by quickly. One press skips the rest. The older page keeps V11.0's timers.
- **Practice while the start page is idle** (`play/warm-up.ts`, `play/warm-world.ts`): the browser translates the planner, the screen's texts and the national systems while three days of a match nobody sees are played, on tables and dice of their own.
- **A save holds facts only** (`saves/saved-facts.ts`). Summaries that can be worked out again are left out and are there again after loading; `metadata.facts` marks such a save. Older versions' saves are read as before.
- **What the browser keeps has a second home** (`core/second-home.ts`). A page opened from the disk can find its storage empty after a reload. The same entries are copied to a small database of the same browser and come back when that copy is the newer one. Everything the game keeps goes through `gameStorage()`, except the rival's memory across matches: it is not copied, because the player's consent was for the first place only.

Two checks in the browser belong to it: `tests/browser/closed-tab.cjs` closes, crashes and reloads the page in the middle of a match, and `tests/browser/same-match.cjs` plays the same match at full and at a quarter of the speed.

## Two rules that keep old matches safe

1. **A match is played to its end under the rules it started with.** Every match carries `rulesVersion`: 1000 Classic (V10.0), 1010 (V10.1 and V11.0), 1110 (V11.1 and V11.2, and team matches), 1130 (V11.3 and V11.4: the shared rulebook, for one player), 1150 (since V11.5: balanced characters, three days in sight), 1160 (V12.0: the same against the rival that plans), 1200 (V11.5's contested rules), 1210 (V12.0's: other numbers and the rival that plans, remembers and talks). A repair that changes what happens in a match asks for the stamp first (`isV111Match`, `isKernelMatch`).
2. **Chance comes from named dice.** Each purpose has its own stream (`RNG_STREAM_NAMES`); the n-th throw of a stream depends only on the match's seed, the stream's name and n. Looking at a screen throws nothing.

## Tests

| Folder | What it checks |
|---|---|
| `tests/selftest` | the 3,216 self-tests the game used to carry in its own file, unchanged. They are joined to the game only for development and testing |
| `tests/unit` | the rulebook, the journal, the planner, the forecast, "Ask" and the Atlas's texts on their own, on thousands of positions, without the page |
| `tests/live` | the real buttons: the whole game is mounted in Node, a test presses a button and then reads the real player. `tests/live/README.md` explains the harness |
| `tests/golden` | recorded matches: every day's cash, places, goods, weather, prices, dice and messages. 14 with the rules of V11.1, recorded from V11.1; 11 with the shared rulebook, 4 with the characters of V11.5, 4 of V11.5's contested ones and 8 against the rival that plans, whose journals are replayed as well. A release may change one only where the log says why |
| `tests/saves` | twelve save files made by V11.0 to V11.5, with the days those versions played on from there. The current version has to play exactly the same days |
| `tests/browser` | Chromium: a whole match with the keyboard only, the one-page build without a network, the first screens within their budget of controls and words, and on every screen and window names for screen readers, sizes for fingers, contrast, and a reason behind every switched-off button; a match that is there again after the tab was closed, crashed or reloaded, and the same match on a computer four times slower. Skipped, and reported as skipped, where Playwright is not installed |
| `tests/atlas` | pictures of the Atlas at ten sizes, compared with the concept and with the last accepted pictures |

Measurements that are not tests are in `tools/lab`: players against each other on the rulebook alone (`duel.mjs`), the adviser against the live rival (`advice.mjs`), the Co-Pilot against the same moves by hand (`autopilot.mjs`), the forecast against what really happened (`calibrate.mjs`), the rival's arrows (`heading.mjs`, `arrows.mjs`), positions with little cash (`broke.mjs`), how hard every level is for the same player (`levels.mjs`), whether the rival answers to the player's position (`sense.mjs`), its memory, words and character (`rival.mjs`), how calmly the shown chance moves (`steady.mjs`), the Co-Pilot's limits (`pilot.mjs`), the safety check (`guard.mjs`), the line in the morning (`hints.mjs`), the characters against each other (`balance.mjs`) and the contested rules (`gate.mjs`, `trial.mjs`, `decide.mjs`, `whatif.mjs`).

The game never names a test. Its developer screens call `gameSelfTests.<name>()` in `src/game/core/self-tests-door.ts`; in the delivered game that answers "The self-tests are not part of the delivered game."

`tools/build/style-budget.json` holds the number of button styles, text sizes and fixed colours. The check fails when one of them grows; `node tools/build/style-census.mjs --lower` stores a lower number.

## How the split was made

`tools/build/once/split.mjs` cut V11.1's single file at its section headings, moved the self-tests out and added the import blocks; `tools/build/once/precut.edits.mjs` holds the fifteen small edits made just before (version number, styles from inside, the door to the self-tests). Both ran once and are kept as a record. The recorded matches before and after are identical.
