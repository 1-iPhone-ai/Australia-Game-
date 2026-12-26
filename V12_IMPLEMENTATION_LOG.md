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

## V11.3, One rulebook

**One rulebook for both sides** (`src/kernel`, 12 modules, no React). `arithmetic.ts` holds every formula once: odds, pay, experience, fares, sale and purchase prices, the price of one more action. `state.ts` reads the live match into a small numeric state, `play.ts` quotes, refuses and carries out the eleven moves, `night.ts` turns the day, `dice.ts` throws the match's own named dice. The older helpers in `types.ts` and `trustworthy-advice.tsx` hand their numbers to the same formulas; 174,600 results are compared with V11.0's.

**The live match plays through it** (`src/game/play`). In a new match for one player (stamp 1130) the player's buttons, the rival's moves, the Co-Pilot, "Do It", the teammates' automation of the human seat, simulated moves, the previews and the Tuning Lab all call `KernelPlay`. It checks the move again when it is made, asks what the game asks, writes both sides and the match in one stroke, says one message, writes one ledger line and tells the screens that watch. Team matches and older matches take the old path.

**The journal.** Every move, end of turn, night, and every change that another system made in between is written down (17 to 20 KB for a whole match). `KernelReplayer` plays a journal again in about 2 ms and has the live cash on every day. The Atlas's "Look back" and its reasons ("Luck on sites", "Sites tried", "Regions, fares, wages") read it; the three reasons add up to the lead to the dollar.

**The adviser** (`src/mind`). `tour.ts` plans the next days over all regions, `forage.ts` values what is open where one stands, `goal.ts` prices what the match counts, `heading.ts` estimates where the rival goes from public facts only. It throws no die of the match.

**The Atlas, first version** (`src/atlas` draws, `src/game/play/atlas-*.ts` connect). Every button on it is a move of the rulebook with its exact price; a press whose price or odds changed meanwhile is refused and explained. Day one shows 25 controls and 103 words. The match can be played with the keyboard alone.

**Autosave** is on by default, restores an open second chance, and a waiting match comes before the guided first match.

**Repairs found on the way**

- The Replay Studio showed wrong cash and stored 430 KB per checkpoint; checkpoints shared one id.
- The same seed gave another match the second time in one visit, because rare events of earlier matches were avoided.
- Unused actions of a match that ends in the middle of a day, the last finale move of the Grand Tour and world events after the last night were missing from the record of a match.
- Up to five messages for one move pushed its result out of the message lane.
- "Resume match" was hidden behind the guided first match.

**Checks added to `npm test`:** `unit` (rulebook, journal, Atlas texts), `saves` (eight saves made by V11.0, V11.1 and V11.2), `browser` (pictures, a match with the keyboard only, the page without a network), a second set of golden matches for the new rules.

**Lab tools** in `tools/lab`: `match.mjs` and `duel.mjs` (players against each other on the rulebook alone, 640 matches in 10 seconds with three processes), `advice.mjs` (the adviser against the live rival in the mounted game), `autopilot.mjs` (the Co-Pilot against the same moves by hand).

**Seen and left for later**

- Memory: the main component's callbacks hold on to each other's old renders. About 12 MB stay behind for eight days played by hand, and it adds up over several matches in one tab. One callback at a time does not cure it. For the performance part of V12.0.
- An autosave copy of a Full match has 634 KB on day 28 (Explorer 387 KB). Largest parts: world reaction, economic geography, messages, settings.
- "Double or Nothing" is not offered on the Atlas yet, and older windows still open in the old dark style over it (beta 2).
- The rival's memory never learns the player's ordinary moves in a match for one player (beta 1).
- Older windows say "day N of 30", the Atlas says "of 29" (beta 2).

## V11.4, Foresight

**One forecast** (`src/mind/outlook.ts`, `src/mind/forecast.ts`). It plays the rest of the match once on average values, for both sides, and widens the result by what dice, play and single days usually change. It returns a chance, a range for every evening and the likely finish. It reads the position, the difficulty and the moves already made, nothing else: no future roll, no plan or memory of the rival. A test swaps every hidden value and gets the same screen. The days after today are worked out once each morning, so that the chance moves with what happens and not with every new route.

**Where it is shown.** The Atlas (win chance, day-by-day chart, five-day outlook, "Which plan is best?", "What if ...?"), the old play page, the match settings, the Command Center and the Live Control Center show the same number. Two of the older windows had shown fixed texts such as "+14.5 pts" as if they were estimates.

**One adviser** (`src/game/play/adviser-moves.ts`). The old play page, the Co-Pilot windows, the Ask drawer and the background analysis show the planner's moves with its order and its reasons, in every match the Atlas can show. A pressed card plays exactly what it showed or nothing. Over 1,600 matches in the mounted game it beats the old card for three characters and equals it for the fourth (`V12_TEST_RESULTS.md`).

**Loans.** The planner pays a loan back as soon as twice its price is in hand, and lends to somebody who has less than $100 and nothing to sell. Both rules were measured with the same matches played with and without them.

**The rival's arrows** (`src/mind/heading.ts`). A small model of public facts whose weights were measured on played matches, one set per difficulty. The first version, copied from the shape of the rival's own scoring, was far too sure of itself.

**"Ask" is a new engine** (`src/game/ask`, `tools/ask`). It compares a question with counted examples of 173 kinds of question, understands every region, good and site by name (also misspelled), follow-ups ("why?", "do that", "the second one", "what about Perth?"), amounts, days and plans of several steps. Every number in an answer comes from the rulebook, the journal or the forecast. When a question can mean two things it answers both in short; when it does not recognise one it says so and offers three it can answer. Nothing leaves the computer.

- The first version had word rules only and answered 33 of 120 questions from an independent writer in full. Questions of the V11.0 audit had been much easier than what people ask. It was rebuilt to learn from examples (eleven writers, about 9,900 sentences).
- Tried and left out, all on questions nobody had counted: a second classifier (complement naive Bayes 62%, linear support vector machine 68 to 71%, the reader itself 73%), word vectors (54% alone, 72% with everything), and both together with the reader (75%). Two points were not worth several megabytes.
- Showing the likely second meaning helped more than any of them: the right topic is on the screen for 84% of free questions instead of 73%.

**The real places.** "What is Uluru in real life?" gets a few sentences on any of the 32 sites and 8 regions (`src/game/ask/ask-story.ts`). Every date, number and distance was checked against a web page in December 2026; what the pages did not support was left out or worded more carefully. They change nothing in a match.

- Canberra: [Parliament House](https://peo.gov.au/understand-our-parliament/parliament-house/parliament-house), [War Memorial, opening](https://www.awm.gov.au/80th-anniversary/a-home-on-a-southern-hill) and [Roll of Honour](https://www.awm.gov.au/articles/blog/roll-of-honour), Tidbinbilla ([visit](https://www.tidbinbilla.act.gov.au/visit/getting-here), [name](https://en.wikipedia.org/wiki/Tidbinbilla_Nature_Reserve)), [Balloon Spectacular](https://en.wikipedia.org/wiki/Canberra_Balloon_Spectacular), [the city's founding](https://www.nma.gov.au/defining-moments/resources/founding-of-canberra)
- New South Wales: [Opera House](https://sydneyoperahouse.com/our-story/sydney-opera-house-facts.html), [rock engravings](https://www.nationalparks.nsw.gov.au/things-to-do/aboriginal-sites/basin-aboriginal-art-site), [Blue Mountains](https://www.scenicworld.com.au/why-are-the-blue-mountains-blue), Bondi ([beach](https://en.wikivoyage.org/wiki/Sydney/Bondi_Beach), [club](https://www.nma.gov.au/defining-moments/resources/first-lifesaving-club))
- Northern Territory: Uluru ([rock](https://parksaustralia.gov.au/uluru/discover/nature/geology), [height](https://www.guinnessworldrecords.com/world-records/66599-largest-sandstone-monolith), [climb](https://parksaustralia.gov.au/uluru/discover/culture/uluru-climb)), [crocodiles](https://nt.gov.au/environment/animals/wildlife-in-nt/crocodiles/crocodiles), Kakadu ([facts](https://parksaustralia.gov.au/kakadu/discover/amazing-facts), [paintings](https://www.historyhit.com/locations/kakadu-national-park/)), Florence Falls ([falls](https://en.wikipedia.org/wiki/Florence_Falls), [Litchfield](https://nt.gov.au/parks/find-a-park/litchfield-national-park))
- Queensland: [Gold Coast](https://www.experienceoz.com.au/en/gold-coast-beaches-guide), kangaroos ([Lone Pine](https://en.wikipedia.org/wiki/Lone_Pine_Koala_Sanctuary), [leap](https://www.discoverwildlife.com/animal-facts/mammals/kangaroo-facts)), [Great Barrier Reef](https://en.wikipedia.org/wiki/Great_Barrier_Reef), Daintree ([forest](https://en.wikipedia.org/wiki/Daintree_Rainforest), [cassowary](https://www.qld.gov.au/environment/plants-animals/animals/living-with/cassowaries))
- South Australia: [Barossa](https://en.wikipedia.org/wiki/Barossa_Valley_wine_region), Central Market ([today](https://adelaidecentralmarket.com.au/about), [history](https://sahistoryhub.history.sa.gov.au/places/central-market)), [Kangaroo Island](https://environment.sa.gov.au/goodliving/posts/2023/08/insider-guide-seal-bay), [shark cage diving](https://www.marineparks.sa.gov.au/enjoy/shark-cage-diving), [the state](https://www.sa.gov.au/topics/about-sa/living-in-sa)
- Tasmania: Cradle Mountain ([park](https://discovertasmania.com.au/regions/north-west/cradle-mountain-lake-st-clair-national-park/), [Overland Track](https://parks.tas.gov.au/explore-our-parks/cradle-mountain/overland-track)), [Port Arthur](https://portarthur.org.au/history/), [Tasmanian devils](https://nre.tas.gov.au/conservation/threatened-species-and-communities/lists-of-threatened-species/threatened-species-vertebrates/save-the-tasmanian-devil-program/about-dftd), [MONA](https://en.wikipedia.org/wiki/Museum_of_Old_and_New_Art), [reserves](https://parks.tas.gov.au/about-us/managing-our-parks-and-reserves/reserve-listing)
- Victoria: Great Ocean Road ([building it](https://www.awm.gov.au/articles/blog/building-the-great-ocean-road), [Twelve Apostles](https://en.wikipedia.org/wiki/The_Twelve_Apostles_(Victoria))), [Phar Lap](https://museumsvictoria.com.au/melbournemuseum/whats-on/phar-lap), [Yarra Valley](https://en.wikipedia.org/wiki/Yarra_Valley_wine_region), Grampians ([park](https://www.parks.vic.gov.au/places-to-see/parks/grampians-national-park/attractions/southern-grampians), [rock art](https://www.visitgrampians.com.au/blog/rock-art-in-the-grampians))
- Western Australia: [Pinnacles](https://exploreparks.dbca.wa.gov.au/site/pinnacles-desert-lookout-and-drive), [whale sharks](https://www.dbca.wa.gov.au/wildlife-and-ecosystems/marine/whale-shark-management-western-australia), Margaret River ([town](https://www.westernaustralia.com/au/places-to-visit/margaret-river-and-the-south-west/margaret-river), [first vineyard](https://en.wikipedia.org/wiki/Vasse_Felix)), Lake Hillier ([lake](https://en.wikipedia.org/wiki/Lake_Hillier), [colour](https://www.worldatlas.com/articles/why-is-lake-hillier-pink.html))
- Areas and people of all states: [Geoscience Australia](https://ga.gov.au/scientific-topics/national-location-information/dimensions/area-of-australia-states-and-territories), [States and territories](https://en.wikipedia.org/wiki/States_and_territories_of_Australia)

**The lab's copy of V11.0's rival** (`tools/lab/match.mjs`) was corrected twice. It did not know that its match has a seed and never bought an extra action; and it used the Tourist's second try, which the live rival leaves alone, and ranked its sites with the older odds. It is now compared with the live rival move by move and over whole matches. The forecast's numbers were fitted again afterwards.

**The recorded matches for the shared rulebook were recorded again.** What they hold of cash, prices, weather, goods, places and dice is the same on every day. What changed is stored advice: the background analysis keeps the adviser's moves instead of its own and no longer names a region as an opportunity where holding one brings nothing, four repeated hints of day 28 are gone, and with them the running numbers in a few ids.

**Repairs found on the way**

- "Expand into New South Wales" and "Consolidate Regional ..." were recommended in matches for money, where a region brings nothing.
- The Command Center and the Live Control Center showed fixed texts as if they were estimates ("Win Probability", "+14.5 pts delta").
- "Ask" said a region pays 15 or 20% more for everything it does not make itself. It does so only for certain goods; the answer now reads the market's own table.
- The rival's arrows were wrong most often on the day before a season turns, when all sites are about to open again.

**Seen and left for later**

- Regions alone have a forecast that is less sure than the limit asks for (0.17 against 0.10). It is fitted again with the new rival (beta 1).
- "Ask" on sites of one kind ("only beach stuff"), two questions in one sentence, and how long a match takes in minutes.
- Hard is hardly easier than Expert: the adviser wins 81.6% and 78.1% against them (beta 1).
- With action limits switched off, the adviser could recommend plain work without end.

## V11.5, Contested Australia

**Two new sets of rules, each with its own stamp.** New one-player matches carry 1150: the four characters are of equal strength and the weather and the events of the next three days are known. A match started with "Contested Australia (trial)" carries 1200. Everything a match has agreed at its start (characters, days known ahead, contested numbers) is kept in the match itself (`gameState.matchTerms`, `gameState.matchBoard`; `src/kernel/terms.ts`), so a later version may change its tables without touching a running match. Classic is preselected, team matches and every older save keep their rules.

**The contested map** (`src/kernel/contest.ts`). A site won by either side is closed to both until the season turns. A won site adds one point of influence, backing a region two, once a day in each region. A lead of two holds the region, and a region pays its holder every night, its "star region" twice as much. When the season turns, half of all influence fades, another region gets the star, and stakes, incomes and prices rise, so the last week decides more than the first. Every region has one business that only one side can own. All of it is data: the three candidates of the plan (`races`, `sites`, `australia`) are three rows of the same table, and the lab plays them side by side.

**One decision a season** (`src/kernel/decisions.ts`). Seven kinds, three answers each; both sides answer for themselves. Every answer changes something the rulebook counts (cash, influence, an action, a fare, an ability, an event, the star region). A test plays all 621 combinations and compares each with what its button says. The old dilemmas, of which 26 paid options did nothing before V11.1, rest in contested matches.

**The rival in these matches** (`src/mind/rival.ts`) is the lab's own player at four strengths instead of V11.0's chooser, which knows nothing of influence. It is a first version; the rival of V12.0 beta 1 replaces it.

**The planner reads a contested map** (`src/mind/contend.ts`): what a lead brings each night until the season turns, for both sides together; which sites the other side will probably take first; what early money is worth beside late money; what a business still brings. The weights were found by playing them against each other.

**The forecast knows the rules it is used for.** One set of fitted numbers for each of the three rule sets. How well somebody plays is judged by the quality of the moves (`src/mind/judge.ts`: what a move was worth beside the best one at hand), no longer by the points or the money made so far. On a contested map the days after today are this morning's plan, but the map is counted as it stands tonight, so a gift never makes the chance look worse. For today the player's road is the adviser's own, and the rival's is averaged over four ways to travel.

**In matches for points by the older rules whole days are compared** (`src/mind/pace.ts`). The adviser's day is played on averages from every morning, the player's own moves are carried out on averages beside it, and the ratio says how well somebody plays. Single moves cannot say that there: a player who sees one step takes a good move nearly every time and still makes only half of the adviser's points.

**Backing became cheaper after the first evaluation.** With the numbers first chosen (backing $500 to $1,250) the best move was something else than a challenge or a trip in 19.8% ±2.0 of positions on fresh seeds; the plan asks for 20%. The threshold stayed and the rule changed: $400, $550, $750 and $1,000 a season, and the Businessman, who backs for free and so gains nothing from it, earns 60% instead of 50% more. On 600 tuning positions this raised the share to 28.3%. The second evaluation, on seeds that had not been used, did not confirm it: 18.5% ±1.9. The number of play-outs is not the reason (simulated: within a point), and positions reached by a better player give 25%. The true share lies near the threshold, so the measure counts as failed, the rules stay an optional trial and the design goes on with the new rival (decision 76).

**Previews count whole actions.** The Scientist's "Efficiency Expert" makes three of ten actions free. Previews counted such an action as 0.7 of one, so that one of them said "This needs 1 actions; 0.2999999999999998 left today". They now count it as used, like the player has to.

**On the screen.** The setup offers both rule sets side by side. The region tab shows both sides' influence as two bars, what the region pays and its business; the map marks the star region; the morning card tells what the map paid and which decision is coming, with the weather in one line and repeated failures at a site in one line; the Plan tab lists the weather and the events ahead; the decision of the day stands in the Adviser tab with the win chance after each answer. "Ask" explains all of it (six new kinds of question), and the Co-Pilot plays the adviser's moves in these matches.

**What was tried and dropped**

- Flat numbers for the whole match (as in candidates A and B): the leader of day 8 won too often, and too few leads changed after day 20.
- Backing several times a day: the last evening became a bidding war.
- A plan of its own for every answer to a decision: it did not choose better answers than this morning's plan with the change added (+4.46 against +4.51 per decision, in thousands, ±0.27) and was far more nervous.
- Deciding which plan is best by the worst case over several recorded plans: worse than one average plan.
- Counting where one stands when the season turns: no gain.
- Comparing whole days with the adviser's day in matches for money: 0.089 against 0.086 for comparing single moves. It is used in matches for points by the older rules, where it helps.
- Higher incomes (+10%) or better businesses (x1.8) instead of cheaper backing: the first hardly changed what the best move is, the second made the Businessman win 59%.

**Repairs found on the way**

- The mercy rule ("five times ahead for five nights ends the match") would have ended contested matches early. It is off there, in the game and in the rulebook.
- The page counted held regions from the money staked, which is always nothing on a contested map. The rulebook counts now.
- A text constant was read before it was defined when the game was loaded as one joined source file. The bundled page hides such a fault. `tools/build/loads.mjs` now loads the joined file as it stands, with and without the self-tests, and is part of `npm test` and of the release. (The fault was in two interim commits of V11.5, never in a release.)
- "Play this seed again" and the Daily used whatever rules had been chosen last. The match journal keeps the rules of a match, starts it again by them, and keeps the best results of different rules apart.
- The lab's copy of the adviser compared the answers of a decision in another way than the game does.
- "Ask" named the weather of days after the last one, offered a question again under its own answer, and spoke of "what you owe is taken off your score" in matches that do not count money.
- The Tourist's second attempt could be called up on a first attempt under the new characters.
- The region tab's influence bar had drifted from the concept (3 pixels less height) and was missing on regions nobody had touched, so that the list below it jumped by up to 25 pixels. The picture check of the full test run found it. The bar has the concept's measures again and stays, empty and neutral, when nobody has influence.

**Seen and left for later**

- Easy and Medium are far too weak on a contested map, Hard and Expert are equally strong (beta 1).
- With two players who look only one step ahead, the side that moves first wins 36% of contested matches, because the other one can take a region back just before the night pays. For players who look further it is 50 to 56%.
- In matches for regions about 5% end level and are decided by cash.
- Above a chance of about 70% the prize falls faster than the chance grows (the pay curve of V10.1), so a better ability is not worth money for everybody.

## V12.0 beta 1, The rival

**A rival that plans** (`src/mind/plan.ts`). Every sensible first move is carried out on averages, then both sides play on in averages for two to four evenings like steady players, and those evenings are valued: cash, what the map will pay, what the other side is kept from. The best move of that comparison is played, and the next one is worked out anew. It counts simulated moves and never milliseconds, so a slow computer plays the same match as a fast one. On Classic maps the Expert keeps the season-tour planner of V11.3 (`tour.ts`), which stays the strongest there.

**One campaign a season** (`campaign.ts`). When the season turns, or after it lost a region, the rival compares nine aims (five parts of the country, income, your regions, the star region, a sprint for cash), commits to one and changes only when another is better by a clear margin. The aim bends how it values moves and forbids none. A character is a taste for aims and a way of remembering, never a bonus.

**Memory** (`memory.ts`, `notes.ts`). It reads your trips from the journal, half as heavy after five days, and tests three habits (along the coast, back home, after me). It uses a habit only when that habit is right clearly more often than a guess, and then expects your next trips there. It remembers a region you took from it, what you announced and whether you kept your word.

**What it says.** Once a day the rival says what it is after, or what it noticed about you. Remarks about your habits, your regions and your word come from its notes and are always true. Only an announced campaign may be a bluff, and only on the two upper levels. The Plan tab keeps "It says" apart from "It did", the rival layer of the map draws a claim as a dashed outline, and you can announce your own next trip there, truly or not.

**Difficulty by foresight.** Easy weighs only its next move, keeps out of your regions and slips now and then; Medium plans two days ahead; Hard three, with half the memory and a bluff now and then; Expert up to four, with all of its memory. Odds, prices, cash and dice are the same for everybody, and the setup says so in the place where V11.0 showed percentages. The numbers inside a level depend on what the match counts (money, net worth, points, regions), because a level that is strong for one is weak for another.

**The adviser looks ahead in the same way** on the contested map, and so does the first step of the forecast. The forecast and the arrows were fitted again for the two new kinds of matches. An arrow now mixes sixteen quick guesses with one full look of the level's own judgement in the rival's place; it knows public facts and the rival's announcement, never its aim or its notes.

**New numbers for the contested map** (`src/kernel/contest.ts`): a held region pays $500, $700, $1,100 and $2,200 a night in the four seasons, backing costs $300, $420, $650 and $1,300, stakes go up to $400, $600, $900 and $1,900. The characters got new bonuses there: the Businessman earns 65% more from wins and sales, the Scientist gains 20% more experience, the Explorer pays a quarter less for trips and finds a second good on about every other one. Matches started with V11.5's numbers keep them: a match carries its own copy.

**Two new rules stamps**, 1160 for new Classic matches against one rival and 1210 for new contested ones. Grand Tour, scenarios and matches alone stay on 1150, and every older match keeps the rival it was started with. In the two new kinds of matches the rival starts next door instead of beside you (New South Wales, or Queensland when you begin in New South Wales), so that the two markers stand apart on the first day as in the concept.

**One version for all of V12.0**: 12.0.0, with the stage ("beta 1") in the What's New page, in the first line of the file and in the page's title.

**What was tried and dropped**

- Risk by position all match long (bolder when behind, careful when ahead): 19 wins in a hundred fewer. It now applies to the last two days only.
- A season plan for the adviser: in matches for regions 53.2% with it, 54.6% without.
- A fourth evening for the Expert in matches for regions: it became weaker than Hard.
- Counting money fully in matches for points: the look-ahead chased money. A dollar counts 0.3 there.
- Whole own days by look-ahead inside the forecast: far too slow; only the next move is looked at that way.
- The first bonuses for the contested map (75% for the Businessman, 10% for the Scientist, a second good on every trip for the Explorer): the richest character had 1.26 to 1.28 times the cash of the poorest.
- Changing the characters' likings to even them out: it changed nothing that could be measured.
- Six ways of choosing the adviser's stake: no difference that 480 matches could show, so it stayed as it was.

**Repairs found on the way**

- The game placed both sides in Queensland, the lab the rival in New South Wales. The simulated numbers of V11.4 and V11.5 were therefore measured from another first day than the game's. Game and lab now use one function. Measured with both starts, the side that moves first wins 51 and 53 of 100 Classic matches and 55 and 56 contested ones: no difference that 160 matches could show.
- The tool that fits the forecast assumed another way of playing for regions than the forecast itself. Both now ask the same function (`mindFoe`).
- The Co-Pilot stood still in a contested match as soon as its cash was just above the $250 it has to keep, for up to 20 days (V11.5 has this fault). It now plays what the adviser would do without that cash.
- The Co-Pilot's limits per turn and in all counted moves instead of actions, so sales and free trips used them up (V11.3 to V11.5).
- The planners did not know that sabotage can forbid travelling and planned trips on such days.
- V11.5's Easy rival bought every extra action it could pay for. Matches started on V11.5 keep that rival.

**Seen and left for later**

- With the same abilities and talents for all four, a simple classifier names the character in only 29% of matches (guessing: 25%). With their real abilities it is 97%. So a character is recognised by what it can do, hardly by what it likes.
- On the contested map the step from Easy to Medium is large for people who play from move to move: they beat Easy nearly always and Medium hardly ever.
- An Explorer rival often travels back and forth between two regions all day and sells what it finds. That is allowed and strong, and looks odd.
- Against a player who does almost nothing the rival's cash in a contested match runs away to $230,000 and more.

## V12.0 beta 2, The Atlas for the whole game

Everything a match needs now happens in the one look of the Atlas, on desktop and phone. The older page stays available for what the map cannot show yet.

**Start page and setup** (`src/game/setup/`, `src/atlas/setup.tsx`). Six kinds of match (against a rival, on your own, Grand Tour, scenario, with a partner, watch) in tabs "Match", "You", "Rival" or "Strength", with a small live map of the first day. "Adjust the rules" holds the optional rules in words. A waiting match is offered first ("Day 6 is waiting"), and starting another one asks before it replaces it. The map is the start and play page by default. Whoever had chosen V10.1's classic layout keeps the older pages; a returning player reads one note about the new page, once.

**Everyday windows** (`src/game/windows/`, `src/atlas/page.tsx`). Settings, saves, help with keys and news, questions before a move, what happened day by day, contracts, deals with the rival, the market, past matches and the campaign are plain data drawn by one component. A question on a phone is a card at the bottom, other windows fill the screen. Focus goes back to where it came from.

**Settings.** 36 settings that a player can explain, in six groups, each with a mounted test that changing it changes something. `docs/SETTINGS.md` lists all 606 settings of the game: 538 are only on the older page and go with it, 30 have no effect, 6 are kept by the game itself.

**Find anything** (`src/game/windows/find-page.ts`): regions, sites, goods, tabs, map layers, menu rows, settings, on the start page also kinds of match, scenarios and characters. Names of earlier tools lead to where they went. Any text can also be asked as a question.

**The first match teaches** one idea a day in one line, without a button: try a site, look at the rival, travel, sell, ask, plan. A ring marks the control it is about. What somebody finds out alone is not taught, nothing is locked, and the first goal is $6,000 by day 7.

**Grand Tour and scenarios** have their own adviser: `src/mind/stamps.ts` plans the race for the stamps and the final, `src/mind/quest.ts` follows a scenario's goals (money first, then the missing regions in one cheapest round, debts as soon as enough stays in hand). The screen counts stamps or goals there and never names a win chance, because these matches are not decided against the rival alone.

**Optional systems.** With the businesses rule on, buying a business is a move of the shared rulebook, so adviser, forecast, rival and Co-Pilot know it (`src/mind/assets.ts`). Equipment, sabotage, double or nothing and the bank keep their older handlers and have their own buttons, each with its real price and what it brings in win chance (`atlas-extras.ts`, `src/mind/gear.ts`). The adviser never recommends equipment or sabotage, because both cost more than they bring when measured. Contracts and deals show what they are worth beside an ordinary day.

**The map** has four more layers in the menu (best odds, what your goods sell for, fares, events), a line that says what is shown, the planned route while the Plan tab is open, and the rival's last trip as a dotted line.

**Accessibility.** A browser check walks 65 screens and measures names, finger-sized controls (44 px), contrast (WCAG AA), text size (13 px and more) and the reason behind every switched-off button. A match can be played with the keyboard alone. When the rival's turn begins, when a new morning comes and at the end, a phone goes back to the map.

**What stays on the older page in V12.0**, said before the match starts: team matches, matches by older rules, the offshore territories, the extended challenge board, approaches to a challenge and "match shape". These four rule families change the map itself or the final score.

**Repairs found on the way** (faults of V11.x, repaired for new matches unless said otherwise)

- The forecast never let sabotage wear off (V11.4, V11.5).
- Adviser, forecast and rival did not know the businesses a player could buy (V11.4, V11.5).
- The Tourist's second try at the final of a Grand Tour added 20 points although the button named the same odds (V11.5).
- "Renewable Energy Revolution" could not be won, because its goal of three accepted proposals needs the negotiation mode, which it did not switch on, and offers were refused in scenarios (V11.0).
- Deals: a counter-offer that asked for more made the rival pay and take the region; a region nobody held was paid for but not held afterwards; the rival looked into its own purse to see whether the player could pay; it made the same offer twice and paid twice; money and regions of a deal settled at the end of a turn reached the night too late (V11.0).
- In negotiation mode the shared rulebook still allowed stakes on regions and cashing out (V11.3).
- "Double or nothing" told the two win chances the wrong way round, and the bank window named a rate that was not the one charged.
- The rival's comments, its teasing and "match of the day with set rules" were forgotten when the page was reloaded (V11.0).
- "Play again" in the list of past matches did not deal the same match when the rival had been chosen (V11.0).

**Seen and left for later**

- The named rival of the campaign never comes into a match and none of its choices is ever offered (V9.8). The new page does not promise them; a real campaign is planned for V12.3.
- Six items of the equipment shop change nothing in ordinary play. They are shown as such.
- With regional standing switched off, contracts pay far more than ordinary play: $10,000 in hand earn $28,000 for five nights in Tasmania. For the balancing of V12.1.
- In negotiation mode the rival still pays for regions in matches where regions do not count.
- "Outback Siege" switches sabotage on, which scenarios never allowed.
- The labels of some scenarios do not fit their difficulty ("Regional Cold War" is Hard and won around day 4).

## V12.0 beta 3, The Co-Pilot

What an assistant may do now has one form, one place and one check, whoever asks for it and however.

**One mandate for every hand-over** (`src/mind/mandate.ts`, `src/game/play/atlas-pilot.ts`). "Play for me" in the Adviser tab opens a short form (one to three days, the largest stake); "All limits and tasks" opens a window with everything: what it should do (play as the adviser would, win one region with a budget, or only look after the money), until when, the cash that has to stay, the largest stake or none, extra actions, loans, wages, and what ends it early (your cash falls below a part of today's, the win chance falls by 5, 10 or 20 points, the rival takes a region of yours). Under "Today's steps" in the Plan tab one button approves the steps that are shown.

- The limits work twice: the planner thinks in a view of the match in which what it may not use does not exist, and right before every move the finished move is checked once more.
- An approved step is looked at again when its turn comes. If its price or its odds are worse than approved, it is not replaced by something else: the Co-Pilot hands back and says which step does not hold and why.
- It hands back with a reason and a list of what it did: the time is over, the limit was reached, the region is won, a step does not hold, the match is over, you took over (button, or the space bar), the match was loaded again. It also stops where you would be asked yourself (a risky move, an open decision, promised goods).
- "Look after my money" is a standing order: at the end of each of your own days it sells what no contract waits for, pays back loans and works for wages with the actions that are left, up to a number you choose. It is remembered over a reload, rests while something else plays, and says each morning what it did.
- While days are handed over the rival's pauses are skipped: three days take about 21 seconds.

**One authority on the map.** The automatic rescue, the automation rules and Auto Mode of the older play page rest while the map is open, and a Co-Pilot started on the older page gives the match back when the map opens. The Co-Pilot's window says so when one of them is switched on. The limits somebody had set for the older Co-Pilot are where the first hand-over begins.

**One safety check** (`src/mind/guard.ts`, `src/game/play/atlas-guard.ts`) looks at every move at the moment it is made: by button, by key, by the Co-Pilot, and at the end of a day. It knows cash tonight, the way back, the days left, the odds, what decides the match, and what was promised in contracts and deals. It answers with nothing, with one line beside the button, or with one question that has real numbers, a safer move and "Do it anyway". It never blocks a legal move. "Questions before risky moves" (never, real danger, every cost) replaces four older switches on the new settings page and stands beside the Atlas switch on the older one. The Guardian of the older page is unchanged. How the check was judged is told in `docs/evaluation/SAFETY_CHECK.md`: it failed four times, was repaired, and passed the fifth judgement with 45 of 48 (93.8%).

**"Ask" was widened by two rounds of practice.** In each round two writers who knew only a short brief wrote 100 questions, half of them about a screen they were shown. 41 of the first 100 and 56 of the second 100 were answered in full. From what was missing came 35 new topics (223 in all), 4,358 more example sentences, and many rewritten answers, 33 of them in the last round alone. New are questions about the numbers on the screen, two things against each other, what money is good for now, doing nothing more, how a region was won and lost, the record of one's attempts, what comes before the season turns, what the coming night does, why the Co-Pilot made a move, and whether a named plan is any good, step by step. What the reader does when it is unsure is new, too (decisions 150 to 153).

- Two rounds of practice are no judgement. The final one uses new writers and a frozen version, and it is still to come.
- The chronicle of a match now notes every change of a region's holder (`src/kernel/chronicle.ts`). An answer had missed the changes that came from a regional decision; a test that plays the journal again found it.
- The forecast also says what somebody is likely to have themselves, not only the lead, and it can say what happens if one only ends the days. Checked on 224 matches for money and points: the win chance it names then has a Brier score of 0.01 to 0.03. For regions it was not good enough, so only the count is told there.

**When the plan changes over night** (`src/game/play/atlas-replan.ts`), the Plan tab says in the morning what turned it: "Explorer took Tasmania last night, so something else is worth more now." Only to somebody who looked at the plan in the evening and went along with it. The reason is tried out, not guessed: parts of the morning the plan had expected are put back until yesterday's step comes first again.

**Questions about handing over.** "Can you manage my money while I focus elsewhere?", "Play the next two days", "Win Tasmania with at most $2,000", "What did you do for me?", "Stop that" and their relatives are five new topics of "Ask". An answer that offers to act names the very limits its button gives. "What did the rival say?" repeats its last remark in its own words, puts what it did since beside it, and says how far the words of this level can be trusted. "The west", "the top end" and "the red centre" are understood as places.

**One line in the morning, at most** (`atlas-hint.ts`): only about something that is lost tonight and can still be kept today (influence that is halved at the end of a season; the rival standing where one backing takes a region from you). Never the same two mornings in a row, never what the recommendation says already.

**What the Co-Pilot knows about you** (`atlas-known.ts`): how much you usually stake, what you like to keep in hand, what you like doing, how much explanation you ask for, how much you hand over. It is learned from your own moves in finished matches, used from the second one on, and decides only where things begin. The settings show it in words, and "Forget it" erases it. A match keeps the copy it began with, so the same match and the same choices always get the same advice.

**The planner itself was repaired.** Counting how often the check would have to question the adviser's own moves showed that somebody who followed the adviser on the contested map went bankrupt in 13 of 768 test matches: it borrowed $500 when it was short, and $125 of interest a night was more than it could earn. In new matches the planner takes no loan there any more except to stay in the match, a dollar counts three times until one backing and one full stake are in hand, and before a third night below $50 it risks nothing that wages or a loan can avoid. In Classic matches for regions the last day counts regions and no longer money. The adviser and the rival use the same planner, so both profit. Over 780 matches for the four goals it wins exactly as often as before (0.0 ±1.4 points), and goes bankrupt in none (12 before).

**What was tried and dropped**

- A morning line about more regions in danger. Where the rival stands with a lead of three against it, the region was lost in 70% of the nights (14 of 20), and where the rival is next door in 28%: both are far below the nine in ten a warning has to reach.
- Counting all cash for one region on the last day of contested matches too: 5.0 ±2.1 points fewer wins.
- Planning tomorrow with the quicker player: in 45 of 105 mornings the plan had changed without any cause in the match.
- Fitting the safety check to what single writers thought: right with one writer, wrong with the next.

## V12.0, Final integration

**Quick, small, and never lost (P17).** The numbers are in `V12_TEST_RESULTS.md`; the way it works is in `docs/ARCHITECTURE.md`, "What keeps it quick and small".

- *End Turn.* Most of the wait was not thinking but waiting: between the rival's steps the game asked every 16 ms whether the page had come to rest, now every 4 ms. Then came what was worked out for nothing: the older page's adviser, ranking and teaching cards behind the map, a forecast that was made again for a position it already knew (three to five times for a move), and national systems that came to the result they had. A result is now compared by what it says.
- *Standing still.* A match starts in a task of its own, its size on the screen is known before it is drawn, and it sets only what is not clean already. The start page uses its idle time to play three days of a practice match, on tables and dice of its own, so the browser has translated the planner before it counts.
- *Memory.* React keeps every version of a callback, and each one kept the whole drawing it was made in. Versions now share a cell with the newest one.
- *The rival's turn on the map* is a short scene with a budget for the whole turn. One press skips the rest.
- *Saves* leave out what can be worked out again: four summaries of the national systems, the text behind a checksum, usual values of the world's entries.
- *The browser's storage has a second home.* Closing or reloading a page that was opened from the disk lost the match in progress now and then in the browser used here: the storage came back empty. A copy in a small database of the same browser brings it back. Whether an ordinary computer loses it as well is not known.

**Found on the way**

- The teaching cards of the older page ticked themselves off while the map was on, and changed the settings with every move (since V11.3).
- A message on the map could be held back because a card on the older page, which nobody saw, said the same.
- The first version of the lighter callbacks changed one V11.0 save: in a team match the rival had $580 instead of $400 on day 7. The check of old saves found it. In matches under older rules callbacks are React's own again.
- The map read both sides, while it was drawn, from copies that were renewed only after the drawing. A needless second drawing had covered that up since V11.3. When that drawing was gone, "Try again" at the final of a Grand Tour did nothing (`a13` found it). The copies are now renewed before the map is drawn. The older page keeps its own order, because its adviser would otherwise look at the match at other moments (the golden set `rulebook` showed it).
- With the rival's turn so much shorter, the result card of the last attempt could still be up in the new morning, and it held back the day and both scores (`a04` found it). It now goes with the rival's first move, or with the night. Neither of these two faults was ever in a pushed state.

**Tools.** `tools/speed.cjs` measures the budgets of P17 in Chromium, on V11.0's page as well. New checks: `tests/browser/closed-tab.cjs` (a tab closed, crashed or reloaded in the middle of a match), `tests/browser/same-match.cjs` (the same match on a computer four times slower), `tests/live/a26` (what a save leaves out is there again), `tests/live/a27` (a move is drawn and thought through once), and unit tests for all of it.

**Changed expectations.** The self-test `v99mr_02` compares the text of an autosave with the shorter save (`savedFacts`) instead of the whole one. The golden sets `contested` and `planning` are recorded again: the older page's adviser and ranking rest behind the map, so its own state (`match.backgroundAI`), its messages and a running number in the ids of completed challenges differ. With that page kept awake both sets are identical to the old recordings (4 of 4 and 8 of 8), so no move, roll or dollar changed.

**The end of a match teaches (P7).** When a match is over, the Adviser tab says how it ended, on which day it turned and what the player's choices had to do with it, and offers to play on from the morning of that day.

- *The day it turned* (`src/game/play/ending.ts`). The game goes through the finished match once more, in slices of 8 ms, and asks the forecast on every morning, with the player's strength as the whole match showed it. The turn is the largest step on the winner's way up that lasted: a single morning on which the forecast had another plan in mind does not count. The numbers on the screen are the chances that were really shown. A winner who was never behind gets no turning day.
- *What the choices cost.* Every choice is compared with the adviser's at the moment it was made. Advice that was followed costs nothing, and the Co-Pilot's moves are its own. The exact bars (dice, regions, what was tried, the rest) stay as they were: the estimate stands beside them, in words.
- *Play on from here.* The mornings of the last match are kept, packed, in a small database of the browser (`src/game/saves/mornings.ts`). A morning is taken back the way an autosave is, dice included, so the same moves bring the same match again: `a28` compares every later day. Such a match is marked and counts for nothing.

**Classic matches for regions.** The comparison of the adviser with the Expert's own thinking in the same seat failed for this goal. The reason was not a number. The planner toured the country as if nobody would disturb it, while the other side answered every evening, and it did not know V11.0's rule that five nights of a large lead end a match. Both the adviser and the Expert now look three evenings ahead there (`src/mind/ground.ts`), try higher stakes as moves of their own, and value an evening by what 5,400 whole matches taught. The rest of the gap was the stake: the button marked was too low, and the same limit also held for the evenings the planner only imagined.

**The forecast knows whom it speaks to.** On contested maps it compares whole days instead of single moves, and it recognises somebody who follows the adviser. Such a player was told 63 to 77% in the first week and won 82 to 89%. The numbers for new Classic matches for regions and points are fitted again.

**"Ask" reads better.** The reader counts which words are typical of which topic. `tools/ask/learn.mjs` now shows it every example the way somebody new would ask it, without the sentences of the same person, and learns small corrections where the counting prefers another topic, together with how often people ask for each topic. Measured on the 1,311 questions people asked freely, each asker left out in turn: 76.0% → 79.6% right at once, 91.1% → 92.9% among the first three; and it is still as sure as it says (95 to 100% sure: 96.8% right; 60 to 85%: 69%). The corrections belong to exactly one set of examples; the game goes without them when the examples do not fit, and the unit tests say so.

**Found on the way**

- In contested matches for points the step from Easy to Medium was less than six points for somebody who follows the adviser. I had looked only at the upper two steps when I moved Medium the last time.

- The end screen of a match that ended early showed a day nobody had played ("Day 15 of 29" after 14 days). It was so since the first Atlas (V11.3).
- All Classic ladders published before were played without the early end that real Classic matches have. They are measured again with it.
- `tools/lab/levels.mjs` played "the adviser" with a planner the game no longer used for that kind of match.
- At 320 px the four buttons that stand in the bar while looking back ran into each other, and six-digit amounts had too little room in the bars.
- In the Co-Pilot's window on a phone the choices "1", "2" and "3" were 27 to 31 pixels wide (44 are asked). The check of names and sizes had not opened that window. It does now, together with a question before a risky move and a morning with a warning.
- The bar of influence shrank to two dots where nobody had any.
- The morning's warning stood last on the card, hidden behind the action bar of a phone. So did a new season, a decision open only today and the last day. They come first now, then what the rival did, in the order in which it happened.
- On a wide screen of 768 px height a long morning grew over the map filters. The card now keeps below them and scrolls inside; `readable.cjs` checks it at 1366 × 768. The picture check then found that an ordinary morning's card no longer had the concept's measures: only a card with six lines and more is a little closer now.
- After "Start the day" on a phone the page stayed where the card had been. It goes back to the map now.
- In the first match the lesson "End the day" came while a free second try was still open.
- The map of a finished match kept the filter of the last move. It shows who holds what now; the other filters stay one press away.
- The red sentence "Part of this match. Choose it in the setup of the next one." stood in seventeen rows of the settings. The note above them says it once.

**How restless the win chance is.** Over 96 contested matches the chance of somebody who follows the adviser moves 1.2 to 1.4 times as much as an ideal one would, for somebody with habits of their own 1.6 to 2.1 times. On 8% of the mornings it moves by more than 20 points. Single matches stand out: in one, 23% became 46, 80 and 29% within a week, because the plan for the remaining two weeks looked different every morning. The error over all matches stays small, so this is left as it is.

**The first evening.** After one day played exactly as the adviser says, the shown chance fell from 42 to 26% in a match on a phone, and the Co-Pilot handed back early. It was typical: on 25% of these first nights the chance fell by ten points or more, in new Classic matches for money and net worth. The cause was the mark for how somebody plays: the button the adviser marks on day 1 is $350 of $1,000, the best stake would have been $500, and the difference counted in full. A smaller stake counts a quarter now (three other weights were tried on the same 800 matches). The falls went down to 11%, somebody who always stakes carefully is told 45 instead of 27% on day 2 (59% win), and the error over all days stays the same (0.1031 before, 0.1026 after).

**What was tried and dropped**

- New numbers for contested money and net worth that also fit what each side ends with (seven level factors, found on 800 matches, judged on 800 others): the sums came closer (against the Expert 94% instead of 87% of the income that was told), but the chance got worse for players who look ahead by as much as it got better for those who do not.

- New numbers for Classic money and net worth after that change: worse on the other half of the matches (0.106 instead of 0.103).
- Counting regions more shortly before the other side wins early: hardly any effect. Stakes that are always dear to beat: worse.
- A search for several cheap moves that together turn away an early end tonight: no gain over whole matches.
- Averaging the forecast over the plans of several mornings: no gain. Whole days as the yardstick in Classic matches for regions: slightly worse. Recognising followers in Classic matches for points: slightly worse.
- One sum for "what your choices cost" in matches for regions: a third to a half of the real difference on contested maps, and the wrong sign in one group of Classic matches.

**Tools.** `tools/lab/ground.mjs` learns what an evening is worth in Classic matches for regions. `calibrate.mjs` can record positions and fit again without playing (`--rows`), and weigh what each side ends with (`--sides`). `levels.mjs` and all others play Classic matches with the early end. New checks: `tests/unit/ending`, `tests/unit/ground`, `tests/live/a28`, `tests/browser/play-on.cjs`; `readable.cjs` walks through 19 more screens on each form.

**Changed expectations.** Recorded matches: `planning` recorded again, 6 of 8 were the same. In the contested match against Medium the adviser's own answer to a regional decision compares forecasts, whose numbers are new; the contested match against Hard is played for points, where Hard has a new number. `tests/live/atlas.mjs` counts "Play on from day N" as a way on, not as a move. `tests/live/r09` handed an empty object where a loaded match now takes its message. `tests/unit/first-lessons`, `atlas-texts`, `hint`, `ask-reader` and `player-settings` follow the changes above. `tests/unit/rival.test.mjs`: the Expert in Classic matches for regions looks ahead three evenings instead of planning a tour. `tests/unit/judge.test.mjs`: a new test that caution on the first day hardly counts. `tests/unit/forecast.test.mjs`: in new Classic matches one recommended move may lower the shown chance by 4 points instead of 3. It is one move of 1,957, on day 28 with a chance of 18%: an extra action was worth its price just before a sure win and just not after it. Over 12,095 such moves the lab finds 3 points at worst.

### The last part: judged, looked through again, delivered

**Judged on unseen seeds.** Everything the plan asks of the rival, the adviser, the forecast and the Co-Pilot was judged once on seeds nobody had used (`V12_TEST_RESULTS.md` has commands and numbers). Two things failed and were changed on tuning seeds, then judged again on others: Hard was only 7.9 points stronger than Medium in contested matches for points, and now weighs an extra action at 3.1 times its price instead of 2.8 (8.3, 9.5 and 9.4 points); and in Classic matches for points the adviser kept to the marked stake where the rival's Expert weighed it freely, which cost it the comparison in the same seat. It weighs every stake now until the player has chosen one. A button the player presses stays pressed.

**Certain wins.** Some abilities make a site certain. The adviser put only the marked amount on it. It takes the largest stake the match allows there, and the row for such a site names no loss, because there is none.

**"Ask" answers the question that was asked.** The first of two judgements by an independent reader gave 62 of 100. What was missing was nearly always the same: the answer was true, but it answered the topic and not the question. Nine files under `src/game/ask/` changed that.

- `ask-angles.ts` recognises the side a question comes from ("worth it?", "for a Businessman", "with little money") and holds the table of all direct replies. `ask-replies.ts` has those about what counts, the way to a place, buying and selling, the characters and the screen.
- `ask-everyday.ts` answers the everyday questions first, `ask-plain.ts` says the one sentence about a rule that was asked for.
- `ask-point.ts` takes up what a question brings along ("… if the Scientist is there", "I thought 300"), `ask-mentions.ts` what it names on the way, `ask-asides.ts` what an answer would leave open.
- `ask-past.ts` knows every earlier day in numbers, for both sides ("What did I do on day 4?"). Decisions of an earlier season are named as they were then. `ask-moment.ts` answers about this very moment.

The last round, on 40 new questions, gave 28 in full, 11 in part and 1 not at all. The thirteen weak answers were repaired afterwards and not judged again. **The aim of 80% is missed.** Two of the plain answers were really wrong and not only incomplete ("When is spring?", "What's the hardest site?"), and a far site was called worth it without its fare; all three are repaired and tested.

**The first morning.** A match that begins or goes on is thought through before the map is drawn, in tasks of their own (`play/warm-world.ts`), so no press waits for it. Before, the start of a contested match stood still for 84 to 154 ms, continuing a Full match on day 20 for 110 ms, and the first move planned the first morning a second time.

**Presses at random** (`tests/browser/anything.cjs`, now part of `npm test`) press whatever can be seen, on the map and on the older pages. They found:

- "Why?" crashed in a match with businesses when only the player owned one; when only the rival did, its income stood in the wrong row. Both sides have the same rows now.
- Two tabs of the older activity ledger, "Actor Profiles" and "Analytics & Metrics", took the game down whenever they were opened, in V11.0 as well. They read numbers nobody computed, and invented others. They count the recorded events now.
- Three "Copy" buttons of the older pages said "Copied!" when the browser had refused.
- At 320 px the stakes in "Play for me" ran 20 pixels out of the screen. `readable.cjs` had measured the wrong width on phones; it measures the right one now and tries every phone screen at 320 px as well.
- With the text at 150%, a size the settings offer, the scores overlapped, the menu button covered the rival's name, the comparison bars had no length left, and a message covered "End day". The arrangements for little room now come as soon as the text needs them. `readable.cjs` looks for text that lies on other text or runs out of its box, and walks every screen once more with the largest text.
- Under rules hardly anybody plays the texts met numbers nobody had thought of. Without a limit on actions (an older setting) a contested decision that raises an ability said "Win chance NaN%", because infinitely many tries times zero is no number, and the question on the last evening said "You still have Infinity actions". Both say real numbers or none now, and a new test looks at every screen, the answers and the safety check under seven such rule sets.
- In the Grand Tour the rival's cash stands beside its name; with the longest name the line ran 5 pixels out of a 320 px screen. It takes two rows there.
- The red badge of the older replay recording ("Recording Healthy") lay on the map's action bar. It stays on the older page.
- The older ledger wrote a negative net worth as "$-295".

**Whole matches looked at, picture by picture.** Two things were wrong that no test had asked about:

- "Play today's 7 steps" stood under six rows. A second "Buy one more action", which is dearer than the first, was agreed to and counted but had no row and no price. The same was true of the Co-Pilot's "What it would do first". It concerned 85 of 221 plans in a test. Every purchase has its own row and price now, a second try at a site says "retry if it fails", and the approval names the largest stake ("with at most $600 on one try"). A new test compares the rows with the agreed steps one by one.
- The dashes of the planned route ran right through the letters "SA" and "NT". Letters that a line crosses have an edge in the region's colour now, and the star beside them stands a little further away.

Two Classic matches looked at the same way showed that the crowded south-east was not always readable:

- The words of a layer ("+1.7" beside NSW, "+0.9" above VIC) ran over the coast or a border: 18% of them on a phone, 8% on a desktop. The coast and the borders count now when a place is chosen, and Victoria's words may stand in the strait below it: 0.1% are left on a desktop, on a phone Victoria's in crowded cases.
- With both players in Tasmania an odds label covered the letters "TAS" on a phone; on a desktop a label covered half of the neighbouring site as soon as one player was there. Markers in Tasmania stand in the sea to the west now. A test walks through all 64 pairs of places and seven selected regions at three sizes: no odds label lies on a site, a name or a marker on a desktop and at 390 px, 1.1% do at 320 px.
- With both players in New South Wales one marker covered a third of the other. The second makes room now.
- The head of an arrow into Victoria lay under its letters. It ends beside them.
- "Scientist won Make a rock carving: +$860": the sites are named as activities, and sentences about them sounded wrong every day of every match, in the action bar, on the morning's card, in the day's log and in about sixty answers. Each of the 32 sites has a noun now ("the rock carving", "Uluru", "the dive with great white sharks"). The buttons and lists keep the names of V11.0. The reader of questions understands both alike (352 of 352 questions tried).

**Whole matches in the real game, line by line.** `tools/live/whole-match.mjs` plays complete matches in the mounted game with nothing but the button of the action bar, prints how they end, and with `--say` every line the player gets to read. 708 matches ended as often in a win as the lab had said, without an error (numbers in `V12_TEST_RESULTS.md`). Reading them showed what was missing or clumsy:

- A match for regions that ended 4 to 4 said who had won, but not why; it even added "This match counts the regions, not the money". It says now "You finished level, and Scientist had the higher net worth, which settled it", for every goal, and a level day that is looked back at says it in the past tense.
- When the rival's backing or the fading of influence took a region from the player overnight, only the map's colour changed. The morning card's first line says so now ("You no longer hold Canberra (ACT)"). It compares the map of the evening with the one of the morning, so no cause can be forgotten.
- To keep the card short, the rival's way and what it backed or staked stand in one sentence ("Scientist moved to Victoria, backed it and holds it"), and so do a business and its next step. The match's log still has every step.
- The answers to the player's own moves still used V11.0's words "deposited" and "control" beside a button that says "Raise your stake". They say "You staked $310 on Victoria and hold it now". The rulebook's own sentences are unchanged, because saves and recorded matches hold them.
- After a match "Can I still win?" gave the same sentence twice. It names both scores now.
- "Scientist decided: give a talk yourself" quotes the option now: "Scientist chose “Give a talk yourself”".

The unit tests' own positions had a fault as well: the standard rules (`kernelRules`) put money first among the tie-breakers even when the match counted something else. The game and the lab always put the goal first, so no measured number is concerned; the standard rules do it now, too.

**A finger.** `tests/browser/touch.cjs` taps, on six emulated screens, the middle of the largest free square and the letters of every region, scrolls with real touch events over the map and sideways in the panel, looks whether the end of every tab stands clear of the action bar, and plays a day with taps. Nothing was wrong in the game. `day-one.cjs` measures the width of a phone's page with `clientWidth` now, because `innerWidth` grows along with an overflow.

**Why a side is ahead.** Extra actions have a bar and a sentence of their own. They hid under "Fares, goods, wages" and are often the largest cost of a match.

**Every button says what it takes.** `tests/live/a29` presses 1,940 buttons of all three tabs in sixteen matches, with every goal, character and rule set, and holds the words on each against what the rulebook then did. Before the first press it found that some words were missing: a price or a stake stood on the button in the region tab, but not on the Plan tab under "Other good moves now" (backing 9 of 9, attempts 45 of 51), not in the adviser's sentence about a Classic business, and nowhere in many answers of "Ask" (backing 167 of 300, attempts 750 of 1,725, businesses 64 of 166). A button without a price reads as free. Now each names what the press takes, on itself, in its row or in the sentence beside it (`atlasPlainReason`, `askPriced`), and `tests/unit/prices` looks through every kind of offer. The same reading found "that is $0 a day more than Scientist makes" and "backing it has a fixed price, $0 now"; both are gone.

**A chance that moves only when something has happened.** The plan asks that the shown chance falls after fewer than 1% of the recommended moves that work. The records of V11.5 and the drafts of V12.0 gave another, looser number instead: falls of *more than one point*. Counted as the plan says, V12.0 missed it in seven of eight cells: 0.97 to 2.0% for money, net worth and points, 6.5 to 7.8% for regions. Two causes were found, and a third thing nobody had measured:

- During a day the rest of the day is planned again after every move. In matches for regions the lead still open that evening was told as larger than on the next morning, because the other side had not answered yet: the chance climbed about 4 points during the player's own day, 6 in the last week, and dropped overnight. The evening's number was less true than the morning's. Only mornings had ever been compared with results.
- What counts besides the goal (which way a level match leans, what the ground says) was read from the cash of the moment. Money the plan was going to spend anyway counted as lost when it was spent.
- "How did my chance change since last evening?" worked out yesterday's chance with what is known today, so it could differ from what the screen had shown.

The new part `src/mind/news.ts` keeps the morning's expectation and lets only news move the chance: how an attempt ends, what the other side did, what comes from outside, and moves the plan did not contain (in matches for regions three tenths at once, the rest the next morning). The share, and the rule that nothing waits on the last day except in contested matches for regions, were measured on tuning seeds; four other rules were tried and were worse, and the first version of this one would have made the last evening less true and was corrected before it went in. On unseen seeds the chance fell after 0.04 to 0.51% of the moves in all eight cells, and the evening is as true as the morning (`tools/lab/evening.mjs`, numbers in `V12_TEST_RESULTS.md`). Previews go by the same rule, so what a button promises is what the screen shows afterwards. The advice for an offer compares these chances, too. In contested matches for regions and points it changed for about one offer in seven, only where two answers are nearly equal (within two points for regions, a tenth of a point for points). The judged comparison with the rival's own brain in the same seat was therefore played again on the same matches: 61.8% won for regions (60.8% before) and 82.4% for points (82.2%), every character still ahead.

**No press stops the page.** The budget for freezes (100 ms) had been kept in whole matches, in which somebody takes the recommended move and ends the day. `tools/presses.cjs` presses what such a match does not: every tab and layer, the adviser's questions and typed ones on every day, the end of the day under an open answer, and at the end the page is loaded again. It found five things that no earlier measurement had seen:

- **Questions about hope.** "Is it lost?" and "Is it still doable? How?" weigh several ways to play to the last evening: 128 to 374 ms in one go, and again after every move while the answer stood open. They are thought in goes of 20 ms now (`src/game/play/thoughts.ts`). Every finished piece is kept, and the panel says "One moment…" until the answer is there. The tests answer every question they ask both ways, in one go and in many, and compare.
- **The first question of a visit** counts 16,099 examples. Asked by a key, the menu or the search, it waited some 170 ms for that. The counting happens while nobody presses anything, and in small steps: sorting the marks in one go had held the page for up to 106 ms by itself.
- **The older rules window**, opened from the help window, needed 110 to 137 ms, because the help window was taken away in the same moment. One after the other it is 80 ms at most.
- **Late contested matches for regions.** Taking one back up needed 326 ms, looking at a past day up to 455 ms, the question about yesterday's chance 340 ms: every past move was weighed again against the planner that looks far ahead. The journal is read in goes of 20 ms while the setup still stands, the planner's word on a position is remembered, and what was known on the evening before is kept instead of worked out again. Now 64, 89 and 87 ms.
- **A new morning under an open answer** worked out the day's forecast and the answer in the same moment, 136 ms. The morning is drawn first, then the answer begins.

Three smaller delays went with them: the guess where the rival is heading follows a press in a task of its own, a question no longer works it out a second time, and the rival's first morning is thought through once instead of twice. The numbers stand in `V12_TEST_RESULTS.md`.

**What "since last evening" compared with.** While the slow question about yesterday was repaired, its number was held against what had been on the screen, in 270 evenings of 18 matches. It differed in 166 of them, by up to 19 points: the day that had just ended counted already for how well the player plays, although it had not when the player looked. The earlier test had asked for the evening after both sides had finished, not for the moment the player saw. The evening is kept as it was known now, a day counts once its night has come, and a new test watches six matches day by day: every chance is the same after loading, and every morning says about last evening what stood on the screen.

**The plan read once more, strictly.** Every acceptance test of section C was held against its own evidence, not against the summary. It found the looser measure above and two rows that claimed more than had been measured: before `a29` only 175 presses had covered the buttons of the Atlas, and the step from Medium to Expert lies between 15 and 25 points for contested points and net worth (18.9 and 25.0) and for Classic money and net worth (20.7) only; for the other goals it is 25.1 to 26.3 points, and 43 in Classic matches for regions. The report has the whole list ("The plan, part by part"). The last fixed colour of the Atlas outside its theme file, the shadow under a marker, moved there.

**Smaller repairs.** The morning's hint can be switched off in the new settings, not only on the older page. The label "beta 3" is gone. `tools/speed.cjs` plays V11.0's page with a match number. Two older settings previews said "undefined" where a setting had no value; they say "not set".

**Changed expectations.**

- Recorded matches: three of the eight in `planning` were recorded again. In `rivalHard` Hard has its new number, in `apartExpert` the Scientist's certain win takes $500 instead of $350, in `apartEasy` only the list of possible moves differs because the marked stake is another. `older`, `rulebook` and `balanced` are untouched. In `contested` one of four was recorded again, `mapTraveller`: its scripted player follows the advice, and on day 19 two answers to an offer have the same win chance (98.5%). The tie goes to the planner's favourite, which is the other answer now.
- `tests/unit/ask-reader`: the test of doubtful questions was rewritten, because topics that are only ever answered as a whole are no longer offered as a choice.
- `tests/live/a02` and `a07` read only the prize where a win is certain. `a03` accepts a fourth bar when extra actions were bought. `a19` has a proof for the hint's row.
- `tests/atlas/own/landscape-667-x-final-tas-adviser.png` was approved again: the comparison bar stands under its label there. Later ten of the twelve own pictures were approved once more for the markers' place at Tasmania and an arrow's sign that moved by a few pixels. The limits are unchanged.
- `atlas-texts`, `plan-news` and `ask-point` quote a site by its noun.
- `tests/live/a15` expects "Bought 3 × Wool" where the rulebook's own sentence says "3x".
- `tests/unit/adviser-moves` expects the bar "Extra actions" exactly when somebody bought one and the match is about money.
- `tests/unit/forecast` asks what the plan asks: falls of any size, in fewer than 1% of the recommended moves that worked, in all five kinds of matches and for all four goals. It lets the habits read a move before it asks for the chance, as the game does.
- `tests/unit/ask-contested`: a richer player begins the match richer. Before, the test put cash into a position by hand, which no journal knows.
- Self-test `v99ps_e51` counts at least 90 instead of 100 numbers with a fixed format on the older page: two tabs of the ledger no longer print a dozen made-up figures.

- `tests/browser/anything.cjs` closes the older settings page, too, before it asks whether the day can still end. It had left the page open once and called it a fault that the Co-Pilot did not go on. The Co-Pilot waits while a window of the older page is open; as soon as it is closed the day ends.

**New tests.** `ask-angles`, `ask-everyday`, `ask-point`, `ask-mentions`, `sure-wins`, `marked-stake`, `prices`, `calm-forecast`, `thoughts`; `unusual-rules`; the mounted tests `a29` and `a30`; one more each in `forecast`, `businesses`, `looking-back`, `adviser-moves`, `ending`, `rival`, `a21`, `a23` and `r14`; three more in `atlas-map` and in `atlas-texts`; the browser checks "large text", "presses at random" and "touch". New tools: `tools/live/whole-match.mjs` (whole matches in the mounted game), `tools/atlas/match.cjs` (pictures of one), `tools/presses.cjs` (how long the page stands still after every kind of press, and with `--why` what it does then) and `tools/lab/evening.mjs` (is the chance as true in the evening as in the morning?). `docs/evaluation/ASK_JUDGED.md` has all 140 judged questions with the marks and the judge's reasons.
