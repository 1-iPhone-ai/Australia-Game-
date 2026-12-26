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
  about 250 modules   + the stylesheet  └─► .build/game.delivery.tsx   build, golden matches, mounted tests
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
- **The map reads both sides while it is drawn**, before the layout effects of the big component have run. So where the map is on, the mirrors of player and rival are set while that component is drawn (`drawnSidesRef` in `australia-game.tsx`). The older page keeps the older order, because its background adviser depends on it.
- **Advice never throws the match's dice.** It works with averages (`expect.ts`) or with dice of its own.
- **What is not in the rulebook** stands beside it and is carried out by the older handlers: equipment, sabotage, double or nothing, the bank, contracts and deals. `atlas-extras.ts` and `deal-pages.ts` say for each button what will happen (money, chance, how long), the older handler does it, and the journal notes the change. Businesses (`investmentsEnabled`) are moves of the rulebook since V12.0, so everybody who plans knows them.
- **Four rule families stay on the older play page in V12.0**: offshore territories, the extended challenge board, ways to take on a site, and secret objectives with the final stretch. They are off unless a player switches them on, no part of the rulebook or the forecast knows them, and `atlasMisfit` (`atlas-host.tsx`) says why such a match is played there. Team matches stay there, too.
- **The Atlas knows no rule.** `atlas-view.ts` turns a state into plain data with the texts and one key per button (`try:12:350`); `atlas-host.tsx` turns a pressed key back into a move, and refuses it when the price or the odds on the button are no longer true.

## Where a chance to win comes from (V11.4, extended in V11.5 and V12.0)

```
this morning's position ─► outlook.ts   the rest of the match on averages, both sides, four ways to go on
today's position        ─► outlook.ts   what today still brings
today's moves           ─► news.ts      which of that is news, and which had been planned anyway
moves already made      ─► judge.ts, pace.ts   how well does this player play, and does it do what the adviser says? (MindHabits)
                                 │
                                 ▼
                           mindForecast   chance · range for every evening · likely finish
                                 │
   Atlas · old page · Command Center · Live Control Center · "Ask" · comparison of plans · "what if"
```

- `mindForecast` is the only place that estimates how a match ends. A screen that wants a chance asks `KernelPlay.outlook()` (the match as it stands) or `foresee()` (another position or another way of playing).
- Nobody plays exactly like the average player, so what is worked out is scaled by measured numbers: `MIND_RACES` for money, net worth and points, `MIND_LANDS` for regions, each once for every kind of match that can still be running (`mindEra`: classic, balanced, contested with V11.5's rival, and since V12.0 Classic and contested matches against the rival that plans). `tools/lab/calibrate.mjs` measures them. **After a change of the rules, of the planner or of the rival these numbers must be fitted again** on one set of matches and judged on another (`--fit`; with `--sides 5` the fit cares about what each side ends with as well: the chance hardly notices when both sides are told too little by the same share, but the likely finish on the screen does).
- How well the player plays is learned from the moves and never from their luck. Usually every move is compared with the best one at hand (`judge.ts`). In new Classic matches for money and net worth a stake smaller than the best one counts only a quarter, because caution on the first days costs next to nothing in the end. Where the moves say too little, finished days are compared with the adviser's (`pace.ts`): in Classic matches for points by the sites a day (`MindPace`), and on contested maps for money, net worth and points by what a whole day is worth on averages (`MindDays`, since V12.0, the last eight days).
- Somebody who does what the adviser says reaches more than these averages tell. So the first idea of each of the last eight days is compared with the adviser's (`MindTrail`), and the surer it is that the advice is followed, the more `led` in the table counts. In tables without `led` (older matches, Classic matches for points) nobody asks.
- **What the plan had counted on is no news** (`news.ts`, since V12.0). The days after today are planned in the morning; during the day only the rest of today is planned again. When the player makes the very move the plan came to next, the chance stays as it was, and only how an attempt ends moves it. What the move changes on average waits for the next morning. In a match for regions so do seven tenths of what any other move changes on average, because a region taken now is told as worth more than it still is after the other side has played. On the last day nothing waits any more, except on a contested map in a match for regions. Without this the chance fell after up to 8% of the moves the adviser had recommended, and in matches for regions it climbed during the day and dropped overnight.
- **An imagined position knows where it came from.** `mindIf` (the move works, or it does not) and `mindOnAverage` note the position before and the move, so a preview gives the number the screen shows after that move. A copy that somebody changes by hand counts as something from outside: all of it is news.
- What a side has besides the goal (which way a level match leans, what the ground says) is read from tonight as it is planned. Money that is spent as planned is not lost at the moment it is spent.
- A question about last evening is answered with what was known then: `MindHabits.yesterday` is kept every night, and the forecast of a position of the day before asks it.
- In matches since V11.5 the days whose weather and events are known are worked out with them.
- What changes a side's terms counts: equipment bought today, sabotage for as long as it lasts (`gear.ts`), businesses and what they pay until the end (`assets.ts`). A match without any of these is worked out exactly as before.
- It reads a `KernelState`, the difficulty and the journal. The state holds nothing that the player cannot see, so there is nothing to hide from it.

## How a question is answered (V11.4, extended in V12.0)

```
question ─► ask-words.ts      words, regions, goods, sites, amounts, days (misspelled ones too)
         ─► ask-reader.ts     compares with the counted examples (ask-cards.ts), adds what the counting is known to get wrong (ask-corrections.ts) ─► the likeliest topics
         ─► ask-seen.ts       a number quoted from the screen, or who holds the named region, tips the scales
         ─► ask-request.ts    one request: topic, details, "that", "the second one", steps of a plan
         ─► ask-answers.ts    the topic's speaker (ask-moves, -match, -map, -land, -contest, -rules, -outlook, -numbers,
                              -versus, -days, -season, -record, -screen, -story, -handover, -aim, -extras, -assets)
         ─► ask-angles.ts     the side the question comes from: a direct reply is put in front of what the topic says
```

- A topic is one kind of question (`move`, `region/go`, `whatif/stake` ...). `tools/ask/cards.txt` lists the 223 topics with their standing question; `tools/ask/examples/` holds the sentences they are learned from. `node tools/ask/build.mjs` writes `src/game/ask/ask-cards.ts` from them; `node tools/ask/judge.mjs` measures the counting with one writer left out at a time.
- After every change of the examples run `node tools/ask/learn.mjs`, too. It shows the counting every example the way a new player would ask it (whatever the same person wrote is left out), and learns small corrections where another topic is preferred, and how often people ask for each topic. The game only adds these numbers up. They belong to exactly one set of examples: with any other the game counts without them, and the unit tests say so. `--judge` measures what they bring with people never heard.
- To teach it a new way of asking, add a line to `tools/ask/examples/short.json` or `asked.json` and build. To add a topic, add it to `cards.txt`, write examples for it (the present ones have 66 on average) and give it a speaker in `ask-answers.ts`.
- **The title is the answer.** A topic says what is worth knowing about it, but somebody asks from one side: "does selling use up an action?", "what did it do on day 5?", "who has the star now?". For this there is a table in `ask-angles.ts`: topic → short functions (*angles*) that look at the words of the question. The first one that has something to say puts its sentence above the topic's answer (`askFirstly`), changes only the title (`askRetitled`) or answers alone (`askOnly`); one whose words or match do not fit returns nothing. They stand in `ask-asides.ts` (named sites and places, a bold plan, a day ahead), `ask-replies.ts` (goods, ways, characters, the screen), `ask-past.ts` (the journal in numbers, any earlier day), `ask-plain.ts` (rules in one sentence), `ask-moment.ts` (what somebody wants at this moment), `ask-everyday.ts` (the most frequent small questions) and `ask-point.ts` (what a question assumes, fears or wants on top: "even though it is there, too?", "so that it is safe", "all three?"). The replies of `ask-point.ts` are tried first and bring their own table (`ASK_POINTS`: reply → topics). To add one: write the function, put its name into the row of every topic such a question may be read as, and add the question to `tests/unit/ask-everyday.test.mjs`, together with one that only sounds alike and must keep its own answer (`tests/unit/ask-point.test.mjs` does the same for its replies). An angle never asks `askAbout` for the topic it stands in without checking `r.about`: it would call itself.
- When a question can mean two things, the likelier one is answered and the other one gets a sentence, or its facts when it is at least a fifth as likely. A question nobody could understand gets the best guess answered whole, the other guesses in a sentence each, and three questions that can be answered (`ask-answers.ts`, `ask-glance.ts`).
- What a question names or mentions on the way and its answer says nothing about gets a line at the end: a region, a site, a good, a sum of the screen, and since V12.0 also things of the rules such as the star, a loan, the season or tomorrow (`ask-mentions.ts`, three such lines at most).
- The journal's summary (`KernelChronicle`) keeps two whole positions for such answers: `evening`, last evening before the night, and `dawn`, this morning before the first move. So "why did my chance drop?" can tell the night from today's own moves.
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
- **Classic matches for regions have a value of an evening of their own** (`ground.ts`). Money takes a region there, a larger stake takes it back, the other side answers every evening, and whoever leads by far for five nights wins early. A plan that counts on an undisturbed tour lost most matches against Hard that way. So the adviser and the Expert look three evenings ahead there, too, weigh higher stakes on a region as moves of their own, and go by what an evening says about the end: more regions, the fuller purse, regions that are dear to take back, nights towards an early win. How much each of these weighs on which day was learned from 5,400 whole matches (`tools/lab/ground.mjs`). As long as the player has chosen no amount for the sites, an attempt takes up to half of the cash there (`atlasStakes`): today's prize is tomorrow's stake on a region. In Classic matches for points the adviser weighs its stakes the same way (`atlasWeighs`): kept to the careful button it did slightly worse than the Expert in the same seat. Everywhere a win that is certain (the Scientist's) takes the largest stake there is, because nothing is at risk (`atlasSureStake`), unless the player chose less or a hand-over limits it.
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
- **Settings** are one typed list of the 34 a player can explain: label, what it does, kind of control, when it can be changed. The window, the setup's rules and the search are made from it. All 607 names are listed in `docs/SETTINGS.md`, which `node tools/settings-table.mjs` writes from the running game; the check "settings" fails when it is out of date. Every setting that is offered has a test that shows it changing something (`tests/live/a19-settings-work.test.mjs`).
- **Room is measured in the text's own unit.** The styles (`src/atlas/styles.ts`) are container queries in `em`: the frame's font size is 16 pixels times the setting "Text size", so a narrow screen and large text lead to the same arrangement. What may be longer than usual says so (`data-tight`, `data-long`, `data-days`).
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

## What a finished match says, and playing on (V12.0)

The bars under "Why did you win?" are exact: they add up to the final lead to the dollar. Two more things can only be said by a forecast. They stand beside the bars, and the texts call them estimates.

- **The day on which it turned** (`src/game/play/ending.ts`, words in `atlas-ending.ts`). `EndingReading` plays the journal once more and asks the forecast on every morning. The largest step on the winner's way up that lasted is the turning day. It is looked for with the player's strength as the whole match showed it: on the first days the shown chance also moves because the forecast is still getting to know the player, and that is no event of the match. A single morning can stand out of line with its neighbours, because the forecast had found another plan for the days to come; so the way up is read from the middle one of three neighbouring mornings, and a step counts for no more than the three mornings after it differ from the three up to it (on 2,155 stored matches such a morning is told as the turn in 1.8% instead of 3.3%). Numbers are named only where the chance that was shown moved for the same reason.
- **What the player's own choices cost.** Every move that was not the recommended one is compared with it at the moment it was made: both are carried out on averages, and both are played on by somebody who follows the adviser. Followed advice costs nothing by construction, the Co-Pilot's moves are counted apart, and no dice are in it. Beside the real difference between such players and the adviser in the same simulated matches, the sum was right for money, net worth and points. In matches for regions it was not, so only the dearest single choices are named there.
- **It never holds up the screen.** The reading starts when the match is over and works in slices of 8 ms. The turning day stands there after about half a second, the choices after about one.
- **Mornings are kept** (`src/game/saves/mornings.ts`): with the player's first move of a day the text of the autosave is packed (27 to 60 KB) into a database of its own, `aussie-adventure-mornings`. The journal says which mornings belong to a match, because every night in it holds the fingerprint of the morning it led to. So mornings of another match, or of a line that was given up, are never offered. Only the last match is kept, and switching the autosave off or discarding the match clears them.
- **Playing on** loads such a morning through the same checks as any save. With the same moves it becomes the same match again, morning by morning (`a28`). A match that was played on is marked (`playedOn`): it stands in the list of past matches, but it counts in no record and for no best, and the Co-Pilot learns nothing from it. It is offered after the end only, never in a running match, and not in a campaign chapter.

## The line in the morning, and what the Co-Pilot knows about you (V12.0)

- **One thing at most, and only what is lost tonight and can still be kept today** (`atlas-hint.ts`): influence that is halved at the end of a season, or the rival standing where one backing takes a region away. It is silent when the recommendation says the same. `node tools/lab/hints.mjs` checks each line against what then happens.
- **Five habits** (`atlas-known.ts`): how much you stake, what you keep in hand, what you like to do, how often you ask, how many days you hand over. They are read from the journal of finished matches, only from your own moves, and used from the second match on. About stakes nothing is learned from certain wins, nor from Classic matches for regions or points, where the adviser's own stake is the highest button already. They decide where things begin (a stake one button lower, the cash the Co-Pilot leaves alone, the order of options that are worth about the same), never what is recommended.
- **A match keeps its own copy** from its first day (`gameState.knows`), so the same match and the same choices always get the same advice. All of it stands in the settings in words and can be erased there or by asking for it.

## What keeps it quick and small (V12.0)

`node tools/speed.cjs <page.html>` plays whole matches in Chromium and measures what the plan has a budget for: from "End Turn" until you can act again, the longest time the page stands still, the rival's turn, and the memory after every ten days. `--mode full`, `--contested`, `--pace normal`, `--slow 4` and `--older` (V11.0's page) measure the other cases.

- **Results that say the same stay the same object** (`core/steady.ts`). React compares objects, not what they say, and after every move the match is a new object. So a position is recognised by its text (`kernelText`), and the national systems' inputs by their content: the forecast, the recommendation and the map's texts are worked out once for each position.
- **What nobody sees rests.** While a match stands on the map, the older page's adviser, ranking, teaching cards and feedback are not worked out (`olderPageRests` in the component), and `renderOlderGame` is not even translated by the browser. They wake up when the older page is opened.
- **Old drawings can be let go** (`core/use-callback.ts`). React keeps every version of a callback, and a version keeps the whole drawing it was made in. All versions of one callback now share a cell with the newest one. In matches under V11.2's rules and older they stay what they were, because a team's turn goes on with the callbacks it began with.
- **The rival's turn on the map is a short scene** (`play/turn-scene.ts`): all pauses of a turn share one budget, what shows on the map gets time, sales and purchases go by quickly. One press skips the rest. The older page keeps V11.0's timers.
- **Practice while the start page is idle** (`play/warm-up.ts`, `play/warm-world.ts`): the browser translates the planner, the screen's texts and the national systems while three days of a match nobody sees are played, on tables and dice of their own. The reader of questions counts the words of its examples then, too.
- **A long answer comes a little at a time** (`play/thoughts.ts`). A question like "Is it lost?" plans the rest of the match again for every other way to play: a third of a second in one go. `Thoughts` keeps every forecast and every plan of a position by name. After 20 milliseconds it lets the screen have its turn, and the answer is begun again with everything it has: the same answer as in one go, without a second way of working it out. Until it is there the panel says "One moment…", or keeps the answer to the position before. Only answers that can wait are ever interrupted: a view that must be there at once uses the same `foresee` and simply gets it. When a new day begins under an open answer, the morning is drawn first and the answer begins afterwards. The plan of the coming days is thought step by step (`atlasPlanned`), so that no single piece is long.
- **A long match is taken back up a little at a time, too.** Whoever judges how a player plays has to look at every move of the journal, and in a match for regions each of them is weighed against what the far-looking planner would have done. `KernelPlay.readOn` reads for 20 milliseconds at a time while the setup still stands, then the forecast is worked out, then the map is drawn. The planner's word on a position is kept by its fingerprint (`mindFarTarget`), because a match is read more than once in a visit: taken back up, looked back at, played on.
- **The evening is kept as it was known.** `MindHabits.yesterday` holds what was known about the player on the evening before, with that day's plan. So "since last evening" speaks of the chance that really stood on the screen, and nothing has to be worked out for it again. A day counts for how well somebody plays once its night has come.
- **What only explains comes after what was pressed.** The arrows, the guess where the rival goes next, follow a press in a task of their own (`useDeferredValue` in `atlas-host.tsx`), and `atlasHeading` remembers the last few positions, because questions ask for the same guess. The rival's first morning is thought through once: notes begun before the first move (`MindNotes.begins`) go on with it, if match and level are still the same.
- **No idle job is long.** Practice and counting stop after 16 milliseconds, and the counting sorts its marks drawer by drawer: whoever presses something meanwhile waits for one small step at most.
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
| `tests/unit` | the rulebook, the journal, the planner, the forecast, "Ask" and the Atlas's texts on their own, on thousands of positions, without the page; `unusual-rules` also under rules hardly anybody plays |
| `tests/live` | the real buttons: the whole game is mounted in Node, a test presses a button and then reads the real player. `tests/live/README.md` explains the harness |
| `tests/golden` | recorded matches: every day's cash, places, goods, weather, prices, dice and messages. 14 with the rules of V11.1, recorded from V11.1; 11 with the shared rulebook, 4 with the characters of V11.5, 4 of V11.5's contested ones and 8 against the rival that plans, whose journals are replayed as well. A release may change one only where the log says why |
| `tests/saves` | twelve save files made by V11.0 to V11.5, with the days those versions played on from there. The current version has to play exactly the same days |
| `tests/browser` | Chromium: a whole match with the keyboard only, every region, the scrolling and a whole day with a finger at six sizes (emulated), the one-page build without a network, the first screens within their budget of controls and words, and on every screen and window names for screen readers, sizes for fingers, contrast, no text on other text or out of its box, and a reason behind every switched-off button, the whole walk once more with the text at 150%; a match that is there again after the tab was closed, crashed or reloaded, the same match on a computer four times slower, a finished match that is read without a pause and played on from the day it turned, and presses at random on everything that can be seen, on the map and on the older pages (`anything.cjs`; for a long run: `node tests/browser/anything.cjs 28 600 100`). Skipped, and reported as skipped, where Playwright is not installed |
| `tests/atlas` | pictures of the Atlas at ten sizes, compared with the concept and with the last accepted pictures |

Measurements that are not tests are in `tools/lab`: players against each other on the rulebook alone (`duel.mjs`), the adviser against the live rival (`advice.mjs`), the Co-Pilot against the same moves by hand (`autopilot.mjs`), the forecast against what really happened (`calibrate.mjs`), the rival's arrows (`heading.mjs`, `arrows.mjs`), positions with little cash (`broke.mjs`), how hard every level is for the same player (`levels.mjs`), whether the rival answers to the player's position (`sense.mjs`), its memory, words and character (`rival.mjs`), how calmly the shown chance moves (`steady.mjs`), whether it is as true in the evening as in the morning (`evening.mjs`), the Co-Pilot's limits (`pilot.mjs`), the safety check (`guard.mjs`), the line in the morning (`hints.mjs`), the characters against each other (`balance.mjs`) and the contested rules (`gate.mjs`, `trial.mjs`, `decide.mjs`, `whatif.mjs`).

Four more look at whole matches in the real game: `tools/live/whole-match.mjs` presses the recommended move until the end and says who won, how many messages a day showed and how large the autosave was; `tools/speed.cjs` measures End Turn, freezes and memory in Chromium, on V11.0's page as well; `tools/presses.cjs` presses everything there is on every day (tabs, layers, the adviser's questions, typed ones, moves, the end of the day) and says how long the page stood still after each, and with `--why` what it was doing; `tools/atlas/match.cjs` takes pictures of a match from the setup to the end.

The game never names a test. Its developer screens call `gameSelfTests.<name>()` in `src/game/core/self-tests-door.ts`; in the delivered game that answers "The self-tests are not part of the delivered game."

`tools/build/style-budget.json` holds the number of button styles, text sizes and fixed colours. The check fails when one of them grows; `node tools/build/style-census.mjs --lower` stores a lower number.

## How the split was made

`tools/build/once/split.mjs` cut V11.1's single file at its section headings, moved the self-tests out and added the import blocks; `tools/build/once/precut.edits.mjs` holds the fifteen small edits made just before (version number, styles from inside, the door to the self-tests). Both ran once and are kept as a record. The recorded matches before and after are identical.
